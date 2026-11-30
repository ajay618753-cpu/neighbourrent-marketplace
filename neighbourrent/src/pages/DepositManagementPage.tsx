import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { SecurityDeposit, DepositStatus } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Info,
  Lock,
  Layers,
  RotateCcw,
  CreditCard,
  FileText,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export const DepositManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [deposits, setDeposits] = useState(() => storageService.getDeposits());
  const [bookings, setBookings] = useState(() => storageService.getBookings());
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setDeposits(storageService.getDeposits());
      setBookings(storageService.getBookings());
    });
    return unsub;
  }, []);

  // Filter based on user identity
  const userDeposits = deposits.filter(
    (d) => d.renterId === currentUser?.id || d.ownerId === currentUser?.id
  );

  const totalHeld = userDeposits
    .filter((d) => d.status === 'collected' || d.status === 'eligible_for_refund')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalRefunded = userDeposits
    .filter((d) => d.status === 'refunded')
    .reduce((sum, d) => sum + d.refundAmount, 0);

  const stages: { status: DepositStatus; label: string; desc: string }[] = [
    { status: 'payment_pending', label: '1. Payment Pending', desc: 'Awaiting checkout authorization' },
    { status: 'collected', label: '2. Escrow Custody', desc: 'Held securely during active rental care' },
    { status: 'eligible_for_refund', label: '3. Return Sign-off', desc: 'Return inspection passed successfully' },
    { status: 'refund_processing', label: '4. Bank Dispatch', desc: 'Instant settlement rail initiated' },
    { status: 'refunded', label: '5. 100% Refunded', desc: 'Full credit returned to original UPI account' },
    { status: 'disputed', label: 'Dispute Arbitration', desc: 'Evidence under review by platform admin' },
    { status: 'resolved', label: 'Settled & Arbitrated', desc: 'Agreed deduction applied, balance returned' },
  ];

  const handleSimulateInstantRefund = (deposit: SecurityDeposit) => {
    setProcessingId(deposit.id);
    setTimeout(() => {
      const allDeps = storageService.getDeposits();
      const idx = allDeps.findIndex((d) => d.id === deposit.id);
      if (idx !== -1) {
        allDeps[idx].status = 'refunded';
        allDeps[idx].refundAmount = deposit.amount;
        allDeps[idx].deductionAmount = 0;
        allDeps[idx].resolvedAt = new Date().toISOString();
        localStorage.setItem('nr_deposits', JSON.stringify(allDeps));

        // Also ensure booking status is completed
        const booking = storageService.getBookingById(deposit.bookingId);
        if (booking && booking.status !== 'completed') {
          storageService.updateBookingStatus(booking.id, 'completed');
        }

        storageService.addNotification({
          userId: deposit.renterId,
          title: 'Deposit 100% Refunded',
          message: `Your refundable security deposit of ₹${deposit.amount} for booking #${deposit.bookingId} has been credited to your original payment method.`,
          type: 'payment',
          link: `/deposits`,
        });
      }
      setProcessingId(null);
    }, 700);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-navy-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-emerald-900/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Escrow & Deposit Security Hub
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Refundable Security Deposits</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Protecting owners against damage and ensuring renters receive 100% prompt deposit returns after clean inspection.
          </p>
        </div>

        <div className="flex items-center gap-6 bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Currently Held in Escrow</span>
            <span className="text-2xl font-bold font-mono text-white">₹{totalHeld.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-400 block font-bold">Total 100% Refunded</span>
            <span className="text-2xl font-bold font-mono text-emerald-400">₹{totalRefunded.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Critical Financial Policy Box */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 leading-relaxed">
          <strong className="text-navy-900 block mb-0.5">Deposit Protection & Accounting Rules:</strong>
          Security deposits are <span className="underline font-bold text-navy-900">never counted as platform revenue</span> and zero platform commission is deducted from them. Unilateral withholding by an owner is strictly prohibited: any proposed damage deduction requires comparative pre-handover and post-return photographic proof arbitrated through the auditable platform dispute center.
        </div>
      </div>

      {/* 5-Stage Lifecycle Workflow Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
          Verified Deposit Lifecycle Workflow
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {stages.map((st, i) => (
            <div key={st.status} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 font-mono">0{i + 1}</span>
              <h4 className="text-xs font-bold text-slate-800 mt-1">{st.label}</h4>
              <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Deposit Records List with Itemized Financials */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
            Your Security Deposit Records ({userDeposits.length})
          </h3>
          <span className="text-xs text-slate-400">Updated in real-time</span>
        </div>

        {userDeposits.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            No active security deposits associated with your account yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {userDeposits.map((dep) => {
              const matchedBooking = bookings.find((b) => b.id === dep.bookingId);
              const isEligibleForRefund =
                dep.status === 'collected' || dep.status === 'eligible_for_refund';

              return (
                <div key={dep.id} className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-xs">
                  {/* Left info & status */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xl font-extrabold text-navy-900 font-mono">
                        ₹{dep.amount}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        dep.status === 'refunded'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : dep.status === 'disputed'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : dep.status === 'eligible_for_refund'
                          ? 'bg-brand-100 text-brand-800 border border-brand-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {dep.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Ref: {dep.transactionRef}
                      </span>
                    </div>

                    <p className="text-slate-600 font-medium">
                      Booking: <strong>{matchedBooking?.listingTitle || dep.bookingId}</strong>
                      {matchedBooking?.bookingReference && ` (#${matchedBooking.bookingReference})`}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-slate-500 text-[11px]">
                      <span>Initiated: {new Date(dep.initiatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span>•</span>
                      <span>Estimated Refund Timeline: <strong>Within 2 hours of return inspection</strong></span>
                    </div>

                    {/* Separate Financial Itemization Breakdown */}
                    {matchedBooking && (
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] mt-2">
                        <div>
                          <span className="text-slate-400 block font-medium">Rental Charge:</span>
                          <span className="font-mono font-bold text-slate-800">₹{matchedBooking.rentalCharge}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Platform Fee:</span>
                          <span className="font-mono font-bold text-slate-800">₹{matchedBooking.platformFee}</span>
                        </div>
                        <div>
                          <span className="text-emerald-800 block font-bold">Security Deposit:</span>
                          <span className="font-mono font-bold text-emerald-700">₹{dep.amount}</span>
                        </div>
                        <div>
                          <span className="text-navy-900 block font-extrabold">Total Upfront:</span>
                          <span className="font-mono font-bold text-brand-700">₹{matchedBooking.totalAmount}</span>
                        </div>
                      </div>
                    )}

                    {dep.deductionReason && (
                      <div className="text-amber-900 bg-amber-50 p-3 rounded-xl text-[11px] border border-amber-200 space-y-1">
                        <div className="flex items-center gap-1 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Reported Deduction Under Arbitration:</span>
                        </div>
                        <p>{dep.deductionReason} (Claimed: ₹{dep.deductionAmount})</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Simulated Instant Refund Button in Demo Mode */}
                    {isEligibleForRefund && (
                      <button
                        onClick={() => handleSimulateInstantRefund(dep)}
                        disabled={processingId === dep.id}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${processingId === dep.id ? 'animate-spin' : ''}`} />
                        <span>{processingId === dep.id ? 'Processing...' : 'Simulate 100% Refund'}</span>
                      </button>
                    )}

                    <Link
                      to={`/bookings/${dep.bookingId}`}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                    >
                      View Booking
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};