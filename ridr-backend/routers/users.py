from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from utils.auth import get_current_user
from firebase_admin import firestore
from utils.email import EmailTemplates
import random
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/users", tags=["User Identity & Profiles"])

class ProfilePayload(BaseModel):
    fullName: str
    phoneNumber: str
    role: str       # "student", "lecturer", "staff", "driver"
    campusId: str   # Matric No or Staff ID

# 🟢 Senior Helper: Standardized Navigation Context Builder
def build_navigation_context(role: str | None, is_complete: bool) -> dict:
    """Centralizes routing logic rules on the server side."""
    if not is_complete:
        return {
            "isOnboardingComplete": False,
            "targetDashboard": "/userdashboard"  # Safe default base to mount the overlay modal
        }
    
    # 🏎️ Explicit Role Routing Mapping
    target = "/centraldashboard" if role == "driver" else "/userdashboard"
    return {
        "isOnboardingComplete": True,
        "targetDashboard": target
    }

@router.get("/me")
async def get_my_profile(firebase_user: dict = Depends(get_current_user)):
    """Queries Cloud Firestore and injects explicit server-driven navigation metadata."""
    uid = firebase_user["uid"]
    
    try:
        db = firestore.client()
        user_ref = db.collection("users").document(uid)
        doc = user_ref.get()
        
        # 🟢 If profile document doesn't exist yet, return unconfigured layout map
        if not doc.exists:
            return {
                "success": True, 
                "profileIncomplete": True,
                "user": None,
                "navigationContext": build_navigation_context(role=None, is_complete=False)
            }
        
        user_data = doc.to_dict()
        
        # 🟢 Generate active routing paths directly from verified database role keys
        return {
            "success": True, 
            "profileIncomplete": False, 
            "user": user_data,
            "navigationContext": build_navigation_context(role=user_data.get("role"), is_complete=True)
        }
        
    except Exception as e:
        print(f"Firestore Read Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database read failure: {str(e)}")

@router.post("/profile")
async def create_or_update_profile(payload: ProfilePayload, firebase_user: dict = Depends(get_current_user)):
    """Saves profile data and immediately informs the client exactly where to navigate next."""
    uid = firebase_user["uid"]
    email = firebase_user.get("email")
    
    user_data = {
        "uid": uid,
        "email": email,
        "fullName": payload.fullName,
        "phoneNumber": payload.phoneNumber,
        "role": payload.role,
        "campusId": payload.campusId,
        "balance": 0,         
        "completedCount": "0"   
    }
    
    try:
        db = firestore.client()
        db.collection("users").document(uid).set(user_data)
        
        print(f"PERMANENTLY STORED PROFILE: {user_data['fullName']} ({user_data['role']})")
        
        # =====================================================================
        # 🟢 STANDALONE VERIFICATION OTP DISPATCH
        # =====================================================================
        try:
            if email:
                generated_otp = f"{random.randint(100000, 999999)}"
                
                # Cache the OTP code in its own isolated Firestore collection tracking layer
                db.collection("verification_otps").document(email).set({
                    "email": email,
                    "otp": generated_otp,
                    "expiresAt": (datetime.utcnow() + timedelta(minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
                    "used": False
                })
                
                # Deliver the OTP token passkey (outputs directly to terminal console logs)
                EmailTemplates.send_verification_otp(email=email, otp=generated_otp)
                
        except Exception as email_err:
            print(f"⚠️ Non-blocking verification email delivery anomaly: {str(email_err)}")
        # =====================================================================
        
        # 🟢 Match structure so the frontend can intercept route changes instantly post-onboarding
        return {
            "success": True, 
            "user": user_data,
            "navigationContext": build_navigation_context(role=payload.role, is_complete=True)
        }
        
    except Exception as e:
        print(f"Firestore Write Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database write failure: {str(e)}")