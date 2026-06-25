from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import asyncio
# On-chain Solana communication drivers
from solana.rpc.async_api import AsyncClient
from solders.signature import Signature

router = APIRouter(prefix="/api/payment", tags=["Solana Payment Rails"])

class PaymentVerificationPayload(BaseModel):
    transactionSignature: str
    expectedAmountLamports: int

@router.post("/verify")
async def verify_solana_payment(payload: PaymentVerificationPayload):
    print(f"🟢 Incoming RPC check for signature: {payload.transactionSignature}")
    
    try:
        # 1. Cryptographic validation: Verify base58 compliance format
        try:
            Signature.from_string(payload.transactionSignature)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid Base58 Solana signature format structure.")

        # 2. Establish connection to the Devnet validator cluster
        async with AsyncClient("https://api.devnet.solana.com") as client:
            response = await client.get_signature_statuses([payload.transactionSignature])
            
            # Print response structure directly to your terminal for development visibility
            print(f"💡 RPC RESPONSE TYPE DETECTED: {type(response)}")

            # 🟢 PATH A: Handle Dictionary Responses (Your current version environment)
            if isinstance(response, dict):
                result = response.get("result", {})
                value_list = result.get("value", [])
                
                if not value_list or value_list[0] is None:
                    raise HTTPException(
                        status_code=404, 
                        detail="Transaction signature not found on-chain. Still propagating across clusters."
                    )
                
                status_info = value_list[0]
                
                # Verify smart contract execution health status flags
                if status_info.get("err") is not None:
                    raise HTTPException(status_code=400, detail=f"On-chain transaction execution failed: {status_info['err']}")
                
                # Extract the status string (e.g., 'finalized', 'confirmed')
                confirmation_status = str(status_info.get("confirmationStatus", "processing")).lower()
                
            # 🔵 PATH B: Fallback handle for High-Level Object Wrapper schemas
            else:
                if not response or not response.value or response.value[0] is None:
                    raise HTTPException(status_code=404, detail="Transaction signature not found on-chain.")
                
                status_info = response.value[0]
                if status_info.err is not None:
                    raise HTTPException(status_code=400, detail=f"On-chain transaction execution failed: {status_info.err}")
                
                confirmation_status = str(status_info.confirmation_status).split('.')[-1].lower()

            # 3. Consolidate payload response formatting back to React
            return {
                "success": True,
                "status": "verified" if confirmation_status in ["confirmed", "finalized"] else "processing",
                "confirmation": confirmation_status,
                "signature": payload.transactionSignature
            }

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"❌ CRITICAL WEB3 EXCEPTION LAYER: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Solana RPC Node Error: {str(e)}")