import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { RatingStars } from '../components/RatingStars';
import { InteractiveMap } from '../components/InteractiveMap';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { EquipmentComparisonModal } from '../components/EquipmentComparisonModal';
import { ComparisonBar } from '../components/ComparisonBar';
import { EquipmentListing } from '../types';
import {
  MapPin,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Heart,
  Share2,
  ChevronRight,
  Sparkles,
  Info,
  ArrowRight,
  Shield,
  Layers,
  Check,
  Scale,
  Lock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

export const ItemDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const listing = storageService.getListingById(id || '');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  // Comparison state
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [comparisonList, setComparisonList] = useState<string[]>(() => storageService.getComparisonList());
  const [favourites, setFavourites] = useState<string[]>(() => storageService.getFavourites());

  // Booking form state
  const [rentalType, setRentalType] = useState<'daily' | 'hourly'>('daily');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [hoursCount, setHoursCount] = useState<number>(4);
  const [includeDamageWaiver, setIncludeDamageWaiver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Add to recently viewed on mount
  useEffect(() => {
    if (id) {
      storageService.addRecentlyViewed(id);
    }
  }, [id]);

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setComparisonList(storageService.getComparisonList());
      setFavourites(storageService.getFavourites());
    });
    return unsub;
  }, []);

  const reviews = storageService.getReviews().filter((r) => r.listingId === id);
  const settings = storageService.getSettings();

  // Find similar equipment recommendations
  const similarListings = useMemo(() => {
    if (!listing) return [];
    return storageService
      .getListings()
      .filter((item) => item.id !== listing.id && (item.category === listing.category || item.city === listing.city))
      .slice(0, 3);
  }, [listing]);

  // Check booking conflict for chosen dates
  const isConflicting = useMemo(() => {
    if (!listing || !startDate || !endDate) return false;
    return storageService.checkBookingConflict(
      listing.id,
      `${startDate}T00:00:00`,
      `${endDate}T23:59:59`
    );
  }, [listing, startDate, endDate]);

  // Calculate pricing breakdown
  const pricing = useMemo(() => {
    if (!listing) {
      return {
        units: 1,
        rate: 0,
        rentalCharge: 0,
        platformFee: 0,
        damageWaiverFee: 0,
        securityDeposit: 0,
        totalUpfront: 0,
      };
    }

    let units = 1;
    let rate = listing.dailyPrice;

    if (rentalType === 'daily') {
      const diffMs = new Date(endDate).getTime() - new Date(startDate).getTime();
      units = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
      rate = listing.dailyPrice;
    } else {
      units = hoursCount;
      rate = listing.hourlyPrice;
    }

    const rentalCharge = rate * units;
    const platformFee = settings.bookingFacilitationFee; // ₹19
    const damageWaiverFee = includeDamageWaiver ? 49 : 0;
    const securityDeposit = listing.securityDeposit;
    const totalUpfront = rentalCharge + platformFee + damageWaiverFee + securityDeposit;

    return {
      units,
      rate,
      rentalCharge,
      platformFee,
      damageWaiverFee,
      securityDeposit,
      totalUpfront,
    };
  }, [rentalType, startDate, endDate, hoursCount, includeDamageWaiver, listing, settings]);

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-navy-900">Equipment Listing Not Found</h2>
        <p className="text-xs text-slate-500">The requested equipment may have been unlisted or removed.</p>
        <Link to="/explore" className="inline-block px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition shadow-sm">
          Back to Equipment Catalog
        </Link>
      </div>
    );
  }

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!currentUser) {
      alert('Please log in or select a demo user to request this booking.');
      navigate('/login');
      return;
    }

    if (currentUser.id === listing.ownerId) {
      setErrorMessage('You cannot rent your own listed equipment.');
      return;
    }

    if (isConflicting) {
      setErrorMessage('This equipment is already reserved by another neighbour during the selected timeframe.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newBooking = storageService.createBooking({
        listing,
        renter: currentUser,
        startDate: `${startDate}T10:00:00`,
        endDate: `${endDate}T18:00:00`,
        rentalType,
        units: pricing.units,
      });

      setIsSubmitting(false);
      navigate(`/bookings/${newBooking.id}`);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Booking conflict detected.');
    }
  };

  const handleStartMessage = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const convId = `conv-${currentUser.id}-${listing.ownerId}`;
    navigate(`/messages?convId=${convId}&recipientId=${listing.ownerId}&listingId=${listing.id}`);
  };

  const toggleCompareThis = () => {
    if (comparisonList.includes(listing.id)) {
      storageService.removeFromComparison(listing.id);
    } else {
      if (comparisonList.length >= 3) {
        alert('You can compare a maximum of 3 items. Please remove an item first.');
        return;
      }
      storageService.addToComparison(listing.id);
    }
  };

  const isItemCompared = comparisonList.includes(listing.id);
  const isItemFavourited = favourites.includes(listing.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-navy-900 transition">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/explore" className="hover:text-navy-900 transition">Explore</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/category/${listing.category}`} className="hover:text-navy-900 capitalize transition">
          {listing.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-800 font-bold truncate max-w-xs">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT COLUMN: Photos & Item Specs (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Main Photo Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-16/10 rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs">
              <img
                src={listing.photos[selectedPhotoIndex] || listing.photos[0]}
                alt={listing.title}
                className="w-full h-full object-cover transition duration-300"
              />

              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-navy-900 capitalize shadow-xs">
                  Condition: {listing.condition.replace('_', ' ')}
                </span>
                {listing.availabilityStatus === 'rented' && (
                  <span className="bg-amber-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-xs">
                    Currently on Active Rental
                  </span>
                )}
                {listing.isFeatured && (
                  <span className="bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-xs">
                    <Sparkles className="w-3 h-3" /> Featured Listing
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail selector */}
            {listing.photos.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {listing.photos.map((photo, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedPhotoIndex(i)}
                    className={`relative w-20 aspect-video rounded-xl overflow-hidden border-2 transition ${
                      selectedPhotoIndex === i
                        ? 'border-brand-600 ring-2 ring-brand-500/30'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={photo} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title, Locality & Action Row */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold border border-brand-200/80 uppercase tracking-wide">
                {listing.category}
              </span>

              <div className="flex items-center gap-2">
                {/* Compare Button */}
                <button
                  type="button"
                  onClick={toggleCompareThis}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                    isItemCompared
                      ? 'bg-brand-50 border-brand-300 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                  title="Compare with other equipment"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>{isItemCompared ? 'In Comparison' : 'Compare'}</span>
                </button>

                {/* Bookmark Toggle */}
                <button
                  type="button"
                  onClick={() => storageService.toggleFavourite(listing.id)}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition shadow-xs"
                  title="Bookmark item"
                >
                  <Heart className={`w-4 h-4 ${isItemFavourited ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>

                {/* Share Link */}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Listing link copied to clipboard!');
                  }}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-navy-900 transition shadow-xs"
                  title="Share listing"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 leading-snug">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pb-4 border-b border-slate-200">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-brand-600" />
                <span>{listing.locality}, {listing.city}</span>
              </span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <RatingStars rating={listing.rating} showCount count={listing.reviewCount} size="sm" />
              </div>
              <span>•</span>
              <span className="text-slate-500">
                Listed {new Date(listing.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Equipment Overview</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Included Accessories */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Included Accessories</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {listing.accessories.map((acc, i) => (
                <div key={i} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-2.5 text-xs text-slate-800">
                  <Check className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>{acc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Owner Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-800 font-extrabold flex items-center justify-center text-lg ring-2 ring-brand-500/20">
                {listing.ownerName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-navy-900">{listing.ownerName}</h4>
                  {listing.ownerVerified && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                      <ShieldCheck className="w-3 h-3 text-brand-600" /> Verified Neighbour
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <RatingStars rating={listing.ownerRating} size="sm" />
                  <span>({listing.ownerRating.toFixed(1)} owner rating)</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartMessage}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-brand-600 hover:text-brand-700 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-brand-600" />
              <span>Ask Owner a Question</span>
            </button>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Renter Reviews ({reviews.length})
              </h3>
            </div>

            {reviews.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-400">
                No reviews yet. Be the first neighbour to rent and review this equipment!
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={rev.reviewerAvatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        <span className="font-bold text-navy-900">{rev.reviewerName}</span>
                      </div>
                      <RatingStars rating={rev.rating} size="sm" />
                    </div>
                    <p className="text-slate-600 leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] text-slate-400 block">{rev.createdAt}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Booking Panel & Calendar (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xl space-y-6 sticky top-24">
            {/* Top Price Tag */}
            <div className="flex items-baseline justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Rental Tariff</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-3xl font-extrabold text-navy-900 font-mono">
                    ₹{rentalType === 'daily' ? listing.dailyPrice : listing.hourlyPrice}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    /{rentalType === 'daily' ? 'day' : 'hour'}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide block">
                  Refundable Deposit
                </span>
                <span className="text-base font-bold text-emerald-700 font-mono">
                  ₹{listing.securityDeposit}
                </span>
              </div>
            </div>

            {/* Rental Type Selector Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setRentalType('daily')}
                className={`py-2 text-xs font-bold rounded-xl transition ${
                  rentalType === 'daily' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Daily Rental
              </button>
              <button
                type="button"
                onClick={() => setRentalType('hourly')}
                className={`py-2 text-xs font-bold rounded-xl transition ${
                  rentalType === 'hourly' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Hourly Rental
              </button>
            </div>

            {/* Interactive Availability Calendar */}
            {rentalType === 'daily' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-navy-900">Equipment Availability Calendar</span>
                  <span className="text-[11px] text-slate-400">Click to pick date range</span>
                </div>
                <AvailabilityCalendar
                  listingId={listing.id}
                  startDate={startDate}
                  endDate={endDate}
                  onSelectRange={(s, e) => {
                    setStartDate(s);
                    if (e) setEndDate(e);
                  }}
                />
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {rentalType === 'daily' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Handover Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Return Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      min={startDate}
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Hourly Duration</span>
                    <span className="text-brand-700 font-mono">{hoursCount} Hours</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="24"
                    value={hoursCount}
                    onChange={(e) => setHoursCount(Number(e.target.value))}
                    className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>1 Hour (Quick task)</span>
                    <span>24 Hours</span>
                  </div>
                </div>
              )}

              {/* Optional Minor Scratch Protection Toggle */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="damageWaiver"
                  checked={includeDamageWaiver}
                  onChange={(e) => setIncludeDamageWaiver(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-brand-600 focus:ring-brand-500 accent-brand-600"
                />
                <label htmlFor="damageWaiver" className="cursor-pointer">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy-900">Add Minor Scratch Protection (+₹49)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Covers accidental cosmetic scuffs up to ₹1,000 without deducting your deposit.
                  </p>
                </label>
              </div>

              {/* Price Breakdown Calculation Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Rental Charge ({pricing.units} {rentalType === 'daily' ? 'days' : 'hours'} × ₹{pricing.rate})
                  </span>
                  <span className="font-mono font-bold text-slate-800">₹{pricing.rentalCharge}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span className="flex items-center gap-1">
                    Booking Facilitation Fee
                    <span title="Covers digital agreements, arbitration, and platform maintenance">
                      <Info className="w-3 h-3 text-slate-400" />
                    </span>
                  </span>
                  <span className="font-mono font-bold text-slate-800">₹{pricing.platformFee}</span>
                </div>

                {includeDamageWaiver && (
                  <div className="flex justify-between text-slate-600">
                    <span>Optional Damage Protection</span>
                    <span className="font-mono font-bold text-slate-800">₹{pricing.damageWaiverFee}</span>
                  </div>
                )}

                <div className="flex justify-between text-emerald-800 font-medium">
                  <span className="flex items-center gap-1">
                    Refundable Security Deposit
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  </span>
                  <span className="font-mono font-bold">₹{pricing.securityDeposit}</span>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-sm font-extrabold text-navy-900">
                  <span>Total Upfront Amount</span>
                  <span className="font-mono text-base text-brand-700">₹{pricing.totalUpfront}</span>
                </div>
              </div>

              {/* Security Deposit Note */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-[11px] text-emerald-950 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Deposit Guarantee:</strong> The security deposit (₹{pricing.securityDeposit}) is not platform revenue. It is held securely in escrow and returned 100% upon verified return inspection.
                </p>
              </div>

              {/* Cancellation Policy Display Card */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-navy-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-600" />
                  <span>NeighbourRent Cancellation Policy</span>
                </div>
                <p className="leading-relaxed">
                  Free cancellation with 100% refund of rental charge and security deposit up to 24 hours before scheduled handover. Security deposit is always 100% refunded if rental is cancelled before pickup.
                </p>
              </div>

              {/* Error warning if conflicting or submission error */}
              {(isConflicting || errorMessage) && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMessage || 'This equipment is already reserved by another neighbour during the selected timeframe. Please pick different dates.'}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting || listing.availabilityStatus === 'rented' || isConflicting}
                className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isSubmitting ? 'Requesting Booking...' : 'Request Booking With Owner'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="text-center text-[11px] text-slate-400">
              Demo sandbox: No real bank charges. Test mutual acceptance, handover, and 100% deposit refund cycles safely.
            </div>
          </div>
        </div>
      </div>

      {/* SIMILAR EQUIPMENT RECOMMENDATIONS */}
      {similarListings.length > 0 && (
        <section aria-label="Similar equipment" className="pt-10 border-t border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-navy-900">Similar Equipment Recommendations</h2>
              <p className="text-xs text-slate-500">Other verified equipment available in {listing.city} or {listing.category}</p>
            </div>
            <Link to="/explore" className="text-xs font-bold text-brand-600 hover:underline">
              View All Equipment &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarListings.map((sim) => (
              <div
                key={sim.id}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition group flex flex-col justify-between"
              >
                <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                  <img src={sim.photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-bold text-navy-900 capitalize">
                    {sim.condition.replace('_', ' ')}
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 bg-navy-900/90 backdrop-blur-md px-2 py-0.5 rounded-lg text-white text-[10px] font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-brand-400" />
                    <span>{sim.locality}</span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{sim.ownerName}</span>
                    <RatingStars rating={sim.rating} showCount count={sim.reviewCount} size="sm" />
                  </div>
                  <Link to={`/item/${sim.id}`}>
                    <h4 className="text-xs font-bold text-navy-900 hover:text-brand-600 line-clamp-2">
                      {sim.title}
                    </h4>
                  </Link>
                </div>

                <div className="p-4 pt-0">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs mb-2">
                    <div>
                      <span className="font-extrabold text-navy-900 font-mono">₹{sim.dailyPrice}</span>
                      <span className="text-[10px] text-slate-500">/day</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-800 font-mono">
                      Dep: ₹{sim.securityDeposit}
                    </span>
                  </div>
                  <Link
                    to={`/item/${sim.id}`}
                    className="w-full py-2 rounded-xl bg-navy-900 hover:bg-brand-600 text-white text-xs font-bold transition flex items-center justify-center gap-1"
                  >
                    <span>View Equipment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Floating Comparison Tray */}
      <ComparisonBar onOpenCompare={() => setIsCompareModalOpen(true)} />

      {/* 3-Item Side-by-Side Comparison Modal */}
      <EquipmentComparisonModal
        selectedIds={comparisonList}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemove={(remId) => storageService.removeFromComparison(remId)}
        onClear={() => storageService.clearComparison()}
      />
    </div>
  );
};