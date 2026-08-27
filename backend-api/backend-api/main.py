"""
Entry point for the Backend module.
Run locally:  uvicorn main:app --reload
Test at:      http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI, Request
from fastapi.exceptions import HTTPException, RequestValidationError
from fastapi.responses import JSONResponse

from routers import auth, products, orders, analytics

app = FastAPI(title="SIH Artisan App - Backend API")

app.include_router(auth.router, tags=["Auth"])
app.include_router(products.router, tags=["Products"])
app.include_router(orders.router, tags=["Orders"])
app.include_router(analytics.router, tags=["Analytics"])


# ---- Global error handling: every error follows the contract's shape ----
# { "error": true, "message": "..." }

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    detail = exc.detail
    if isinstance(detail, dict) and "error" in detail and "message" in detail:
        body = detail
    else:
        body = {"error": True, "message": str(detail)}
    return JSONResponse(status_code=exc.status_code, content=body)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"error": True, "message": "Invalid request format", "details": exc.errors()},
    )


@app.get("/")
def root():
    return {"status": "ok", "service": "sih-artisan-backend"}
