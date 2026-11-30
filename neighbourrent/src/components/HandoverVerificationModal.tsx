import React, { useState } from 'react';
import { Booking } from '../types';
import { storageService } from '../services/storageService';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  X,
  Copy,
  Check,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

interface HandoverVerificationModalProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  userRole: 'owner' | 'renter';
}

export const HandoverVerificationModal: React.FC<HandoverVerificationModalProps> = ({
  booking,
  isOpen,
  onClose,
  userRole,
}) => {
  const [inputToken, setInputToken] = useState('');
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const myToken = booking.verificationToken || `NR-VERIFY-${booking.id.replace('book-', '')}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(myToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputToken.trim()) return;

    const isValid = storageService.verifyHandoverToken(booking.id, inputToken.trim());
    if (isValid) {
      setVerifyStatus('success');
    } else {
      setVerifyStatus('failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden space-y-0">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-navy-900">QR Handover Verification</h3>
              <p className="text-[11px] text-slate-500">Mutual handshake verification for booking confirmation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* QR Code Presentation Box */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 text-center space-y-3">
            <div className="inline-block p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              {/* High fidelity SVG QR pattern */}
              <svg
                viewBox="0 0 140 140"
                className="w-36 h-36 mx-auto text-navy-900"
                fill="currentColor"
              >
                {/* 3 Position Detection Patterns */}
                <rect x="10" y="10" width="35" height="35" rx="4" fill="#0b192c" />
                <rect x="16" y="16" width="23" height="23" rx="2" fill="#ffffff" />
                <rect x="21" y="21" width="13" height="13" rx="1" fill="#059669" />

                <rect x="95" y="10" width="35" height="35" rx="4" fill="#0b192c" />
                <rect x="101" y="16" width="23" height="23" rx="2" fill="#ffffff" />
                <rect x="106" y="21" width="13" height="13" rx="1" fill="#059669" />

                <rect x="10" y="95" width="35" height="35" rx="4" fill="#0b192c" />
                <rect x="16" y="101" width="23" height="23" rx="2" fill="#ffffff" />
                <rect x="21" y="106" width="13" height="13" rx="1" fill="#059669" />

                {/* Timing patterns and stylized data blocks */}
                <rect x="52" y="15" width="6" height="6" />
                <rect x="64" y="15" width="6" height="6" />
                <rect x="76" y="15" width="6" height="6" />
                <rect x="52" y="27" width="6" height="6" fill="#059669" />
                <rect x="76" y="27" width="6" height="6" fill="#059669" />

                <rect x="15" y="52" width="6" height="6" />
                <rect x="15" y="64" width="6" height="6" />
                <rect x="15" y="76" width="6" height="6" />

                <rect x="27" y="52" width="6" height="6" fill="#059669" />
                <rect x="27" y="76" width="6" height="6" fill="#059669" />

                <rect x="52" y="52" width="10" height="10" fill="#0b192c" />
                <rect x="68" y="52" width="8" height="8" fill="#059669" />
                <rect x="82" y="52" width="10" height="10" fill="#0b192c" />
                <rect x="52" y="68" width="8" height="8" fill="#059669" />
                <rect x="66" y="68" width="12" height="12" fill="#0b192c" />
                <rect x="84" y="68" width="8" height="8" fill="#059669" />
                <rect x="52" y="86" width="10" height="10" fill="#0b192c" />
                <rect x="68" y="86" width="8" height="8" fill="#059669" />
                <rect x="82" y="86" width="10" height="10" fill="#0b192c" />

                <rect x="100" y="52" width="7" height="7" />
                <rect x="115" y="52" width="7" height="7" fill="#059669" />
                <rect x="100" y="66" width="7" height="7" fill="#059669" />
                <rect x="115" y="66" width="7" height="7" />
                <rect x="100" y="80" width="7" height="7" />
                <rect x="115" y="80" width="7" height="7" fill="#059669" />

                <rect x="52" y="105" width="7" height="7" fill="#059669" />
                <rect x="66" y="105" width="7" height="7" />
                <rect x="80" y="105" width="7" height="7" fill="#059669" />
                <rect x="94" y="105" width="7" height="7" />
                <rect x="108" y="105" width="7" height="7" fill="#059669" />
                <rect x="122" y="105" width="7" height="7" />

                <rect x="52" y="119" width="7" height="7" />
                <rect x="66" y="119" width="7" height="7" fill="#059669" />
                <rect x="80" y="119" width="7" height="7" />
                <rect x="94" y="119" width="7" height="7" fill="#059669" />
                <rect x="108" y="119" width="7" height="7" />
                <rect x="122" y="119" width="7" height="7" fill="#059669" />
              </svg>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Booking Verification Token
              </span>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="font-mono text-base font-extrabold text-navy-900 tracking-wider">
                  {myToken}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1 text-slate-400 hover:text-brand-600 transition"
                  title="Copy token"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Show this QR or share this token with the other party at handover.
              </p>
            </div>
          </div>

          {/* Interactive Token Verification Input */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-navy-900 block">
              Verify Other Party&apos;s Handover Token
            </label>
            <form onSubmit={handleVerify} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. NR-VERIFY-101"
                value={inputToken}
                onChange={(e) => {
                  setInputToken(e.target.value);
                  setVerifyStatus('idle');
                }}
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono font-semibold uppercase focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-navy-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
              >
                <span>Verify</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {verifyStatus === 'success' && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Token matched! Confirmed correct counterparty for #{booking.bookingReference || booking.id}.</span>
              </div>
            )}

            {verifyStatus === 'failed' && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Token mismatch. Please verify token with the party in front of you.</span>
              </div>
            )}
          </div>

          {/* Explicit Legal / Security Clarification */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Cybersecurity Protocol:</strong> QR scanning or token entry confirms the mutual booking reference between renter and owner. It is not standalone proof of physical equipment condition. Pre-handover inspection photographs must still be submitted.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};