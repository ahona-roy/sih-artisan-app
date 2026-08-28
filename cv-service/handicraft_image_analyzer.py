"""
handicraft_image_analyzer.py

Analyzes a handicraft product image using Google's Gemini vision model and
returns structured metadata (category, material, colors, style, confidence)
as JSON.

Part 6 (CV service): the analyzer accepts a Base64-encoded image string
(either a raw Base64 string or a data URL like
"data:image/jpeg;base64,/9j/4AAQ...") instead of a local file path.

Setup
-----
1. pip install google-genai python-dotenv
2. Create a .env file in your project root containing:
       GEMINI_API_KEY=your_api_key_here

Note: this uses the current `google-genai` SDK (`from google import genai`).
The older `google-generativeai` package has been deprecated by Google in
favor of this unified SDK.
"""

import os
import re
import json
import base64
import binascii

from dotenv import load_dotenv
from google import genai
from google.genai import types

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------

load_dotenv()

API_KEY = os.environ.get("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY not found. Add it to a .env file in your project root, "
        "e.g.:\n  GEMINI_API_KEY=your_api_key_here"
    )

_client = genai.Client(api_key=API_KEY)

# Pick whichever current Gemini model you have access to.
MODEL_NAME = "gemini-3.5-flash"

# NOTE: This schema is my best guess based on your description (category,
# material, dominant colors, design style, confidence). Swap this — and the
# `required_keys` set / return dict below — for whatever API_Contracts.md
# section 1 actually specifies.
PROMPT = """You are an expert appraiser of handmade handicraft products.
Look carefully at the image and identify the following attributes of the
handicraft item shown. Respond with ONLY a single JSON object, no extra
text, no markdown code fences, matching exactly this schema:

{
  "category": string,                // e.g. "pottery", "textile", "jewelry", "woodwork"
  "material": string,                // primary material(s), e.g. "clay", "cotton", "silver", "teak wood"
  "dominant_colors": [string, ...],  // 2-5 dominant colors, e.g. ["terracotta", "cream"]
  "design_style": string,            // e.g. "traditional", "geometric", "minimalist", "tribal"
  "confidence": number               // your confidence in this identification, 0.0 to 1.0
}

If you are unsure about a field, give your best estimate rather than
leaving it blank, and reflect that uncertainty in the confidence score.
"""

REQUIRED_KEYS = {"category", "material", "dominant_colors", "design_style", "confidence"}

DEFAULT_MIME_TYPE = "image/jpeg"

# Matches e.g. "data:image/png;base64," and captures the mime type
_DATA_URL_RE = re.compile(r"^data:(?P<mime_type>[^;,]+);base64,", re.IGNORECASE)


def _decode_base64_image(image_base64: str) -> tuple[bytes, str]:
    """
    Decode a Base64 image string, which may be a raw Base64 string or a
    data URL (e.g. "data:image/jpeg;base64,/9j/4AAQ...").

    Returns:
        A (image_bytes, mime_type) tuple. mime_type falls back to
        DEFAULT_MIME_TYPE when it can't be determined from the input.

    Raises:
        ValueError: if image_base64 is empty, not a string, or not valid
            Base64.
    """
    if not isinstance(image_base64, str) or not image_base64.strip():
        raise ValueError("image_base64 must be a non-empty string.")

    data = image_base64.strip()
    mime_type = DEFAULT_MIME_TYPE

    match = _DATA_URL_RE.match(data)
    if match:
        mime_type = match.group("mime_type").strip() or DEFAULT_MIME_TYPE
        data = data[match.end():]

    # Strip whitespace/newlines that sometimes creep into copy-pasted Base64
    data = re.sub(r"\s+", "", data)

    try:
        image_bytes = base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError) as e:
        raise ValueError(f"Invalid Base64 image data: {e}") from e

    if not image_bytes:
        raise ValueError("Decoded image data is empty.")

    return image_bytes, mime_type


def analyze_handicraft_image(image_base64: str) -> dict:
    """
    Send an image of a handicraft product to Gemini and get back structured
    metadata about it.

    Args:
        image_base64: Base64-encoded image data. Accepts either a raw
            Base64 string or a data URL such as
            "data:image/jpeg;base64,/9j/4AAQ...". If no MIME type can be
            determined, defaults to "image/jpeg".

    Returns:
        A dict with keys: category, material, dominant_colors, design_style,
        confidence.

    Raises:
        ValueError: if image_base64 is invalid/empty, or if Gemini's
            response isn't valid JSON or is missing expected fields.
        RuntimeError: if the API call itself fails (network, auth, etc).
    """
    image_bytes, mime_type = _decode_base64_image(image_base64)

    try:
        response = _client.models.generate_content(
            model=MODEL_NAME,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                PROMPT,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",  # ask Gemini to enforce JSON
                temperature=0.2,
            ),
        )
    except Exception as e:
        raise RuntimeError(f"Gemini API request failed: {e}") from e

    raw_text = (response.text or "").strip()

    # Defensive cleanup in case the model still wraps output in ``` fences
    if raw_text.startswith("```"):
        raw_text = raw_text.strip("`")
        raw_text = raw_text.split("\n", 1)[-1] if "\n" in raw_text else raw_text
        raw_text = raw_text.rsplit("```", 1)[0].strip()

    try:
        result = json.loads(raw_text)
    except json.JSONDecodeError as e:
        raise ValueError(f"Gemini did not return valid JSON:\n{raw_text}") from e

    missing = REQUIRED_KEYS - result.keys()
    if missing:
        raise ValueError(f"Response missing expected keys: {missing}")

    # Clamp confidence into [0, 1] in case the model drifts slightly outside it
    result["confidence"] = max(0.0, min(1.0, float(result["confidence"])))

    return result


if __name__ == "__main__":
    import sys

    if len(sys.argv) != 2:
        print("Usage: python handicraft_image_analyzer.py <image_path>")
        sys.exit(1)

    # CLI convenience only: read a local file and base64-encode it, since
    # analyze_handicraft_image now takes a Base64 string, not a path.
    with open(sys.argv[1], "rb") as f:
        encoded = base64.b64encode(f.read()).decode("utf-8")

    result = analyze_handicraft_image(encoded)
    print(json.dumps(result, indent=2))