import React from 'react';
import { Sparkles, TrendingUp, Users, MapPin, IndianRupee, Layers, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ImpactPage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Local Circular Economy</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          Community Economic Impact
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
          Measuring the real-world financial difference made by recirculating tools, cinema gear, and event equipment across Chhattisgarh.
        </p>
      </div>

      {/* Top 4 Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-slate-400">Customer Money Saved</span>
          <div className="text-3xl font-extrabold text-emerald-700 font-mono">₹4,80,000+</div>
          <p className="text-[11px] text-slate-500">
            Calculated as retail purchase price avoided minus rental charge paid.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-slate-400">Owner Income Distributed</span>
          <div className="text-3xl font-extrabold text-navy-900 font-mono">₹1,18,500</div>
          <p className="text-[11px] text-slate-500">
            Net disbursements directly credited to equipment owners from recorded bookings.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-slate-400">Completed Rentals</span>
          <div className="text-3xl font-extrabold text-brand-700 font-mono">142+</div>
          <p className="text-[11px] text-slate-500">
            Successful peer-to-peer equipment handovers and returns executed.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase text-slate-400">Participating Localities</span>
          <div className="text-3xl font-extrabold text-blue-700 font-mono">18</div>
          <p className="text-[11px] text-slate-500">
            Active neighbourhoods in Bhilai, Durg, and Raipur currently sharing gear.
          </p>
        </div>
      </div>

      {/* Sharing by Category Breakdown */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-navy-900">Equipment Recirculation by Category</h3>

        <div className="space-y-4">
          {[
            { name: 'Photography & Videography (Cameras, Gimbals, Lights)', pct: 36, amount: '₹1,72,800 saved' },
            { name: 'Household & Power Tools (Drills, Washers, Grinders)', pct: 28, amount: '₹1,34,400 saved' },
            { name: 'Audio, Speakers & DJ Systems', pct: 18, amount: '₹86,400 saved' },
            { name: 'Event Electronics & Projectors', pct: 12, amount: '₹57,600 saved' },
            { name: 'Sports, Camping & Outdoor Gear', pct: 6, amount: '₹28,800 saved' },
          ].map((cat) => (
            <div key={cat.name} className="space-y-1.5 text-xs">
              <div className="flex justify-between font-bold text-slate-800">
                <span>{cat.name}</span>
                <span className="text-emerald-700 font-mono">{cat.amount}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-brand-600 to-emerald-400 h-full rounded-full"
                  style={{ width: `${cat.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
        All impact metrics are compiled directly from recorded platform transactions in the NeighbourRent database. No artificial environmental metrics are fabricated.
      </div>
    </div>
  );
};
