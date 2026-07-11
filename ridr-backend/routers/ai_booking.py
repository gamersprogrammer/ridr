from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from google import genai
from google.genai import types
from utils.auth import get_current_user
from firebase_admin import firestore
import json
import os

router = APIRouter(prefix="/api/ai", tags=["AI Predictive Operations"])

class IntentRequest(BaseModel):
    user_prompt: Optional[str] = ""
    current_time: str
    location_context: Optional[str] = "Campus Terminal"

@router.post("/predict-ride")
async def predict_passenger_ride(payload: IntentRequest, firebase_user: dict = Depends(get_current_user)):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini configuration missing.")
        
    uid = firebase_user["uid"]
    db = firestore.client()
    
    try:
        # 1. Fetch available off-campus active fleet assets
        buses_ref = db.collection("buses").where("status", "==", "Active").stream()
        off_campus_buses = []
        off_campus_keywords = ["ihiagwa", "gate", "lodge", "nekede", "eziobodo", "obinze", "town"]
        
        # Track active rosters and computed real-time layouts
        bus_seat_maps = {}
        
        # Define baseline map schema IDs matching your frontend logic
        base_grid_ids = ['bs1', 'bs2', 'bs3', 'bs4', 'bs5', 'bs6', 'bs7', 'bs8']

        for doc in buses_ref:
            bus_data = doc.to_dict()
            bus_name = bus_data.get("name")
            route_str = bus_data.get("route", "").lower()
            
            if any(keyword in route_str for keyword in off_campus_keywords):
                # 🟢 DYNAMIC MANIFEST COMPUTATION: Query active bookings for this vehicle
                booked_ref = db.collection("bookings").where("busName", "==", bus_name).stream()
                occupied_seat_ids = set()
                for b_doc in booked_ref:
                    b_data = b_doc.to_dict()
                    if b_data.get("seat"):
                        occupied_seat_ids.add(str(b_data.get("seat")).lower().strip())
                
                # Reconstruct your exact frontend dynamicSeats map model for Gemini and the UI
                computed_seats = [{"id": "driver", "status": "occupied"}]
                available_for_ai = []
                
                for seat_id in base_grid_ids:
                    is_full = seat_id in occupied_seat_ids
                    status_str = "occupied" if is_full else "available"
                    
                    computed_seats.append({"id": seat_id, "status": status_str})
                    if not is_full:
                        available_for_ai.append(seat_id.upper())

                bus_seat_maps[bus_name] = computed_seats
                
                off_campus_buses.append({
                    "busName": bus_name,
                    "route": bus_data.get("route"),
                    "fare": bus_data.get("price") or "1200",
                    "departureTime": bus_data.get("departureTime") or "--:--",
                    "available_seats_for_booking": available_for_ai
                })

        # 2. Extract recent habits from the bookings collection
        bookings_ref = (
            db.collection("bookings")
            .where("uid", "==", uid)
            .order_by("date", direction=firestore.Query.DESCENDING) 
            .limit(5)
            .stream()
        )
        
        passenger_habits = []
        for doc in bookings_ref:
            b_data = doc.to_dict()
            passenger_habits.append({
                "route": b_data.get("route"),
                "busName": b_data.get("busName")
            })

        # 3. Request structural context inference
        system_prompt = f"""
        You are the off-campus predictive logistics agent for the ridR network.
        Analyze passenger patterns, select the absolute best bus, and write a prompt asking the user to pick an available seat position.
        
        Passenger's Past Bookings:
        {json.dumps(passenger_habits)}
        
        Available Off-Campus Shuttles (With Live Available Seat Arrays):
        {json.dumps(off_campus_buses)}
        
        Current Parameters:
        - Current Time: {payload.current_time}
        - Current Station: {payload.location_context}
        - Passenger Text Statement: "{payload.user_prompt}"
        
        Rules:
        1. Select a valid vehicle option from the roster.
        2. In the "seat_prompt" field, write a short message asking the user to select one of its active available seat numbers.
        """

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=system_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema={
                    "type": "OBJECT",
                    "properties": {
                        "intent_summary": {"type": "STRING"},
                        "matched_route": {"type": "STRING"},
                        "target_bus_name": {"type": "STRING"},
                        "estimated_fare": {"type": "STRING"},
                        "confidence_score": {"type": "STRING", "enum": ["high", "medium", "low"]},
                        "reasoning": {"type": "STRING"},
                        "seat_prompt": {"type": "STRING"}
                    },
                    "required": ["intent_summary", "matched_route", "target_bus_name", "estimated_fare", "confidence_score", "reasoning", "seat_prompt"]
                }
            )
        )
        
        prediction = json.loads(response.text)
        target_bus = prediction.get("target_bus_name")
        
        return {
            "success": True, 
            "prediction": prediction,
            "seats": bus_seat_maps.get(target_bus, [])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Predictive engine fault: {str(e)}")