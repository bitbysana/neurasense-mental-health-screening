import logging
import threading
from pathlib import Path
from django.conf import settings
from dataclasses import dataclass, field
from rest_framework.exceptions import APIException

logger = logging.getLogger(__name__)

MAX_LENGTH = 128
CONFIDENCE_THRESHOLD = 0.35
CLASS_MULTIPLIERS = {"PHQ-9": 0.65}
SCALES = ("ASRS", "GAD-7", "ISI", "MDQ", "OCI-R", "PCL-5", "PHQ-9", "PSS")

CONFIG_FILE = "config.json"
WEIGHT_FILES = (
    "model.safetensors",
    "pytorch_model.bin",
    "model.safetensors.index.json",
    "pytorch_model.bin.index.json",
)
TOKENIZER_FILES = (("tokenizer.json",), ("vocab.json", "merges.txt"))


class ModelUnavailable(APIException):
    status_code = 503
    default_code = "model_unavailable"
    default_detail = (
        "The symptom screening model is not available right now. Please try again later. "
        "If you feel unsafe or might harm yourself, contact a local crisis helpline or "
        "emergency service immediately."
    )


@dataclass(frozen=True)
class Prediction:
    label: str
    confidence: float
    is_uncertain: bool
    ranked: list = field(default_factory=list)


class TriageModel:
    def __init__(self, model_dir):
        self.model_dir = Path(model_dir)
        self._check_files()
        self._load()

    def _check_files(self):
        if not self.model_dir.is_dir():
            raise FileNotFoundError(f"model folder not found: {self.model_dir}")

        if not (self.model_dir / CONFIG_FILE).is_file():
            raise FileNotFoundError(f"{CONFIG_FILE} is missing in {self.model_dir}")

        if not any((self.model_dir / name).is_file() for name in WEIGHT_FILES):
            raise FileNotFoundError(f"{WEIGHT_FILES[0]} is missing in {self.model_dir}")

        if not any(
            all((self.model_dir / name).is_file() for name in names) for names in TOKENIZER_FILES
        ):
            raise FileNotFoundError(f"tokenizer files are missing in {self.model_dir}")

    def _load(self):
        import torch
        import numpy as np
        from transformers import AutoTokenizer, AutoModelForSequenceClassification

        self.torch = torch
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.tokenizer = AutoTokenizer.from_pretrained(self.model_dir, local_files_only=True)
        self.model = AutoModelForSequenceClassification.from_pretrained(
            self.model_dir, local_files_only=True
        ).to(self.device)
        self.model.eval()

        self.labels = {int(index): label for index, label in self.model.config.id2label.items()}
        if set(self.labels.values()) != set(SCALES):
            raise ValueError(f"unexpected labels in {CONFIG_FILE}: {sorted(self.labels.values())}")

        self.multipliers = np.array(
            [CLASS_MULTIPLIERS.get(self.labels[i], 1.0) for i in range(len(self.labels))],
            dtype=np.float32,
        )

    def predict(self, text):
        encoded = self.tokenizer(
            [text.strip()],
            truncation=True,
            padding=True,
            max_length=MAX_LENGTH,
            return_tensors="pt",
        )

        with self.torch.no_grad():
            logits = self.model(
                input_ids=encoded["input_ids"].to(self.device),
                attention_mask=encoded["attention_mask"].to(self.device),
            ).logits
            probs = self.torch.softmax(logits, dim=-1).cpu().numpy()[0]

        adjusted = probs * self.multipliers
        adjusted = adjusted / adjusted.sum()

        ranked = [(self.labels[int(i)], float(adjusted[int(i)])) for i in adjusted.argsort()[::-1]]
        label, confidence = ranked[0]

        return Prediction(
            label=label,
            confidence=confidence,
            is_uncertain=confidence < CONFIDENCE_THRESHOLD,
            ranked=ranked,
        )


_model = None
_lock = threading.Lock()


def get_triage_model():
    global _model

    if _model is None:
        with _lock:
            if _model is None:
                try:
                    _model = TriageModel(settings.TRIAGE_MODEL_DIR)
                except Exception as error:
                    logger.error("Triage model could not be loaded: %s", error)
                    raise ModelUnavailable() from error

    return _model


def predict_scale(text):
    return get_triage_model().predict(text)
