import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Template
from dotenv import load_dotenv

load_dotenv()

# 🟢 THE FREE WORKAROUND CONFIG: Just add these to your .env file
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
GMAIL_USER = os.getenv("SENDER_EMAIL")     # Your full gmail address (e.g., example@gmail.com)
GMAIL_PASSWORD = os.getenv("GMAIL_APP_PASSWORD")  # The 16-character App Password you copied

MASTER_HTML_TEMPLATE = """
<!DOCTYPE html>
<html>
<body style="margin:0; padding:0; background-color:#fafafa; font-family:sans-serif;">
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#fafafa; padding:24px 0;">
        <tr>
            <td align="center">
                <table width="100%" max-width="600px" border="0" cellspacing="0" cellpadding="0" style="max-width:600px; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:16px; overflow:hidden;">
                    <tr>
                        <td style="background-color:#ffffff; padding:24px; text-align:center;">
                            <h1 style="margin:0; color:#000000; font-size:24px; font-weight:800;">rid<span style="color:#146321; font-size:28px;">R</span></h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px; color:#1e293b; font-size:14px; line-height:1.6;">
                            {{ content_body }}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""

def send_transactional_email(to_email: str, subject: str, body_html: str):
    """
    Fires live transactional emails natively over standard secure Google SMTP protocols.
    Requires ZERO external API accounts or subscription keys.
    """
    if not GMAIL_USER or not GMAIL_PASSWORD:
        print(f"Email driver missing credentials. Logged: To={to_email} | Sub={subject}")
        return False

    # 1. Build the MIME structured email message packet context
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"ridR Fleet Operations <{GMAIL_USER}>"
    msg["To"] = to_email

    msg.attach(MIMEText(body_html, "html"))

    try:
        # 2. Establish TLS Handshake Connection straight to Google Core Relay Server
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls() 
        server.login(GMAIL_USER, GMAIL_PASSWORD)
        
        # 3. Stream payloads down to recipient mailboxes
        server.sendmail(GMAIL_USER, to_email, msg.as_string())
        server.quit()
        return True
    except Exception as e:
        print(f"SMTP transmission failure stack trace: {str(e)}")
        return False

def compile_template(inner_content: str) -> str:
    return Template(MASTER_HTML_TEMPLATE).render(content_body=inner_content)

class EmailTemplates:
    
    @staticmethod
    def send_verification_otp(email: str, otp: str):
        content = f"""
        <h2 style="margin-top:0; color:#0f172a;">Verify Institutional Address</h2>
        <p>Welcome to ridR. Use the secure code below to confirm your campus authorization access vectors:</p>
        <div style="background-color:#f1f5f9; border:1px dashed #cbd5e1; border-radius:12px; padding:16px; text-align:center; margin:24px 0;">
            <span style="font-family:monospace; font-size:32px; font-weight:900; color:#146321; letter-spacing:4px;">{otp}</span>
        </div>
        """
        return send_transactional_email(email, f"{otp} is your ridR validation code", compile_template(content))

    @staticmethod
    def send_ride_booked_passenger(email: str, ticket_id: str, bus_name: str, seat: str, fare: str):
        content = f"""
        <h2 style="margin-top:0; color:#0f172a;">Reservation Confirmed Pass</h2>
        <p>Your seat allocation has been secured. Show the dashboard barcode token matching these receipt coordinates upon boarding vehicle:</p>
        <p><strong>Ticket Serial:</strong> {ticket_id}<br><strong>Vessel Variant:</strong> {bus_name}<br><strong>Assigned Position:</strong> SEAT {seat}<br><strong>Fare:</strong> {fare}</p>
        """
        return send_transactional_email(email, f"Receipt for Reservation Token {ticket_id}", compile_template(content))

    # 🟢 NEW: Account Verified & Welcome Onboarding Sequence
    @staticmethod
    def send_welcome_onboarding(email: str, name: str):
        content = f"""
        <h2 style="margin-top:0; color:#146321; font-size:22px; font-weight:800;">Welcome Onboard, {name}!</h2>
        <p style="color:#334155; font-size:14px; line-height:1.6;">
            Your email address has been successfully verified, and your profile is now fully unlocked. 
        </p>
        <div style="background-color:#f8fafc; border-left:4px solid #146321; padding:14px; margin:20px 0; border-radius:4px;">
            <p style="margin:0; font-size:13px; color:#475569; font-weight:500;">
                Identity Verification Status: <strong>SUCCESSFULLY CLEARED</strong>
            </p>
        </div>
        <p style="color:#334155; font-size:14px; line-height:1.6;">
            You can now instantly book available campus transit corridors, check real-time shuttle route vectors, or manage your digital transit wallet directly from your active dashboard workspace console.
        </p>
        """
        return send_transactional_email(email, "Email Verified - Welcome to ridR!", compile_template(content))
    
    @staticmethod
    def send_verification_nudge(email: str, name: str):
        content = f"""
        <h2 style="margin-top:0; color:#0f172a; font-size:20px; font-weight:800;">Verify Your Institutional Email</h2>
        <p style="color:#334155; font-size:14px; line-height:1.6;">
            Hi <strong>{name}</strong>,
        </p>
        <p style="color:#334155; font-size:14px; line-height:1.6;">
            We noticed your account email is still unverified. To protect campus transit safety networks and ensure uninterrupted access to shuttle bookings, please verify your email address.
        </p>
        <div style="background-color:#f8fafc; border-left:4px solid #f59e0b; padding:14px; margin:20px 0; border-radius:4px;">
            <p style="margin:0; font-size:13px; color:#475569; font-weight:500;">
                Account Verification Status: <strong>PENDING ACTION</strong>
            </p>
        </div>
        <p style="color:#334155; font-size:14px; line-height:1.6;">
            Please log into your ridR dashboard console and complete the email verification process to secure your transit pass vectors.
        </p>
        """
        return send_transactional_email(
            email, 
            "Action Required: Complete Your ridR Institutional Verification", 
            compile_template(content)
        )