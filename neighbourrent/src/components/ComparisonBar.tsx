import React from 'react';
import { storageService } from '../services/storageService';
import { EquipmentListing } from '../types';
import { Scale, X, ArrowRight, Trash2 } from 'lucide-react';

interface ComparisonBarProps {
  onOpenCompare: () => void;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({ onOpenCompare }) => {
  const comparisonIds = storageService.getComparisonList();

  if (comparisonIds.length === 0) return null;

  const listings: EquipmentListing[] = comparisonIds
    .map((id) => storageService.getListingById(id))
    .filter((l): l is EquipmentListing => l !== undefined);

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    storageService.removeFromComparison(id);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    storageService.clearComparison();
  };

  return (
    <aside
      aria-label="Equipment comparison tray"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-2xl bg-navy-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-navy-700/80 p-3 sm:p-4 flex items-center justify-between gap-3 animate-in slide-in-from-bottom-6 duration-300"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/40 flex items-center justify-center shrink-0">
          <Scale className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold truncate">
              Comparing ({listings.length}/3)
            </span>
            <button
              onClick={handleClear}
              className="text-[11px] text-slate-400 hover:text-rose-400 underline transition cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center gap-2 mt-1">
            {listings.map((item) => (
              <div
                key={item.id}
                className="group relative flex items-center gap-1.5 bg-slate-800/90 rounded-lg px-2 py-0.5 border border-slate-700 max-w-[130px]"
              >
                <img
                  src={item.photos[0]}
                  alt=""
                  className="w-4 h-4 rounded-md object-cover"
                />
                <span className="text-[11px] text-slate-200 truncate">{item.title}</span>
                <button
                  onClick={(e) => handleRemove(item.id, e)}
                  className="text-slate-400 hover:text-rose-400 p-0.5 rounded transition"
                  title="Remove"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenCompare}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-brand-500/20"
        >
          <span>Compare Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};