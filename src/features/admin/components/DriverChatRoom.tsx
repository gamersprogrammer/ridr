import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, MoreVertical, Search, CheckCheck } from 'lucide-react';

interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export const DriverChatRoom: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', senderName: 'Driver Oche', senderRole: 'Coach 01', text: 'Heavy traffic build-up near the FUTO Bank Road intersection. Advise Coach 02 to take the bypass detour.', timestamp: '17:02', isMe: false },
    { id: '2', senderName: 'Driver Ibrahim', senderRole: 'Coach 03', text: 'Roger that, heading toward SEET via the engineering link instead.', timestamp: '17:05', isMe: false },
    { id: '3', senderName: 'Martin Septimus', senderRole: 'Admin / Dispatch', text: 'Excellent coordination. Coach 02, please confirm your current position slot.', timestamp: '17:08', isMe: true },
    { id: '4', senderName: 'Driver Chinedu', senderRole: 'Coach 02', text: 'Just cleared Ihiagwa Gate Terminal. Completely filled with 8 passengers.', timestamp: '17:10', isMe: false },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderName: 'Martin Septimus',
      senderRole: 'Admin / Dispatch',
      text: inputMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
  };

  // Helper mapping function to assign distinct WhatsApp identity colors for group members
  const getSenderColor = (role: string) => {
    if (role.includes('01')) return 'text-purple-600';
    if (role.includes('02')) return 'text-blue-600';
    if (role.includes('03')) return 'text-amber-600';
    return 'text-emerald-600';
  };

  return (
    <div className="bg-[#f0f2f5] border border-neutral-200 rounded-2xl h-[calc(100vh-14rem)] sm:h-[calc(100vh-12rem)] flex flex-col overflow-hidden shadow-xs text-left animate-in fade-in duration-150 w-full">
      
      {/* 🟢 WHATSAPP HEADER: Premium consolidated conversation bar */}
      <div className="bg-[#f0f2f5] px-4 py-3 flex items-center justify-between border-b border-neutral-200 shrink-0 select-none">
        <div className="flex items-center gap-3 min-w-0">
          {/* Group Circle Meta Avatar */}
          <div className="w-10 h-10 bg-brand-green text-premium-white rounded-full flex items-center justify-center font-bold shadow-xs shrink-0">
            <UsersContainerIcon />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-neutral-800 tracking-tight truncate">Central Driver Comm-Link</h3>
            <p className="text-[11px] text-neutral-500 font-medium truncate">Oche, Ibrahim, Chinedu, You</p>
          </div>
        </div>

        {/* System Utility Row Parameters */}
        <div className="flex items-center gap-3 text-neutral-500 shrink-0">
          <Search className="w-4 h-4 cursor-pointer hover:text-neutral-800 transition-colors" />
          <MoreVertical className="w-4 h-4 cursor-pointer hover:text-neutral-800 transition-colors" />
        </div>
      </div>

      {/* 📜 WHATSAPP CHAT TIMELINE: Implements the authentic warmth texture framework */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#efeae2] space-y-2.5 relative">
        {/* Subtle geometric pattern placeholder layer if needed */}
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {messages.map((msg) => {
          const isOutgoing = msg.isMe;
          
          return (
            <div 
              key={msg.id} 
              className={`flex w-full relative z-10 ${isOutgoing ? 'justify-end' : 'justify-start'}`}
            >
              {/* 🟢 WHATSAPP MESSAGE BUBBLE LAYOUT SCHEMA */}
              <div className={`
                max-w-[85%] sm:max-w-[65%] rounded-lg px-3 py-1.5 shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] relative flex flex-col min-w-[80px]
                ${isOutgoing 
                  ? 'bg-[#d9fdd3] text-neutral-900 rounded-tr-none' 
                  : 'bg-premium-white text-neutral-900 rounded-tl-none'
                }
              `}>
                
                {/* Internal Group Identity Stamp (Renders only on incoming member feeds) */}
                {!isOutgoing && (
                  <div className={`text-[11px] font-bold pb-0.5 tracking-tight ${getSenderColor(msg.senderRole)}`}>
                    {msg.senderName} <span className="text-neutral-400 font-normal text-[9px] ml-1">({msg.senderRole})</span>
                  </div>
                )}

                {/* Main Message Content Paragraph Core */}
                <div className="text-[13px] font-normal leading-relaxed pr-12 whitespace-pre-wrap break-words pb-1">
                  {msg.text}
                </div>

                {/* Integrated Floating Metadata Badge Layer */}
                <div className="absolute bottom-1 right-2 flex items-center gap-1 select-none pointer-events-none">
                  <span className="text-[9px] text-neutral-400 font-medium font-mono">
                    {msg.timestamp}
                  </span>
                  {isOutgoing && (
                    <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] stroke-[2.5]" />
                  )}
                </div>

              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 📥 🟢 INTEGRATED INPUT CAPSULE CONTROL TRAY */}
      <form 
        onSubmit={handleSendMessage}
        className="px-4 py-3 bg-[#f0f2f5] border-t border-neutral-200/80 flex items-center justify-between shrink-0 relative z-20 pointer-events-auto w-full gap-3"
      >
        {/* The Capsule Body Wrapping Structure */}
        <div className="flex-1 bg-premium-white border border-neutral-200/60 rounded-full flex items-center pl-4 pr-1.5 py-1.5 transition-all duration-150 shadow-2xs focus-within:ring-1 focus-within:ring-brand-green/20">
          
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message"
            className="flex-1 bg-transparent border-none outline-none text-sm text-neutral-800 placeholder-neutral-400 min-w-0 py-1"
          />

          {/* 🟢 NESTED END ACTION ICON TRIGGER: Enclosed cleanly inside the text channel */}
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="w-9 h-9 flex items-center justify-center bg-brand-green hover:bg-brand-green/90 text-premium-white rounded-full transition-all duration-150 shrink-0 disabled:opacity-0 disabled:scale-75 disabled:pointer-events-none transform shadow-xs"
            aria-label="Dispatch outbound statement packet"
          >
            <Send className="w-4 h-4 transform rotate-0 ml-0.5 fill-current text-premium-white stroke-none" />
          </button>
        </div>
      </form>

    </div>
  );
};

// Micro Composite UI Asset to populate header circles cleanly
const UsersContainerIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-3.394M18.354 12a4.426 4.426 0 002.247-3.924M13.5 1H10.5M10.5 4.75V1M10.5 23H13.5M13.5 19.25V23M3.741 15.326A9.093 9.093 0 017.5 12M3.394 8.076A4.426 4.426 0 015.642 12m14.617 3.326a9.093 9.093 0 00-3.741-3.326m3.347-7.25a4.426 4.426 0 00-2.247 3.924M12 12a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 0114 0H5z" />
  </svg>
);