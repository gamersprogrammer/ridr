from fastapi import APIRouter, HTTPException, Response, Depends, Request, status
from pydantic import BaseModel
from firebase_admin import auth as firebase_auth
from utils.auth import set_session_cookies, clear_session_cookies, get_current_user
from datetime import timedelta

router = APIRouter(prefix="/api/auth", tags=["Auth"])

class SessionLoginPayload(BaseModel):
    idToken: str

@router.post("/session/login")
async def create_session(payload: SessionLoginPayload, response: Response):
    """Exchanges a client-side Firebase ID token for an HttpOnly Session Cookie."""
    try:
        # 1. Create 7-day Firebase session cookie
        expires_in = timedelta(days=7)
        session_cookie = firebase_auth.create_session_cookie(payload.idToken, expires_in=expires_in)
        
        # 2. Attach HttpOnly Cookie and return CSRF token
        csrf_token = set_session_cookies(response, session_cookie)
        
        return {"success": True, "message": "Session established.", "csrfToken": csrf_token}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Failed to create auth session: {str(e)}")

@router.post("/session/logout")
async def logout_session(response: Response):
    """Clears authentication session cookies."""
    clear_session_cookies(response)
    return {"success": True, "message": "Logged out successfully."}

@router.get("/me")
async def get_session_profile(current_user: dict = Depends(get_current_user)):
    """Returns profile data for active HttpOnly session."""
    return {"uid": current_user["uid"], "email": current_user.get("email"), "emailVerified": current_user.get("email_verified", False)}