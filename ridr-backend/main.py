import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import firebase_admin
from firebase_admin import credentials


# Hydrate system configurations out of the private .env template wrapper
load_dotenv()

app = FastAPI(
    title="ridR Command Core Engine",
    description="Asynchronous processing matrix managing Web3 verification streams and automated AI routing logs.",
    version="1.0.0"
)

try:
    # Dynamically locate the JSON file inside your local secrets folder
    base_dir = os.path.dirname(os.path.abspath(__file__))
    service_account_path = os.path.join(base_dir, "secrets", "firebase-admin.json")
    
    # Authenticate the Admin instance with Google servers
    cred = credentials.Certificate(service_account_path)
    firebase_admin.initialize_app(cred)
    print("🚀 Firebase Admin SDK initialized seamlessly!")
    
except Exception as e:
    print(f"❌ Failed to boot Firebase Admin SDK: {str(e)}")

# Wire up defensive CORS boundaries allowing clean handshakes with your local Vite proxy pipeline
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the modular workspace routing nodes
from routers import payment, chat, users, rides
app.include_router(payment.router)
app.include_router(chat.router)
app.include_router(users.router)
app.include_router(rides.router)

@app.get("/")
async def system_health_status():
    return {"status": "operational", "node": "ridr-backend-core", "sync": True}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    # Boot the async thread worker engine to start listening for transactions
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)