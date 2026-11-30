import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { RatingStars } from '../components/RatingStars';
import {
  MapPin,
  CheckCircle2,
  Calendar,
  Clock,
  Briefcase,
  ShieldCheck,
  Star,
  ChevronRight,
  ArrowLeft,
  Share2,
  Heart,
  MessageSquare,
  AlertCircle,
  FileCheck,
  Sparkles,
  Zap,
  Phone,
  Mail,
  IndianRupee,
  Check,
} from 'lucide-react';

export const ServiceProviderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, isRenter } = useAuth();

  const service = id ? storageService.getServiceById(id) : undefined;
  const categories = storageService.getServiceCategories();
  const categoryInfo = categories.find((c) => c.id === service?.category);

  // Booking Widget State
  const [pricingType, setPricingType] = useState<'hourly' | 'daily' | 'fixed'>('hourly');
  const [units, setUnits] = useState<number>(3); // e.g. 3 hours default
  const [serviceDate, setServiceDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [serviceTimeSlot, setServiceTimeSlot] = useState<string>('10:00 AM - 01:00 PM');
  const [workRequirements, setWorkRequirements] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>(currentUser?.locality || 'Bhilai, Sector 6');
  const [customerPhone, setCustomerPhone] = useState<string>(currentUser?.phone || '+91 98271 23450');

  // Status & Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConflictError, setBookingConflictError] = useState<string | null>(null);
  const [bookingSuccessRef, setBookingSuccessRef] = useState<string | null>(null);
  const [activePhotoModal, setActivePhotoModal] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    // Scroll to top
    window.scrollTo(0, 0);
  }, [id]);

  if (!service) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-navy-900">Service Profile Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">This provider listing may have been removed or deactivated.</p>
        <Link to="/hire" className="mt-6 inline-flex px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold shadow-md">
          Browse All Services
        </Link>
      </div>
    );
  }

  // Cost calculation
  let unitRate = service.hourlyPrice;
  if (pricingType === 'daily') unitRate = service.dailyPrice;
  if (pricingType === 'fixed') unitRate = service.fixedProjectPrice;

  const serviceCharge = unitRate * units;
  const platformFee = 19;
  const totalAmount = serviceCharge + platformFee;

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingConflictError(null);

    if (!currentUser) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (!workRequirements.trim()) {
      setBookingConflictError('Please enter a short description of the work required.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = storageService.createServiceBooking({
        serviceId: service.id,
        customerId: currentUser.id,
        customerName: currentUser.name,
        customerPhone,
        customerAddress,
        serviceDate,
        serviceTimeSlot,
        pricingType,
        units,
        workRequirements,
      });

      setIsSubmitting(false);

      if (res.success && res.booking) {
        navigate(`/checkout/${res.booking.id}?type=service`);
      } else {
        setBookingConflictError(res.error || 'Booking could not be created. Please try again.');
      }
    }, 700);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 overflow-x-auto whitespace-nowrap">
            <Link to="/" className="hover:text-navy-900 font-semibold">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Link to="/hire" className="hover:text-navy-900 font-semibold">Hire Local Services</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Link to={`/hire?category=${service.category}`} className="hover:text-navy-900 font-semibold">
              {categoryInfo?.name || service.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-navy-900 font-bold truncate max-w-xs">{service.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition text-xs"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied!' : 'Share Profile'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Provider Dossier */}
          <div className="lg:col-span-7 space-y-6">
            {/* Header Profile Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="relative shrink-0">
                  <img
                    src={service.profilePhoto}
                    alt={service.name}
                    className="w-24 h-24 rounded-2xl object-cover ring-4 ring-slate-100 shadow-md"
                  />
                  {service.isAvailableForWork && (
                    <span
                      className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center text-white"
                      title="Available for immediate hire"
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
                      {service.name}
                    </h1>
                    {service.verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200/60">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        Verified Expert
                      </span>
                    )}
                    {service.isAvailableForWork && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/60">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Available for Work
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-800 mt-1 leading-snug">
                    {service.headline}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <RatingStars rating={service.rating} size="sm" />
                      <span className="font-extrabold text-navy-900">{service.rating.toFixed(2)}</span>
                      <span className="text-slate-400">({service.reviewCount} customer reviews)</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-600" />
                      <span>{service.workingLocation}, {service.city} (Radius: {service.serviceRadiusKm} km)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Trust Highlights */}
              <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl">
                  <span className="text-lg font-black text-navy-900 block">{service.experienceYears}+ Yrs</span>
                  <span className="text-[11px] text-slate-500 font-semibold">Field Experience</span>
                </div>
                <div className="p-3 bg-emerald-50/60 rounded-2xl">
                  <span className="text-lg font-black text-emerald-700 block">{service.completedJobsCount}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold">Jobs Completed</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl">
                  <span className="text-lg font-black text-navy-900 block">100%</span>
                  <span className="text-[11px] text-slate-500 font-semibold">Transparent Billing</span>
                </div>
              </div>
            </div>

            {/* About / Description Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-600" />
                About Service Provider & Capabilities
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line">
                {service.description}
              </p>

              {/* Subcategories & Specializations */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Specialized Services Offered
                </span>
                <div className="flex flex-wrap gap-2">
                  {service.subcategories.map((sub, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified Skills */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Verified Tools & Competencies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {service.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Working Hours & Availability Schedule */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                Working Hours & Regular Availability
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs text-slate-500 font-semibold block">Operating Shift Hours</span>
                  <span className="text-sm font-bold text-navy-900 mt-1 block flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-600" />
                    {service.availableHours}
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs text-slate-500 font-semibold block">Service Days Available</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const isAvail = service.availableDays.includes(day);
                      return (
                        <span
                          key={day}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                            isAvail ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-400 line-through'
                          }`}
                        >
                          {day}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Portfolio Showcase (if photos available) */}
            {service.portfolioPhotos && service.portfolioPhotos.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
                <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Past Work & Portfolio Photographs
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {service.portfolioPhotos.map((photo, i) => (
                    <div
                      key={i}
                      onClick={() => setActivePhotoModal(photo)}
                      className="aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 cursor-pointer group relative shadow-xs"
                    >
                      <img src={photo} alt="Work specimen" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      <div className="absolute inset-0 bg-navy-950/20 group-hover:bg-transparent transition" />
                      <div className="absolute bottom-2 left-2 bg-navy-900/80 text-white px-2 py-0.5 rounded text-[10px] font-bold">
                        Click to Zoom
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Booking Widget */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl space-y-6">
              {bookingSuccessRef ? (
                <div className="py-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
                      Booking Confirmed (Demo Payment Received)
                    </span>
                    <h3 className="text-xl font-black text-navy-900 mt-1">
                      Request Sent to {service.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5">
                      Your booking reference is <strong className="text-navy-900 font-mono">{bookingSuccessRef}</strong>.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl text-left text-xs space-y-2 border border-slate-200">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Service Date:</span>
                      <span className="font-bold text-slate-900">{serviceDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Time Window:</span>
                      <span className="font-bold text-slate-900">{serviceTimeSlot}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Amount:</span>
                      <span className="font-bold text-emerald-700">₹{totalAmount} (Demo Paid)</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <Link
                      to="/renter"
                      className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md transition text-center"
                    >
                      View in Customer Dashboard
                    </Link>
                    <button
                      onClick={() => setBookingSuccessRef(null)}
                      className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                    >
                      Book Another Service
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Book Expert</span>
                      <h3 className="text-lg font-black text-navy-900">Schedule Service</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-navy-900">₹{unitRate}</span>
                      <span className="text-xs text-slate-500">/{pricingType === 'hourly' ? 'hr' : pricingType === 'daily' ? 'day' : 'job'}</span>
                    </div>
                  </div>

                  {/* Pricing Type Tabs */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Choose Pricing Model
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setPricingType('hourly');
                          if (units < 1) setUnits(2);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          pricingType === 'hourly' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        Hourly (₹{service.hourlyPrice})
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPricingType('daily');
                          setUnits(1);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          pricingType === 'daily' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        Full Day (₹{service.dailyPrice})
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPricingType('fixed');
                          setUnits(1);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          pricingType === 'fixed' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        Fixed (₹{service.fixedProjectPrice})
                      </button>
                    </div>
                  </div>

                  {/* Units selector */}
                  {pricingType === 'hourly' && (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                        <span>Duration (Hours)</span>
                        <span className="text-brand-600">{units} Hours</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 6, 8].map((h) => (
                          <button
                            key={h}
                            type="button"
                            onClick={() => setUnits(h)}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                              units === h
                                ? 'bg-brand-50 border-brand-500 text-brand-800'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {h}h
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Date & Time Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Service Date
                      </label>
                      <input
                        type="date"
                        value={serviceDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setServiceDate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Preferred Time Slot
                      </label>
                      <select
                        value={serviceTimeSlot}
                        onChange={(e) => setServiceTimeSlot(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                      >
                        <option value="08:00 AM - 11:00 AM">08:00 AM - 11:00 AM</option>
                        <option value="10:00 AM - 01:00 PM">10:00 AM - 01:00 PM</option>
                        <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                        <option value="05:00 PM - 08:00 PM">05:00 PM - 08:00 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Work Requirements */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Specific Work Requirements / Notes
                    </label>
                    <textarea
                      rows={3}
                      value={workRequirements}
                      onChange={(e) => setWorkRequirements(e.target.value)}
                      placeholder="e.g. 2BHK flat deep cleaning, 3 ceiling fans sparking, 1 AC water leakage..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-slate-400"
                      required
                    />
                  </div>

                  {/* Address & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Service Location / Address
                      </label>
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="House/Street, Locality"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Service Fee ({units} {pricingType === 'hourly' ? 'hrs' : pricingType === 'daily' ? 'days' : 'job'} @ ₹{unitRate})</span>
                      <span className="font-bold text-slate-800">₹{serviceCharge}</span>
                    </div>

                    <div className="flex justify-between text-slate-600">
                      <span className="flex items-center gap-1">
                        Platform Booking Facilitation Fee
                        <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                      </span>
                      <span className="font-bold text-slate-800">₹{platformFee}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-extrabold">
                      <span className="text-navy-900">Total Payable</span>
                      <span className="text-base text-emerald-700">₹{totalAmount}</span>
                    </div>
                  </div>

                  {bookingConflictError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{bookingConflictError}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Processing Demo Payment...</span>
                    ) : (
                      <>
                        <span>Confirm Service Booking • ₹{totalAmount}</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-slate-400">
                    🔒 Demo payment simulation enabled. No real money will be charged.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Portfolio Photo Zoom */}
      {activePhotoModal && (
        <div
          onClick={() => setActivePhotoModal(null)}
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-2">
            <img src={activePhotoModal} alt="Expanded Work Sample" className="w-full h-auto max-h-[80vh] object-contain rounded-2xl" />
            <button
              onClick={() => setActivePhotoModal(null)}
              className="absolute top-4 right-4 bg-navy-900/80 text-white p-2 rounded-full hover:bg-navy-900 transition"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};