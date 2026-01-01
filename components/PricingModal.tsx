
import React, { useState } from 'react';
import { Check, X, Sparkles, Zap, Shield, Crown, CreditCard } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate payment gateway delay
    setTimeout(() => {
      setIsProcessing(false);
      onUpgrade();
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md transition-all">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-400 rounded-full transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-8 pt-12 text-center border-b border-slate-50">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 rounded-2xl mb-4">
            <Crown size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">Unlock Full Access</h2>
          <p className="text-slate-500 mt-2 font-medium">Join 10,000+ architects of time</p>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto max-h-[60vh]">
          {/* Pro Plan Card */}
          <div className="relative p-6 rounded-[2rem] border-2 border-indigo-600 bg-indigo-50/30 overflow-hidden group">
            <div className="absolute -right-8 -top-8 w-24 h-24 bg-indigo-600/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">Best Value</span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">Chronos Pro</h3>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-slate-900">$9.99</p>
                <p className="text-xs font-bold text-slate-400">per month</p>
              </div>
            </div>

            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-slate-700 font-medium">
                <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Check size={12} strokeWidth={4} />
                </div>
                Unlimited AI Daily Planning
              </li>
              <li className="flex items-center gap-3 text-slate-700 font-medium">
                <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Check size={12} strokeWidth={4} />
                </div>
                Advanced Productivity Insights
              </li>
              <li className="flex items-center gap-3 text-slate-700 font-medium">
                <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Check size={12} strokeWidth={4} />
                </div>
                Priority Support & Voice Mode
              </li>
              <li className="flex items-center gap-3 text-slate-700 font-medium">
                <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Check size={12} strokeWidth={4} />
                </div>
                Custom Segment Icons & Colors
              </li>
            </ul>
          </div>

          {/* Free Plan (comparison) */}
          <div className="px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-600">Free Forever Plan</p>
              <p className="text-xs text-slate-400 font-medium">3 AI generations / day • Basic planning</p>
            </div>
            <p className="text-lg font-black text-slate-400">$0</p>
          </div>
        </div>

        <div className="p-8 border-t border-slate-50">
          <button 
            disabled={isProcessing}
            onClick={handlePayment}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-70"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <CreditCard size={20} />
                Subscribe Now
              </>
            )}
          </button>
          <p className="text-center text-[10px] text-slate-400 mt-4 uppercase tracking-widest font-bold">
            Secure checkout via Stripe • Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
};
