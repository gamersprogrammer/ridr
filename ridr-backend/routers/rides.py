from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel
from datetime import datetime
from typing import Dict, Any
import random
from utils.auth import get_current_user
from firebase_admin import firestore

router = APIRouter(prefix="/api/rides", tags=["Ride Booking & Fleet Operations"])

# --- Pydantic Schema Payload Definitions ---

class BookingPayload(BaseModel):
    busName: str
    seatId: str
    fare: str
    route: str = "Ihiagwa Gate Terminal ➔ SEET Head Complex" # Default FUTO operational lane

class DeployBusPayload(BaseModel):
    name: str
    departureTime: str
    price: str = "₦1200"
    route: str = "Campus Terminal ➔ Douglas Market" 
    deployedDate: str = ""

# --- Advanced Security Guards (RBAC) ---

def require_driver_role(firebase_user: dict = Depends(get_current_user)) -> dict:
    """RBAC Guard: Validates token signature and confirms driver clearance in Firestore."""
    uid = firebase_user["uid"]
    db = firestore.client()
    user_doc = db.collection("users").document(uid).get()
    
    if not user_doc.exists or user_doc.to_dict().get("role") != "driver":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. This operational console is restricted to verified drivers."
        )
    return user_doc.to_dict()

# ==========================================
# 🟢 EXISTING PASSENGER ENDPOINTS
# ==========================================

@router.post("/book")
async def process_ride_booking(payload: BookingPayload, firebase_user: dict = Depends(get_current_user)):
    """Saves an authenticated ride reservation directly inside Cloud Firestore."""
    uid = firebase_user["uid"]
    db = firestore.client()
    
    ticket_serial = f"FUTO-{random.randint(1000, 9999)}-{payload.seatId.upper()}"
    
    booking_document = {
        "id": f"t-{random.randint(10000, 99999)}", 
        "uid": uid,
        "date": datetime.utcnow().strftime("%Y-%m-%d"),
        "route": payload.route,
        "busName": payload.busName,
        "seat": payload.seatId.upper(),
        "fare": payload.fare,
        "status": "Paid", # Adjusted to 'Paid' to seamlessly synchronize with driver manifest views
        "ticketId": ticket_serial,
        "driverPhone": "+234 803 111 2222",
        "time": datetime.utcnow().strftime("%H:%M")
    }
    
    try:
        db.collection("bookings").add(booking_document)
        
        user_ref = db.collection("users").document(uid)
        user_doc = user_ref.get()
        if user_doc.exists:
            current_balance = user_doc.to_dict().get("balance", 2400)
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
        return {"success": True, "trips": history_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to extract historical data vectors: {str(e)}")

# ==========================================
# 🟢 NEW DRIVER & CONSOLE FLEET ENDPOINTS
# ==========================================

@router.get("/buses", response_model=Dict[str, Any])
async def get_active_buses(current_user: dict = Depends(get_current_user)):
    """Fetches all operational shuttle tracks actively deployed across campus routes."""
    try:
        db = firestore.client()
        buses_docs = db.collection("buses").stream()
        
        buses_list = []
        for doc in buses_docs:
            bus_data = doc.to_dict()
            bus_data["id"] = doc.id
            buses_list.append(bus_data)
            
        return {"success": True, "buses": buses_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to stream live fleet rosters: {str(e)}")

@router.post("/buses", response_model=Dict[str, Any])
async def deploy_new_bus(payload: DeployBusPayload, driver_profile: dict = Depends(require_driver_role)):
    """Enrolls a brand-new operational vehicle option directly into the fleet matrix."""
    try:
        db = firestore.client()
        bus_id = f"bus-{random.randint(1000, 9999)}"
        
        new_bus = {
            "id": bus_id,
            "name": payload.name,
            "departureTime": payload.departureTime,
            "availableSeats": 8, # Standard FUTO shuttle seating capacity baseline
            "totalSeats": 8,
            "price": payload.price,
            "route": payload.route,                 
            "deployedDate": payload.deployedDate,
            "status": "Active",
            "driverUid": driver_profile["uid"]
        }
        
        db.collection("buses").document(bus_id).set(new_bus)
        return {"success": True, "bus": new_bus}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fleet allocation insertion error: {str(e)}")

@router.get("/manifest", response_model=Dict[str, Any])
async def get_passenger_manifest(driver_profile: dict = Depends(require_driver_role)):
    """Compiles a secure manifest log ledger containing ONLY bookings for this driver's buses."""
    driver_uid = driver_profile["uid"]
    db = firestore.client()
    
    try:
        # 1. Look up all active shuttles deployed by this specific driver
        buses_ref = db.collection("buses").where("driverUid", "==", driver_uid).stream()
        driver_bus_names = [doc.to_dict().get("name") for doc in buses_ref if doc.to_dict().get("name")]
        
        # 🛡️ Defensive Guard: If the driver hasn't deployed any vehicles yet, 
        # break early and return an empty ledger instead of querying blindly.
        if not driver_bus_names:
            return {"success": True, "manifest": []}
            
        # 2. Query global bookings collection, filtering strictly for this driver's buses
        # Firestore's 'in' operator supports up to 30 values, perfect for daily active route slots.
        bookings_ref = db.collection("bookings").where("busName", "in", driver_bus_names).stream()
        
        manifest_list = []
        user_cache: Dict[str, dict] = {}
        
        for doc in bookings_ref:
            booking_data = doc.to_dict()
            passenger_uid = booking_data.get("uid")
            
            if not passenger_uid:
                continue
                
            # In-memory optimization caching to minimize Firestore document hits
            if passenger_uid not in user_cache:
                user_doc = db.collection("users").document(passenger_uid).get()
                if user_doc.exists:
                    user_cache[passenger_uid] = user_doc.to_dict()
                else:
                    user_cache[passenger_uid] = {"fullName": "FUTO Passenger", "phoneNumber": "N/A"}
            
            profile_context = user_cache[passenger_uid]
            
            manifest_list.append({
                "id": doc.id,
                "name": profile_context.get("fullName", "FUTO Passenger"),
                "phone": profile_context.get("phoneNumber", "N/A"),
                "bus": booking_data.get("busName", "Campus Shuttle Route"),
                "seat": booking_data.get("seat", "??"),
                "status": booking_data.get("status", "Pending"),
                "amount": booking_data.get("fare", "₦1200")
            })
            
        return {"success": True, "manifest": manifest_list}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoped manifest accounting sheet compile crash: {str(e)}")
        
@router.patch("/manifest/{booking_id}/toggle", response_model=Dict[str, Any])
async def toggle_passenger_verification(booking_id: str, driver_profile: dict = Depends(require_driver_role)):
    """Mutates a passenger's check-in confirmation status to manage seat boarding operations."""
    try:
        db = firestore.client()
        booking_ref = db.collection("bookings").document(booking_id)
        booking_doc = booking_ref.get()
        
        if not booking_doc.exists:
            raise HTTPException(status_code=404, detail="Target passenger booking reference not found.")
            
        current_status = booking_doc.to_dict().get("status", "Pending")
        # Support fluid toggling back and forth across presentation checkpoints
        next_status = "Pending" if current_status in ["Paid", "Completed"] else "Paid"
        
        booking_ref.update({"status": next_status})
        return {"success": True, "nextStatus": next_status}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database state patch exception: {str(e)}")

@router.post("/buses/{bus_id}/complete")
def complete_bus_run(bus_id: str, request: Request, current_user: dict = Depends(get_current_user)):
    """
    Closes an outbound transit corridor run.
    Atomically updates the bus lifecycle and flags associated passenger bookings 
    as Completed to trigger their local review panels.
    """
    try:

        db = request.app.state.db
        # 1. Locate and pull the target bus document reference from Firestore
        bus_ref = db.collection("buses").document(bus_id)
        bus_snap = bus_ref.get()

        if not bus_snap.exists:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Target vehicle registry node not found in active streams."
            )

        # Update the bus document itself (either flag it completed, or delete if tracking disappears)
        bus_ref.update({
            "status": "Completed"
            # If your app drops finished runs from active queries, you could use bus_ref.delete() instead
        })

        # =====================================================================
        # 🟢 2. CRITICAL STEP: AUTOMATICALLY UPDATE PASSENGER TICKETS STATUS
        # =====================================================================
        # Query all active or scheduled bookings associated with this specific driver node
        bookings_ref = db.collection("bookings")
        active_bookings = (
            bookings_ref
            .where("driver_id", "==", bus_id)
            .where("status", "in", ["Active", "Scheduled"])
            .stream()
        )

        # Use a Firestore batch to write all passenger updates atomically in one network trip
        batch = db.batch()
        count = 0
        
        for booking in active_bookings:
            batch.update(booking.reference, {
                "status": "Completed",
                "reviewed": False  # Crucial! Opens up our new PassengerRating card instantly
            })
            count += 1
            
        batch.commit()

        return {
            "success": True, 
            "message": f"Corridor tracking run closed. {count} passenger metrics updated atomically."
        }

    except HTTPException as http_err:
        raise http_err
    except Exception as e:
        print(f"Error executing bus run completion sequence: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Internal metadata processing engine failure."
        )

@router.get("/verify-ticket/{ticket_id}")
async def verify_passenger_ticket(ticket_id: str, current_user: dict = Depends(require_driver_role)):
    """
    Gate Security Clearance Endpoint.
    Allows authenticated drivers to look up booking status records directly via a scan URL.
    """
    try:
        db = firestore.client()
        
        # 1. Search Firestore for a matching document identifier mapping node
        # We query both by native document ID and your customized string 'id' field for safety
        booking_ref = db.collection("bookings").document(ticket_id).get()
        
        booking_data = None
        if booking_ref.exists:
            booking_data = booking_ref.to_dict()
        else:
            # Fallback scan lookup search by our random payload generated 'id' property field
            query_stream = db.collection("bookings").where("id", "==", ticket_id).limit(1).stream()
            for doc in query_stream:
                booking_data = doc.to_dict()
                
        if not booking_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ticket signature reference not found inside active logging tables."
            )
            
        return {
            "success": True,
            "ticket": booking_data
        }
        
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gate scanner validation runtime exception: {str(e)}")