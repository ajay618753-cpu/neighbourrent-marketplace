import React, { useState } from 'react';
import { BuyVsRentCalculator } from '../components/BuyVsRentCalculator';
import { IdleAssetCalculator } from '../components/IdleAssetCalculator';
import { Calculator, TrendingUp, Sparkles, Layers } from 'lucide-react';

export const CalculatorsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'buy_vs_rent' | 'owner_income'>('buy_vs_rent');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
          <Calculator className="w-3.5 h-3.5 text-brand-600" />
          <span>Interactive Financial Decision Tools</span>
        </div>
        <h1 className="text-3xl font-extrabold text-navy-900">Rental Economics Calculators</h1>
        <p className="text-xs text-slate-500">
          Make smart financial choices whether you are an equipment renter or looking to monetize unused household assets.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setActiveTab('buy_vs_rent')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'buy_vs_rent'
              ? 'bg-navy-900 text-white shadow-md'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calculator className="w-4 h-4 text-brand-400" />
          <span>For Renters: Buy vs Rent Calculator</span>
        </button>

        <button
          onClick={() => setActiveTab('owner_income')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'owner_income'
              ? 'bg-navy-900 text-white shadow-md'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>For Owners: Idle Asset Income Estimator</span>
        </button>
      </div>

      <div>
        {activeTab === 'buy_vs_rent' ? <BuyVsRentCalculator /> : <IdleAssetCalculator />}
      </div>
    </div>
  );
};
