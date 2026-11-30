import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  CreditCard,
  Smartphone,
  Building,
  CheckCircle2,
  ChevronRight,
  Info,
} from 'lucide-react';

interface RazorpayModalProps {
  isOpen: boolean;
  orderId: string;
  amount: number; // in paise
  currency: string;
  keyId: string;
  name: string;
  description: string;
  prefill: {
    name: string;
    email?: string;
    contact?: string;
  };
  onSuccess: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => Promise<void>;
  onDismiss: () => void;
}

export const RazorpayModal: React.FC<RazorpayModalProps> = ({
  isOpen,
  orderId,
  amount,
  currency,
  keyId,
  name,
  description,
  prefill,
  onSuccess,
  onDismiss,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiVpa, setUpiVpa] = useState('success@razorpay');
  const [cardNumber, setCardNumber] = useState('4012 0000 0000 0002');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('111');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authStep, setAuthStep] = useState<string>('');

  const displayRupees = Math.round(amount / 100);

  const handleAuthorize = async () => {
    setIsAuthorizing(true);
    setAuthStep('Contacting Razorpay Banking Switch...');

    await new Promise((r) => setTimeout(r, 600));
    setAuthStep('Verifying 2-Factor RBI Authentication...');

    await new Promise((r) => setTimeout(r, 500));
    setAuthStep('Capturing Authorization...');

    const simulatedPaymentId = `pay_test_${Date.now().toString(36).toUpperCase()}_${Math.random().toString(36).substring(2, 6)}`;

    try {
      await onSuccess({
        razorpay_order_id: orderId,
        razorpay_payment_id: simulatedPaymentId,
        razorpay_signature: 'test_sandbox_signature_authorized',
      });
    } catch (err) {
      setIsAuthorizing(false);
      setAuthStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 text-slate-800 relative">
        {/* Razorpay Brand Header */}
        <div className="bg-[#0F172A] text-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black tracking-widest text-emerald-400 uppercase bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                  Razorpay Sandbox
                </span>
                <span className="text-[10px] font-mono text-slate-400">TEST MODE</span>
              </div>
              <h3 className="text-base font-extrabold mt-1">{name}</h3>
              <p className="text-xs text-slate-300 line-clamp-1">{description}</p>
            </div>

            <button
              onClick={onDismiss}
              className="text-slate-400 hover:text-white p-1 rounded-full transition"
              title="Close Checkout"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-700/60 flex justify-between items-baseline">
            <span className="text-xs text-slate-400 font-medium">Order: <span className="font-mono">{orderId.slice(-10)}</span></span>
            <span className="text-xl font-extrabold text-white font-mono">₹{displayRupees.toLocaleString()}</span>
          </div>
        </div>

        {/* Payment Methods Navigation Bar */}
        <div className="grid grid-cols-3 bg-slate-100 text-xs font-bold border-b border-slate-200">
          <button
            onClick={() => setActiveTab('upi')}
            className={`py-3 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'upi' ? 'bg-white text-brand-700 border-b-2 border-brand-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>UPI</span>
          </button>

          <button
            onClick={() => setActiveTab('card')}
            className={`py-3 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'card' ? 'bg-white text-brand-700 border-b-2 border-brand-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Card</span>
          </button>

          <button
            onClick={() => setActiveTab('netbanking')}
            className={`py-3 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'netbanking' ? 'bg-white text-brand-700 border-b-2 border-brand-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>NetBanking</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 space-y-4">
          {/* TAB 1: UPI */}
          {activeTab === 'upi' && (
            <div className="space-y-3 text-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Select UPI App or Enter VPA
              </span>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setUpiVpa('gpay.user@okhdfcbank')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition flex flex-col items-center gap-1 ${
                    upiVpa.includes('okhdfcbank') ? 'border-brand-600 bg-brand-50/50 text-brand-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-base font-black text-blue-600">GPay</span>
                  <span className="text-[10px] text-slate-500 font-normal">Google Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUpiVpa('phonepe.user@ybl')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition flex flex-col items-center gap-1 ${
                    upiVpa.includes('ybl') ? 'border-brand-600 bg-brand-50/50 text-brand-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-base font-black text-purple-600">PhonePe</span>
                  <span className="text-[10px] text-slate-500 font-normal">Fast UPI</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUpiVpa('paytm.user@paytm')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition flex flex-col items-center gap-1 ${
                    upiVpa.includes('paytm') ? 'border-brand-600 bg-brand-50/50 text-brand-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-base font-black text-sky-600">Paytm</span>
                  <span className="text-[10px] text-slate-500 font-normal">UPI Wallet</span>
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Virtual Payment Address (VPA)
                </label>
                <input
                  type="text"
                  value={upiVpa}
                  onChange={(e) => setUpiVpa(e.target.value)}
                  placeholder="success@razorpay"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs focus:ring-brand-500 focus:border-brand-500"
                />
                <p className="text-[10px] text-emerald-700 font-medium mt-1">
                  Tip: Use <strong>success@razorpay</strong> for guaranteed instant authorization.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: CARDS */}
          {activeTab === 'card' && (
            <div className="space-y-3 text-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                RuPay / Visa / MasterCard Test Simulation
              </span>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Expiry MM/YY</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">CVV</label>
                  <input
                    type="password"
                    maxLength={3}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-500">
                Test credentials auto-filled. RBI 2FA OTP simulation will be processed automatically.
              </div>
            </div>
          )}

          {/* TAB 3: NETBANKING */}
          {activeTab === 'netbanking' && (
            <div className="space-y-3 text-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Select Popular Indian Bank
              </span>

              <div className="grid grid-cols-2 gap-2">
                {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank'].map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`p-2.5 rounded-xl border text-left font-bold transition flex items-center justify-between ${
                      selectedBank === bank ? 'border-brand-600 bg-brand-50/50 text-brand-800' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{bank}</span>
                    {selectedBank === bank && <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Authorizing Status Overlay */}
          {isAuthorizing && (
            <div className="p-3 bg-brand-50 border border-brand-200 rounded-xl text-xs text-brand-900 flex items-center gap-2.5 animate-pulse">
              <div className="w-4 h-4 border-2 border-brand-600 border-t-transparent rounded-full animate-spin shrink-0" />
              <span className="font-semibold">{authStep || 'Processing payment...'}</span>
            </div>
          )}

          {/* Bottom Action Pay Button */}
          <button
            onClick={handleAuthorize}
            disabled={isAuthorizing}
            className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <Lock className="w-4 h-4" />
            <span>{isAuthorizing ? 'Authorizing Payment...' : `Authorize & Pay ₹${displayRupees.toLocaleString()}`}</span>
          </button>

          {/* Footer security badge */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              Verified Razorpay Test Engine
            </span>
            <span className="font-mono">Key: {keyId.slice(0, 12)}...</span>
          </div>
        </div>
      </div>
    </div>
  );
};
