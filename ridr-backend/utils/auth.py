import os
import secrets
from fastapi import Request, HTTPException, status, Response, Depends
from firebase_admin import auth as firebase_auth

SESSION_COOKIE_NAME = "session"
CSRF_COOKIE_NAME = "csrf_token"
CSRF_HEADER_NAME = "X-CSRF-Token"
COOKIE_MAX_AGE = 60 * 60 * 24 * 7  # 7 Days in seconds

def set_session_cookies(response: Response, session_cookie: str) -> str:
    """Sets HttpOnly session cookie and readable CSRF token cookie."""
    # 🟢 Check both ENVIRONMENT and ENV variable names
    env_name = os.getenv("ENVIRONMENT") or os.getenv("ENV") or "development"
    is_prod = env_name.lower() in ["production", "prod"]
    
    # 🟢 CRITICAL: Cross-domain cookies (Vercel -> Render) MUST use samesite="none" and secure=True
    samesite_policy = "none" if is_prod else "lax"
    secure_policy = True if is_prod else False

    # 1. Secure HttpOnly Session Cookie
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_cookie,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=secure_policy,
        samesite=samesite_policy,
        path="/"
    )
    
    # 2. CSRF Token (JS readable so frontend can echo in X-CSRF-Token header)
    csrf_token = secrets.token_hex(16)
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        max_age=COOKIE_MAX_AGE,
        httponly=False,
        secure=secure_policy,
        samesite=samesite_policy,
        path="/"
    )
    return csrf_token

def clear_session_cookies(response: Response):
    """Clears authentication and CSRF cookies on logout."""
    env_name = os.getenv("ENVIRONMENT") or os.getenv("ENV") or "development"
    is_prod = env_name.lower() in ["production", "prod"]
    samesite_policy = "none" if is_prod else "lax"
    secure_policy = True if is_prod else False

    response.delete_cookie(
        key=SESSION_COOKIE_NAME, 
        path="/", 
        samesite=samesite_policy, 
        secure=secure_policy
    )
    response.delete_cookie(
        key=CSRF_COOKIE_NAME, 
        path="/", 
        samesite=samesite_policy, 
        secure=secure_policy
    )

async def verify_csrf(request: Request):
    """Validates CSRF token header against cookie for state-changing HTTP methods."""
    if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
        csrf_cookie = request.cookies.get(CSRF_COOKIE_NAME)
        csrf_header = request.headers.get(CSRF_HEADER_NAME)
        
        if not csrf_cookie or not csrf_header or csrf_cookie != csrf_header:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF validation failed: Invalid or missing token."
            )

async def get_current_user(request: Request) -> dict:
    """
    Auth Guard: Checks HttpOnly session cookie first.
    Falls back to Bearer token header if cookie is absent (temporary bridge).
    """
    token = None
    is_cookie_session = False
    
    # 1. Primary: Check HttpOnly Session Cookie
    session_cookie = request.cookies.get(SESSION_COOKIE_NAME)
    if session_cookie:
        token = session_cookie
        is_cookie_session = True
        # Enforce CSRF check for cookie-authenticated state-changing requests
        await verify_csrf(request)
    else:
        # 2. Fallback Bridge: Check Authorization Bearer Header
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split("Bearer ")[1]

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Missing session cookie or auth token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 3. Verify Session Cookie or Fallback ID Token
    if is_cookie_session:
        try:
            return firebase_auth.verify_session_cookie(token, check_revoked=True)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session cookie.",
            )
    else:
        try:
            return firebase_auth.verify_id_token(token)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired Bearer token.",
                headers={"WWW-Authenticate": "Bearer"},
            )

def require_admin_role(current_user: dict = Depends(get_current_user)) -> dict:
    """RBAC guard requiring admin role."""
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required."
        )
    return current_user
