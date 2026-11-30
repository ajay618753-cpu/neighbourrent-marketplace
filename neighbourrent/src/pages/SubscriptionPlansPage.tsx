import React, { useState } from 'react';
import { useAuth } from '../services/authContext';
import {
  Sparkles,
  Check,
  ShieldCheck,
  TrendingUp,
  Layers,
  Wrench,
  BarChart3,
  Calendar,
  ArrowRight,
} from 'lucide-react';

export const SubscriptionPlansPage: React.FC = () => {
  const { currentUser, isPro, upgradeSubscription } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlanSelect = (tier: 'free' | 'pro') => {
    setIsProcessing(true);
    setTimeout(() => {
      upgradeSubscription(tier);
      setIsProcessing(false);
      alert(`Subscription plan updated to ${tier.toUpperCase()} successfully.`);
    }, 500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Owner Monetisation</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          Flexible Plans for Equipment Owners
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
          Start free with casual peer-to-peer rentals, or upgrade to Pro to cut platform commission in half and unlock advanced rental maintenance tools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        {/* FREE PLAN */}
        <div className={`bg-white rounded-3xl p-8 border flex flex-col justify-between transition ${
          !isPro ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-lg' : 'border-slate-200 shadow-sm'
        }`}>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-navy-900">Standard Owner</span>
              {!isPro && (
                <span className="text-[10px] bg-brand-100 text-brand-800 font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Your Current Plan
                </span>
              )}
            </div>

            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-navy-900 font-mono">₹0</span>
                <span className="text-xs text-slate-500 font-medium">/month forever</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Perfect for individuals renting 1 to 3 household tools occasionally.</p>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-600">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Up to <strong>3 Active Equipment Listings</strong></span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>8% Rental Commission</strong> per completed booking</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Standard booking management & in-app chat</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Digital rental agreements & handover sign-offs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% Refundable deposit escrow protection</span>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              onClick={() => handlePlanSelect('free')}
              disabled={!isPro || isProcessing}
              className={`w-full py-3 rounded-2xl text-xs font-bold transition border ${
                !isPro
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {!isPro ? 'Active Plan' : 'Downgrade to Free'}
            </button>
          </div>
        </div>

        {/* PRO PLAN */}
        <div className={`bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 text-white rounded-3xl p-8 border flex flex-col justify-between relative shadow-2xl ${
          isPro ? 'border-amber-400/80 ring-2 ring-amber-400/30' : 'border-navy-700'
        }`}>
          <div className="absolute -top-3.5 right-8 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-slate-950" /> Most Popular
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" /> Pro Owner Hub
              </span>
              {isPro && (
                <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Your Current Plan
                </span>
              )}
            </div>

            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-white font-mono">₹149</span>
                <span className="text-xs text-slate-400 font-medium">/month (Demo Sandbox)</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">Designed for creators, sound engineers, contractors, and multi-equipment owners.</p>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-200">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Up to <strong>20 Active Listings</strong> (vs 3 on Free)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong>Cut Commission to 4%</strong> (save 50% on every rental!)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong>Equipment Maintenance Reminders</strong> & service logs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Advanced monthly earnings charts & utilization metrics</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Priority placement & verified owner badge in search</span>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              onClick={() => handlePlanSelect('pro')}
              disabled={isPro || isProcessing}
              className={`w-full py-3.5 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg ${
                isPro
                  ? 'bg-navy-800 text-amber-300 border border-navy-700 cursor-default'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 shadow-amber-500/20'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{isPro ? 'Pro Plan Active' : 'Upgrade to Pro for ₹149/mo'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
        Demo Sandbox Mode: Upgrading or downgrading does not charge real cards. Test the immediate commission reduction from 8% down to 4% on bookings.
      </div>
    </div>
  );
};
