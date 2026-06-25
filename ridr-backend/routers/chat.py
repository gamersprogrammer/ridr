from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import time
import os
# Unified Google Gen AI SDK
from google import genai
from google.genai import types
import json

router = APIRouter(prefix="/api/chat", tags=["Unified Communication Console"])

# 1. Structural Schema Layouts
class MessageModel(BaseModel):
    id: str
    senderName: str
    senderRole: str
    text: str
    timestamp: str
    isMe: bool

class NewMessagePayload(BaseModel):
    text: str

# 2. Shared In-Memory Database (Both endpoints read/write here)
DB_MESSAGES: List[MessageModel] = [
    MessageModel(id="1", senderName="Driver Oche", senderRole="Coach 01", text="Heavy traffic build-up near the FUTO Bank Road intersection. Advise Coach 02 to take the bypass detour.", timestamp="17:02", isMe=False),
    MessageModel(id="2", senderName="Driver Ibrahim", senderRole="Coach 03", text="Roger that, heading toward SEET via the engineering link instead.", timestamp="17:05", isMe=False),
    MessageModel(id="3", senderName="Martin Septimus", senderRole="Admin / Dispatch", text="Excellent coordination. Coach 02, please confirm your current position slot.", timestamp="17:08", isMe=True),
    MessageModel(id="4", senderName="Driver Chinedu", senderRole="Coach 02", text="Just cleared Ihiagwa Gate Terminal. Completely filled with 8 passengers.", timestamp="17:10", isMe=False),
]

# 3. Endpoint A: Fetch Message Feed History
@router.get("/messages", response_model=List[MessageModel])
async def get_all_messages():
    return DB_MESSAGES

# 4. Endpoint B: Post New Transmission Text strings
@router.post("/messages", response_model=MessageModel)
async def broadcast_message(payload: NewMessagePayload):
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Message body cannot be empty.")
    
    new_message = MessageModel(
        id=f"msg-{int(time.time() * 1000)}",
        senderName="Martin Septimus",
        senderRole="Admin / Dispatch",
        text=payload.text.strip(),
        timestamp=time.strftime("%H:%M"),
        isMe=True
    )
    
    DB_MESSAGES.append(new_message)
    return new_message

# 5. Endpoint C: Securely Ask Gemini to Analyze DB_MESSAGES
@router.post("/analyze-logs")
async def analyze_active_logs():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API Key missing in server configuration.")

    client = genai.Client(api_key=api_key)

    formatted_history = "\n".join([
        f"[{m.timestamp}] {m.senderName} ({m.senderRole}): {m.text}"
        for m in DB_MESSAGES
    ])

    system_prompt = f"""
    You are the central transit logistics AI coordinator for ridR at FUTO.
    Analyze the following real-time driver chat logs. Detect any delays, route diversions, traffic bottlenecks, weather hazards, or passenger backlogs.
    Classify the current overall fleet operational severity status strictly as 'low', 'medium', or 'high'.
    
    Active Driver Feed:
    {formatted_history}
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=system_prompt,
            config=types.GenerateContentConfig(
                # 🟢 Force the model to emit clean JSON instead of markdown strings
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
        
        # Parse the raw text string into a clean Python dictionary object
        structured_data = json.loads(response.text)
        
        return {
            "success": True,
            "data": structured_data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini Engine Pipeline Fault: {str(e)}")