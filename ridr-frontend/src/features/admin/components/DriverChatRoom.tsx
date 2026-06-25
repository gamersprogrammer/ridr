import React, { useState, useRef, useEffect } from 'react';
import { Send, MoreVertical, Search, CheckCheck, Loader2, Sparkles, AlertTriangle, AlertCircle, Info} from 'lucide-react';

interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}
interface AiAnalysis {
  severity: 'low' | 'medium' | 'high';
  summary: string;
  recommended_action: string;
}

export const DriverChatRoom: React.FC = () => {
  // 🟢 Live Data State Arrays
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysis | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 🟢 PIPELINE FETCH: Query historical messages from the FastAPI server on component mount
  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const response = await fetch('/api/chat/messages');
        if (!response.ok) throw new Error("Failed to sync message timeline metrics.");
        const data = await response.json();
        setMessages(data);
      } catch (error) {
        console.error("Database connection dropped:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChatHistory();
  }, []);

  // Force scroll target calculation resets on updates
  useEffect(() => {
    if (!isLoading) {
      scrollToBottom();
    }
  }, [messages, isLoading]);

  // 🟢 PIPELINE DISPATCH: Post new transaction strings onto the server timeline
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const typedPayload = inputMessage.trim();
    setInputMessage(''); // Instant user field extraction for typing fluidities

    try {
      const response = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: typedPayload }),
      });

      if (!response.ok) throw new Error("Network dispatch rejection error encountered.");
      
      const savedMessage = await response.json();
      
      // Update local state arrays cleanly with confirmed database structural signatures
      setMessages((prev) => [...prev, savedMessage]);
    } catch (error) {
      console.error("Transmission breakdown execution error:", error);
      alert("Failed to deliver broadcast packet to central node server.");
    }
  };
  const handleGetAiSummary = async () => {
    setIsAiLoading(true);
    setAiAnalysis(null);

    try {
      const response = await fetch('/api/chat/analyze-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error("Server rejected request layout matrices.");
      
      const data = await response.json();
      if (data.success) {
        const cleanText = (str: string) => str.replace(/\*/g, '').trim();
        setAiAnalysis({
          severity: data.data.severity,
          summary: cleanText(data.data.summary),
          recommended_action: cleanText(data.data.recommended_action),
        });
      }
    } catch (error) {
      console.error("AI Bridge failure:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const getSeverityStyles = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'high':
        return {
          bg: 'bg-red-50 border-red-200 text-red-900',
          accent: 'text-red-600',
          label: 'Critical Alert / Operational Risk',
          icon: <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        };
      case 'medium':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-900',
          accent: 'text-amber-600',
          label: 'Warning / Advisory Action Required',
          icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        };
      case 'low':
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          accent: 'text-brand-green',
          label: 'Normal Logistics Insight Brief',
          icon: <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
        };
    }
  };

  const styles = aiAnalysis ? getSeverityStyles(aiAnalysis.severity) : null;

  const getSenderColor = (role: string) => {
    if (role.includes('01')) return 'text-purple-600';
    if (role.includes('02')) return 'text-blue-600';
    if (role.includes('03')) return 'text-amber-600';
    return 'text-emerald-600';
  };

  return (
    <div className="bg-[#f0f2f5] border border-neutral-200 rounded-2xl h-[calc(100vh-10rem)] max-sm:h-[calc(100vh-12rem)] flex flex-col overflow-hidden shadow-xs text-left animate-in fade-in duration-150 w-full">
      
      {/* WHATSAPP HEADER CONTAINER */}
      <div className="bg-[#f0f2f5] px-4 py-3 flex items-center justify-between border-b border-neutral-200 shrink-0 select-none">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 bg-brand-green text-premium-white rounded-full flex items-center justify-center font-bold shadow-xs shrink-0">
            <UsersContainerIcon />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-neutral-800 tracking-tight truncate">Central Driver Comm-Link</h3>
            <p className="text-[11px] text-neutral-500 font-medium truncate">Oche, Ibrahim, Chinedu, You</p>
          </div>
        </div>
        <button 
          onClick={handleGetAiSummary}
          disabled={isAiLoading}
          className="flex items-center gap-1.5 bg-brand-green text-premium-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-brand-green/90 transition disabled:opacity-50"
        >
          {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Get AI Brief</span>
        </button>
        <div className="flex items-center gap-3 text-neutral-500 shrink-0">
          <Search className="w-4 h-4 cursor-pointer hover:text-neutral-800 transition-colors" />
          <MoreVertical className="w-4 h-4 cursor-pointer hover:text-neutral-800 transition-colors" />
        </div>
      </div>

      {aiAnalysis && styles && (
              <div className={`border-b px-5 py-3.5 text-xs font-medium animate-in slide-in-from-top duration-200 relative z-10 ${styles.bg}`}>
                <div className="flex items-start gap-3">
                  {styles.icon}
                  <div className="space-y-1.5 w-full">
                    <div className="flex items-center justify-between">
                      <span className={`font-bold text-[10px] uppercase tracking-wider ${styles.accent}`}>
                        {styles.label}
                      </span>
                      <span className="text-[9px] opacity-60 font-mono font-semibold uppercase">
                        Severity: {aiAnalysis.severity}
                      </span>
                    </div>
                    
                    <p className="leading-relaxed"><strong className="opacity-80">Situation:</strong> {aiAnalysis.summary}</p>
                    <p className="leading-relaxed"><strong className="opacity-80">Next Step:</strong> {aiAnalysis.recommended_action}</p>
                  </div>
                </div>
              </div>
            )}

      {/* WHATSAPP CHAT TIMELINE SCROLL BOX */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#efeae2] space-y-2.5 relative flex flex-col">
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {isLoading ? (
          /* Sleek Syncing Dashboard Loader Indicator */
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 gap-2 font-semibold text-xs relative z-10">
            <Loader2 className="w-5 h-5 animate-spin text-brand-green" />
            <span>Synchronizing live console links...</span>
          </div>
        ) : (
          messages.map((msg) => {
            const isOutgoing = msg.isMe;
            return (
              <div 
                key={msg.id} 
                className={`flex w-full relative z-10 ${isOutgoing ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`
                  max-w-[85%] sm:max-w-[65%] rounded-lg px-3 py-1.5 shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] relative flex flex-col min-w-[80px]
                  ${isOutgoing ? 'bg-[#d9fdd3] text-neutral-900 rounded-tr-none' : 'bg-premium-white text-neutral-900 rounded-tl-none'}
                `}>
                  {!isOutgoing && (
                    <div className={`text-[11px] font-bold pb-0.5 tracking-tight ${getSenderColor(msg.senderRole)}`}>
                      {msg.senderName} <span className="text-neutral-400 font-normal text-[9px] ml-1">({msg.senderRole})</span>
                    </div>
                  )}

                  <div className="text-[13px] font-normal leading-relaxed pr-12 whitespace-pre-wrap break-words pb-1">
                    {msg.text}
                  </div>

                  <div className="absolute bottom-1 right-2 flex items-center gap-1 select-none pointer-events-none">
                    <span className="text-[9px] text-neutral-400 font-medium font-mono">{msg.timestamp}</span>
                    {isOutgoing && <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] stroke-[2.5]" />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT CONTROL PANEL BOX */}
      <form 
        onSubmit={handleSendMessage}
        className="px-4 py-3 bg-[#f0f2f5] border-t border-neutral-200/80 flex items-center justify-between shrink-0 relative z-20 pointer-events-auto w-full gap-3"
      >
        <div className="flex-1 bg-premium-white border border-neutral-200/60 rounded-full flex items-center pl-4 pr-1.5 py-1.5 transition-all duration-150 shadow-2xs focus-within:ring-1 focus-within:ring-brand-green/20">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message"
            className="flex-1 bg-transparent border-none outline-none text-sm text-neutral-800 placeholder-neutral-400 min-w-0 py-1"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="w-9 h-9 flex items-center justify-center bg-brand-green hover:bg-brand-green/90 text-premium-white rounded-full transition-all duration-150 shrink-0 disabled:opacity-0 disabled:scale-75 disabled:pointer-events-none transform shadow-xs"
          >
            <Send className="w-4 h-4 transform rotate-0 ml-0.5 fill-current text-premium-white stroke-none" />
          </button>
        </div>
      </form>

    </div>
  );
};

const UsersContainerIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-3.394M18.354 12a4.426 4.426 0 002.247-3.924M13.5 1H10.5M10.5 4.75V1M10.5 23H13.5M13.5 19.25V23M3.741 15.326A9.093 9.093 0 017.5 12M3.394 8.076A4.426 4.426 0 015.642 12m14.617 3.326a9.093 9.093 0 00-3.741-3.326m3.347-7.25a4.426 4.426 0 00-2.247 3.924M12 12a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 0114 0H5z" />
  </svg>
);