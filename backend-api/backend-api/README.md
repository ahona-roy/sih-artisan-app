# Backend API — SIH Artisan App

Matches `API_Contracts.md` sections 4 (Product CRUD, Users/Auth, Orders) and 7 (Analytics), field-for-field.

## What's already built
- `main.py` — FastAPI app, wires everything together, global error handler
- `models.py` — request/response shapes, copied exactly from the contract
- `firebase_setup.py` — Firebase Admin SDK init (local key file OR `FIREBASE_KEY` env var)
- `routers/auth.py` — `POST /api/auth/signup`, `POST /api/auth/login`
- `routers/products.py` — full product CRUD
- `routers/orders.py` — create order, list by artisan, update status
- `routers/analytics.py` — `GET /api/analytics/{artisan_id}`

## Two things I flagged instead of deciding silently

1. **OTP login is a mock.** Real Firebase phone auth is verified client-side.
   Since the contract wants the *backend* to accept `{phone, otp}`, signup
   stores a fixed demo OTP (`123456`) and login checks against it, then
   issues a real Firebase custom token. Fine for a hackathon demo — swap in
   real SMS OTP later if needed.
2. **`total_views` / `total_inquiries` are always `0`.** Nothing in the
   contract ever increments a view or inquiry counter, so there's no data
   to compute them from. `total_orders`, `trending_categories`, and
   `monthly_sales` are all real, computed from Firestore. Say the word if
   you want tracking endpoints added.

## Steps that only you can do (need your own Google/GitHub account)

Follow `Backend_Guide.md` Parts 2, 4, 7, 9 as-is:

1. **Part 2** — Create the Firebase project at console.firebase.google.com,
   enable Firestore, Authentication (Phone), and Storage.
2. **Part 4** — Download the service account key, put it in this folder as
   `firebase-key.json` (already in `.gitignore` — never commit it).
   If you set `FIREBASE_STORAGE_BUCKET` as an env var it'll wire up Storage too.
3. Install deps and run:
   ```bash
   python -m venv venv
   source venv/bin/activate        # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```
   Open http://127.0.0.1:8000/docs and test every endpoint there.
4. **Part 7** — push to GitHub (`firebase-key.json` will NOT be included).
5. **Part 9** — deploy to Render:
   - Start command: `uvicorn main:app --host 0.0.0.0 --port 10000`
   - Add an env var `FIREBASE_KEY` = the full JSON content of your key file
   - Share the resulting URL with Person 1 (App) and Person 6 (Integration)

## Testing checklist (Part 6 of the guide)
- [ ] Signup → login → get a token
- [ ] Create product → get it back → update it → delete it
- [ ] Create order → list orders by artisan_id → update its status
- [ ] Analytics returns sensible numbers once you have fake products/orders
