import React, { useState } from 'react';
import { Camera, Check, ShieldCheck, AlertCircle, X, Image as ImageIcon, Upload, CheckSquare, Square } from 'lucide-react';
import { Booking } from '../types';

interface HandoverInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking;
  type: 'handover' | 'return';
  userRole: 'owner' | 'renter';
  onConfirm: (notes: string, photos: string[]) => void;
}

export const HandoverInspectionModal: React.FC<HandoverInspectionModalProps> = ({
  isOpen,
  onClose,
  booking,
  type,
  userRole,
  onConfirm,
}) => {
  const [conditionNotes, setConditionNotes] = useState(
    type === 'handover'
      ? 'Equipment inspected and tested in working condition. Lenses/body clean without external cracks. Accessories accounted for.'
      : 'Returned in clean, fully operational condition with all included accessories present and intact.'
  );

  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&auto=format&fit=crop&q=80',
  ]);

  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    'Power on & basic operation verified': true,
    'Surface scratch/dent check documented': true,
    'All cables, adaptors & cases present': true,
    'Battery level & storage medium verified': true,
    'Consent for return inspection agreed': true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleCheck = (item: string) => {
    setChecklist((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handleAddSamplePhoto = () => {
    const demoPhotos = [
      'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&auto=format&fit=crop&q=80',
    ];
    const nextPhoto = demoPhotos[photos.length % demoPhotos.length];
    setPhotos([...photos, nextPhoto]);
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onConfirm(conditionNotes, photos);
      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  const isAllChecked = Object.values(checklist).every(Boolean);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-brand-500/20 text-brand-400 border border-brand-500/30">
              <Camera className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {type === 'handover' ? 'Physical Handover Inspection' : 'Return & Condition Verification'}
              </h3>
              <p className="text-xs text-slate-400">{booking.listingTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-xl text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Instructions banner */}
          <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-200/80 text-xs text-brand-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {type === 'handover'
                ? 'Both parties must mutually inspect the item, document its working condition, and sign off before the rental goes live.'
                : 'Inspect the returned equipment for any damages, missing parts, or unreturned accessories before releasing the security deposit.'}
            </p>
          </div>

          {/* Condition Photos Upload / View */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800">
                Inspection Photographs ({photos.length})
              </label>
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="text-xs text-brand-700 font-bold hover:underline flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" /> + Snap / Add Photo
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {photos.map((src, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 group">
                  <img src={src} alt="Inspection" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                    Photo #{i + 1}
                  </span>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="aspect-video rounded-xl border-2 border-dashed border-slate-300 hover:border-brand-500 bg-slate-50 hover:bg-brand-50/40 flex flex-col items-center justify-center text-slate-500 hover:text-brand-700 transition"
              >
                <Upload className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-bold">Add Photo</span>
              </button>
            </div>
          </div>

          {/* Checklist */}
          <div>
            <label className="text-xs font-bold text-slate-800 block mb-2">
              Physical Inspection Checklist
            </label>
            <div className="space-y-2">
              {Object.entries(checklist).map(([item, checked]) => (
                <div
                  key={item}
                  onClick={() => toggleCheck(item)}
                  className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition ${
                    checked
                      ? 'border-brand-300 bg-brand-50/40 text-brand-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="text-xs font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Condition Notes */}
          <div>
            <label className="text-xs font-bold text-slate-800 block mb-1">
              Inspection Findings & Remarks
            </label>
            <textarea
              rows={3}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-brand-500 focus:outline-none"
              placeholder="Describe condition, battery levels, cosmetic observations..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!isAllChecked || isSubmitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition disabled:opacity-50 flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>
              {type === 'handover'
                ? `Confirm Handover (${userRole === 'owner' ? 'Owner Signoff' : 'Renter Signoff'})`
                : `Confirm Return Inspection`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
