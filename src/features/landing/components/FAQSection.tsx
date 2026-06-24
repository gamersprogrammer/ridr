import React, { useState, memo } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: "How accurate are the shuttle loop ETAs?",
    answer: "Our system calculates route loops in real time using automated dispatcher telemetries. Arrival windows scale dynamically based on current campus corridor load states and validation processing counts."
  },
  {
    question: "Can I cancel a reserved seat after deduction passes?",
    answer: "Yes, reservations can be cleanly dropped up to 10 minutes prior to the scheduled vehicle departure slot clock. Points route immediately back to your digital wallet balance pass."
  },
  {
    question: "How do terminal drivers know I booked a slot coordinates?",
    answer: "When you lock a seat position on our interactive grid matrix, it appends your index mapping parameters directly onto the live driver manifest ledger stream viewable on their control panel."
  },
  {
    question: "What happens if a vehicle track loop gets canceled?",
    answer: "In the rare event of a maintenance flag or transit loop disruption, our terminal system flags the transaction instance and fires an immediate automated point re-allocation pass to your card ledger."
  }
];

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      
      {/* Structural Title Column block */}
      <div className="md:col-span-4 text-left space-y-2 sticky top-24">
        <div className="w-10 h-10 bg-brand-green/10 text-brand-green rounded-xl flex items-center justify-center">
          <HelpCircle className="w-5 h-5" />
        </div>
        <h2 className="text-3xl font-black text-neutral-900 tracking-tight">Got Questions?</h2>
        {/* <p className="text-xs text-neutral-400 font-bold tracking-wider">Operational Pipeline Intel</p> */}
      </div>

      {/* Accordion List Loop Column */}
      <div className="md:col-span-8 w-full space-y-3">
        {FAQ_DATA.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div 
              key={idx}
              className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden transition-all duration-200 text-left shadow-xs"
            >
              <button
                type="button"
                onClick={() => toggleAccordion(idx)}
                className="w-full py-4 px-5 flex items-center justify-between font-bold text-neutral-800 text-sm outline-none hover:bg-neutral-50/50"
              >
                <span className={isOpen ? 'text-brand-green' : ''}>{item.question}</span>
                <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-200 shrink-0 ml-4 ${
                  isOpen ? 'transform rotate-180 text-brand-green' : ''
                }`} />
              </button>
              
              <div className={`transition-all duration-200 ease-in-out overflow-hidden ${
                isOpen ? 'max-h-40 border-t border-neutral-100' : 'max-h-0'
              }`}>
                <p className="p-5 text-xs text-neutral-500 font-normal leading-relaxed bg-[#fafafa]">
                  {item.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
};