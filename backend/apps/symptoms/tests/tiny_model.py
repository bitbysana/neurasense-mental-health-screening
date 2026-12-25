import sys
import torch
from pathlib import Path
from tokenizers import ByteLevelBPETokenizer
from transformers import (
    RobertaConfig,
    RobertaTokenizerFast,
    RobertaForSequenceClassification,
)

from apps.symptoms.services.triage import SCALES

CORPUS = (
    "I feel sad and tired most of the day",
    "I cannot sleep at night and my thoughts keep racing",
    "I worry about work, family and money all the time",
    "I check the door again and again because I feel uneasy",
)


def build_tiny_model(folder, labels=SCALES):
    torch.manual_seed(7)
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)

    bpe = ByteLevelBPETokenizer()
    bpe.train_from_iterator(
        CORPUS,
        vocab_size=400,
        min_frequency=1,
        special_tokens=["<s>", "<pad>", "</s>", "<unk>", "<mask>"],
    )
    bpe.save_model(str(folder))
    tokenizer = RobertaTokenizerFast.from_pretrained(folder, model_max_length=512)
    tokenizer.save_pretrained(folder)

    config = RobertaConfig(
        vocab_size=len(tokenizer),
        hidden_size=32,
        num_hidden_layers=2,
        num_attention_heads=2,
        intermediate_size=64,
        max_position_embeddings=514,
        type_vocab_size=1,
        pad_token_id=1,
        bos_token_id=0,
        eos_token_id=2,
        num_labels=len(labels),
        id2label=dict(enumerate(labels)),
        label2id={label: index for index, label in enumerate(labels)},
    )
    model = RobertaForSequenceClassification(config)
    torch.nn.init.normal_(model.classifier.out_proj.weight, std=8.0)
    model.save_pretrained(folder)


if __name__ == "__main__":
    build_tiny_model(sys.argv[1])
