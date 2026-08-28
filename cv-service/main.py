"""
main.py

FastAPI wrapper around handicraft_image_analyzer.analyze_handicraft_image.

Run with:
    uvicorn main:app --reload
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from handicraft_image_analyzer import analyze_handicraft_image

app = FastAPI(title="Handicraft CV Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecognizeRequest(BaseModel):
    image_base64: str = Field(..., min_length=1, description="Base64-encoded image data")


@app.get("/")
def health_check():
    return {"status": "ok", "service": "handicraft-cv-service"}


@app.post("/api/cv/recognize")
def recognize_handicraft(request: RecognizeRequest):
    try:
        result = analyze_handicraft_image(request.image_base64)
    except ValueError as e:
        # Bad input (invalid Base64, malformed/unexpected Gemini output, etc.)
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        # Upstream Gemini API failure
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        # Anything unexpected
        raise HTTPException(status_code=500, detail=f"Unexpected error: {e}")

    return result