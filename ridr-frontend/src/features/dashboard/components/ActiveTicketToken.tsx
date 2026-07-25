import React, { memo, useMemo, useRef, useState } from 'react';
import { Navigation, Download, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { QRCodeSVG } from 'qrcode.react';

interface ActiveTicket {
  id?: string;
  ticketId?: string;
  busName: string;
  route: string;
  seat: string;
  time?: string;
  departureTime?: string;
  driverPhone: string;
  status?: string;
  etaTimestamp?: number | string;
}

interface ActiveTicketTokenProps {
  ticket: ActiveTicket | null;
}

export const ActiveTicketToken: React.FC<ActiveTicketTokenProps> = memo(({ ticket }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const isTicketConcluded = useMemo(() => {
    if (!ticket) return true;

    if (ticket.status && ['Completed', 'Used', 'Cancelled'].includes(ticket.status)) {
      return true;
    }

    if (ticket.etaTimestamp) {
      const etaTime = typeof ticket.etaTimestamp === 'string'
        ? new Date(ticket.etaTimestamp).getTime()
        : ticket.etaTimestamp;

      if (!isNaN(etaTime) && Date.now() > etaTime) {
        return true;
      }
    }

    const timeStr = ticket.departureTime || ticket.time;
    if (timeStr && !ticket.etaTimestamp) {
      const parsedTime = Date.parse(timeStr);
      if (!isNaN(parsedTime) && Date.now() > parsedTime) {
        return true;
      }
    }

    return false;
  }, [ticket]);

  const deploymentDomain = typeof window !== 'undefined' ? window.location.origin : '';
  const targetId = ticket?.id || ticket?.ticketId || 'unknown';
  const verificationUrl = `${deploymentDomain}/verify-ticket/${targetId}`;

  // 🟢 Pure Canvas Ticket Generator (Guarantees crisp PNG download)
  const handleDownloadTicket = async () => {
    if (!ticket || isDownloading) return;
    setIsDownloading(true);

    try {
      // 1. Create a high-res canvas in memory
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');

      const width = 800;
      const height = 420;
      canvas.width = width * 2;  // 2x resolution
      canvas.height = height * 2;
      ctx.scale(2, 2);

      // 2. Draw Card Background
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, 24);
      ctx.fill();
      ctx.strokeStyle = '#E5E5E5';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 3. Draw Header Badge & Logo
      ctx.fillStyle = '#F5F5F5';
      ctx.beginPath();
      ctx.roundRect(32, 32, 180, 28, 6);
      ctx.fill();

      ctx.fillStyle = '#171717';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.fillText(ticket.ticketId || ticket.id || "FUTO-BOARDING-TOKEN", 42, 50);

      // 4. Draw Bus Name
      ctx.fillStyle = '#0A0A0A';
      ctx.font = 'bold 22px Inter, sans-serif';
      ctx.fillText(ticket.busName, 32, 100);

      // 5. Draw Route & Seat
      ctx.fillStyle = '#525252';
      ctx.font = '500 13px Inter, sans-serif';
      ctx.fillText(`Route: ${ticket.route}`, 32, 132);

      ctx.fillStyle = '#F5F5F5';
      ctx.beginPath();
      ctx.roundRect(32, 150, 90, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#171717';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`Seat ${ticket.seat || "??"}`, 44, 167);

      // 6. Draw Details Divider Line
      ctx.strokeStyle = '#F0F0F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(32, 280);
      ctx.lineTo(520, 280);
      ctx.stroke();

      // 7. Draw Metadata Labels & Values
      ctx.fillStyle = '#A3A3A3';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText('ESTIMATED DEPARTURE', 32, 315);
      ctx.fillText('CAPTAIN HOTLINE', 260, 315);

      ctx.fillStyle = '#171717';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText(ticket.time || ticket.departureTime || "--:--", 32, 338);
      ctx.fillText(ticket.driverPhone || "+234 803 111 2222", 260, 338);

      // 8. Draw Right QR Code Panel Section
      ctx.fillStyle = '#FAFAFA';
      ctx.beginPath();
      ctx.roundRect(540, 0, 260, height, [0, 24, 24, 0]);
      ctx.fill();
      
      ctx.strokeStyle = '#E5E5E5';
      ctx.beginPath();
      ctx.moveTo(540, 0);
      ctx.lineTo(540, height);
      ctx.stroke();

      // 9. Convert QR SVG element to Image and paint onto Canvas
      const svgElement = qrRef.current?.querySelector('svg');
      if (svgElement) {
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
          // Draw QR Code centered in right panel
          ctx.drawImage(img, 595, 110, 150, 150);
          URL.revokeObjectURL(url);

          // Draw QR Caption
          ctx.fillStyle = '#737373';
          ctx.font = 'bold 10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SCAN AT TERMINAL GATE', 670, 290);

          // 10. Trigger PNG File Download
          const imagePNG = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.href = imagePNG;
          downloadLink.download = `ridR-Boarding-Pass-${targetId}.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);

          setIsDownloading(false);
        };
        img.src = url;
      } else {
        setIsDownloading(false);
      }

    } catch (err) {
      console.error('Ticket download generation error:', err);
      setIsDownloading(false);
    }
  };

  if (isTicketConcluded || !ticket) {
    return (
      <div className="w-full">
        <div className="bg-card-surface border border-neutral-200 border-dashed rounded-2xl p-10 text-center text-sm text-neutral-400 bg-white">
          No active boarding tokens found. Reserve a seat tracking slot to initialize vectors.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-left w-full">
      <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 bg-white shadow-soft">
        
        {/* Left Side: Ticket Details */}
        <div className="md:col-span-8 p-6 space-y-6 flex flex-col justify-between">
          <div>
            <Badge variant="neutral">
              {ticket.ticketId || ticket.id || "FUTO-BOARDING-TOKEN"}
            </Badge>
            
            <h3 className="text-lg font-medium text-black mt-2">{ticket.busName}</h3>
            
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <p className="text-xs text-neutral-600 font-base flex items-center gap-1">
                <Navigation className="w-3 h-3 text-neutral-500 shrink-0" /> {ticket.route}
              </p>
              <span className="text-[10px] font-black font-mono px-2 py-0.5 bg-neutral-100 border rounded-md text-neutral-700">
                Seat {ticket.seat || "??"}
              </span>
            </div>
          </div>
          
          <div className="pt-4 border-t border-neutral-100 flex gap-6 text-xs font-semibold text-neutral-600">
            <div>
              <span className="text-neutral-400 block text-[9px] font-base tracking-wider">Estimated Departure</span>
              <span>{ticket.time || ticket.departureTime || "--:--"}</span>
            </div>
            <div>
              <span className="text-neutral-400 block text-[9px] font-base tracking-wider">Captain Hotline</span>
              <span>{ticket.driverPhone || "+234 803 111 2222"}</span>
            </div>
          </div>
        </div>
        
        {/* Right Side: QR Code + Download Button */}
        <div className="md:col-span-4 bg-neutral-50/50 border-t md:border-t-0 md:border-l border-neutral-200 p-6 flex flex-col items-center justify-center space-y-3 shrink-0">
          <div ref={qrRef} className="bg-card-surface p-3.5 border border-neutral-100 rounded-xl bg-white shadow-2xs">
            <QRCodeSVG 
              value={verificationUrl}
              size={120}
              level="H" 
              includeMargin={false}
            />
          </div>
          
          <p className="text-[10px] text-neutral-500 font-medium tracking-widest uppercase">
            Scan at Terminal Gate
          </p>

          <button
            type="button"
            onClick={handleDownloadTicket}
            disabled={isDownloading}
            className="w-full mt-1 flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-100 active:scale-[0.98] border border-neutral-200 text-neutral-700 font-bold text-[11px] py-2 px-3 rounded-xl transition shadow-2xs disabled:opacity-50"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-green" />
            ) : (
              <Download className="w-3.5 h-3.5 text-brand-green" />
            )}
            <span>{isDownloading ? 'Generating...' : 'Save Pass'}</span>
          </button>
        </div>
      </div>
    </div>
  );
});

ActiveTicketToken.displayName = 'ActiveTicketToken';