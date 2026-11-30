import React from 'react';
import { Layers, ShieldCheck, CheckCircle2, Clock, MapPin, IndianRupee, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Step-by-Step Guide</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          How NeighbourRent Operates
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          From finding a drill or camera near your street to completing return inspection and getting your deposit back.
        </p>
      </div>

      <div className="space-y-6">
        {[
          {
            step: '01',
            title: 'Browse & Discover Nearby Equipment',
            desc: 'Search our hyperlocal marketplace for tools, cameras, DJ systems, and electronics by city (Durg, Bhilai, Raipur) or neighbourhood. Review photos, hourly/daily pricing, refundable security deposits, and past verified renter ratings.',
          },
          {
            step: '02',
            title: 'Request Booking & Owner Confirmation',
            desc: 'Choose your rental dates or hours. Submit your booking request directly to the equipment owner. The owner reviews the schedule and accepts or declines with 1-click.',
          },
          {
            step: '03',
            title: 'Transparent Checkout & Deposit Escrow',
            desc: 'Pay the agreed rental charge, the transparent ₹19 booking facilitation fee, and the refundable security deposit via UPI or card. Zero commission is ever charged on the security deposit.',
          },
          {
            step: '04',
            title: 'Digital Agreement & Mutual Handover Inspection',
            desc: 'Meet the owner at the confirmed pickup point. Both parties conduct a mutual physical check, take handover condition photographs in the app, confirm included accessories, and execute the digital rental agreement.',
          },
          {
            step: '05',
            title: 'Consent-Based Rental Location Telemetry',
            desc: 'During active custody, the renter can enable foreground location sharing to reassure the owner of expensive gear. Sharing operates strictly while the app is active and can be paused at any time.',
          },
          {
            step: '06',
            title: 'Return Inspection & 100% Deposit Refund',
            desc: 'Return the equipment. Both parties photograph the returned item. Once the owner confirms working order, location telemetry terminates immediately and 100% of your deposit is refunded.',
          },
        ].map((item) => (
          <div key={item.step} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-6 items-start">
            <span className="text-3xl sm:text-4xl font-extrabold text-brand-600 font-mono shrink-0">
              {item.step}
            </span>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-navy-900">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-brand-500/25 transition"
        >
          <span>Start Exploring Available Equipment</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
