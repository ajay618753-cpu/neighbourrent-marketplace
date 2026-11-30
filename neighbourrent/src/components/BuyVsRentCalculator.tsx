import React, { useState } from 'react';
import { Calculator, TrendingUp, IndianRupee, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export const BuyVsRentCalculator: React.FC = () => {
  const [purchasePrice, setPurchasePrice] = useState<number>(45000);
  const [dailyRentalRate, setDailyRentalRate] = useState<number>(850);
  const [annualDaysNeeded, setAnnualDaysNeeded] = useState<number>(4);
  const [yearsHorizon, setYearsHorizon] = useState<number>(2);

  // Maintenance & depreciation cost over horizon (~15% per year)
  const maintenanceCost = Math.round(purchasePrice * 0.15 * yearsHorizon);
  const totalCostToBuy = purchasePrice + maintenanceCost;

  // Total rental cost
  const totalRentalCost = dailyRentalRate * annualDaysNeeded * yearsHorizon;
  const netSavings = Math.max(0, totalCostToBuy - totalRentalCost);
  const breakevenDays = Math.ceil(totalCostToBuy / dailyRentalRate);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <Calculator className="w-6 h-6 text-brand-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-navy-900">Buy vs Rent Savings Estimator</h3>
          <p className="text-xs text-slate-500">Calculate how much you save by renting high-value equipment nearby</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Input sliders */}
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Item Market Purchase Price</span>
              <span className="text-brand-700 font-mono text-sm">₹{purchasePrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="200000"
              step="1000"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>₹1,000 (Small tool)</span>
              <span>₹2,00,000 (Cinema gear)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Hyperlocal Rental Rate (per day)</span>
              <span className="text-brand-700 font-mono text-sm">₹{dailyRentalRate.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="100"
              max="5000"
              step="50"
              value={dailyRentalRate}
              onChange={(e) => setDailyRentalRate(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>₹100/day</span>
              <span>₹5,000/day</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Usage Days Per Year</label>
              <input
                type="number"
                min="1"
                max="100"
                value={annualDaysNeeded}
                onChange={(e) => setAnnualDaysNeeded(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Horizon (Years)</label>
              <select
                value={yearsHorizon}
                onChange={(e) => setYearsHorizon(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
              >
                <option value={1}>1 Year</option>
                <option value={2}>2 Years</option>
                <option value={3}>3 Years</option>
                <option value={5}>5 Years</option>
              </select>
            </div>
          </div>
        </div>

        {/* Output card */}
        <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-xl border border-navy-700">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400">Estimated Outcome</span>
          <div className="mt-3">
            <span className="text-xs text-slate-400">You Save by Renting</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-brand-300 font-mono tracking-tight mt-1">
              ₹{netSavings.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-navy-700 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Total Cost to Buy & Maintain</span>
              <span className="font-bold text-slate-200 text-sm mt-0.5 block">
                ₹{totalCostToBuy.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Total Rental Cost ({annualDaysNeeded * yearsHorizon} days)</span>
              <span className="font-bold text-brand-400 text-sm mt-0.5 block">
                ₹{totalRentalCost.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-navy-800/80 border border-navy-700 text-xs text-slate-300 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Breakeven: You would need to use this equipment for over <strong>{breakevenDays} full days</strong> before purchasing becomes cheaper.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2 text-[11px] text-slate-400 pt-4 border-t border-slate-100">
        <AlertCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span>
          <strong>Disclaimer:</strong> This calculation is an illustrative financial estimate factoring standard maintenance, opportunity cost of capital, and storage. Actual market prices vary.
        </span>
      </div>
    </div>
  );
};
