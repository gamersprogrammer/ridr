from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from firebase_admin import firestore
import random
from datetime import datetime, timedelta
from utils.email import EmailTemplates
from utils.auth import get_current_user

router = APIRouter(prefix="/api/auth/notifications", tags=["System Auth Notifications"])

# --- Structural Validation Payloads ---
class OtpRequestPayload(BaseModel):
    email: EmailStr

class OtpVerifyPayload(BaseModel):
    email: EmailStr
    otp: str

# =====================================================================
# 🟢 SECURITY ENGINE PASSKEY ENDPOINTS
# =====================================================================
allowed_domains = ["@futo.edu.ng", ".futo.edu.ng", "@gmail.com"]
@router.post("/request-otp")
async def dispatch_verification_otp(payload: OtpRequestPayload):
    """Generates an atomic 6-digit access vector and handles validation delivery."""
    db = firestore.client()
    
    # 🛡️ Institutional Guard Rail Constraints
    if not any(payload.email.endswith(domain) for domain in allowed_domains):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Access Denied. Verification is restricted to valid @futo.edu.ng or @gmail.com accounts."
        )
            
    generated_otp = f"{random.randint(100000, 999999)}"
    expiration_time = datetime.utcnow() + timedelta(minutes=10)
    
    otp_data = {
        "email": payload.email,
        "otp": generated_otp,
        "expiresAt": expiration_time.strftime("%Y-%m-%d %H:%M:%S"),
        "used": False
    }
    
    try:
        db.collection("verification_otps").document(payload.email).set(otp_data)
        
        # Dispatch code passkey (Fires asynchronously to logs or SMTP port configuration)
        EmailTemplates.send_verification_otp(email=payload.email, otp=generated_otp)
        
        return {"success": True, "message": "Secure confirmation passkey dispatched successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to record token data maps: {str(e)}")


@router.post("/verify-otp")
async def process_otp_clearance(payload: OtpVerifyPayload):
    """Validates the input token and permanently flips the user's account status flags to true."""
    db = firestore.client()
    
    try:
        otp_doc_ref = db.collection("verification_otps").document(payload.email)
        otp_snap = otp_doc_ref.get()
        
        if not otp_snap.exists:
            raise HTTPException(status_code=404, detail="No active verification payload found matching this email node.")
            
        otp_context = otp_snap.to_dict()
        
        # Core validation integrity assertions
        if otp_context.get("used") or otp_context.get("otp") != payload.otp:
            raise HTTPException(status_code=401, detail="Invalid, used, or mismatched verification sequence token.")
            
        expiry_dt = datetime.strptime(otp_context["expiresAt"], "%Y-%m-%d %H:%M:%S")
        if datetime.utcnow() > expiry_dt:
            raise HTTPException(status_code=410, detail="Authentication session expired. Request a new token.")
            
        # Burn security token immediately to prevent replay execution exploits
        otp_doc_ref.update({"used": True})
        
        # Look up the passenger profile's document inside your collection database to get their details
        users_query = db.collection("users").where("email", "==", payload.email).limit(1).stream()
        user_uid = None
        user_name = "FUTO Rider" # Fallback name
        
        for u_doc in users_query:
            user_uid = u_doc.id
            user_name = u_doc.to_dict().get("fullName", "FUTO Rider")
            
        if user_uid:
            db.collection("users").document(user_uid).update({"isVerified": True})
            
        # =====================================================================
        # 🟢 TRANSACTION EMAIL TRIGGER: SUCCESSFUL VERIFICATION & ONBOARDING WELCOME
        # =====================================================================
        try:
            # 1. Fire the verified email confirmation template
            EmailTemplates.send_welcome_onboarding(email=payload.email, name=user_name)
            
            # 2. Optional: If your EmailTemplates helper separates welcome from confirmation, 
            # you can explicitly fire a verification success notice here:
            # EmailTemplates.send_email_verified_confirmation(email=payload.email)
            
            print(f"📬 SUCCESS NOTIFICATION DISPATCHED: Onboarding welcome sequence sent to {payload.email}")
        except Exception as email_err:
            print(f"⚠️ Non-blocking verification welcome email delivery anomaly: {str(email_err)}")
        # =====================================================================
            
        return {"success": True, "message": "Institutional identity clearance complete. Profiles unlocked."}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation transaction loop fatal failure: {str(e)}")