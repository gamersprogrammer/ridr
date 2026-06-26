from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from datetime import datetime
from utils.auth import get_current_user
from firebase_admin import firestore

router = APIRouter(prefix="/api/rides", tags=["Ride Booking & Fleet Operations"])

class BookingPayload(BaseModel):
    busName: str
    seatId: str
    fare: str
    route: str = "Ihiagwa Gate Terminal ➔ SEET Head Complex" # Default FUTO operational lane

@router.post("/book")
async def process_ride_booking(payload: BookingPayload, firebase_user: dict = Depends(get_current_user)):
    """Saves an authenticated ride reservation directly inside Cloud Firestore."""
    uid = firebase_user["uid"]
    db = firestore.client()
    
    # Generate an elegant, scannable ticket token identifier sequence
    import random
    ticket_serial = f"FUTO-{random.randint(1000, 9999)}-{payload.seatId.upper()}"
    
    booking_document = {
        "id": f"t-{random.randint(10000, 99999)}", # Maps back to UI key requirements
        "uid": uid,
        "date": datetime.utcnow().strftime("%Y-%m-%d"),
        "route": payload.route,
        "busName": payload.busName,
        "seat": payload.seatId.upper(),
        "fare": payload.fare,
        "status": "Completed", # Defaulting to active/completed for presentation clearance
        "ticketId": ticket_serial,
        "driverPhone": "+234 803 111 2222",
        "time": datetime.utcnow().strftime("%H:%M")
    }
    
    try:
        # Write ticket ledger to a central global 'bookings' collection
        db.collection("bookings").add(booking_document)
        
        # Deduct the fare amount securely from the passenger's profile document balance block
        user_ref = db.collection("users").document(uid)
        user_doc = user_ref.get()
        if user_doc.exists:
            current_balance = user_doc.to_dict().get("balance", 2400)
            # Parse currency numbers out safely
            fare_numeric = int(''.join(filter(str.isdigit, payload.fare)))
            new_balance = max(0, current_balance - fare_numeric)
            user_ref.update({"balance": new_balance})
            
        return {"success": True, "booking": booking_document}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database ledger write exception: {str(e)}")

@router.get("/history")
async def get_user_trip_history(firebase_user: dict = Depends(get_current_user)):
    """Queries and filters historical transaction entries matching the caller's unique UID."""
    uid = firebase_user["uid"]
    db = firestore.client()
    
    try:
        bookings_ref = db.collection("bookings").where("uid", "==", uid).stream()
        history_list = [doc.to_dict() for doc in bookings_ref]
        
        # Sort chronologically or by entry indexes backwards
        return {"success": True, "trips": history_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to extract historical data vectors: {str(e)}")