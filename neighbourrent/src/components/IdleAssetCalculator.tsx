import React, { useState } from 'react';
import { IndianRupee, TrendingUp, Sparkles, AlertTriangle, Layers, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const IdleAssetCalculator: React.FC = () => {
  const [equipmentValue, setEquipmentValue] = useState<number>(35000);
  const [dailyRentalRate, setDailyRentalRate] = useState<number>(650);
  const [daysRentedPerMonth, setDaysRentedPerMonth] = useState<number>(5);
  const [plan, setPlan] = useState<'free' | 'pro'>('free');

  const grossMonthlyIncome = dailyRentalRate * daysRentedPerMonth;
  const commissionRate = plan === 'pro' ? 0.04 : 0.08;
  const monthlyCommission = Math.round(grossMonthlyIncome * commissionRate);
  const subscriptionCost = plan === 'pro' ? 149 : 0;
  const netMonthlyIncome = grossMonthlyIncome - monthlyCommission - subscriptionCost;
  const annualNetIncome = netMonthlyIncome * 12;
  const paybackMonths = Math.ceil(equipmentValue / (netMonthlyIncome > 0 ? netMonthlyIncome : 1));

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-brand-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-navy-900">Idle Asset Income Estimator</h3>
          <p className="text-xs text-slate-500">Calculate how much money your unused tools, camera gear, and electronics can earn</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Controls */}
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Equipment Value</span>
              <span className="text-brand-700 font-mono text-sm">₹{equipmentValue.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="2000"
              max="150000"
              step="1000"
              value={equipmentValue}
              onChange={(e) => setEquipmentValue(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Expected Daily Rental Price</span>
              <span className="text-brand-700 font-mono text-sm">₹{dailyRentalRate.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="100"
              max="4000"
              step="50"
              value={dailyRentalRate}
              onChange={(e) => setDailyRentalRate(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Expected Rental Days Per Month</span>
              <span className="text-brand-700 font-mono text-sm">{daysRentedPerMonth} Days/mo</span>
            </div>
            <input
              type="range"
              min="1"
              max="25"
              step="1"
              value={daysRentedPerMonth}
              onChange={(e) => setDaysRentedPerMonth(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
          </div>

          {/* Plan selection */}
          <div className="pt-2">
            <span className="text-xs font-bold text-slate-700 block mb-2">Platform Owner Plan:</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlan('free')}
                className={`p-3 rounded-2xl border text-left transition ${
                  plan === 'free'
                    ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Free Owner</span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">₹0/mo</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">8% platform commission</p>
              </button>

              <button
                type="button"
                onClick={() => setPlan('pro')}
                className={`p-3 rounded-2xl border text-left transition ${
                  plan === 'pro'
                    ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Pro Owner
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">₹149/mo</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Only 4% commission</p>
              </button>
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="bg-gradient-to-br from-emerald-950 via-navy-900 to-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-xl border border-emerald-800/40">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Owner Net Payout</span>
          <div className="mt-3">
            <span className="text-xs text-slate-400">Estimated Monthly Earnings</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-brand-300 font-mono tracking-tight mt-1">
              ₹{netMonthlyIncome.toLocaleString('en-IN')}
              <span className="text-xs text-slate-400 font-normal"> /month</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-700/60 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Gross Monthly Rental</span>
              <span className="font-bold text-white text-sm mt-0.5 block">
                ₹{grossMonthlyIncome.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Platform Commission ({commissionRate * 100}%)</span>
              <span className="font-bold text-rose-300 text-sm mt-0.5 block">
                -₹{monthlyCommission.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-xl bg-navy-800/90 border border-slate-700/60 text-xs text-slate-300 space-y-1">
            <div className="flex justify-between font-bold">
              <span>Potential Annual Earnings:</span>
              <span className="text-emerald-400 font-mono text-sm">₹{annualNetIncome.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[11px] text-slate-400 pt-1">
              Recovers 100% of your equipment's initial cost in ~<strong>{paybackMonths} months</strong> of casual renting.
            </p>
          </div>

          <Link
            to="/owner/add-listing"
            className="mt-5 w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition shadow-lg shadow-brand-500/20"
          >
            <span>Start Listing My Equipment</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2 text-[11px] text-slate-400 pt-4 border-t border-slate-100">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
        <span>
          <strong>Revenue Disclaimer:</strong> Earnings are illustrative and not guaranteed. Actual rental frequency depends on locality demand, item condition, seasonal events, and competitive pricing.
        </span>
      </div>
    </div>
  );
};
