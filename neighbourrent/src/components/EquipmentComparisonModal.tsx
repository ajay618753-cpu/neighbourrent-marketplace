import React from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { EquipmentListing } from '../types';
import { RatingStars } from './RatingStars';
import {
  X,
  Scale,
  ShieldCheck,
  MapPin,
  Check,
  AlertCircle,
  Sparkles,
  Trash2,
  ArrowRight,
  Clock,
  Layers,
} from 'lucide-react';

interface EquipmentComparisonModalProps {
  selectedIds: string[];
  isOpen: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export const EquipmentComparisonModal: React.FC<EquipmentComparisonModalProps> = ({
  selectedIds,
  isOpen,
  onClose,
  onRemove,
  onClear,
}) => {
  if (!isOpen) return null;

  const listings: EquipmentListing[] = selectedIds
    .map((id) => storageService.getListingById(id))
    .filter((l): l is EquipmentListing => l !== undefined);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-navy-900 flex items-center gap-2">
                <span>Compare Equipment</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-bold border border-brand-200">
                  {listings.length} / 3 Items
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Side-by-side evaluation of rates, deposits, condition and included accessories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {listings.length > 0 && (
              <button
                onClick={onClear}
                className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              aria-label="Close comparison modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Comparison Table */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {listings.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-3">
              <Scale className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
              <p className="text-sm font-semibold text-slate-600">No items selected for comparison</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Click the &ldquo;Compare&rdquo; button on any equipment listing in the catalog to add up to 3 items here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 min-w-[700px]">
                {/* Specs column */}
                <div className="hidden md:flex flex-col justify-between py-2 text-xs font-bold text-slate-400 uppercase tracking-wider space-y-6 border-r border-slate-100 pr-3">
                  <div className="h-52 flex items-end pb-3 text-navy-900 font-extrabold text-sm">Features & Specs</div>
                  <div className="py-2.5 border-t border-slate-100">Daily Rental</div>
                  <div className="py-2.5 border-t border-slate-100">Hourly Rental</div>
                  <div className="py-2.5 border-t border-slate-100">Security Deposit</div>
                  <div className="py-2.5 border-t border-slate-100">Equipment Condition</div>
                  <div className="py-2.5 border-t border-slate-100">Availability</div>
                  <div className="py-2.5 border-t border-slate-100">Owner & Rating</div>
                  <div className="py-2.5 border-t border-slate-100">Location</div>
                  <div className="py-2.5 border-t border-slate-100">Included Accessories</div>
                  <div className="py-2.5 border-t border-slate-100">Action</div>
                </div>

                {/* Listing Columns */}
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-50/60 rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between space-y-4 relative"
                  >
                    {/* Remove button */}
                    <button
                      onClick={() => onRemove(item.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/80 hover:bg-rose-50 text-slate-400 hover:text-rose-600 shadow-xs transition"
                      title="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    {/* Card Header & Photo */}
                    <div className="space-y-3">
                      <div className="h-36 rounded-xl overflow-hidden bg-slate-200 relative">
                        <img
                          src={item.photos[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        {item.isFeatured && (
                          <span className="absolute bottom-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                            <Sparkles className="w-3 h-3" /> Featured
                          </span>
                        )}
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md">
                          {item.category}
                        </span>
                        <h3 className="text-sm font-bold text-navy-900 mt-1 line-clamp-2 h-10">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    {/* Attribute Rows */}
                    <div className="space-y-3 text-xs divide-y divide-slate-200/70 pt-2">
                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Daily Rate: </span>
                        <div className="text-base font-extrabold text-navy-900 font-mono">
                          ₹{item.dailyPrice} <span className="text-xs font-normal text-slate-500">/day</span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Hourly Rate: </span>
                        <div className="font-bold text-slate-700 font-mono">
                          ₹{item.hourlyPrice} <span className="text-[11px] font-normal text-slate-500">/hr</span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Deposit: </span>
                        <div className="font-bold text-emerald-800 font-mono flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                          ₹{item.securityDeposit} <span className="text-[10px] font-normal text-slate-500">(Refundable)</span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Condition: </span>
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                            item.condition === 'like_new'
                              ? 'bg-blue-100 text-blue-800'
                              : item.condition === 'excellent'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-800'
                          }`}>
                            {item.condition.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Availability: </span>
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            item.availabilityStatus === 'available'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {item.availabilityStatus === 'available' ? 'Available Now' : 'Currently Rented'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Owner: </span>
                        <div>
                          <p className="font-semibold text-slate-800">{item.ownerName}</p>
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                            <RatingStars rating={item.ownerRating} size="sm" />
                            <span>({item.ownerRating.toFixed(1)})</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-baseline md:block">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Location: </span>
                        <div className="flex items-center gap-1 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                          <span className="truncate">{item.locality}, {item.city}</span>
                        </div>
                      </div>

                      <div className="pt-2 space-y-1">
                        <span className="md:hidden text-slate-400 font-bold uppercase text-[10px]">Accessories: </span>
                        <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                          {item.accessories.map((acc, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-white border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded-md flex items-center gap-1"
                            >
                              <Check className="w-2.5 h-2.5 text-brand-600" />
                              {acc}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-3 border-t border-slate-200">
                      <Link
                        to={`/item/${item.id}`}
                        onClick={onClose}
                        className="w-full py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 shadow-sm transition"
                      >
                        <span>Rent This Item</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>Deposit is 100% refundable upon verified return. Compare up to 3 listings.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};