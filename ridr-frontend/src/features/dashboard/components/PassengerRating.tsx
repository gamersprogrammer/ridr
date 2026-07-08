import React, { useState } from 'react';
import { db } from '@/lib/firebase'; 
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Star, MessageSquare, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface PassengerRatingProps {
  bookingId: string;
  driverId: string;
  passengerName: string;
  onSuccess?: () => void;
}

export const PassengerRating: React.FC<PassengerRatingProps> = ({
  bookingId,
  driverId,
  passengerName,
  onSuccess
}) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a star rating rating valuation to submit.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Write the permanent review document record to the database
      await addDoc(collection(db, "reviews"), {
        booking_id: bookingId,
        driver_id: driverId,
        passenger_name: passengerName,
        rating: rating,
        comment: comment.trim(),
        timestamp: serverTimestamp()
      });

      // 2. Optional: Mark the original booking status loop as "Reviewed"
      const bookingRef = doc(db, "bookings", bookingId);
      await updateDoc(bookingRef, { reviewed: true });

      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error("Failed to commit review log:", err);
      setError("Database storage error. Could not save review tracking context.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 text-center space-y-3 max-w-sm mx-auto shadow-xs animate-in fade-in zoom-in-95">
        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
        <h3 className="font-bold text-sm text-neutral-900">Feedback Transmitted</h3>
        <p className="text-xs text-neutral-500">Thank you for keeping our outbound institutional transit channels secure and accountable.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 text-left space-y-4 max-w-sm mx-auto shadow-xs font-sans">
      <div>
        <h3 className="font-bold text-sm text-neutral-900 tracking-tight">Rate Your Outbound Run</h3>
        <p className="text-[11px] text-neutral-400 font-medium">Your reviews help managers evaluate fleet operator performance parameters.</p>
      </div>

      <form onSubmit={handleSubmitReview} className="space-y-4">
        {/* Interactive Star Alignment System */}
        <div className="flex items-center gap-1.5 py-1 justify-center select-none">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-0.5 outline-none transition-transform active:scale-95"
            >
              <Star 
                className={`w-7 h-7 transition-colors ${
                  star <= (hoverRating || rating) 
                    ? 'fill-amber-400 text-amber-400' 
                    : 'text-neutral-200 fill-transparent'
                }`} 
              />
            </button>
          ))}
        </div>

        {/* Optional Comment Input Box Section */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Add Performance Comments
          </label>
          <div className="relative flex items-center">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g., Safe driving speed, highly professional..."
              maxLength={180}
              rows={3}
              className="w-full bg-[#f9fafb] border border-neutral-200 rounded-xl p-3 text-xs text-neutral-800 placeholder-neutral-400 focus:border-[#146321] focus:bg-white outline-none resize-none transition-all shadow-2xs font-medium"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-800 rounded-xl p-2.5 flex items-center gap-2 text-[11px]">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || rating === 0}
          className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-white text-xs font-bold py-2.5 rounded-xl hover:bg-neutral-800 transition disabled:opacity-40"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Logging Evaluation Index...</span>
            </>
          ) : (
            <span>Submit Operational Review</span>
          )}
        </button>
      </form>
    </div>
  );
};