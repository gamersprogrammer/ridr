import React, { useState, useRef, useEffect } from 'react';
import { Send, Users, Shield, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export const DriverChatRoom: React.FC = () => {
  // 1. Mock Real-Time Thread Feed Configuration
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', senderName: 'Driver Oche', senderRole: 'Coach 01', text: 'Heavy traffic build-up near the FUTO Bank Road intersection. Advise Coach 02 to take the bypass detour.', timestamp: '17:02', isMe: false },
    { id: '2', senderName: 'Driver Ibrahim', senderRole: 'Coach 03', text: 'Roger that, heading toward SEET via the engineering link instead.', timestamp: '17:05', isMe: false },
    { id: '3', senderName: 'Martin Septimus', senderRole: 'Admin / Dispatch', text: 'Excellent coordination. Coach 02, please confirm your current position slot.', timestamp: '17:08', isMe: true },
    { id: '4', senderName: 'Driver Chinedu', senderRole: 'Coach 02', text: 'Just cleared Ihiagwa Gate Terminal. Completely filled with 8 passengers.', timestamp: '17:10', isMe: false },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // 2. Behavioral Polish: Force smooth scroll adjustments to the bottom anchor on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 3. Message Dispatch Engine Handler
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

  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl h-[calc(100vh-12rem)] flex flex-col overflow-hidden shadow-xs text-left animate-in fade-in duration-150">
      
      {/* Dynamic Chat Header Panel Layout */}
      <div className="bg-neutral-50 border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-green/10 text-brand-green rounded-xl flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-neutral-900 tracking-tight">Central Driver Comm-Link</h3>
            <p className="text-[11px] text-neutral-400 font-medium">Unified Broadcast Room • 4 active operators</p>
          </div>
        </div>

        {/* Room Participants Status Badge */}
        <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-md text-[10px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>ridR Chat room</span>
        </div>
      </div>

      {/* 📜 MESSAGES TIMELINE BOX SCROLL WINDOW */}
      <div className="flex-1 overflow-y-auto p-6 bg-premium-white space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col max-w-[75%] ${msg.isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
          >
            {/* Sender Identity String Tag */}
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 mb-1 px-1">
              <span>{msg.senderName}</span>
              <span className="text-neutral-300">•</span>
              <span className={msg.isMe ? 'text-brand-green' : 'text-neutral-500'}>{msg.senderRole}</span>
            </div>

            {/* Bubble Canvas Shell Layout */}
            <div className={`p-3.5 rounded-2xl text-xs font-medium leading-relaxed  ${
              msg.isMe 
                ? 'bg-brand-green/80 text-premium-white rounded-tr-none shadow-xs' 
                : 'bg-card-surface text-neutral-800  rounded-tl-none shadow-xs'
            }`}>
              <p>{msg.text}</p>
            </div>

            {/* Micro Timestamp Display */}
            <span className="text-[9px] text-neutral-400 font-medium mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}
        {/* Scroll Target Element Reference Anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* 📥 CHAT USER ENTRY CONTROL PANEL BOX */}
      <form 
        onSubmit={handleSendMessage}
        className="p-4 bg-card-surface border-t border-neutral-200 flex items-center gap-3 shrink-0"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Broadcast operational update to driver pool..."
          className="flex-1 text-xs font-semibold px-4 py-3.5 bg-premium-white border border-neutral-200 rounded-xl outline-none focus:border-brand-green transition-colors text-neutral-800"
        />
        <Button
          type="submit"
          disabled={!inputMessage.trim()}
          className="!py-3.5 !px-5 !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold shrink-0 shadow-sm flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </Button>
      </form>

    </div>
  );
};