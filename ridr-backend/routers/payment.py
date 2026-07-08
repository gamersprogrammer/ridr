from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
import os
import json
from solana.rpc.async_api import AsyncClient
from solders.signature import Signature
from firebase_admin import firestore

router = APIRouter(prefix="/api/payment", tags=["Solana Payment Rails"])

# 🛡️ Central platform wallet that collects passenger Solana funds
PLATFORM_VAULT_WALLET = os.getenv("SOLANA_VAULT_ADDRESS", "YourCentralVaultWalletAddressHere")
# Dynamic mock conversion scale: 1 SOL = 230,000 NGN (calculated in base Kobo units to prevent float drifting)
SOL_TO_NGN_COBO_RATE = 23000000 

class PaymentVerificationPayload(BaseModel):
    transactionSignature: str
    expectedAmountLamports: int
    driverId: str # Essential to map who receives the local NGN credit!
    bookingId: str

@router.post("/verify")
async def verify_solana_payment(payload: PaymentVerificationPayload):
    print(f"🟢 Incoming Cryptographic Settlement Check: {payload.transactionSignature}")
    
    # 1. Cryptographic Structure Validation
    try:
        Signature.from_string(payload.transactionSignature)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Base58 Solana signature format structure.")

    # Initialize Firestore client
    db = firestore.client()

    # =====================================================================
    # 0. 🛡️ DOUBLE-SPEND INTERCEPTOR GATE (Crucial for Hackathons)
    # =====================================================================
    # Check if this exact blockchain transaction signature signature has already been used
    past_tx_ref = db.collection("transactions").document(payload.transactionSignature).get()
    if past_tx_ref.exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Fraud Rejection: This transaction signature has already been claimed and settled."
        )

    try:
        # 2. Establish connection to the Devnet validator cluster
        async with AsyncClient("https://api.devnet.solana.com") as client:
            # Fetch absolute on-chain details including balances and message logs
            tx_response = await client.get_transaction(
                Signature.from_string(payload.transactionSignature),
                max_supported_transaction_version=0
            )
            
            if not tx_response or tx_response.value is None:
                raise HTTPException(
                    status_code=404, 
                    detail="Transaction signature not found on-chain. Still propagating across clusters."
                )
            
            # Extract underlying data blocks regardless of SDK return variation wrapper
            tx_data = tx_response.value.transaction
            meta = tx_response.value.transaction.meta
            
            # Resolve accounts involved in this transaction
            account_keys = [str(key) for key in tx_data.transaction.message.account_keys]
            
            # SECURITY FILTER A: Ensure your platform wallet is actually a part of this transaction
            if PLATFORM_VAULT_WALLET not in account_keys:
                raise HTTPException(
                    status_code=400,
                    detail="Fraud Interception: This transaction does not interact with the ridR platform vault."
                )
                
            vault_index = account_keys.index(PLATFORM_VAULT_WALLET)
            
            # SECURITY FILTER B: Calculate net lamport change for the vault
            pre_balance = meta.pre_balances[vault_index]
            post_balance = meta.post_balances[vault_index]
            actual_received_lamports = post_balance - pre_balance
            
            if actual_received_lamports < payload.expectedAmountLamports:
                raise HTTPException(
                    status_code=422,
                    detail=f"Slippage/Value Mismatch. Expected {payload.expectedAmountLamports} lamports, got {actual_received_lamports}."
                )

            # 3. Secure Verification Confirmation State
            if hasattr(tx_response.value, 'confirmation_status'):
                commitment = str(tx_response.value.confirmation_status).split('.')[-1].lower()
            else:
                commitment = "finalized"

            # 4. Convert On-Chain Lamports to Local Naira Balances
            sol_received = actual_received_lamports / 1_000_000_000
            naira_credit = (sol_received * SOL_TO_NGN_COBO_RATE) / 100
            
            # =====================================================================
            # 5. Database Matrix Layer: Credit Driver Ledger & Log Audit Receipt
            # =====================================================================
            # A. Update/Initialize Driver Balances
            driver_user_ref = db.collection("users").document(payload.driverId)
            driver_user_ref.set({
                "driver_balance_ngn": firestore.Increment(naira_credit)
            }, merge=True)

            booking_ref = db.collection("bookings").document(payload.bookingId)
            booking_ref.update({
                "status": "Paid"
            })
                
            # B. Write Historical Transaction Receipt (Using signature hash as Document ID)
            tx_log_ref = db.collection("transactions").document(payload.transactionSignature)
            tx_log_ref.set({
                "transaction_signature": payload.transactionSignature,
                "driver_id": payload.driverId,
                "amount_lamports": payload.expectedAmountLamports,
                "amount_sol": sol_received,
                "value_ngn": naira_credit,
                "settlement_status": "success",
                "timestamp": firestore.SERVER_TIMESTAMP
            })

            print(f"💰 Settlement Complete. ₦{naira_credit:,.2f} credited to Driver {payload.driverId}. Audit logged.")

            return {
                "success": True,
                "status": "verified" if commitment in ["confirmed", "finalized"] else "processing",
                "confirmation": commitment,
                "signature": payload.transactionSignature,
                "convertedLocalCurrency": naira_credit
            }

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"❌ CRITICAL WEB3 EXCEPTION LAYER: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Solana RPC Node Error: {str(e)}")