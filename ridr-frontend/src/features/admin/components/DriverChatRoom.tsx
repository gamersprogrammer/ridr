import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Send, MoreVertical, CheckCheck, Loader2, Sparkles, 
  AlertTriangle, AlertCircle, Info, Users 
} from 'lucide-react';

// Core Inclusions & Engine Targets
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase'; 
import { useTransitStore } from '@/store/useTransitStore';
import { useToastStore } from '@/store/useToastStore';

interface Message {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string; // Clock readout (e.g., "14:32")
  rawDate: Date;     // 🟢 Added: Complete Javascript date object context for chronological tracking
  isMe: boolean;
}

interface AiAnalysis {
  severity: 'low' | 'medium' | 'high';
  summary: string;
  recommended_action: string;
}

export const DriverChatRoom: React.FC = () => {
  const showToast = useToastStore.getState().showToast;
  const profile = useTransitStore((state) => state.profile);

  // Live Real-Time Message and Core State Pools
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysis | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 🟢 WhatsApp-Style Relative Timeline Label Evaluator 
  const getDateLabel = (date: Date): string => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (d1: Date, d2: Date) => 
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear();

    if (isSameDay(date, today)) return "Today";
    if (isSameDay(date, yesterday)) return "Yesterday";
    
    // Default format structure for older message groups (e.g., "05 Jul 2026")
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Real-Time Listener: Subscribe to Firestore Message Mutations
  useEffect(() => {
    const currentUid = auth.currentUser?.uid;
    
    const chatQuery = query(
      collection(db, "chat_messages"), 
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(chatQuery, (snapshot) => {
      const compiledMessages: Message[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        
        // 🟢 Extract or isolate a true javascript date boundary fallback state point
        let dateObj = new Date();
        if (data.createdAt instanceof Timestamp) {
          dateObj = data.createdAt.toDate();
        }

        const formattedTime = dateObj.toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit', 
          hour12: false 
        });

        return {
          id: doc.id,
          senderUid: data.senderUid || '',
          senderName: data.senderName || 'Anonymous Operator',
          senderRole: data.senderRole || 'Driver',
          text: data.text || '',
          timestamp: formattedTime,
          rawDate: dateObj, // 🟢 Forward true calendar coordinate markers to UI renderer pipelines
          isMe: data.senderUid === currentUid,
        };
      });

      setMessages(compiledMessages);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore stream intercept error:", error);
      showToast("Real-time network stream connection drop encountered.", "error");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [showToast]);

  // Adjust scroll lock anchors dynamically
  useEffect(() => {
    if (!isLoading) {
      scrollToBottom();
    }
  }, [messages, isLoading]);

  // Pipeline Write Execution: Write Message Vectors directly into Firestore
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const typedPayload = inputMessage.trim();
    setInputMessage(''); 

    try {
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) throw new Error("Authentication credentials uninitialized.");

      await addDoc(collection(db, "chat_messages"), {
        senderUid: currentUid,
        senderName: profile?.fullName || "Console Master",
        senderRole: profile?.role === 'driver' ? "Active Driver" : "Admin Console",
        text: typedPayload,
        createdAt: serverTimestamp() 
      });

    } catch (error: any) {
      console.error("Message write broadcast exception:", error);
      showToast("Failed to forward communication message packet.", "error");
    }
  };

  // Heavy AI Compute Processing Task Proxy 
  const handleGetAiSummary = async () => {
    setIsAiLoading(true);
    setAiAnalysis(null);

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Security verification missing.");

      const response = await fetch('/api/chat/analyze-logs', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("FastAPI pipeline rejected processing query.");
      
      const data = await response.json();
      if (data.success) {
        const cleanText = (str: string) => str.replace(/\*/g, '').trim();
        setAiAnalysis({
          severity: data.data.severity,
          summary: cleanText(data.data.summary),
          recommended_action: cleanText(data.data.recommended_action),
        });
      }
    } catch (error: any) {
      console.error("AI Logistics Bridge Failure:", error);
      showToast("AI analytics engine failed to parse log feeds.", "error");
    } finally {
      setIsAiLoading(false);
    }
  };

  const severityStyles = useMemo(() => {
    if (!aiAnalysis) return null;
    switch (aiAnalysis.severity) {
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
  }, [aiAnalysis]);

  // Helper tracker placeholder variable used outside map loop execution closure
  let lastDateLabelString = "";

  return (
    <div className="bg-premium-white border border-neutral-200 rounded-2xl h-[calc(100vh-10rem)] max-sm:h-[calc(100vh-12rem)] flex flex-col overflow-hidden shadow-xs text-left animate-in fade-in duration-150 w-full">
      
      {/* HEADER CONTAINER */}
      <div className="bg-card-surface px-4 py-3 flex items-center justify-between shrink-0 select-none bg-white border-b border-neutral-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 text-neutral-500 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-medium text-sm text-neutral-800 tracking-tight truncate">Network Comms Channel</h3>
            <p className="text-[10.5px] text-neutral-500 font-base tracking-wider truncate">Live Campus Logistics Thread</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-neutral-500 shrink-0">
          <button
            type="button"
            onClick={handleGetAiSummary}
            disabled={isAiLoading || isLoading}
            className="py-1.5 px-3.5 text-xs font-medium bg-[#146321] text-white rounded-xl transition-all shadow-xs hover:bg-[#146321]/90 disabled:opacity-50 flex items-center gap-1.5 outline-none"
          >
            {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 animate-pulse" />}
            <span>{isAiLoading ? "Analyzing..." : "AI Summary"}</span>
          </button>
          <MoreVertical className="w-4 h-4 cursor-pointer hover:text-black transition-colors" />
        </div>
      </div>

      {/* AI DISPATCH ANALYSIS PANEL */}
      {aiAnalysis && severityStyles && (
        <div className={`border-b px-5 py-3.5 text-xs font-medium animate-in slide-in-from-top duration-200 relative z-10 ${severityStyles.bg}`}>
          <div className="flex items-start gap-3">
            {severityStyles.icon}
            <div className="space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className={`font-bold text-[10px] uppercase tracking-wider ${severityStyles.accent}`}>
                  {severityStyles.label}
                </span>
                <span className="text-[9px] opacity-60 font-mono font-bold uppercase">
                  Severity: {aiAnalysis.severity}
                </span>
              </div>
              <p className="leading-relaxed"><strong className="opacity-80">Situation Analysis:</strong> {aiAnalysis.summary}</p>
              <p className="leading-relaxed"><strong className="opacity-80">Recommended Directive:</strong> {aiAnalysis.recommended_action}</p>
            </div>
          </div>
        </div>
      )}

      {/* MESSAGES VIEWPORT TIMELINE */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#fafafa] space-y-3.5 relative flex flex-col">
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 gap-2 font-bold text-xs relative z-10 uppercase tracking-wider">
            <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
            <span>Connecting real-time logs...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 font-semibold text-xs relative z-10">
            No communication signals active on the current network block interface.
          </div>
        ) : (
          messages.map((msg) => {
            const isOutgoing = msg.isMe;
            
            // 🟢 Compute header strings; flag true if a calendar date line boundary shift happens
            const currentMessageDateLabel = getDateLabel(msg.rawDate);
            const shouldRenderDateSeparatorHeader = currentMessageDateLabel !== lastDateLabelString;
            
            // Mutate pointer context down the loop iteration cycle safely
            lastDateLabelString = currentMessageDateLabel;

            return (
              <React.Fragment key={msg.id}>
                
                {/* 🟢 CENTERED WHATSAPP TIMELINE DATE SEPARATOR BADGE */}
                {shouldRenderDateSeparatorHeader && (
                  <div className="flex justify-center w-full my-4 select-none animate-in fade-in zoom-in-95 duration-150 first:mt-1">
                    <span className="bg-neutral-200/70 text-neutral-600 font-bold font-sans text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-2xs border border-neutral-300/30">
                      {currentMessageDateLabel}
                    </span>
                  </div>
                )}

                {/* SINGLE MESSAGE CHAT VOUCHER CARD */}
                <div className={`flex w-full relative z-10 ${isOutgoing ? 'justify-end' : 'justify-start'}`}>
                  <div className={`
                    max-w-[85%] sm:max-w-[65%] rounded-2xl px-3.5 py-2 shadow-xs border relative flex flex-col min-w-[100px]
                    ${isOutgoing 
                      ? 'bg-[#e2f4e5] border-[#146321]/10 text-neutral-900 rounded-tr-none' 
                      : 'bg-white border-neutral-200 text-neutral-900 rounded-tl-none'}
                  `}>
                    {!isOutgoing && (
                      <div className="text-[10px] font-black pb-0.5 tracking-tight text-[#146321] uppercase">
                        {msg.senderName} <span className="text-neutral-400 font-bold text-[9px] ml-1 lowercase">({msg.senderRole})</span>
                      </div>
                    )}

                    <div className="text-[12.5px] font-medium leading-relaxed pr-10 whitespace-pre-wrap break-words pb-2 text-neutral-800">
                      {msg.text}
                    </div>

                    <div className="absolute bottom-1 right-2 flex items-center gap-1 select-none pointer-events-none opacity-70">
                      <span className="text-[8.5px] text-neutral-400 font-bold font-mono">{msg.timestamp}</span>
                      {isOutgoing && <CheckCheck className="w-3.5 h-3.5 text-[#146321] stroke-[2.5]" />}
                    </div>
                  </div>
                </div>

              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT PANEL BOX CONTAINER */}
      <form 
        onSubmit={handleSendMessage}
        className="px-4 py-3 bg-card-surface flex items-center justify-between shrink-0 relative z-20 w-full gap-3 bg-white border-t border-neutral-100"
      >
        <div className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center pl-4 pr-1.5 py-1.5 transition-all duration-150 shadow-inner focus-within:ring-1 focus-within:ring-brand-green focus-within:border-none">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Broadcast message to active operators..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-neutral-800 placeholder-neutral-500 min-w-0 py-1"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="w-8 h-8 flex items-center justify-center bg-[#146321] hover:bg-[#146321]/90 text-white rounded-lg transition-all duration-150 shrink-0 disabled:opacity-0 disabled:scale-75 disabled:pointer-events-none shadow-xs"
          >
            <Send className="w-3.5 h-3.5 fill-current text-white stroke-none ml-0.5" />
          </button>
        </div>
      </form>

    </div>
  );
};