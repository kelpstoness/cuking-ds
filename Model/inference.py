from html import unescape
from pathlib import Path
import re

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer


def preprocess_review(text: str | None) -> str:
    if text is None:
        return ""
    text = unescape(str(text))
    text = re.sub(r"<br\s*/?>", " ", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"https?://\S+|www\.\S+", " URL ", text)
    return re.sub(r"\s+", " ", text).strip()


def load_model(model_path: str | Path):
    # This deployment targets CPU Basic. FP16 weights become FP32 on CPU.
    device = torch.device("cpu")
    tokenizer = AutoTokenizer.from_pretrained(model_path, local_files_only=True)
    model = AutoModelForSequenceClassification.from_pretrained(
        model_path, local_files_only=True
    )
    model.to(device)
    model.float()
    model.eval()
    return model, tokenizer, device


def predict_review(model, tokenizer, text: str, device, max_length: int = 256):
    cleaned = preprocess_review(text)
    if not cleaned:
        raise ValueError("Review text must not be empty.")
    encoded = tokenizer(
        cleaned, truncation=True, max_length=max_length,
        padding=True, return_tensors="pt",
    )
    encoded = {name: tensor.to(device) for name, tensor in encoded.items()}
    with torch.inference_mode():
        probabilities = model(**encoded).logits.softmax(dim=-1)[0].cpu()
    class_id = int(probabilities.argmax().item())
    return {
        "label": str(model.config.id2label[class_id]),
        "score": float(probabilities[class_id].item()),
    }
