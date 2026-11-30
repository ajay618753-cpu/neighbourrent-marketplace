import React from 'react';
import { useAuth } from '../services/authContext';
import { ShieldCheck, RotateCcw, UserCheck, ArrowRightLeft, Sparkles } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  const { currentUser, activeRole, switchDemoUser, toggleRoleView, resetDemoData, isPro } = useAuth();

  return (
    <div className="bg-navy-900 text-white text-xs py-2 px-4 border-b border-navy-800 shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Active identity */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] border border-brand-500/40">
            <Sparkles className="w-3 h-3 text-brand-400" /> Demo Sandbox
          </span>
          <span className="text-slate-300">
            Logged in as: <strong className="text-white">{currentUser?.name}</strong>{' '}
            <span className="capitalize text-brand-300 bg-navy-800 px-1.5 py-0.5 rounded border border-navy-700">
              Role: {activeRole} {isPro && activeRole === 'owner' ? '(Pro Plan)' : ''}
            </span>
          </span>
        </div>

        {/* Middle: 1-Click Persona Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-400 text-[11px] hidden sm:inline">Switch Demo:</span>
          <button
            onClick={() => switchDemoUser('renter')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
              currentUser?.id === 'user-renter-1' && activeRole === 'renter'
                ? 'bg-brand-600 text-white shadow-sm font-semibold'
                : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
            }`}
            title="Switch to Renter Persona (Priya Sharma)"
          >
            Renter (Priya)
          </button>

          <button
            onClick={() => switchDemoUser('owner_pro')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
              currentUser?.id === 'user-owner-pro'
                ? 'bg-brand-600 text-white shadow-sm font-semibold'
                : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
            }`}
            title="Switch to Pro Owner Persona (Rajesh Patel)"
          >
            Pro Owner (Rajesh)
          </button>

          <button
            onClick={() => switchDemoUser('owner_free')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
              currentUser?.id === 'user-owner-free'
                ? 'bg-brand-600 text-white shadow-sm font-semibold'
                : 'bg-navy-800 text-slate-300 hover:bg-navy-700'
            }`}
            title="Switch to Free Owner Persona (Amit Verma)"
          >
            Free Owner (Amit)
          </button>

          <button
            onClick={() => switchDemoUser('admin')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
              currentUser?.role === 'admin'
                ? 'bg-amber-600 text-white shadow-sm font-semibold'
                : 'bg-navy-800 text-amber-300 hover:bg-navy-700'
            }`}
            title="Switch to Platform Administrator (Ajay Singh Patel)"
          >
            Admin Portal
          </button>
        </div>

        {/* Right: Dual-Role Switch & Reset */}
        <div className="flex items-center gap-2">
          {currentUser?.role !== 'admin' && (
            <button
              onClick={toggleRoleView}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-navy-800 text-slate-200 hover:bg-navy-700 transition text-[11px] border border-navy-700"
              title="Toggle between Renting and Listing view under same account"
            >
              <ArrowRightLeft className="w-3 h-3 text-brand-400" />
              <span>Switch to {activeRole === 'owner' ? 'Renter' : 'Owner'} Mode</span>
            </button>
          )}

          <button
            onClick={() => {
              if (confirm('Reset all demo data to default sample state? This will restore initial listings, bookings, and test records.')) {
                resetDemoData();
              }
            }}
            className="flex items-center gap-1 text-slate-400 hover:text-rose-400 transition text-[11px] px-2 py-1 rounded hover:bg-navy-800"
            title="Reset demonstration data"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
