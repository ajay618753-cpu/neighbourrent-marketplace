import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { HandoverVerificationModal } from '../components/HandoverVerificationModal';
import {
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Camera,
  ArrowLeft,
  Check,
  Layers,
  ArrowRight,
  QrCode,
  Package,
  CheckSquare,
  Square,
  Clock,
} from 'lucide-react';

export const EquipmentReturnPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const booking = storageService.getBookingById(id || '');
  const listing = booking ? storageService.getListingById(booking.listingId) : null;

  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [returnNotes, setReturnNotes] = useState(
    'Returned in pristine working order. All accessories, power cords, and storage cases present. No physical scratches or damage observed.'
  );

  const [returnPhotos, setReturnPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80',
  ]);

  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    'Power test completed at return': true,
    'Cosmetic inspection clean with no new fractures': true,
    'All included accessories accounted for': true,
    'Mutual return agreement reconfirmed': true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-navy-900">Booking Not Found</h2>
        <Link to="/explore" className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Equipment Catalog
        </Link>
      </div>
    );
  }

  const isUserOwner = currentUser?.id === booking.ownerId;
  const userRole = isUserOwner ? 'owner' : 'renter';

  const toggleCheck = (item: string) => {
    setChecklist((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handleAddSamplePhoto = () => {
    const demoSamples = [
      'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&auto=format&fit=crop&q=80',
    ];
    setReturnPhotos([...returnPhotos, demoSamples[returnPhotos.length % demoSamples.length]]);
  };

  const handleConfirmReturn = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      storageService.confirmReturn(booking.id, userRole, returnNotes, returnPhotos);
      setIsSubmitting(false);
      navigate(`/bookings/${booking.id}`);
    }, 600);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <Link to={`/bookings/${booking.id}`} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Equipment Return Inspection</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Booking #{booking.bookingReference || booking.id.toUpperCase()} • {booking.listingTitle}
          </p>
        </div>
      </div>

      {/* QR Handover & Return Verification Token Callout */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">Return Verification Token: {booking.verificationToken || 'NR-VERIFY-101'}</h4>
            <p className="text-[11px] text-slate-300">
              Verify matching token to confirm correct return counterparty before final deposit release.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsVerificationModalOpen(true)}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Verify Token</span>
        </button>
      </div>

      {/* Side-by-Side Condition Comparison View */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
          Before vs After Photographic Condition Audit
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Handover State */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-700 block flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Initial Handover Baseline Condition</span>
            </span>
            <div className="aspect-video rounded-xl overflow-hidden bg-slate-200 shadow-xs">
              <img src={booking.listingPhoto} alt="Handover" className="w-full h-full object-cover" />
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Mutually signed off at start of rental. No major scratches or missing parts observed.
            </p>
          </div>

          {/* Return State */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Current Return Inspection State</span>
              </span>
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="text-[11px] text-brand-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3 h-3" /> + Snap Photo
              </button>
            </div>
            <div className="aspect-video rounded-xl overflow-hidden bg-slate-200 shadow-xs">
              <img src={returnPhotos[0]} alt="Return" className="w-full h-full object-cover" />
            </div>
            <p className="text-[11px] text-emerald-900 leading-relaxed">
              Tested at physical return. Power on ok, casing intact, accessories present.
            </p>
          </div>
        </div>

        {/* Return Checklist */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 block">
            Return Inspection Sign-off Checklist
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(checklist).map(([item, checked]) => (
              <div
                key={item}
                onClick={() => toggleCheck(item)}
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer text-xs transition ${
                  checked ? 'bg-brand-50/50 border-brand-300 text-brand-900 font-medium' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {checked ? <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" /> : <Square className="w-4 h-4 text-slate-400 shrink-0" />}
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Condition Notes */}
        <div>
          <label className="text-xs font-bold text-slate-800 block mb-1">Return Inspection Remarks</label>
          <textarea
            rows={3}
            value={returnNotes}
            onChange={(e) => setReturnNotes(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Deposit Refund Callout */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Deposit Release Protocol:</strong> Confirming clean return triggers 100% refund of the security deposit (₹{booking.securityDeposit}) directly to renter and terminates foreground location telemetry.
          </p>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/disputes/new?bookingId=${booking.id}`}
            className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1.5"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Report Damage / Dispute Deduction</span>
          </Link>

          <button
            onClick={handleConfirmReturn}
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Confirm Return & Release 100% Deposit (₹{booking.securityDeposit})</span>
          </button>
        </div>
      </div>

      {/* Verification Modal */}
      <HandoverVerificationModal
        booking={booking}
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        userRole={userRole}
      />
    </div>
  );
};