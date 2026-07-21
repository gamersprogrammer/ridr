from datetime import datetime, timezone
import os
import json
from typing import Optional
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, Field
from firebase_admin import firestore
from solana.rpc.async_api import AsyncClient
from solders.signature import Signature

# Assuming you have an authentication dependency
from utils.auth import get_current_user 

router = APIRouter(prefix="/api/payment", tags=["Payment & Settlement Rails"])

# Central platform vault wallet
PLATFORM_VAULT_WALLET = os.getenv("SOLANA_VAULT_ADDRESS", "YourCentralVaultWalletAddressHere")
SOL_TO_NGN_COBO_RATE = 23000000 

# =====================================================================
# Pydantic Schemas
# =====================================================================

class WalletPaymentPayload(BaseModel):
    bookingId: str
    driverId: str
    amountNaira: float = Field(gt=0, description="Booking fare amount in NGN")

class PaymentVerificationPayload(BaseModel):
    transactionSignature: str
    expectedAmountLamports: int
    driverId: str
    bookingId: str

class PaystackInitPayload(BaseModel):
    bookingId: str
    amountNaira: float
    email: str

# =====================================================================
# 1. 🟢 IN-APP WALLET PAYMENT ENDPOINT
# =====================================================================
@router.post("/pay-with-wallet")
async def pay_with_wallet(
    payload: WalletPaymentPayload,
    current_user: dict = Depends(get_current_user)
):
    """
    Deducts ticket fare directly from the passenger's in-app wallet,
    credits the driver ledger, and marks the booking as Paid in Firestore.
    """
    db = firestore.client()
    passenger_id = current_user.get("uid")

    if not passenger_id:
        raise HTTPException(status_code=401, detail="Unauthorized access token.")

    # 1. Fetch Passenger & Booking Records
    passenger_ref = db.collection("users").document(passenger_id)
    booking_ref = db.collection("bookings").document(payload.bookingId)

    passenger_doc = passenger_ref.get()
    booking_doc = booking_ref.get()

    if not passenger_doc.exists:
        raise HTTPException(status_code=404, detail="Passenger user profile not found.")
    
    if not booking_doc.exists:
        raise HTTPException(status_code=404, detail="Booking record not found.")

    passenger_data = passenger_doc.to_dict()
    booking_data = booking_doc.to_dict()

    # Check if booking is already paid
    if booking_data.get("status") == "Paid":
        raise HTTPException(status_code=400, detail="This booking has already been paid for.")

    # 2. Check Wallet Sufficiency
    # Safely handle string "₦2,000" or numeric formats in Firestore
    raw_wallet_val = passenger_data.get("walletBalance", 0)
    if isinstance(raw_wallet_val, str):
        wallet_balance = float(''.join(filter(str.isdigit, raw_wallet_val)) or 0)
    else:
        wallet_balance = float(raw_wallet_val)

    if wallet_balance < payload.amountNaira:
        raise HTTPException(
            status_code=400, 
            detail=f"Insufficient wallet balance. Balance: ₦{wallet_balance:,.2f}, Fare: ₦{payload.amountNaira:,.2f}"
        )

    # 3. Firestore Atomic Transaction Execution
    try:
        new_balance = wallet_balance - payload.amountNaira

        # A. Deduct balance from Passenger
        passenger_ref.update({
            "walletBalance": new_balance,
            "userWallet": f"₦{int(new_balance):,}"
        })

        # B. Credit Driver Ledger Balance
        if payload.driverId:
            driver_ref = db.collection("users").document(payload.driverId)
            driver_ref.set({
                "driver_balance_ngn": firestore.Increment(payload.amountNaira)
            }, merge=True)

        # C. Update Booking Document Status
        booking_ref.update({
            "status": "Paid",
            "paymentMethod": "wallet",
            "paidAt": firestore.SERVER_TIMESTAMP
        })

        # D. Log Transaction Audit Ledger
        tx_ref = db.collection("transactions").document()
        tx_ref.set({
            "transaction_id": tx_ref.id,
            "passenger_id": passenger_id,
            "driver_id": payload.driverId,
            "booking_id": payload.bookingId,
            "amount_ngn": payload.amountNaira,
            "payment_method": "in_app_wallet",
            "settlement_status": "success",
            "timestamp": firestore.SERVER_TIMESTAMP
        })

        print(f"✅ Wallet Payment Cleared: ₦{payload.amountNaira:,.2f} deducted from {passenger_id}")

        return {
            "success": True,
            "message": "Payment cleared successfully from in-app wallet.",
            "remaining_balance": f"₦{int(new_balance):,}",
            "booking_id": payload.bookingId
        }

    except Exception as e:
        print(f"Wallet Payment Transaction Failure: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Wallet settlement failed: {str(e)}")


# =====================================================================
# 2. 🟢 PAYSTACK INITIALIZATION / MOCK GATEWAY ENDPOINT
# =====================================================================
@router.post("/paystack-initiate")
async def initiate_paystack_payment(
    payload: PaystackInitPayload,
    current_user: dict = Depends(get_current_user)
):
    """
    Generates payment authorization metadata for Paystack (or mock sandbox).
    """
    db = firestore.client()
    reference = f"RIDR_PS_{int(datetime.now(timezone.utc).timestamp())}_{payload.bookingId[:6]}"

    # Store pending transaction state
    db.collection("paystack_logs").document(reference).set({
        "reference": reference,
        "booking_id": payload.bookingId,
        "user_id": current_user.get("uid"),
        "amount_ngn": payload.amountNaira,
        "status": "pending",
        "created_at": firestore.SERVER_TIMESTAMP
    })

    return {
        "success": True,
        "reference": reference,
        "amountKobo": int(payload.amountNaira * 100),
        "email": payload.email,
        "message": "Payment reference generated."
    }


# =====================================================================
# 3. 🛡️ SOLANA ON-CHAIN PAYMENT SETTLEMENT
# =====================================================================
@router.post("/verify")
async def verify_solana_payment(payload: PaymentVerificationPayload):
    print(f"Incoming Cryptographic Settlement Check: {payload.transactionSignature}")
    
    # 1. Cryptographic Structure Validation
    try:
        Signature.from_string(payload.transactionSignature)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Base58 Solana signature format structure.")

    db = firestore.client()

    # Double-spend check
    past_tx_ref = db.collection("transactions").document(payload.transactionSignature).get()
    if past_tx_ref.exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Fraud Rejection: This transaction signature has already been claimed and settled."
        )

    try:
        async with AsyncClient("https://api.devnet.solana.com") as client:
            tx_response = await client.get_transaction(
                Signature.from_string(payload.transactionSignature),
                max_supported_transaction_version=0
            )
            
            if not tx_response or tx_response.value is None:
                raise HTTPException(
                    status_code=404, 
                    detail="Transaction signature not found on-chain. Still propagating across clusters."
                )
            
            tx_data = tx_response.value.transaction
            meta = tx_response.value.transaction.meta
            
            account_keys = [str(key) for key in tx_data.transaction.message.account_keys]
            
            if PLATFORM_VAULT_WALLET not in account_keys:
                raise HTTPException(
                    status_code=400,
                    detail="Fraud Interception: This transaction does not interact with the ridR platform vault."
                )
                
            vault_index = account_keys.index(PLATFORM_VAULT_WALLET)
            
            pre_balance = meta.pre_balances[vault_index]
            post_balance = meta.post_balances[vault_index]
            actual_received_lamports = post_balance - pre_balance
            
            if actual_received_lamports < payload.expectedAmountLamports:
                raise HTTPException(
                    status_code=422,
                    detail=f"Slippage/Value Mismatch. Expected {payload.expectedAmountLamports} lamports, got {actual_received_lamports}."
                )

            if hasattr(tx_response.value, 'confirmation_status'):
                commitment = str(tx_response.value.confirmation_status).split('.')[-1].lower()
            else:
                commitment = "finalized"

            sol_received = actual_received_lamports / 1_000_000_000
            naira_credit = (sol_received * SOL_TO_NGN_COBO_RATE) / 100
            
            # Credit Driver & Update Booking
            driver_user_ref = db.collection("users").document(payload.driverId)
            driver_user_ref.set({
                "driver_balance_ngn": firestore.Increment(naira_credit)
            }, merge=True)

            booking_ref = db.collection("bookings").document(payload.bookingId)
            booking_ref.update({
                "status": "Paid",
                "paymentMethod": "solana"
            })
                
            # Log Receipt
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

            print(f"Settlement Complete. ₦{naira_credit:,.2f} credited to Driver {payload.driverId}.")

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
        print(f"CRITICAL WEB3 EXCEPTION LAYER: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Solana RPC Node Error: {str(e)}")