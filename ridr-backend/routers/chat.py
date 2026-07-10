from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Any
import os
from datetime import datetime
from utils.auth import get_current_user
from firebase_admin import firestore
from utils.email import EmailTemplates, send_transactional_email, compile_template

# Unified Google Gen AI SDK
from google import genai
from google.genai import types
import json

router = APIRouter(prefix="/api/chat", tags=["Unified Communication Console"])

# --- Structural Schema Layouts ---
class MessageResponse(BaseModel):
    id: str
    senderName: str
    senderRole: str
    text: str
    timestamp: str
    isMe: bool

class NewMessagePayload(BaseModel):
    text: str

# ==========================================
# 🟢 OPTIMIZED REST FALLBACK ENDPOINTS
# ==========================================

@router.get("/messages", response_model=List[MessageResponse])
async def get_all_messages(firebase_user: dict = Depends(get_current_user)):
    """REST Fallback: Streams the entire chat thread from Firestore chronologically."""
    current_uid = firebase_user["uid"]
    try:
        db = firestore.client()
        docs = db.collection("chat_messages").order_by("createdAt", direction=firestore.Query.ASCENDING).stream()
        
        compiled_history = []
        for doc in docs:
            data = doc.to_dict()
            created_at = data.get("createdAt")
            
            # Format datetime object from Firestore to string pattern cleanly
            timestamp_str = created_at.strftime("%H:%M") if created_at else "Recent"
            
            compiled_history.append(
                MessageResponse(
                    id=doc.id,
                    senderName=data.get("senderName", "Anonymous Operator"),
                    senderRole=data.get("senderRole", "Driver"),
                    text=data.get("text", ""),
                    timestamp=timestamp_str,
                    isMe=data.get("senderUid") == current_uid
                )
            )
        return compiled_history
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch chat logs: {str(e)}")


@router.post("/messages", response_model=Dict[str, Any])
async def broadcast_message(payload: NewMessagePayload, firebase_user: dict = Depends(get_current_user)):
    """REST Fallback: Appends a text string directly to Firestore and alerts drivers if sent by an Admin."""
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Message body cannot be empty.")
    
    uid = firebase_user["uid"]
    try:
        db = firestore.client()
        
        # Look up sender's operational name from users collection
        user_doc = db.collection("users").document(uid).get()
        user_data = user_doc.to_dict() if user_doc.exists else {}
        
        sender_role = user_data.get("role", "passenger")
        display_role = "Active Driver" if sender_role == "driver" else "Admin Console"
        sender_name = user_data.get("fullName", "Console Operator")
        
        msg_data = {
            "senderUid": uid,
            "senderName": sender_name,
            "senderRole": display_role,
            "text": payload.text.strip(),
            "createdAt": firestore.firestore.SERVER_TIMESTAMP
        }
        
        doc_ref = db.collection("chat_messages").add(msg_data)
        
        # =====================================================================
        # 🟢 TRANSACTION EMAIL TRIGGER: Driver Alert on Admin/Passenger Dispatch Messages
        # =====================================================================
        if sender_role != "driver":
            try:
                # Retrieve all drivers with an active email address parameter
                drivers_query = db.collection("users").where("role", "==", "driver").stream()
                driver_emails = [
                    d.to_dict().get("email") for d in drivers_query if d.to_dict().get("email")
                ]
                
                if driver_emails:
                    email_html = f"""
                    <h2 style="margin-top:0; font-size:18px; font-weight:700; color:#0f172a;">New Message on Console Channel</h2>
                    <p>Attention Driver, an administrative update or urgent notice has been posted to the unified channel feed:</p>
                    <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px; margin:20px 0; font-size:13px; font-style:italic; color:#334155;">
                        <strong>{sender_name} ({display_role}):</strong> "{payload.text.strip()}"
                    </div>
                    <p>Please review the notification log terminal once your shuttle is safely parked at a terminal gate cluster.</p>
                    """
                    
                    # Distribute notice to all driver emails found across collection nodes
                    for email in driver_emails:
                        send_transactional_email(
                            to_email=email,
                            subject=f"⚠️ New Dispatch Notice from {sender_name}",
                            body_html=compile_template(email_html)
                        )
            except Exception as mail_err:
                print(f"⚠️ Non-blocking driver chat alert notification exception: {str(mail_err)}")
        # =====================================================================

        return {"success": True, "id": doc_ref[1].id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database transmission breakdown: {str(e)}")


# ==========================================
# 🟢 LIVE RE-WIRED GEMINI LOG ANALYSIS EDGE
# ==========================================

@router.post("/analyze-logs")
async def analyze_active_logs(firebase_user: dict = Depends(get_current_user)):
    """Queries live Firestore chat logs and pipes them directly to the Gemini analysis engine."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API Key missing in server configuration.")

    try:
        db = firestore.client()
        
        # 1. Fetch the latest 50 logs using a descending query limit to manage processing costs
        messages_query = db.collection("chat_messages") \
                           .order_by("createdAt", direction=firestore.Query.DESCENDING) \
                           .limit(50) \
                           .stream()
        
        raw_messages = []
        for doc in messages_query:
            m_data = doc.to_dict()
            created_at = m_data.get("createdAt")
            timestamp_str = created_at.strftime("%H:%M") if isinstance(created_at, datetime) else "Recent"
            
            raw_messages.append({
                "timestamp": timestamp_str,
                "senderName": m_data.get("senderName", "Operator"),
                "senderRole": m_data.get("senderRole", "Staff"),
                "text": m_data.get("text", "")
            })
        
        # 🛡️ Defensive Guard: If there are zero messages in the system, exit early with a low-severity summary
        if not raw_messages:
            return {
                "success": True,
                "data": {
                    "severity": "low",
                    "summary": "No communications recorded on the active logging network channels yet.",
                    "recommended_action": "Maintain routine system observation monitors."
                }
            }

        # 2. Reverse the array list to establish chronological order (oldest to newest) for Gemini's prompt flow
        raw_messages.reverse()

        # 3. Format the data into an explicit analytical text string
        formatted_history = "\n".join([
            f"[{m['timestamp']}] {m['senderName']} ({m['senderRole']}): {m['text']}"
            for m in raw_messages
        ])

        # 4. Dispatch payload matrices to Google Vertex/GenAI Core systems
        client = genai.Client(api_key=api_key)

        system_prompt = f"""
        You are the central transit logistics AI coordinator for the ridR network at FUTO campus.
        Analyze the following real-time driver communication logs. Critically look for constraints, passenger queues, breakdowns, bottlenecks, weather disruptions, or route bypass events.
        Classify the current overall fleet operational severity status strictly as 'low', 'medium', or 'high'.
        
        Active Live Driver Feed Logs:
        {formatted_history}
        """

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=system_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema={
                    "type": "OBJECT",
                    "properties": {
                        "severity": {"type": "STRING", "enum": ["low", "medium", "high"]},
                        "summary": {"type": "STRING"},
                        "recommended_action": {"type": "STRING"}
                    },
                    "required": ["severity", "summary", "recommended_action"]
                }
            )
        )
        
        structured_data = json.loads(response.text)
        return {"success": True, "data": structured_data}

    except Exception as e:
        print(f"Critical AI Pipeline Crash Log: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gemini Engine Pipeline Fault: {str(e)}")