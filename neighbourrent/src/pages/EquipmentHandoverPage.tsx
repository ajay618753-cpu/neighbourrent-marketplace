import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { HandoverVerificationModal } from '../components/HandoverVerificationModal';
import {
  Camera,
  ShieldCheck,
  CheckCircle2,
  Upload,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Square,
  AlertCircle,
  FileText,
  Clock,
  QrCode,
  Check,
  Package,
} from 'lucide-react';

export const EquipmentHandoverPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const booking = storageService.getBookingById(id || '');
  const listing = booking ? storageService.getListingById(booking.listingId) : null;

  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [tokenVerified, setTokenVerified] = useState(false);

  const [conditionNotes, setConditionNotes] = useState(
    'Equipment physically tested together during handover. Optics/casing clean, operational switches functioning, battery 100% charged. No existing structural fractures.'
  );

  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80',
  ]);

  const [checklist, setChecklist] = useState<{ [key: string]: boolean }>({
    'Power on & full operational test completed together': true,
    'Surface cosmetic scratch audit mutually agreed': true,
    'All cables, adaptors & protective cases present': true,
    'Digital rental agreement terms verified': true,
    'Handover location & return time mutually reconfirmed': true,
  });

  const [verifiedAccessories, setVerifiedAccessories] = useState<{ [acc: string]: boolean }>(() => {
    const accs: { [acc: string]: boolean } = {};
    if (listing?.accessories) {
      listing.accessories.forEach((a) => {
        accs[a] = true;
      });
    }
    return accs;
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

  const isCurrentPartyConfirmed = isUserOwner
    ? booking.handoverConfirmedByOwner
    : booking.handoverConfirmedByRenter;

  const toggleCheck = (item: string) => {
    setChecklist((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const toggleAccessory = (acc: string) => {
    setVerifiedAccessories((prev) => ({ ...prev, [acc]: !prev[acc] }));
  };

  const handleAddSamplePhoto = () => {
    const demoSamples = [
      'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&auto=format&fit=crop&q=80',
    ];
    setPhotos([...photos, demoSamples[photos.length % demoSamples.length]]);
  };

  const handleConfirmHandover = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      storageService.confirmHandover(booking.id, userRole, conditionNotes, photos);
      setIsSubmitting(false);
      navigate(`/bookings/${booking.id}`);
    }, 600);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <Link to={`/bookings/${booking.id}`} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Equipment Handover Inspection</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Booking #{booking.bookingReference || booking.id.toUpperCase()} • {booking.listingTitle}
          </p>
        </div>
      </div>

      {/* Confirmation State Status */}
      <div className="grid grid-cols-2 gap-4">
        <div className={`p-4 rounded-2xl border text-xs ${
          booking.handoverConfirmedByOwner ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}>
          <div className="flex items-center justify-between font-bold">
            <span>Owner Sign-off ({booking.ownerName})</span>
            {booking.handoverConfirmedByOwner ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4 text-slate-400" />}
          </div>
          <p className="text-[11px] mt-1">{booking.handoverConfirmedByOwner ? 'Verified & signed off' : 'Awaiting sign-off'}</p>
        </div>

        <div className={`p-4 rounded-2xl border text-xs ${
          booking.handoverConfirmedByRenter ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}>
          <div className="flex items-center justify-between font-bold">
            <span>Renter Sign-off ({booking.renterName})</span>
            {booking.handoverConfirmedByRenter ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4 text-slate-400" />}
          </div>
          <p className="text-[11px] mt-1">{booking.handoverConfirmedByRenter ? 'Verified & signed off' : 'Awaiting sign-off'}</p>
        </div>
      </div>

      {/* QR Handover Verification Callout Banner */}
      <div className="p-4 rounded-2xl bg-navy-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span>Mutual QR Handover Verification</span>
              {tokenVerified && (
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                  ✓ Token Verified
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Verify each other&apos;s matching token to confirm the genuine booking counterparty.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsVerificationModalOpen(true)}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Open Handover QR</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        {/* Handover Notice */}
        <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 text-xs text-brand-900 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Condition Baseline:</strong> Photograph the item together at physical pickup. Documenting exact condition establishes mutual protection so that deposit deductions are only arbitrated for clear damage not present at handover.
          </p>
        </div>

        {/* Photos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-800">
              Handover Condition Photographs ({photos.length})
            </label>
            <button
              type="button"
              onClick={handleAddSamplePhoto}
              className="text-xs text-brand-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" /> + Take / Upload Photo
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {photos.map((src, i) => (
              <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 shadow-xs">
                <img src={src} alt="Inspection" className="w-full h-full object-cover" />
                <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                  Baseline #{i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Accessories Checklist */}
        {listing?.accessories && listing.accessories.length > 0 && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-brand-600" />
              <span>Verify Included Accessories Present</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {listing.accessories.map((acc) => {
                const isChecked = !!verifiedAccessories[acc];
                return (
                  <div
                    key={acc}
                    onClick={() => toggleAccessory(acc)}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 cursor-pointer text-xs transition ${
                      isChecked ? 'bg-brand-50/50 border-brand-300 text-brand-900 font-medium' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {isChecked ? <CheckSquare className="w-4 h-4 text-brand-600 shrink-0" /> : <Square className="w-4 h-4 text-slate-400 shrink-0" />}
                    <span>{acc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mutual Checklist */}
        <div>
          <label className="text-xs font-bold text-slate-800 block mb-2">
            Handover Physical Checklist
          </label>
          <div className="space-y-2">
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
          <label className="text-xs font-bold text-slate-800 block mb-1">
            Handover Notes & Observations
          </label>
          <textarea
            rows={3}
            value={conditionNotes}
            onChange={(e) => setConditionNotes(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link to={`/bookings/${booking.id}`} className="text-xs font-bold text-slate-500 hover:underline">
            Cancel
          </Link>

          <button
            onClick={handleConfirmHandover}
            disabled={isSubmitting || isCurrentPartyConfirmed}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isCurrentPartyConfirmed
                ? 'You Already Signed Off'
                : `Confirm Handover as ${isUserOwner ? 'Owner' : 'Renter'}`}
            </span>
          </button>
        </div>
      </div>

      {/* QR Handover Modal */}
      <HandoverVerificationModal
        booking={booking}
        isOpen={isVerificationModalOpen}
        onClose={() => {
          setIsVerificationModalOpen(false);
          setTokenVerified(true);
        }}
        userRole={userRole}
      />
    </div>
  );
};