from contextlib import asynccontextmanager
import os
from pathlib import Path
import secrets
from threading import Lock
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, Field

from inference import load_model, predict_review

MODEL_PATH = Path(__file__).resolve().parent
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)
inference_lock = Lock()


@asynccontextmanager
async def lifespan(app: FastAPI):
    key = os.environ.get("SENTIMENT_API_KEY", "").strip()
    if not key:
        raise RuntimeError("Set SENTIMENT_API_KEY in Space Settings > Secrets.")
    app.state.api_key = key
    app.state.model, app.state.tokenizer, app.state.device = load_model(MODEL_PATH)
    yield


app = FastAPI(title="Bilik Kucing Sentiment API", version="1.0.0", lifespan=lifespan)


def require_api_key(key: str | None = Depends(api_key_header)):
    if key is None or not secrets.compare_digest(
        key.encode("utf-8"), app.state.api_key.encode("utf-8")
    ):
        raise HTTPException(status_code=401, detail="Invalid API key.")


class PredictRequest(BaseModel):
    text: str = Field(min_length=1, max_length=10000)


class PredictResponse(BaseModel):
    label: Literal["negatif", "positif"]
    score: float = Field(ge=0, le=1, description="Softmax score of the predicted class; not a rating.")


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse("/docs")


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": True, "device": str(app.state.device)}


@app.post("/predict", response_model=PredictResponse, dependencies=[Depends(require_api_key)])
def predict(body: PredictRequest):
    try:
        with inference_lock:
            return predict_review(
                app.state.model, app.state.tokenizer, body.text, app.state.device
            )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
