"""
NLP Service — Catalog Text Generator
Owner: NLP/Multilingual Engineer (Person 3)

Hello, basically thing is okayImplements: POST /api/nlp/generate-catalog
Per API_Contracts.md section 2.

Setup:
    pip install google-generativeai python-dotenv fastapi "uvicorn[standard]"
    Create a .env file next to this script containing:
        GEMINI_API_KEY=your_key_here

Run:
    uvicorn nlp_service:app --port 5001 --reload
    (starts a dev server on http://localhost:5001, docs at /docs)

Test:
    curl -X POST http://localhost:5001/api/nlp/generate-catalog \
      -H "Content-Type: application/json" \
      -d '{"category":"pottery","material":"clay","colors":["brown","beige"],"style":"handmade traditional","languages":["en","hi"]}'
"""

import os
import json
import re
import base64
import tempfile
from typing import List, Optional, Dict

from dotenv import load_dotenv
import google.generativeai as genai
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Setup — API key comes from .env, never hardcoded
# ---------------------------------------------------------------------------
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY not found. Create a .env file with GEMINI_API_KEY=your_key_here"
    )

genai.configure(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-2.0-flash"  # fast + cheap, good for short catalog text
model = genai.GenerativeModel(MODEL_NAME)

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
}


def _build_prompt(category, material, colors, style, languages):
    lang_list = ", ".join(LANGUAGE_NAMES.get(l, l) for l in languages)
    colors_str = ", ".join(colors)

    lang_keys_example = ",\n".join(
        f'  "{lang}": {{ "title": "...", "description": "..." }}' for lang in languages
    )

    return f"""You are writing product listing copy for an e-commerce app that helps
local artisans sell handmade products to buyers.

Product attributes:
- Category: {category}
- Material: {material}
- Colors: {colors_str}
- Style: {style}

Write, in each of these languages: {lang_list}
1. A short, catchy product title (under 8 words).
2. A 2-line description that sounds appealing to a buyer, mentions the
   material/style naturally, and does NOT sound robotic or repetitive
   across languages (translate the meaning, don't just transliterate).

Also generate 5 to 6 relevant tags/keywords (in English, lowercase,
single words or short phrases) useful for search.

Respond with ONLY valid JSON, no markdown fences, no commentary, in
exactly this shape:

{{
{lang_keys_example},
  "tags": ["...", "...", "...", "...", "..."]
}}
"""


def _extract_json(text):
    """Gemini sometimes wraps JSON in ```json fences even when told not to."""
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def generate_catalog(category, material, colors, style, languages=None):
    """
    Calls Gemini to generate a catalog title + description per language,
    plus tags. Returns a dict matching the API_Contracts.md response shape:

        {
          "en": {"title": ..., "description": ...},
          "hi": {"title": ..., "description": ...},
          "tags": [...]
        }

    Raises ValueError on malformed input, RuntimeError if generation fails.
    """
    if languages is None:
        languages = ["en", "hi"]

    if not category or not material:
        raise ValueError("category and material are required")

    prompt = _build_prompt(category, material, colors or [], style or "", languages)

    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
                response_mime_type="application/json",
            ),
        )
    except Exception as e:
        raise RuntimeError(f"Gemini API call failed: {e}")

    try:
        data = _extract_json(response.text)
    except Exception as e:
        raise RuntimeError(f"Could not parse Gemini response as JSON: {e}")

    # --- Validate / normalize against the contract shape ---------------
    result = {}
    for lang in languages:
        entry = data.get(lang, {})
        title = str(entry.get("title", "")).strip()
        description = str(entry.get("description", "")).strip()
        if not title:
            title = f"{style} {material} {category}".strip().title()
        if not description:
            description = f"A {style} {category} made of {material}."
        result[lang] = {"title": title, "description": description}

    tags = data.get("tags", [])
    if not isinstance(tags, list) or len(tags) < 3:
        # Fallback so the app never gets an empty tags list
        tags = list({category, material, style, *(colors or [])})
    tags = [str(t).lower() for t in tags][:6]
    result["tags"] = tags

    return result


# ---------------------------------------------------------------------------
# Speech-to-text — reuses the same genai setup/model configured above
# ---------------------------------------------------------------------------

# Common mime types for the audio formats you're likely to get from a phone
_MIME_TYPE_MAP = {
    ".mp3": "audio/mp3",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
    ".webm": "audio/webm",
}


def transcribe_audio(audio_base64: Optional[str] = None,
                      audio_bytes: Optional[bytes] = None,
                      mime_type: str = "audio/mp3") -> str:
    """
    Transcribes speech from an audio clip using Gemini, preserving whatever
    language(s) the speaker actually used — it does NOT translate.

    Accepts EITHER:
      - audio_base64: a base64-encoded string (e.g. straight from the app,
        matching the "audio_base64" field in API_Contracts.md section 3), OR
      - audio_bytes: raw bytes (e.g. read from an uploaded file).

    mime_type should match the actual audio format (e.g. "audio/wav",
    "audio/mp4" for m4a, "audio/mp3", "audio/ogg", "audio/webm").

    Returns the transcribed text as a plain string.
    Raises ValueError if no audio is given, RuntimeError if Gemini fails.
    """
    if not audio_base64 and not audio_bytes:
        raise ValueError("Provide either audio_base64 or audio_bytes")

    if audio_base64 and not audio_bytes:
        try:
            audio_bytes = base64.b64decode(audio_base64)
        except Exception as e:
            raise ValueError(f"audio_base64 could not be decoded: {e}")

    audio_part = {
        "mime_type": mime_type,
        "data": audio_bytes,
    }

    prompt = (
        "Transcribe the speech in this audio clip exactly as spoken. "
        "Preserve the original language(s) and script used by the speaker — "
        "do not translate, do not summarize, do not add punctuation "
        "commentary. If multiple languages are mixed (code-switching), "
        "transcribe it as spoken. Respond with ONLY the transcribed text, "
        "nothing else."
    )

    try:
        response = model.generate_content([audio_part, prompt])
    except Exception as e:
        raise RuntimeError(f"Gemini API call failed: {e}")

    text = (response.text or "").strip()
    if not text:
        raise RuntimeError("Gemini returned an empty transcription")

    return text


def _guess_mime_type(filename: str, default: str = "audio/mp3") -> str:
    for ext, mime in _MIME_TYPE_MAP.items():
        if filename.lower().endswith(ext):
            return mime
    return default


# ---------------------------------------------------------------------------
# FastAPI endpoint — matches API_Contracts.md section 2 exactly
# ---------------------------------------------------------------------------
app = FastAPI(title="NLP Service — Catalog Text Generator")

# CORS — wide open for hackathon convenience so the App (running on a
# phone/emulator/different host) can call this service without being
# blocked by the browser/webview's CORS policy. Tighten this to your
# actual App origin(s) before any real deployment.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # must be False when allow_origins is "*"
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateCatalogRequest(BaseModel):
    category: str
    material: str
    colors: List[str] = Field(default_factory=list)
    style: str = ""
    languages: List[str] = Field(default_factory=lambda: ["en", "hi"])


@app.post("/api/nlp/generate-catalog")
def generate_catalog_endpoint(body: GenerateCatalogRequest):
    if not body.category or not body.material:
        # Error shape defined in API_Contracts.md
        return JSONResponse(
            status_code=400,
            content={
                "error": True,
                "message": "category and material are required fields.",
            },
        )

    try:
        result = generate_catalog(
            body.category, body.material, body.colors, body.style, body.languages
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "error": True,
                "message": f"Catalog generation failed, please try again. ({e})",
            },
        )

    return result


# ---------------------------------------------------------------------------
# Speech-to-text endpoint — matches API_Contracts.md section 3
# Accepts JSON with base64 audio (per the contract) OR a multipart file
# upload at the same path for convenience during local testing.
# ---------------------------------------------------------------------------

class SpeechToTextRequest(BaseModel):
    audio_base64: str
    language: Optional[str] = None  # hint only; transcription keeps original language


@app.post("/api/nlp/speech-to-text")
def speech_to_text_endpoint(body: SpeechToTextRequest):
    try:
        text = transcribe_audio(audio_base64=body.audio_base64)
    except ValueError as e:
        return JSONResponse(
            status_code=400,
            content={"error": True, "message": str(e)},
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "error": True,
                "message": f"Transcription failed, please try again. ({e})",
            },
        )

    return {"transcribed_text": text}


@app.post("/api/nlp/speech-to-text/upload")
async def speech_to_text_upload_endpoint(file: UploadFile = File(...)):
    """Convenience variant for testing with a real audio file via multipart
    form-data (e.g. in the FastAPI /docs UI or Postman), instead of base64."""
    audio_bytes = await file.read()
    mime_type = file.content_type or _guess_mime_type(file.filename or "")

    try:
        text = transcribe_audio(audio_bytes=audio_bytes, mime_type=mime_type)
    except ValueError as e:
        return JSONResponse(status_code=400, content={"error": True, "message": str(e)})
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": True, "message": f"Transcription failed, please try again. ({e})"},
        )

    return {"transcribed_text": text}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("nlp_service:app", host="0.0.0.0", port=5001, reload=True)