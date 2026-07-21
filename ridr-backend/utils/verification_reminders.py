from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from firebase_admin import firestore
from utils.auth import require_admin_role  # Or secure it via a cron secret key
# Assuming you have an EmailTemplates utility ready
# from utils.email import EmailTemplates 

router = APIRouter()

@router.post("/tasks/send-verification-reminders")
async def trigger_verification_reminders(background_tasks: BackgroundTasks):
    """
    Scans for users who registered exactly 3 days ago but have not verified their email,
    then dispatches an automated email nudge via background worker threads.
    """
    db = firestore.client()
    
    # Calculate our 3-day stale threshold target envelope
    now = datetime.now(timezone.utc)
    three_days_ago_start = (now - timedelta(days=3)).replace(hour=0, minute=0, second=0, microsecond=0)
    three_days_ago_end = three_days_ago_start + timedelta(days=1)
    
    try:
        # Query for users who registered within the 24-hour window 3 days ago and are unverified
        unverified_users_query = (
            db.collection("users")
            .where("emailVerified", "==", False)
            .where("createdAt", ">=", three_days_ago_start)
            .where("createdAt", "<", three_days_ago_end)
            .stream()
        )
        
        sent_count = 0
        
        for doc in unverified_users_query:
            user_data = doc.to_dict()
            user_email = user_data.get("email")
            full_name = user_data.get("fullName", "FUTO Commuter")
            
            if not user_email:
                continue
                
            # Add email dispatch to FastAPI's background tasks so the API returns instantly
            background_tasks.add_task(
                send_reminder_email,
                email=user_email,
                name=full_name
            )
            
            # Optional: Flag the document in Firestore to prevent double reminders if run twice
            doc.reference.update({"verificationReminderSent": True})
            sent_count += 1
            
        return {"success": True, "reminders_queued": sent_count}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Verification reminder automated task failed: {str(e)}")

def send_reminder_email(email: str, name: str):
    """Worker function executing out-of-thread to dispatch reminder emails via Gmail SMTP."""
    try:
        success = EmailTemplates.send_verification_nudge(email=email, name=name)
        if success:
            print(f"Verification reminder automation sent to {email}")
        else:
            print(f"SMTP failed to dispatch verification reminder to {email}")
    except Exception as err:
        print(f"Failed to dispatch automated email to {email}: {str(err)}")