import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { Booking, SecurityDeposit, LocationSession, EquipmentListing, ServiceBooking } from '../types';
import { RatingStars } from '../components/RatingStars';
import {
  CalendarCheck,
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  CreditCard,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  MessageCircle,
  Eye,
  RefreshCw,
  Heart,
  RotateCcw,
  Sparkles,
  Receipt,
  PiggyBank,
  Check,
  QrCode,
  Briefcase,
  Wrench,
} from 'lucide-react';

export const RenterDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'services' | 'deposits' | 'payments' | 'favourites' | 'past'>('active');

  const [bookings, setBookings] = useState(() => storageService.getBookings().filter((b) => b.renterId === currentUser?.id));
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>(() =>
    storageService.getServiceBookingsForCustomer(currentUser?.id || '')
  );
  const [deposits, setDeposits] = useState(() => storageService.getDeposits().filter((d) => d.renterId === currentUser?.id));
  const [locationSessions, setLocationSessions] = useState(() => storageService.getLocationSessions().filter((l) => l.renterId === currentUser?.id));
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() => storageService.getFavourites());

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setBookings(storageService.getBookings().filter((b) => b.renterId === currentUser?.id));
      setServiceBookings(storageService.getServiceBookingsForCustomer(currentUser?.id || ''));
      setDeposits(storageService.getDeposits().filter((d) => d.renterId === currentUser?.id));
      setLocationSessions(storageService.getLocationSessions().filter((l) => l.renterId === currentUser?.id));
      setFavouriteIds(storageService.getFavourites());
    });
    return unsub;
  }, [currentUser]);

  const activeRentals = bookings.filter((b) => b.status === 'active');
  const upcomingBookings = bookings.filter((b) => b.status === 'pending' || b.status === 'accepted' || b.status === 'confirmed');
  const pastBookings = bookings.filter((b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'disputed');

  // Total spending metrics
  const totalRentalSpent = bookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.rentalCharge, 0);

  const totalDepositsReturned = deposits
    .filter((d) => d.status === 'refunded')
    .reduce((sum, d) => sum + d.refundAmount, 0);

  const estimatedPurchaseCost = totalRentalSpent * 6.5; // Retail buy factor
  const estimatedSavings = Math.max(0, estimatedPurchaseCost - totalRentalSpent);

  // Favourite listings
  const favouriteListings: EquipmentListing[] = favouriteIds
    .map((id) => storageService.getListingById(id))
    .filter((l): l is EquipmentListing => l !== undefined);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Profile Summary */}
      <div className="bg-gradient-to-r from-navy-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-navy-800">
        <div className="flex items-center gap-4">
          <img
            src={currentUser?.avatar}
            alt={currentUser?.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/40"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold">{currentUser?.name}</h1>
              <span className="text-[10px] bg-brand-500/20 text-brand-300 border border-brand-500/40 px-2.5 py-0.5 rounded-full font-bold uppercase">
                Verified Renter
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400" />
              <span>{currentUser?.locality}, {currentUser?.city}</span>
              <span>•</span>
              <span>Rating: <strong>{currentUser?.rating}★</strong> ({currentUser?.reviewCount} reviews)</span>
            </p>
          </div>
        </div>

        {/* Quick Spend & Savings Snapshot */}
        <div className="flex flex-wrap items-center gap-6 border-t md:border-t-0 md:border-l border-slate-700/60 pt-4 md:pt-0 md:pl-6">
          <div>
            <span className="text-[10px] text-slate-400 block font-medium uppercase">Rental Spending</span>
            <span className="text-xl font-bold text-white font-mono">₹{totalRentalSpent.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-[10px] text-brand-400 block font-bold uppercase">Buying Savings</span>
            <span className="text-xl font-bold text-brand-300 font-mono">~₹{estimatedSavings.toLocaleString('en-IN')}</span>
          </div>
          <Link
            to="/explore"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-500/20"
          >
            Find Gear Near You
          </Link>
        </div>
      </div>

      {/* 4 Financial & Savings Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Rental Outlay</span>
          <div className="text-2xl font-extrabold text-navy-900 font-mono">₹{totalRentalSpent.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-500 block pt-1">Across all completed rentals</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">Purchase Avoided</span>
          <div className="text-2xl font-extrabold text-brand-700 font-mono">~₹{estimatedPurchaseCost.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-brand-800 font-semibold block pt-1">Retail brand new equipment value</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Estimated Savings</span>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono">₹{estimatedSavings.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-800 font-semibold block pt-1">84% cheaper than buying</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Deposits Safely Returned</span>
          <div className="text-2xl font-extrabold text-slate-800 font-mono">₹{totalDepositsReturned.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-700 font-semibold block pt-1">100% clean return guarantee</span>
        </div>
      </div>

      {/* RENTER NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'active'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Active Rentals ({activeRentals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'upcoming'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Upcoming & Requests ({upcomingBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'services'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5 text-emerald-500" />
          <span>Services Hired ({serviceBookings.length})</span>
          {serviceBookings.filter((sb) => sb.status === 'accepted' || sb.status === 'pending').length > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('deposits')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'deposits'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Deposit Tracker ({deposits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'payments'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Payment History ({bookings.filter((b) => b.paymentStatus === 'paid').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('favourites')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'favourites'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Saved Favourites ({favouriteListings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('past')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'past'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Past Rentals ({pastBookings.length})</span>
        </button>
      </div>

      {/* TAB CONTENT: ACTIVE RENTALS */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeRentals.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No equipment currently on active rental</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Need a power drill, speaker system, or camera today? Rent from neighbours nearby.
              </p>
              <Link to="/explore" className="mt-4 inline-block px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl shadow-sm">
                Explore Available Equipment
              </Link>
            </div>
          ) : (
            activeRentals.map((rental) => {
              const session = locationSessions.find((s) => s.bookingId === rental.id);

              return (
                <div
                  key={rental.id}
                  className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-4">
                      <img
                        src={rental.listingPhoto}
                        alt={rental.listingTitle}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-100"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold uppercase">
                            Live Active Rental
                          </span>
                          <span className="text-xs text-slate-400 font-mono">#{rental.bookingReference || rental.id}</span>
                        </div>
                        <h3 className="text-base font-bold text-navy-900 mt-0.5">{rental.listingTitle}</h3>
                        <p className="text-xs text-slate-500">Owner: {rental.ownerName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/agreements/${rental.id}`}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5"
                      >
                        <FileText className="w-4 h-4 text-purple-600" />
                        <span>Agreement</span>
                      </Link>

                      <Link
                        to={`/return/${rental.id}`}
                        className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Initiate Return</span>
                      </Link>
                    </div>
                  </div>

                  {/* Return Deadline & Location Sharing Notice */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                      <span className="text-slate-400 text-[11px] font-bold uppercase">Return Due Date</span>
                      <p className="font-bold text-slate-800 text-sm">
                        {new Date(rental.endDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Initiate return inspection with the owner before the deadline to ensure immediate 100% deposit release.
                      </p>
                    </div>

                    {/* Consent-based Location Privacy Box */}
                    <div className="p-4 rounded-2xl bg-brand-50/60 border border-brand-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-brand-900 flex items-center gap-1.5">
                          <Radio className="w-3.5 h-3.5 text-brand-600 animate-pulse" />
                          Rental Location Telemetry
                        </span>
                        <button
                          onClick={() => {
                            if (session) {
                              const newConsent = !session.consentGranted;
                              storageService.toggleLocationConsent(rental.id, newConsent);
                            }
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition border cursor-pointer ${
                            session?.consentGranted
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          {session?.consentGranted ? 'Sharing Enabled (Revoke)' : 'Sharing Paused (Enable)'}
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Consent-based foreground updates protect high-value equipment during active care. Automatically terminates upon return confirmation.
                      </p>

                      <Link
                        to={`/rental-map/${rental.id}`}
                        className="text-[11px] font-bold text-brand-700 hover:underline flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" /> View Authorized Location Map &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB CONTENT: UPCOMING & REQUESTS */}
      {activeTab === 'upcoming' && (
        <div className="space-y-4">
          {upcomingBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No pending or upcoming bookings</h3>
              <p className="text-xs text-slate-500 mt-1">Bookings pending owner approval will appear here.</p>
            </div>
          ) : (
            upcomingBookings.map((b) => (
              <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={b.listingPhoto} alt={b.listingTitle} className="w-14 h-14 rounded-2xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        b.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {b.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">#{b.bookingReference || b.id}</span>
                    </div>
                    <h4 className="text-sm font-bold text-navy-900 mt-0.5">{b.listingTitle}</h4>
                    <p className="text-xs text-slate-500">
                      Duration: {b.units} {b.rentalType === 'daily' ? 'days' : 'hours'} • Total: ₹{b.totalAmount}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === 'accepted' || (b.status === 'payment_pending' && b.paymentStatus === 'unpaid') ? (
                    <Link
                      to={`/checkout/${b.id}`}
                      className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20"
                    >
                      Pay & Confirm Checkout
                    </Link>
                  ) : b.status === 'confirmed' ? (
                    <Link
                      to={`/handover/${b.id}`}
                      className="px-4 py-2 bg-navy-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold"
                    >
                      Confirm Physical Handover
                    </Link>
                  ) : null}

                  <Link
                    to={`/bookings/${b.id}`}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: SERVICES HIRED (NEW SECTION 7) */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          {serviceBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No local service bookings yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Need home deep cleaning, electrical repairs, appliance servicing, or tutoring? Discover verified neighbours ready to help.
              </p>
              <Link to="/hire" className="mt-4 inline-block px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
                Find Local Experts
              </Link>
            </div>
          ) : (
            serviceBookings.map((b) => (
              <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <img
                      src={b.providerPhoto}
                      alt={b.providerName}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-100 ring-2 ring-slate-100"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{b.bookingReference}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          b.status === 'accepted'
                            ? 'bg-blue-100 text-blue-800'
                            : b.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-navy-900 mt-0.5">{b.serviceTitle}</h3>
                      <p className="text-xs text-slate-500">Expert: <strong>{b.providerName}</strong> • {b.category.replace('_', ' ')}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Paid (Demo)</span>
                    <span className="text-lg font-black text-emerald-700 font-mono">₹{b.totalAmount}</span>
                    <span className="text-[10px] text-slate-500 block">Includes ₹{b.platformFee} platform fee</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Service Date</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-brand-600" />
                      {b.serviceDate}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Scheduled Time Slot</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-brand-600" />
                      {b.serviceTimeSlot}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Duration / Units</span>
                    <span className="font-bold text-slate-800 capitalize mt-0.5 block">
                      {b.units} {b.pricingType === 'hourly' ? 'hours' : b.pricingType === 'daily' ? 'days' : 'fixed project'} @ ₹{b.unitRate}
                    </span>
                  </div>
                </div>

                {b.workRequirements && (
                  <div className="p-3 bg-slate-50 rounded-2xl text-xs">
                    <span className="font-bold text-slate-700 block mb-0.5">Work Instructions Provided:</span>
                    <p className="text-slate-600">{b.workRequirements}</p>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Doorstep service address: {b.customerAddress}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status === 'accepted' && (
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(b.id, 'completed')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                      >
                        Mark Work Completed
                      </button>
                    )}
                    {b.status === 'pending' && (
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(b.id, 'cancelled')}
                        className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer"
                      >
                        Cancel Request
                      </button>
                    )}
                    <Link
                      to={`/hire/${b.serviceId}`}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                    >
                      View Expert Profile
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: DEPOSIT TRACKER */}
      {activeTab === 'deposits' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-navy-900">Security Deposit Refund Tracker</h3>
              <p className="text-xs text-slate-500">Transparent lifecycle of deposits collected and 100% refunded</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Refunded to Date</span>
              <span className="text-base font-extrabold text-emerald-600 font-mono">
                ₹{totalDepositsReturned.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {deposits.map((dep) => (
              <div key={dep.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-navy-900 font-mono">Deposit ₹{dep.amount}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                      dep.status === 'refunded'
                        ? 'bg-emerald-100 text-emerald-800'
                        : dep.status === 'disputed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {dep.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">Booking Ref: #{dep.bookingId} • Txn: {dep.transactionRef}</p>
                </div>

                <div className="text-right">
                  {dep.status === 'refunded' ? (
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 justify-end">
                      <CheckCircle2 className="w-4 h-4" /> 100% Refunded (₹{dep.refundAmount})
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600">Held in isolated client escrow</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: PAYMENT HISTORY */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-navy-900">Payment & Transaction Receipts</h3>
              <p className="text-xs text-slate-500">Itemized billing breakdown for all transacted equipment rentals</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {bookings
              .filter((b) => b.paymentStatus === 'paid')
              .map((b) => (
                <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-navy-900 font-mono text-base">₹{b.totalAmount}</span>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                        Paid via Sandbox UPI
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">#{b.bookingReference || b.id}</span>
                    </div>
                    <p className="font-bold text-slate-800 mt-1">{b.listingTitle}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Rental: ₹{b.rentalCharge} • Facilitation: ₹{b.platformFee} • Deposit: ₹{b.securityDeposit}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/payment-status/${b.id}`}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      View Receipt
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: SAVED FAVOURITES */}
      {activeTab === 'favourites' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Bookmarked Equipment ({favouriteListings.length})
            </span>
          </div>

          {favouriteListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Heart className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No favourites saved yet</h3>
              <p className="text-xs text-slate-500 mt-1">Browse equipment catalog and click the heart icon on any gear you like.</p>
              <Link to="/explore" className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
                Explore Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favouriteListings.map((item) => (
                <div key={item.id} className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-16/10 bg-slate-100">
                      <img src={item.photos[0]} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => storageService.toggleFavourite(item.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-rose-500 shadow-sm"
                      >
                        <Heart className="w-4 h-4 fill-rose-500" />
                      </button>
                    </div>

                    <div className="p-4 space-y-2">
                      <h4 className="text-xs font-bold text-navy-900 line-clamp-1">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <span className="font-extrabold text-navy-900 font-mono">₹{item.dailyPrice}/day</span>
                        <span className="text-slate-500 text-[11px]">Dep: ₹{item.securityDeposit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <Link
                      to={`/item/${item.id}`}
                      className="w-full py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold text-center block transition shadow-xs"
                    >
                      Rent Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: PAST RENTALS */}
      {activeTab === 'past' && (
        <div className="space-y-4">
          {pastBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Clock className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No past rentals recorded</h3>
            </div>
          ) : (
            pastBookings.map((b) => (
              <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={b.listingPhoto} alt={b.listingTitle} className="w-14 h-14 rounded-2xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-bold uppercase">
                        {b.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">#{b.bookingReference || b.id}</span>
                    </div>
                    <h4 className="text-sm font-bold text-navy-900 mt-0.5">{b.listingTitle}</h4>
                    <p className="text-xs text-slate-500">
                      Rental charge: ₹{b.rentalCharge} • 100% Deposit Refunded: ₹{b.securityDeposit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/item/${b.listingId}`}
                    className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Book Again</span>
                  </Link>
                  <Link
                    to={`/agreements/${b.id}`}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Agreement
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: SERVICES HIRED (NEW SECTION 7) */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          {serviceBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No local service bookings yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Need home deep cleaning, electrical repairs, appliance servicing, or tutoring? Discover verified neighbours ready to help.
              </p>
              <Link to="/hire" className="mt-4 inline-block px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
                Find Local Experts
              </Link>
            </div>
          ) : (
            serviceBookings.map((b) => (
              <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <img
                      src={b.providerPhoto}
                      alt={b.providerName}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-100 ring-2 ring-slate-100"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{b.bookingReference}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          b.status === 'accepted'
                            ? 'bg-blue-100 text-blue-800'
                            : b.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-navy-900 mt-0.5">{b.serviceTitle}</h3>
                      <p className="text-xs text-slate-500">Expert: <strong>{b.providerName}</strong> • {b.category.replace('_', ' ')}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Paid (Demo)</span>
                    <span className="text-lg font-black text-emerald-700 font-mono">₹{b.totalAmount}</span>
                    <span className="text-[10px] text-slate-500 block">Includes ₹{b.platformFee} platform fee</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Service Date</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-brand-600" />
                      {b.serviceDate}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Scheduled Time Slot</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-brand-600" />
                      {b.serviceTimeSlot}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-slate-400 block font-semibold">Duration / Units</span>
                    <span className="font-bold text-slate-800 capitalize mt-0.5 block">
                      {b.units} {b.pricingType === 'hourly' ? 'hours' : b.pricingType === 'daily' ? 'days' : 'fixed project'} @ ₹{b.unitRate}
                    </span>
                  </div>
                </div>

                {b.workRequirements && (
                  <div className="p-3 bg-slate-50 rounded-2xl text-xs">
                    <span className="font-bold text-slate-700 block mb-0.5">Work Instructions Provided:</span>
                    <p className="text-slate-600">{b.workRequirements}</p>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Doorstep service address: {b.customerAddress}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status === 'accepted' && (
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(b.id, 'completed')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                      >
                        Mark Work Completed
                      </button>
                    )}
                    {b.status === 'pending' && (
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(b.id, 'cancelled')}
                        className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer"
                      >
                        Cancel Request
                      </button>
                    )}
                    <Link
                      to={`/hire/${b.serviceId}`}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                    >
                      View Expert Profile
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};