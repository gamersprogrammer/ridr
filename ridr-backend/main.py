import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import json
import firebase_admin
from firebase_admin import credentials, firestore
from routers.auth_notifications import router as auth_notifications_router
from routers.ai_booking import router as ai_booking_router

# Hydrate system configurations out of the private .env template wrapper
load_dotenv()

# Detect current execution environment baseline
ENV = os.getenv("ENV", "production")

app = FastAPI(
    title="ridR Command Core Engine",
    description="Asynchronous processing matrix managing Web3 verification streams and automated AI routing logs.",
    version="1.0.0"
)

# ==========================================
# 🛡️ SECURE HYBRID FIREBASE INITIALIZATION
# ==========================================
try:
    # 🟢 Pattern A: Production Env String Lookup (Avoids committing raw JSON files to git)
    firebase_env_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
    
    if firebase_env_json:
        service_account_info = json.loads(firebase_env_json)
        cred = credentials.Certificate(service_account_info)
        firebase_admin.initialize_app(cred)
        print("🚀 Firebase Admin SDK initialized via environment JSON string maps!")
    
    # 🏢 Pattern B: Local Filesystem Fallback (For seamless offline local development)
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        service_account_path = os.path.join(base_dir, "secrets", "firebase-admin.json")
        
        if os.path.exists(service_account_path):
            cred = credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred)
            print("🚀 Firebase Admin SDK initialized via local secrets file path.")
        else:
            raise FileNotFoundError("No explicit Firebase environment strings or local secret paths resolved.")
            
except Exception as e:
    print(f"❌ Failed to boot Firebase Admin SDK: {str(e)}")

app.state.db = firestore.client()

# ==========================================
# 🌐 DYNAMIC CORS PRODUCTION MATRIX Handshake
# ==========================================
# Allows clean handshakes with local Vite paths or your live Vercel testing nodes
allowed_origins = [
    "http://localhost:5173", 
    "http://127.0.0.1:5173",
    "ridr-test.vercel.app"
]

production_frontend = os.getenv("FRONTEND_URL")
if production_frontend:
    allowed_origins.append(production_frontend)
else:
    # 💡 Fallback wildcard allows immediate public alpha-testing clearance 
    # if you haven't provisioned your explicit Vercel domain yet.
    if ENV == "production":
        allowed_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins, 
    allow_credentials=True if "*" not in allowed_origins else False, # Strict cookie safety assertion
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the modular workspace routing nodes
from routers import payment, chat, users, rides
app.include_router(payment.router)
app.include_router(chat.router)
app.include_router(users.router)
app.include_router(rides.router)
app.include_router(auth_notifications_router)
# 2. Register the router into your core FastAPI app instance instance layer
app.include_router(ai_booking_router)

@app.get("/")
async def system_health_status():
    return {"status": "operational", "node": "ridr-backend-core", "sync": True, "environment": ENV}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    # 🟢 Deactivate costly runtime watchers (reload) when running inside live production nodes
    should_reload = True if ENV == "development" else False
    
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=should_reload)