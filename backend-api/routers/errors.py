"""
Every error response across the API must match this exact shape
(per the "Rules for the team" section of API_Contracts.md):

{
  "error": true,
  "message": "Human readable message"
}
"""

from fastapi import HTTPException


class ApiError(HTTPException):
    def __init__(self, status_code: int, message: str):
        super().__init__(status_code=status_code, detail={"error": True, "message": message})
