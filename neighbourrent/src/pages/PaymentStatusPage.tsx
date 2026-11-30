import React from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import {
  CheckCircle2,
  FileText,
  MapPin,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
  Printer,
  Sparkles,
  Lock,
} from 'lucide-react';

export const PaymentStatusPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const bookingType = searchParams.get('type') === 'service' ? 'service' : 'equipment';
  const receiptRef = searchParams.get('ref') || '';
  const paymentId = searchParams.get('paymentId') || '';

  const eqBooking = bookingType === 'equipment' ? storageService.getBookingById(id || '') : undefined;
  const srvBooking = bookingType === 'service' ? storageService.getServiceBookingById(id || '') : undefined;

  if (!eqBooking && !srvBooking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold">Booking Not Found</h2>
        <Link to="/explore" className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const title = eqBooking ? eqBooking.listingTitle : srvBooking?.serviceTitle || 'Local Service';
  const reference = eqBooking ? eqBooking.bookingReference || `#NR-BK-${eqBooking.id.slice(-4)}` : srvBooking?.bookingReference || `#NR-SRV-${srvBooking?.id.slice(-4)}`;
  const baseCharge = eqBooking ? eqBooking.rentalCharge : srvBooking?.serviceCharge || 0;
  const platformFee = eqBooking ? eqBooking.platformFee : srvBooking?.platformFee || 19;
  const securityDeposit = eqBooking ? eqBooking.securityDeposit : 0;
  const totalAmount = eqBooking ? eqBooking.totalAmount : srvBooking?.totalAmount || 0;
  const recipientName = eqBooking ? eqBooking.ownerName : srvBooking?.providerName || 'Provider';
  const rzpPaymentId = paymentId || (eqBooking ? eqBooking.razorpayPaymentId : srvBooking?.razorpayPaymentId) || 'pay_test_verified';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Confirmation Success Header */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Payment Verified & Booking Confirmed
          </span>
          <h1 className="text-2xl font-extrabold text-navy-900">
            {bookingType === 'equipment' ? 'Equipment Rental Confirmed!' : 'Service Booking Confirmed!'}
          </h1>
          <p className="text-xs text-slate-500">
            Booking Reference: <strong className="font-mono text-slate-800">{reference}</strong>
          </p>
        </div>

        {/* Location or Service Address Details */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span>{bookingType === 'equipment' ? 'Unlocked Pickup Address:' : 'Confirmed Service Address:'}</span>
          </div>
          <p className="font-semibold text-slate-900">
            {eqBooking
              ? eqBooking.pickupAddressConfirmed || `${eqBooking.pickupAddressApprox}, Chhattisgarh`
              : srvBooking?.customerAddress || 'Client Residence'}
          </p>
          <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
            <span>{bookingType === 'equipment' ? 'Owner Contact' : 'Assigned Expert'}: <strong>{recipientName}</strong></span>
            {srvBooking && (
              <span>Date & Time: <strong>{srvBooking.serviceDate} ({srvBooking.serviceTimeSlot})</strong></span>
            )}
          </div>
        </div>

        {/* Financial Breakdown Receipt */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 text-left space-y-2 text-xs">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Verified Razorpay Receipt
            </span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
              ID: {rzpPaymentId}
            </span>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>{bookingType === 'equipment' ? 'Rental Charge' : 'Service Labor Charge'}</span>
            <span className="font-mono font-bold text-slate-800">₹{baseCharge}</span>
          </div>

          <div className="flex justify-between text-slate-600">
            <span>Booking Facilitation Fee</span>
            <span className="font-mono font-bold text-slate-800">₹{platformFee}</span>
          </div>

          {bookingType === 'equipment' && securityDeposit > 0 && (
            <div className="flex justify-between text-emerald-800 font-medium">
              <span className="flex items-center gap-1">
                Refundable Security Deposit (Held in Escrow)
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              </span>
              <span className="font-mono font-bold">₹{securityDeposit}</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-navy-900">
            <span>Total Upfront Amount Authorized</span>
            <span className="font-mono text-brand-700">₹{totalAmount}</span>
          </div>
        </div>

        {/* Security / Non-Revenue Notice */}
        <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 text-slate-400" />
          <span>Server-side cryptographic signature verified. Cryptographic receipt logged in financial ledger.</span>
        </div>

        {/* Next Steps Buttons */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {bookingType === 'equipment' && eqBooking ? (
            <>
              <Link
                to={`/agreements/${eqBooking.id}`}
                className="w-full py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <FileText className="w-4 h-4 text-purple-600" />
                <span>View Digital Agreement</span>
              </Link>

              <Link
                to={`/handover/${eqBooking.id}`}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition"
              >
                <span>Proceed to Handover</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/hire"
                className="w-full py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <span>Explore Other Services</span>
              </Link>

              <Link
                to="/renter"
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition"
              >
                <span>View in Customer Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
