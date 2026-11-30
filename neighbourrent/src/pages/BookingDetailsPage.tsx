import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { HandoverVerificationModal } from '../components/HandoverVerificationModal';
import {
  CalendarCheck,
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  CreditCard,
  MessageCircle,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  User,
  QrCode,
  RotateCcw,
  Calendar,
  XCircle,
  Sparkles,
  Info,
  Check,
} from 'lucide-react';

export const BookingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [booking, setBooking] = useState(() => storageService.getBookingById(id || ''));
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  // Modification request modal state
  const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);
  const [modStartDate, setModStartDate] = useState('');
  const [modEndDate, setModEndDate] = useState('');
  const [modReason, setModReason] = useState('');
  const [modError, setModError] = useState('');

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setBooking(storageService.getBookingById(id || ''));
    });
    return unsub;
  }, [id]);

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-navy-900">Booking Not Found</h2>
        <p className="text-xs text-slate-500">The requested rental booking reference could not be located.</p>
        <Link to="/explore" className="inline-block px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm">
          Return to Equipment Catalog
        </Link>
      </div>
    );
  }

  const isUserOwner = currentUser?.id === booking.ownerId;
  const isUserRenter = currentUser?.id === booking.renterId;
  const bookingRef = booking.bookingReference || `NR-BK-2026-${booking.id.replace('book-', '')}`;

  const handleOwnerAccept = () => {
    storageService.updateBookingStatus(booking.id, 'accepted');
  };

  const handleOwnerReject = () => {
    storageService.updateBookingStatus(booking.id, 'rejected');
  };

  const handleCancelBooking = () => {
    if (confirm('Are you sure you want to cancel this booking? If cancelled before handover, 100% of your security deposit and rental charge will be refunded.')) {
      storageService.updateBookingStatus(booking.id, 'cancelled');
      alert('Booking cancelled. 100% security deposit release has been authorized.');
    }
  };

  const handleOpenChat = () => {
    const recipientId = isUserOwner ? booking.renterId : booking.ownerId;
    const convId = `conv-${booking.renterId}-${booking.ownerId}`;
    navigate(`/messages?convId=${convId}&recipientId=${recipientId}&bookingId=${booking.id}`);
  };

  const handleRepeatBooking = () => {
    navigate(`/item/${booking.listingId}`);
  };

  const handleOpenModify = () => {
    setModStartDate(booking.startDate.split('T')[0]);
    setModEndDate(booking.endDate.split('T')[0]);
    setModReason('');
    setModError('');
    setIsModifyModalOpen(true);
  };

  const handleSubmitModification = (e: React.FormEvent) => {
    e.preventDefault();
    setModError('');

    try {
      storageService.requestBookingModification(
        booking.id,
        `${modStartDate}T10:00:00`,
        `${modEndDate}T18:00:00`,
        modReason || 'Customer requested schedule adjustment'
      );
      setIsModifyModalOpen(false);
      alert('Modification request submitted to the owner for confirmation.');
    } catch (err: any) {
      setModError(err.message || 'Date modification failed.');
    }
  };

  const handleRespondModification = (accept: boolean) => {
    try {
      storageService.respondToBookingModification(booking.id, accept);
    } catch (err: any) {
      alert(err.message || 'Could not process modification response.');
    }
  };

  // Determine rental countdown reminder
  const now = new Date().getTime();
  const startTime = new Date(booking.startDate).getTime();
  const endTime = new Date(booking.endDate).getTime();
  const daysUntilStart = Math.ceil((startTime - now) / (1000 * 60 * 60 * 24));
  const hoursUntilReturn = Math.ceil((endTime - now) / (1000 * 60 * 60));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top back & status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-navy-900 font-mono">{bookingRef}</h1>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                booking.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800'
                  : booking.status === 'completed'
                  ? 'bg-blue-100 text-blue-800'
                  : booking.status === 'disputed'
                  ? 'bg-amber-100 text-amber-800'
                  : booking.status === 'cancelled'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-slate-100 text-slate-800'
              }`}>
                {booking.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Created on {new Date(booking.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Handover QR Modal Trigger */}
          <button
            onClick={() => setIsVerificationModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-brand-400" />
            <span>Handover QR & Token</span>
          </button>

          <button
            onClick={handleOpenChat}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-brand-600" />
            <span>Chat ({isUserOwner ? booking.renterName : booking.ownerName})</span>
          </button>

          {booking.agreementId && (
            <Link
              to={`/agreements/${booking.id}`}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 transition shadow-xs"
            >
              <FileText className="w-4 h-4 text-brand-600" />
              <span>Rental Agreement</span>
            </Link>
          )}
        </div>
      </div>

      {/* Booking Reminder / Countdown Banner */}
      {booking.status === 'confirmed' && daysUntilStart > 0 && (
        <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200/80 text-brand-900 text-xs flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              <strong>Upcoming Handover:</strong> Scheduled in {daysUntilStart} day{daysUntilStart > 1 ? 's' : ''}. Remember to bring photographic ID and your verification token.
            </span>
          </div>
          <button
            onClick={() => setIsVerificationModalOpen(true)}
            className="text-[11px] font-bold text-brand-700 hover:underline shrink-0"
          >
            View Token &rarr;
          </button>
        </div>
      )}

      {booking.status === 'active' && hoursUntilReturn > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Active Rental Care:</strong> Return inspection due in approximately {hoursUntilReturn} hours ({new Date(booking.endDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).
            </span>
          </div>
          <Link
            to={`/return/${booking.id}`}
            className="text-[11px] font-bold text-amber-800 hover:underline shrink-0"
          >
            Start Return Inspection &rarr;
          </Link>
        </div>
      )}

      {/* Pending Modification Request Banner */}
      {booking.modificationRequest && booking.modificationRequest.status === 'pending' && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Rental Schedule Modification Requested</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
              Pending Review
            </span>
          </div>

          <p className="text-amber-800">
            <strong>Requested Dates:</strong> {new Date(booking.modificationRequest.newStartDate).toLocaleDateString()} to {new Date(booking.modificationRequest.newEndDate).toLocaleDateString()}
            {booking.modificationRequest.reason && ` • Reason: "${booking.modificationRequest.reason}"`}
          </p>

          {isUserOwner ? (
            <div className="flex items-center gap-2 pt-2 border-t border-amber-200">
              <button
                onClick={() => handleRespondModification(true)}
                className="px-4 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs transition"
              >
                Approve New Dates
              </button>
              <button
                onClick={() => handleRespondModification(false)}
                className="px-4 py-1.5 rounded-xl border border-amber-300 text-amber-800 hover:bg-amber-100 font-bold text-xs transition"
              >
                Decline Adjustment
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-amber-700">
              Awaiting owner confirmation. Your original dates remain active until approved.
            </p>
          )}
        </div>
      )}

      {/* Main Booking Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Item & Parties */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-slate-100">
          <div className="md:col-span-8 flex items-center gap-4">
            <img src={booking.listingPhoto} alt={booking.listingTitle} className="w-20 h-20 rounded-2xl object-cover" />
            <div>
              <Link to={`/item/${booking.listingId}`} className="text-base font-bold text-navy-900 hover:text-brand-600 transition">
                {booking.listingTitle}
              </Link>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                <span>{booking.pickupAddressConfirmed || booking.pickupAddressApprox}</span>
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-600 mt-2">
                <span>Renter: <strong>{booking.renterName}</strong></span>
                <span>•</span>
                <span>Owner: <strong>{booking.ownerName}</strong></span>
              </div>
            </div>
          </div>

          <div className="md:col-span-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1 text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Rental Duration</span>
            <p className="font-bold text-navy-900 text-sm">
              {booking.units} {booking.rentalType === 'daily' ? 'Days' : 'Hours'}
            </p>
            <p className="text-[11px] text-slate-500">
              Start: {new Date(booking.startDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
            </p>
            <p className="text-[11px] text-slate-500">
              Return: {new Date(booking.endDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
            </p>

            {/* Request Modification CTA for Renter */}
            {isUserRenter && (booking.status === 'pending' || booking.status === 'accepted' || booking.status === 'confirmed') && (
              <button
                onClick={handleOpenModify}
                className="mt-2 text-[11px] text-brand-700 hover:underline font-bold flex items-center gap-1"
              >
                <Calendar className="w-3 h-3" />
                <span>Request Change of Dates</span>
              </button>
            )}
          </div>
        </div>

        {/* Pricing & Deposit Status Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Breakdown</h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Rental Charge</span>
                <span className="font-mono font-bold text-slate-800">₹{booking.rentalCharge}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Booking Facilitation Fee</span>
                <span className="font-mono font-bold text-slate-800">₹{booking.platformFee}</span>
              </div>
              <div className="flex justify-between text-emerald-800 font-medium">
                <span className="flex items-center gap-1">
                  Refundable Security Deposit
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                </span>
                <span className="font-mono font-bold">₹{booking.securityDeposit}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-navy-900">
                <span>Total Upfront Amount</span>
                <span className="font-mono text-brand-700">₹{booking.totalAmount}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Owner Settlement & Security</h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Rental Gross Value</span>
                <span className="font-mono font-bold text-slate-800">₹{booking.rentalCharge}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Platform Commission ({booking.commissionRate * 100}%)</span>
                <span className="font-mono font-bold">-₹{booking.commissionAmount}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-emerald-800">
                <span>Owner Payout</span>
                <span className="font-mono">₹{booking.ownerPayout}</span>
              </div>
              <p className="text-[10px] text-slate-400 pt-1">
                * Note: Zero commission is charged on security deposits. Deposits are refunded 100% upon verified return inspection.
              </p>
            </div>
          </div>
        </div>

        {/* Cancellation Policy Display Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-navy-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Cancellation & Deposit Refund Policy</span>
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              100% Deposit Guarantee
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed text-[11px]">
            {booking.cancellationPolicy || 'Free cancellation with 100% deposit and rental charge refund up to 24 hours prior to handover. Cancel before pickup to receive instant complete deposit release.'}
          </p>

          {isUserRenter && (booking.status === 'pending' || booking.status === 'accepted' || booking.status === 'confirmed') && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCancelBooking}
                className="text-[11px] text-rose-600 hover:text-rose-700 font-bold underline cursor-pointer"
              >
                Cancel this booking
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Contextual Action Bar */}
        <div className="p-5 rounded-2xl bg-brand-50/50 border border-brand-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-brand-900 block">Next Action for this Rental:</span>
            <span className="text-xs text-slate-600">
              {booking.status === 'pending' && isUserOwner && 'Review and accept/decline the rental request.'}
              {booking.status === 'pending' && !isUserOwner && 'Awaiting owner approval.'}
              {(booking.status === 'accepted' || booking.status === 'payment_pending') &&
                'Owner accepted. Complete simulated checkout to confirm.'}
              {booking.status === 'confirmed' && 'Conduct mutual physical handover and verify handover QR/token.'}
              {booking.status === 'active' && 'Rental is live. Return inspection due upon completion.'}
              {booking.status === 'completed' && 'Rental concluded. 100% deposit refunded to renter.'}
              {booking.status === 'cancelled' && 'Booking cancelled. Deposit released.'}
              {booking.status === 'disputed' && 'Dispute currently being arbitrated by platform administrator.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'pending' && isUserOwner && (
              <>
                <button
                  onClick={handleOwnerReject}
                  className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-100 transition"
                >
                  Decline
                </button>
                <button
                  onClick={handleOwnerAccept}
                  className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 shadow-sm transition"
                >
                  Accept Request
                </button>
              </>
            )}

            {(booking.status === 'accepted' || (booking.status === 'payment_pending' && booking.paymentStatus === 'unpaid')) && (
              <Link
                to={`/checkout/${booking.id}`}
                className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20 hover:bg-brand-700 transition"
              >
                Proceed to Checkout
              </Link>
            )}

            {booking.status === 'confirmed' && (
              <Link
                to={`/handover/${booking.id}`}
                className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20 hover:bg-brand-700 flex items-center gap-1.5 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Handover Inspection</span>
              </Link>
            )}

            {booking.status === 'active' && (
              <>
                <Link
                  to={`/rental-map/${booking.id}`}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 flex items-center gap-1.5 transition"
                >
                  <Radio className="w-4 h-4 text-emerald-400" />
                  <span>Telemetry Map</span>
                </Link>
                <Link
                  to={`/return/${booking.id}`}
                  className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20 hover:bg-brand-700 flex items-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Return Inspection</span>
                </Link>
              </>
            )}

            {booking.status === 'completed' && (
              <>
                <Link
                  to={`/reviews?listingId=${booking.listingId}&bookingId=${booking.id}`}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                >
                  Leave Review
                </Link>
                <button
                  type="button"
                  onClick={handleRepeatBooking}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Book Again</span>
                </button>
              </>
            )}

            {booking.status !== 'completed' && booking.status !== 'cancelled' && (
              <Link
                to={`/disputes/new?bookingId=${booking.id}`}
                className="px-3.5 py-2 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold border border-rose-200 transition"
              >
                Report Issue
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Date Modification Request Modal */}
      {isModifyModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-600" />
                <span>Request Date Modification</span>
              </h3>
              <button
                onClick={() => setIsModifyModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModification} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">New Start Date</label>
                  <input
                    type="date"
                    value={modStartDate}
                    onChange={(e) => setModStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">New Return Date</label>
                  <input
                    type="date"
                    value={modEndDate}
                    onChange={(e) => setModEndDate(e.target.value)}
                    min={modStartDate}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason for Adjustment</label>
                <textarea
                  rows={3}
                  value={modReason}
                  onChange={(e) => setModReason(e.target.value)}
                  placeholder="e.g. Project shoot rescheduled by 2 days..."
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {modError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
                  {modError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModifyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold transition shadow-sm"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Handover & Verification Token Modal */}
      <HandoverVerificationModal
        booking={booking}
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        userRole={isUserOwner ? 'owner' : 'renter'}
      />
    </div>
  );
};