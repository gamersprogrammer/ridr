import React, { useState } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, MapPin, Clock, BrainCircuit } from 'lucide-react';
import { Modal } from '@/components/ui/Modal'; 
import { Input } from '@/components/ui/Input'; 
import { Button } from '@/components/ui/Button'; 
import { useToastStore } from '@/store/useToastStore';
import { auth } from '@/lib/firebase'; 
import { SeatGrid, CampusSeat } from './SeatGrid'; 
import { apiFetch } from '@/lib/api';

interface AiPredictiveBookingProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AiPrediction {
  intent_summary: string;
  matched_route: string;
  target_bus_name: string;
  estimated_fare: string;
  confidence_score: 'high' | 'medium' | 'low';
  reasoning: string;
  seat_prompt: string; 
}

export const AiPredictiveBooking: React.FC<AiPredictiveBookingProps> = ({ isOpen, onClose }) => {
  const showToast = useToastStore.getState().showToast;
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<AiPrediction | null>(null);
  
  // 🟢 Layout States: Switch between prediction match card view and live seating grid view
  const [currentStep, setCurrentStep] = useState<'prediction' | 'seating'>('prediction');
  const [seatMatrix, setSeatMatrix] = useState<CampusSeat[]>([]);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);

 const handleAiInference = async (overridePrompt?: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      showToast("Session missing. Please re-authenticate.", "error");
      return;
    }

    setLoading(true);
    setPrediction(null);
    setSelectedSeatId(null);
    setCurrentStep('prediction');
    
    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const activePromptValue = overridePrompt !== undefined ? overridePrompt : prompt;

    try {
      // 🟢 Uses apiFetch: carries HttpOnly session cookies & X-CSRF-Token headers automatically
      const response = await apiFetch('/api/ai/predict-ride', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_prompt: activePromptValue,
          current_time: currentTimeStr,
          location_context: 'Campus Terminal',
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Predictive analysis failed.');
      
      setPrediction(data.prediction);
      setSeatMatrix(data.seats || []); 
    } catch (err: any) {
      showToast(err.message || 'AI engine could not compile a match.', 'error');
    } finally {
      setLoading(false);
    }
  };

const executeInstantBooking = async () => {
    const currentUser = auth.currentUser;
    if (!prediction || !currentUser || !selectedSeatId) return;
    setLoading(true);
    
    try {
      // 🟢 Uses apiFetch: automatically attaches HttpOnly session cookies & X-CSRF-Token headers
      const response = await apiFetch('/api/rides/book', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          busName: prediction.target_bus_name,
          seatId: selectedSeatId.toLowerCase().trim(), 
          fare: prediction.estimated_fare,
          route: prediction.matched_route,
        }),
      });

      if (!response.ok) throw new Error('Booking execution failed.');
      
      showToast(`Seat ${selectedSeatId.toUpperCase()} booked successfully!`, 'success');
      onClose();
    } catch (err) {
      showToast('Failed to complete transaction allocation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={currentStep === 'seating' ? "Select Your Seat Location" : "ridR AI Smart Booking"}
    >
      <div className="p-6 flex flex-col gap-5 bg-white max-h-[85vh] overflow-y-auto">
        
        {/* STEP 1 VIEW LAYOUT: INFERENCE LOGIC BASELINE */}
          {currentStep === 'prediction' && (
          <>
            <div className="flex flex-col gap-1">
              <Input
                label="Where are you heading to outside school?"
                placeholder="Owerri by douglas.."
                value={prompt}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrompt(e.target.value)}
                disabled={loading}
                icon={({ className }) => (
                  <button
                    type="button"
                    onClick={() => handleAiInference()}
                    disabled={loading || !prompt.trim()}
                    className={`${className} text-brand-green hover:opacity-80 transition disabled:opacity-30 focus:outline-none`}
                  >
                    <Sparkles className="w-4 h-4 fill-brand-green/10" />
                  </button>
                )}
              />
            </div>

            {!prediction && !loading && (
              <div className="flex flex-col gap-3 -mt-1">
                <span className="text-xs font-normal text-neutral-500 tracking-wide flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Off-Campus Quick Prompts
                </span>

                {/* Quick Selection Chips */}
                <div className="flex flex-wrap gap-2">
                  <button 
                    type="button"
                    onClick={() => setPrompt('Heading back to my lodge at Ihiagwa')}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl transition duration-150 focus:outline-none ${
                      prompt === 'Heading back to my lodge at Ihiagwa'
                        ? 'bg-premium-white text-black border border-neutral-300'
                        : 'bg-neutral-100 hover:bg-neutral-200 text-black active:bg-neutral-300'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Return to Ihiagwa Lodge
                  </button>

                  <button 
                    type="button"
                    onClick={() => setPrompt('Going towards Nekede axis for the weekend')}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl transition duration-150 focus:outline-none ${
                      prompt === 'Going towards Nekede axis for the weekend'
                        ? 'bg-premium-white text-black border border-neutral-300'
                        : 'bg-neutral-100 hover:bg-neutral-200 text-black active:bg-neutral-300'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Move to Nekede Axis
                  </button>

                  <button 
                    type="button"
                    onClick={() => setPrompt('Heading to Eziobodo')}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl transition duration-150 focus:outline-none ${
                      prompt === 'Heading to Eziobodo'
                        ? 'bg-premium-white text-black border border-neutral-300'
                        : 'bg-neutral-100 hover:bg-neutral-200 text-black active:bg-neutral-300'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Exit to Eziobodo
                  </button>
                </div>

                {/* Primary Action Button */}
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => handleAiInference()}
                  disabled={!prompt}
                  className="w-full mt-1 inline-flex items-center justify-center gap-2 text-xs font-bold px-4 py-2.5 active:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl shadow-sm transition focus:outline-none"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  AI ride book
                </Button  >
              </div>
            )}

            {loading && (
              <div className="animate-pulse flex flex-col gap-2 p-4 bg-neutral-50 border border-neutral-200 rounded-2xl">
                <div className="h-3 bg-neutral-200 rounded w-1/4"></div>
                <div className="h-4 bg-neutral-300 rounded w-5/6 mt-1"></div>
              </div>
            )}

            {prediction && (
              <div className="border border-neutral-200 bg-premium-white p-4 rounded-2xl flex flex-col gap-3.5 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-normal tracking-wider text-brand-green bg-brand-green/10 px-2 py-0.5 rounded-md">
                      Off-Campus Predictor ({prediction.confidence_score} match)
                    </span>
                    <h4 className="text-sm font-base text-black mt-2">{prediction.intent_summary}</h4>
                  </div>
                  <BrainCircuit className="w-5 h-5 text-neutral-500 shrink-0 stroke-[1.5]" />
                </div>

                <div className="bg-card-surface rounded-xl p-3.5 flex flex-col gap-2 text-xs">
                  <div className="flex items-center gap-2 font-medium text-black">
                    <MapPin className="w-4 h-4 text-neutral-500 shrink-0" />
                    {prediction.matched_route}
                  </div>
                  <div className="flex items-center justify-between text-black font-semibold pt-2 mt-1">
                    <span className="flex items-center gap-2 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-neutral-500" /> {prediction.target_bus_name}
                    </span>
                    <span className="font-extrabold text-neutral-800 text-sm">
                      {prediction.estimated_fare}
                    </span>
                  </div>
                </div>

                <div className="text-[12px] text-neutral-700 bg-neutral-50 border border-neutral-100 p-3 rounded-xl font-normal leading-relaxed">
                  🤖 {prediction.seat_prompt}
                </div>

                <p className="text-[11px] text-neutral-500 font-normal leading-relaxed">
                  <strong>Habit & Route Analysis:</strong> {prediction.reasoning}
                </p>

                {/* Next Step Transition Trigger */}
                <Button
                  type="button"
                  onClick={() => setCurrentStep('seating')}
                  disabled={prediction.confidence_score === 'low' && prediction.target_bus_name.includes("None")}
                  variant="primary" 
                  className="w-full flex items-center justify-center gap-1.5 py-3"
                >
                  <span>Select Boarding Position</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </>
        )}

        {/* 🟢 STEP 2 VIEW LAYOUT: IN-MODAL SEAT GRID PORTAL VIEW */}
        {currentStep === 'seating' && prediction && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-5 duration-200">
            {/* Back Button Element to reset choices */}
            <button
              type="button"
              onClick={() => setCurrentStep('prediction')}
              className="text-xs font-semibold text-neutral-500 hover:text-black flex items-center gap-1 transition w-fit focus:outline-none"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to match coordinates</span>
            </button>

            {/* AI Prompt Content Notification Box */}
            <div className="text-[12px] text-neutral-700 bg-neutral-50 border border-neutral-100 p-3.5 rounded-xl font-normal leading-relaxed">
              🤖 {prediction.seat_prompt || "Please select an open seat position from the bus manifest matrix configuration grid below to complete assignment logs:"}
            </div>

            {/* Injected SeatGrid View Container matching your style structures */}
            <div className="py-2">
              <SeatGrid 
                seats={seatMatrix}
                selectedSeatId={selectedSeatId}
                onSeatSelect={(id) => setSelectedSeatId(id)}
              />
            </div>

            {/* Final execution block action link */}
            <Button
              type="button"
              onClick={executeInstantBooking}
              disabled={loading || !selectedSeatId}
              variant="primary" 
              className="w-full flex items-center justify-center gap-1.5 py-3.5"
            >
              <span>
                {selectedSeatId 
                  ? `Confirm Seat ${selectedSeatId.toUpperCase()} & Reserve Ticket` 
                  : 'Choose a position to secure booking'
                }
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

      </div>
    </Modal>
  );
};