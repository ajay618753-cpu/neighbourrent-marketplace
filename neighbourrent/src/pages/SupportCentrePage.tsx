import React, { useState } from 'react';
import { HelpCircle, Search, MessageSquare, PhoneCall, Mail, ShieldCheck, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SupportCentrePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const categories = [
    { title: 'Refundable Security Deposits', desc: 'When and how your deposit is released after return inspection.' },
    { title: 'Handover & Inspection Verification', desc: 'How before/after photographic proof protects both parties.' },
    { title: 'Consent-Based Rental Telemetry', desc: 'How foreground location updates work and how to pause them.' },
    { title: 'Owner Pro Subscriptions', desc: '4% commission rate, listing limits, and maintenance logs.' },
    { title: 'Disputes & Damage Claims', desc: 'How administrative mediation arbitrates fair deposit deductions.' },
    { title: 'Safety & Trust Standards', desc: 'KYC identity verification and community guidelines in Chhattisgarh.' },
  ];

  const handleTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setTicketSubject('');
      setTicketMsg('');
      setIsSubmitted(false);
      alert('Support ticket submitted successfully. Our local hub coordinators will reply in-app.');
    }, 500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <h1 className="text-3xl font-extrabold text-navy-900">How Can We Help You?</h1>
        <p className="text-xs text-slate-500">
          Find answers about rental agreements, deposit refunds, handover inspections, and safety.
        </p>

        <div className="relative max-w-md mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search help topics, deposits, return rules..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white shadow-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, i) => (
          <div key={i} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-2 hover:border-brand-500 transition">
            <h3 className="text-xs font-bold text-navy-900">{cat.title}</h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">{cat.desc}</p>
          </div>
        ))}
      </div>

      {/* Ticket Support Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5 max-w-2xl mx-auto">
        <div>
          <h3 className="text-base font-bold text-navy-900">Raise a Support Ticket</h3>
          <p className="text-xs text-slate-500">Need assistance with an active booking, payout, or technical issue?</p>
        </div>

        <form onSubmit={handleTicket} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Subject</label>
            <input
              type="text"
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder="e.g. Question regarding deposit refund on Booking #BK-101"
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Details</label>
            <textarea
              rows={4}
              value={ticketMsg}
              onChange={(e) => setTicketMsg(e.target.value)}
              placeholder="Describe your inquiry with booking references where relevant..."
              required
              className="w-full p-3 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitted}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition"
          >
            {isSubmitted ? 'Submitting...' : 'Submit Support Request'}
          </button>
        </form>
      </div>
    </div>
  );
};
