import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Hydrate system configurations out of the private .env template wrapper
load_dotenv()

app = FastAPI(
    title="ridR Command Core Engine",
    description="Asynchronous processing matrix managing Web3 verification streams and automated AI routing logs.",
    version="1.0.0"
)

# Wire up defensive CORS boundaries allowing clean handshakes with your local Vite proxy pipeline
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the modular workspace routing nodes
from routers import payment, chat
app.include_router(payment.router)
app.include_router(chat.router)

@app.get("/")
async def system_health_status():
    return {"status": "operational", "node": "ridr-backend-core", "sync": True}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    # Boot the async thread worker engine to start listening for transactions
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)