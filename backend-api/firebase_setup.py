"""
Initializes the Firebase Admin SDK and exposes Firestore + Storage clients.

Local dev:  put your downloaded service account key at ./firebase-key.json
Render/prod: set an environment variable FIREBASE_KEY containing the
             full JSON content of that key file instead (no file on disk).

Everything else in the app imports `db` and `bucket` from this module.
"""

import json
import os

import firebase_admin
from firebase_admin import credentials, firestore, storage

FIREBASE_KEY_FILE = "firebase-key.json"
FIREBASE_KEY_ENV = "FIREBASE_KEY"

# Set this to your actual Storage bucket, e.g. "sih-artisan-app.appspot.com"
STORAGE_BUCKET = os.environ.get("FIREBASE_STORAGE_BUCKET", "")


def _load_credentials() -> credentials.Certificate:
    """Load the service account credential from env var first, then file."""
    key_json = os.environ.get(FIREBASE_KEY_ENV)
    if key_json:
        cred_dict = json.loads(key_json)
        return credentials.Certificate(cred_dict)

    if os.path.exists(FIREBASE_KEY_FILE):
        return credentials.Certificate(FIREBASE_KEY_FILE)

    raise RuntimeError(
        f"No Firebase credentials found. Either place a '{FIREBASE_KEY_FILE}' "
        f"file in backend-api/, or set the '{FIREBASE_KEY_ENV}' environment "
        f"variable to the JSON content of your service account key."
    )


_cred = _load_credentials()

_init_kwargs = {}
if STORAGE_BUCKET:
    _init_kwargs["storageBucket"] = STORAGE_BUCKET

firebase_admin.initialize_app(_cred, _init_kwargs)

db = firestore.client()
bucket = storage.bucket() if STORAGE_BUCKET else None
