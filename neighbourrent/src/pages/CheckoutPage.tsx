import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { PaymentGateway } from '../services/paymentGateway';
import { PaymentApiClient } from '../services/paymentApiClient';
import { RazorpayModal } from '../components/RazorpayModal';
import { PaymentGatewayConfigInfo, RazorpayOrderCreationResponse } from '../types';
import {
  CreditCard,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Sparkles,
  ArrowRight,
  Info,
  Layers,
  Clock,
  MapPin,
  ExternalLink,
} from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const bookingType = searchParams.get('type') === 'service' ? 'service' : 'equipment';

  // Load either equipment booking or service booking
  const eqBooking = bookingType === 'equipment' ? storageService.getBookingById(id || '') : undefined;
  const srvBooking = bookingType === 'service' ? storageService.getServiceBookingById(id || '') : undefined;

  const [gatewayConfig, setGatewayConfig] = useState<PaymentGatewayConfigInfo | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [dismissWarning, setDismissWarning] = useState<string | null>(null);

  // Active Razorpay Sandbox Modal State
  const [isSandboxModalOpen, setIsSandboxModalOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<RazorpayOrderCreationResponse | null>(null);

  useEffect(() => {
    PaymentApiClient.getConfig()
      .then((cfg) => setGatewayConfig(cfg))
      .catch((err) => console.warn('Config fetch error:', err));
  }, []);

  if (!eqBooking && !srvBooking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-navy-900">Booking Record Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          The requested booking ID ({id}) could not be located in active records.
        </p>
        <Link to="/explore" className="mt-4 inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Marketplace Catalog
        </Link>
      </div>
    );
  }

  // Unified booking summary fields
  const title = eqBooking ? eqBooking.listingTitle : srvBooking?.serviceTitle || 'Local Service';
  const photo = eqBooking
    ? eqBooking.listingPhoto
    : srvBooking?.providerPhoto || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800';
  const reference = eqBooking
    ? eqBooking.bookingReference || `#NR-BK-${eqBooking.id.slice(-4)}`
    : srvBooking?.bookingReference || `#NR-SRV-${srvBooking?.id.slice(-4)}`;
  const baseCharge = eqBooking ? eqBooking.rentalCharge : srvBooking?.serviceCharge || 0;
  const platformFee = eqBooking ? eqBooking.platformFee : srvBooking?.platformFee || 19;
  const securityDeposit = eqBooking ? eqBooking.securityDeposit : 0;
  const totalAmount = eqBooking ? eqBooking.totalAmount : srvBooking?.totalAmount || 0;
  const durationLabel = eqBooking
    ? `${eqBooking.units} ${eqBooking.rentalType === 'daily' ? 'days' : 'hours'}`
    : `${srvBooking?.serviceDate} (${srvBooking?.serviceTimeSlot})`;
  const recipientName = eqBooking ? eqBooking.ownerName : srvBooking?.providerName || 'Provider';
  const recipientId = eqBooking ? eqBooking.ownerId : srvBooking?.providerId || 'recipient';

  const handlePaymentSuccess = async (rzpResponse: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    try {
      // Step 3: Server-Side Cryptographic Signature Verification (HMAC SHA-256)
      const verifyRes = await PaymentApiClient.verifyPayment({
        razorpay_order_id: rzpResponse.razorpay_order_id,
        razorpay_payment_id: rzpResponse.razorpay_payment_id,
        razorpay_signature: rzpResponse.razorpay_signature,
        bookingId: id || '',
        bookingType,
        paymentMethod,
      });

      if (verifyRes.success) {
        setIsSandboxModalOpen(false);

        // Step 4: Commit to Client State & Storage
        if (bookingType === 'equipment') {
          storageService.processBookingPayment(id || '', paymentMethod, {
            orderId: rzpResponse.razorpay_order_id,
            paymentId: rzpResponse.razorpay_payment_id,
            transactionId: verifyRes.transactionId,
          });
        } else {
          storageService.processServiceBookingPayment(id || '', paymentMethod, {
            orderId: rzpResponse.razorpay_order_id,
            paymentId: rzpResponse.razorpay_payment_id,
            transactionId: verifyRes.transactionId,
          });
        }

        // Navigate to Payment Status Receipt
        navigate(
          `/payment-status/${id}?type=${bookingType}&ref=${verifyRes.receipt}&paymentId=${rzpResponse.razorpay_payment_id}`
        );
      }
    } catch (verifyErr: any) {
      setIsSandboxModalOpen(false);
      setIsProcessing(false);
      setCheckoutError(verifyErr.message || 'Payment signature verification failed on server.');
    }
  };

  const handleProceedToRazorpay = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setDismissWarning(null);

    if (!agreedToTerms) {
      setCheckoutError('Please accept the marketplace terms and conditions to proceed with authorization.');
      return;
    }

    setIsProcessing(true);

    try {
      // Step 1: Create Order on Server (Recalculates amount, prevents price tampering)
      const orderRes = await PaymentApiClient.createOrder({
        bookingId: id || '',
        bookingType,
        bookingReference: reference,
        baseAmount: baseCharge,
        securityDeposit,
        clientAmount: totalAmount,
        title,
        customerInfo: {
          id: currentUser?.id || 'cust-1',
          name: currentUser?.name || 'Customer',
          email: currentUser?.email || 'customer@demo.neighbourrent',
          phone: currentUser?.phone || '+91 98271 23450',
        },
        recipientInfo: {
          id: recipientId,
          name: recipientName,
        },
      });

      setActiveOrder(orderRes);

      // Step 2: Route to either Live Razorpay Popup OR Sandbox Checkout Modal
      if (orderRes.isRealGateway) {
        // Genuine Razorpay Merchant popup from CDN
        await PaymentGateway.openCheckout({
          orderId: orderRes.orderId,
          amount: orderRes.amount,
          currency: orderRes.currency || 'INR',
          keyId: orderRes.keyId,
          name: 'NeighbourRent',
          description: `${title} (${reference})`,
          prefill: {
            name: currentUser?.name || 'Customer',
            email: currentUser?.email || 'customer@demo.neighbourrent',
            contact: currentUser?.phone || '9827123450',
          },
          notes: {
            bookingId: id || '',
            bookingType,
            bookingReference: reference,
          },
          onSuccess: handlePaymentSuccess,
          onDismiss: () => {
            setIsProcessing(false);
            setDismissWarning(
              'Payment window was dismissed without completing authorization. In accordance with security protocol, your booking has NOT been confirmed.'
            );
          },
          onFailure: (err) => {
            setIsProcessing(false);
            setCheckoutError(err?.description || 'Razorpay payment authorization was declined.');
          },
        });
      } else {
        // Razorpay Test Mode Sandbox Modal
        setIsSandboxModalOpen(true);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setCheckoutError(err.message || 'Payment initiation failed. Please check network connection and try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header with Gateway Mode Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
            {bookingType === 'equipment' ? 'Equipment Rental Checkout' : 'Local Service Booking Checkout'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review transparent itemized fees and authorize genuine gateway payment for {reference}
          </p>
        </div>

        {/* Gateway Mode Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase border ${
              gatewayConfig?.mode === 'live'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-50 text-amber-800 border-amber-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                gatewayConfig?.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            Razorpay {gatewayConfig?.mode === 'live' ? 'Live Production' : 'Test Mode Sandbox'}
          </span>
        </div>
      </div>

      {/* Dismissal / Error Alerts */}
      {dismissWarning && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Checkout Window Closed</p>
            <p className="mt-0.5 text-amber-800">{dismissWarning}</p>
          </div>
        </div>
      )}

      {checkoutError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Payment Error</p>
            <p className="mt-0.5 text-rose-800">{checkoutError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Payment Methods & Agreement Consent (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Method Selection */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                Supported Razorpay Payment Methods
              </h3>
              <span className="text-[10px] font-mono text-slate-400">256-Bit SSL Encrypted</span>
            </div>

            <div className="space-y-3">
              {/* UPI */}
              <label
                className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${
                  paymentMethod === 'upi'
                    ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  className="mt-1 text-brand-600 focus:ring-brand-500 accent-brand-600"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">UPI Instant Payment (Google Pay / PhonePe / Paytm / BHIM)</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                      Instant Refund Ready
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Pay securely using any Indian UPI app or VPA. 0% convenience surcharge.
                  </p>
                </div>
              </label>

              {/* Debit/Credit Card */}
              <label
                className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${
                  paymentMethod === 'card'
                    ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="mt-1 text-brand-600 focus:ring-brand-500 accent-brand-600"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-slate-900 block">RuPay / Visa / MasterCard / Maestro</span>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Indian debit & credit cards with mandatory RBI 2-Factor OTP verification.
                  </p>
                </div>
              </label>

              {/* NetBanking */}
              <label
                className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${
                  paymentMethod === 'netbanking'
                    ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'netbanking'}
                  onChange={() => setPaymentMethod('netbanking')}
                  className="mt-1 text-brand-600 focus:ring-brand-500 accent-brand-600"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-slate-900 block">Net Banking (50+ Indian Banks)</span>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Direct bank login: SBI, HDFC, ICICI, Axis, PNB, Bank of Baroda, etc.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Legal Terms Consent */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              {bookingType === 'equipment' ? 'Rental Agreement & Handover Terms' : 'Service Booking & Cancellation Terms'}
            </h3>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 accent-brand-600 mt-0.5 shrink-0"
              />
              <span className="leading-relaxed">
                {bookingType === 'equipment' ? (
                  <>
                    I accept the digital rental terms, agree to mutual photographic inspection during equipment handover and return, and authorize the 100% refundable security deposit of <strong>₹{securityDeposit}</strong>.
                  </>
                ) : (
                  <>
                    I confirm the requested service address and date, agree to release the provider service fee upon satisfactory job completion, and accept the platform cancellation terms.
                  </>
                )}
              </span>
            </label>
          </div>
        </div>

        {/* RIGHT COLUMN: Price Breakdown Summary Box (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xl space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <img src={photo} alt={title} className="w-14 h-14 rounded-2xl object-cover" />
              <div>
                <h4 className="text-xs font-bold text-navy-900 line-clamp-1">{title}</h4>
                <p className="text-[11px] text-slate-500">
                  {durationLabel} • By {recipientName}
                </p>
                <span className="text-[10px] font-mono text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded font-bold">
                  {reference}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{bookingType === 'equipment' ? 'Rental Charge' : 'Service Labor Charge'}</span>
                <span className="font-mono font-bold text-slate-900">₹{baseCharge}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  Booking Facilitation Fee
                  <span title="Covers digital contract generation, customer support and gateway processing">
                    <Info className="w-3 h-3 text-slate-400" />
                  </span>
                </span>
                <span className="font-mono font-bold text-slate-900">₹{platformFee}</span>
              </div>

              {bookingType === 'equipment' && securityDeposit > 0 && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span className="flex items-center gap-1">
                    Refundable Security Deposit
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  </span>
                  <span className="font-mono font-bold">₹{securityDeposit}</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-sm font-extrabold text-navy-900">
                <span>Total Payable Upfront</span>
                <span className="font-mono text-xl text-brand-700">₹{totalAmount}</span>
              </div>
            </div>

            {bookingType === 'equipment' && securityDeposit > 0 && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-950 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Non-Revenue Escrow Guarantee:</strong> Your deposit (₹{securityDeposit}) is held in compliant escrow and never treated as company profit. Released 100% to your original payment instrument upon clean return inspection.
                </p>
              </div>
            )}

            <button
              onClick={handleProceedToRazorpay}
              disabled={isProcessing || !agreedToTerms}
              className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isProcessing
                  ? 'Connecting to Gateway...'
                  : `Pay ₹${totalAmount} via Razorpay`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-2 text-center text-[10px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Razorpay Standard Checkout • Verified Server Signature</span>
            </div>
          </div>
        </div>
      </div>

      {/* Razorpay Test Mode Sandbox Modal */}
      {activeOrder && (
        <RazorpayModal
          isOpen={isSandboxModalOpen}
          orderId={activeOrder.orderId}
          amount={activeOrder.amount}
          currency={activeOrder.currency || 'INR'}
          keyId={activeOrder.keyId}
          name="NeighbourRent"
          description={`${title} (${reference})`}
          prefill={{
            name: currentUser?.name || 'Customer',
            email: currentUser?.email || 'customer@demo.neighbourrent',
            contact: currentUser?.phone || '9827123450',
          }}
          onSuccess={handlePaymentSuccess}
          onDismiss={() => {
            setIsSandboxModalOpen(false);
            setIsProcessing(false);
            setDismissWarning(
              'Payment window was dismissed without completing authorization. In accordance with security protocol, your booking has NOT been confirmed.'
            );
          }}
        />
      )}
    </div>
  );
};
