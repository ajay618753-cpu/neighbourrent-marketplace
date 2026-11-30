import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import {
  AlertTriangle,
  Camera,
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  Info,
  CheckCircle2,
} from 'lucide-react';

export const DisputeReportingPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedBookingId = searchParams.get('bookingId') || '';

  const bookings = storageService.getBookings().filter((b) =>
    currentUser ? b.ownerId === currentUser.id || b.renterId === currentUser.id : false
  );

  const [bookingId, setBookingId] = useState(preselectedBookingId || (bookings[0]?.id || ''));
  const [reason, setReason] = useState<'damage' | 'missing_item' | 'late_return' | 'unclean'>('damage');
  const [claimedAmount, setClaimedAmount] = useState<number>(500);
  const [description, setDescription] = useState('');
  const [evidencePhotos, setEvidencePhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&auto=format&fit=crop&q=80',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedBooking = storageService.getBookingById(bookingId);

  const handleAddSamplePhoto = () => {
    setEvidencePhotos([
      ...evidencePhotos,
      'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&auto=format&fit=crop&q=80',
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedBooking) return;

    if (claimedAmount > selectedBooking.securityDeposit) {
      alert(`Claimed deduction (₹${claimedAmount}) cannot exceed the held security deposit (₹${selectedBooking.securityDeposit}).`);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const isOwner = currentUser.id === selectedBooking.ownerId;
      storageService.openDispute({
        bookingId: selectedBooking.id,
        openedById: currentUser.id,
        openedByName: currentUser.name,
        openedByRole: isOwner ? 'owner' : 'renter',
        againstUserId: isOwner ? selectedBooking.renterId : selectedBooking.ownerId,
        equipmentTitle: selectedBooking.listingTitle,
        reason,
        description,
        evidencePhotos,
        claimedAmount,
      });

      setIsSubmitting(false);
      alert('Dispute submitted for administrative arbitration. Platform administration will review comparative photographs.');
      navigate('/renter');
    }, 600);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <Link to="/renter" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Dispute Resolution Centre</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit a formal claim for damaged equipment, unreturned accessories, or rental violations
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        {/* Policy notice */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Arbitration Standard:</strong> NeighbourRent does not permit automatic unilateral deposit deductions. All claims must be backed by comparative handover and return inspection photographs. Platform administrators arbitrate deductions fairly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Select Rental Booking</label>
            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} - {b.listingTitle} (Deposit: ₹{b.securityDeposit})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Reason for Claim</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="damage">Equipment Physical Damage</option>
                <option value="missing_item">Missing Cable / Accessory</option>
                <option value="late_return">Unauthorised Late Return</option>
                <option value="unclean">Excessive Dirt / Misuse</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Claimed Deduction Amount (₹)</label>
              <input
                type="number"
                min="100"
                max={selectedBooking?.securityDeposit || 5000}
                value={claimedAmount}
                onChange={(e) => setClaimedAmount(Number(e.target.value))}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold font-mono text-amber-900"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Held Deposit: ₹{selectedBooking?.securityDeposit || 0}
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Detailed Explanation & Circumstances</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact fault, scratch, or missing item. Specify whether it was present during initial handover..."
              required
              className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Evidence photos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">Photographic Evidence ({evidencePhotos.length})</label>
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="text-xs text-brand-700 font-bold hover:underline flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" /> + Add Damage Photo
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {evidencePhotos.map((src, i) => (
                <div key={i} className="aspect-video rounded-xl overflow-hidden border border-slate-200">
                  <img src={src} alt="Evidence" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link to="/renter" className="text-xs font-bold text-slate-500">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
            >
              Submit Dispute to Administration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
