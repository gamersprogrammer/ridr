import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { QrCode, CheckCircle2, XCircle, RefreshCw, X, ShieldCheck } from 'lucide-react';
import { auth } from '@/lib/firebase'; // Adjust import path if needed
import { apiFetch } from '@/lib/api';

interface VerifiedTicketData {
  id?: string;
  ticketId?: string;
  uid?: string;
  busName?: string;
  seat?: string;
  status?: string;
  fare?: string;
  route?: string;
}

interface QrTicketScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onTicketVerified?: (ticket: VerifiedTicketData) => void;
}

export const QrTicketScanner: React.FC<QrTicketScannerProps> = ({
  isOpen,
  onClose,
  onTicketVerified
}) => {
  const [scanResult, setScanResult] = useState<VerifiedTicketData | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // Initialize and attach camera scanner when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Small delay ensures DOM container (#reader) has rendered fully
    const timer = setTimeout(() => {
      try {
        const scanner = new Html5QrcodeScanner(
          "reader",
          { 
            fps: 10, 
            qrbox: { width: 220, height: 220 },
            formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
            rememberLastUsedCamera: true
          },
          /* verbose= */ false
        );

        scanner.render(handleScanSuccess, handleScanFailure);
        scannerRef.current = scanner;
      } catch (err) {
        console.error("Scanner initialization error:", err);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [isOpen]);

  // Decode QR content and dispatch payload verification
  const handleScanSuccess = async (decodedText: string) => {
    if (isValidating) return;

    // Pause camera stream while validating
    if (scannerRef.current) {
      try {
        scannerRef.current.pause(true);
      } catch (e) {
        // Safe fallback if pause state is already active
      }
    }

    // Extract ticket ID if QR code encodes a full URL path
    let ticketId = decodedText.trim();
    if (ticketId.includes('/verify-ticket/')) {
      ticketId = ticketId.split('/verify-ticket/').pop() || ticketId;
    }

    await verifyTicket(ticketId);
  };

  const handleScanFailure = (_error: any) => {
    // Ignore frame-by-frame noise while searching for QR pattern
  };

  // Call FastAPI verify endpoint
const verifyTicket = async (ticketId: string) => {
    setIsValidating(true);
    setErrorDetails(null);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Driver session unauthenticated. Please sign in.");

      // 🟢 Uses apiFetch: carries HttpOnly session cookie automatically
      const response = await apiFetch(`/api/rides/verify-ticket/${ticketId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        throw new Error(errorJson.detail || "Invalid or unregistered travel pass scanned.");
      }

      const data = await response.json();
      setScanResult(data.ticket);
      if (onTicketVerified) onTicketVerified(data.ticket);

    } catch (err: any) {
      setErrorDetails(err.message || "Failed to validate passenger ticket.");
    } finally {
      setIsValidating(false);
    }
  };

  // Reset scanner state to scan the next passenger in queue
  const handleReset = () => {
    setScanResult(null);
    setErrorDetails(null);
    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
      } catch (e) {
        // Safe fallback if scanner needs full restart
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-neutral-200 rounded-3xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden text-left antialiased">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl text-neutral-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-medium text-sm black">Gate Verification Scanner</h3>
              <p className="text-[10px] text-neutral-500 font-medium">Scan passenger travel ticket</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition focus:outline-none"
            aria-label="Close scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. LOADING STATE */}
        {isValidating && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
            <RefreshCw className="w-7 h-7 text-[#146321] animate-spin" />
            <span className="text-xs font-bold text-neutral-800">Validating Ticket Ledger...</span>
            <p className="text-[11px] text-neutral-400">Comparing pass signature with active shuttle manifest</p>
          </div>
        )}

        {/* 2. SUCCESS CLEARANCE RESULT */}
        {!isValidating && scanResult && (
          <div className="py-2 text-center animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-emerald-100">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            
            <span className="inline-block px-3 py-0.5 bg-emerald-100/70 text-[#146321] text-[10px] font-extrabold uppercase rounded-full mb-1">
              Pass Clearance Granted
            </span>

            <h4 className="font-black text-xl text-neutral-900">
              SEAT {scanResult.seat?.toUpperCase() || '??'}
            </h4>
            <p className="text-xs text-neutral-500 font-medium mt-0.5">{scanResult.busName || 'Campus Shuttle'}</p>

            <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-3.5 my-4 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-400">Token ID:</span>
                <span className="font-mono font-bold text-neutral-800">{scanResult.ticketId || scanResult.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Route:</span>
                <span className="font-bold text-neutral-800">{scanResult.route || 'Campus Corridor'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Status:</span>
                <span className="font-extrabold text-emerald-700">{scanResult.status || 'Verified'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-3 bg-[#146321] text-white rounded-xl font-bold text-xs hover:bg-[#0f4d1a] transition shadow-xs"
            >
              Scan Next Passenger
            </button>
          </div>
        )}

        {/* 3. ERROR / ACCESS DENIED RESULT */}
        {!isValidating && errorDetails && (
          <div className="py-2 text-center animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-rose-100">
              <XCircle className="w-7 h-7" />
            </div>

            <span className="inline-block px-3 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-extrabold uppercase rounded-full mb-1">
              Access Denied
            </span>

            <h4 className="font-bold text-sm text-neutral-900 mt-1">Clearance Rejected</h4>
            <p className="text-xs text-rose-600 font-medium my-2 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              {errorDetails}
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-3 bg-neutral-900 text-white rounded-xl font-bold text-xs hover:bg-neutral-800 transition mt-2"
            >
              Try Scanning Again
            </button>
          </div>
        )}

        {/* 4. ACTIVE CAMERA SCANNER STREAM */}
        {!isValidating && !scanResult && !errorDetails && (
          <div>
            <div id="reader" className="overflow-hidden rounded-2xl bg-neutral-900" />
            <p className="text-[11px] text-neutral-500 text-center mt-3 font-medium flex items-center justify-center gap-1.5">
              <QrCode className="w-3.5 h-3.5" />
              <span>Frame passenger ticket QR code within camera view</span>
            </p>
          </div>
        )}

      </div>
    </div>
  );
};