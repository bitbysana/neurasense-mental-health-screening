import torch
import numpy as np
from pathlib import Path
from unittest.mock import patch
from tempfile import TemporaryDirectory
from django.test import SimpleTestCase, override_settings

from .tiny_model import build_tiny_model
from apps.symptoms.services import triage

MESSAGES = (
    "  I cannot sleep at night and my thoughts keep racing  ",
    "I worry about work",
    "I feel sad and tired most of the day " * 60,
)


class TriageModelTests(SimpleTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        folder = TemporaryDirectory()
        cls.addClassCleanup(folder.cleanup)
        build_tiny_model(folder.name)
        cls.triage = triage.TriageModel(folder.name)

    def notebook_scores(self, text):
        multipliers = np.ones(len(triage.SCALES), dtype=np.float32)
        multipliers[triage.SCALES.index("PHQ-9")] = 0.65

        encoded = self.triage.tokenizer(
            [text.strip()], truncation=True, padding=True, max_length=128, return_tensors="pt"
        )
        with torch.no_grad():
            logits = self.triage.model(**encoded).logits
        scores = torch.softmax(logits, dim=-1).cpu().numpy()[0] * multipliers
        return scores / np.sum(scores)

    def test_inference_matches_the_notebook(self):
        for text in MESSAGES:
            expected = self.notebook_scores(text)
            result = self.triage.predict(text)
            with self.subTest(text=text[:20]):
                self.assertEqual(result.label, triage.SCALES[int(expected.argmax())])
                self.assertAlmostEqual(result.confidence, float(expected.max()), places=6)
                self.assertAlmostEqual(sum(score for _, score in result.ranked), 1.0, places=5)
                self.assertEqual(result.is_uncertain, result.confidence < 0.35)

    def test_long_messages_are_truncated(self):
        encoded = self.triage.tokenizer([MESSAGES[2]], truncation=True, max_length=128)
        self.assertEqual(len(encoded["input_ids"][0]), 128)

    def test_unexpected_labels_are_refused(self):
        with TemporaryDirectory() as folder:
            build_tiny_model(folder, labels=[f"LABEL_{index}" for index in range(8)])
            with self.assertRaises(ValueError):
                triage.TriageModel(folder)

    def test_broken_folder_raises_model_unavailable(self):
        with TemporaryDirectory() as folder:
            build_tiny_model(folder)
            (Path(folder) / "model.safetensors").unlink()
            with override_settings(TRIAGE_MODEL_DIR=folder), patch.object(triage, "_model", None):
                with self.assertRaises(triage.ModelUnavailable):
                    triage.get_triage_model()

    def test_model_is_loaded_once(self):
        with TemporaryDirectory() as folder:
            build_tiny_model(folder)
            with override_settings(TRIAGE_MODEL_DIR=folder), patch.object(triage, "_model", None):
                self.assertIs(triage.get_triage_model(), triage.get_triage_model())
