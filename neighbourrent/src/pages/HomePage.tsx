import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../services/languageContext';
import { storageService } from '../services/storageService';
import { CATEGORIES, INDIAN_CITIES } from '../services/mockData';
import { RatingStars } from '../components/RatingStars';
import { BuyVsRentCalculator } from '../components/BuyVsRentCalculator';
import { IdleAssetCalculator } from '../components/IdleAssetCalculator';
import {
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Layers,
  Sparkles,
  Users,
  Lock,
  FileText,
  BadgeCheck,
  Clock,
  Heart,
  ChevronRight,
  HelpCircle,
  TrendingUp,
  Briefcase,
  Wrench,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [searchMode, setSearchMode] = useState<'rent' | 'hire'>('rent');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Bhilai');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const listings = storageService.getListings();
  const featuredListings = listings.filter((l) => l.isFeatured).slice(0, 6);
  const favourites = storageService.getFavourites();
  const services = storageService.getServices();
  const featuredServices = services.slice(0, 6);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMode === 'hire') {
      navigate(`/hire?search=${encodeURIComponent(searchQuery)}&city=${encodeURIComponent(selectedCity)}`);
    } else {
      navigate(`/explore?search=${encodeURIComponent(searchQuery)}&city=${encodeURIComponent(selectedCity)}`);
    }
  };

  const faqs = [
    {
      q: 'How does the Refundable Security Deposit work?',
      a: 'When you confirm a booking, a refundable deposit is collected along with the rental charge. The deposit is held securely until the rental ends and the owner completes the return inspection. If the equipment is returned in its agreed condition, 100% of the deposit is refunded immediately to your original payment method.',
    },
    {
      q: 'How does NeighbourRent protect equipment owners?',
      a: 'We provide multi-layered owner protection: verified renter identity profiles, 100% upfront refundable security deposits, photographic handover and return inspection logs, digitally recorded rental agreements, and consent-based rental location sharing during active bookings.',
    },
    {
      q: 'What is the platform commission rate?',
      a: 'Free Owner tier pays an 8% commission on completed rentals. Pro Owners (₹149/month) enjoy a discounted 4% commission rate, up to 20 listings, rental analytics, and maintenance scheduling reminders. We never charge commission on refundable deposits.',
    },
    {
      q: 'Is location tracking active at all times?',
      a: 'No. Rental location sharing is strictly consent-based and operates only in the foreground while an item is actively rented. When the return is confirmed by both parties, location sharing stops automatically. We never track users secretly or sell location data.',
    },
    {
      q: 'What happens if equipment is damaged during rental?',
      a: 'Our formal Dispute Resolution Centre handles damage claims. The owner submits before-and-after photographs taken during handover and return. Platform administrators review both parties’ evidence and arbitrate any deduction strictly from the deposit. Automatic unilateral confiscation is prohibited.',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-brand-50/50 via-white to-slate-50 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold border border-brand-200/80 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                <span>Hyperlocal P2P Rentals + Verified Services • Durg • Bhilai • Raipur</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-navy-900 tracking-tight leading-[1.15]">
                Share What You Own. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-emerald-500">
                  Rent Gear. Hire Experts.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Why buy expensive tools, cameras, and projectors you only use once? Rent them from verified neighbours. Need a job done? Hire trusted local professionals for home deep cleaning, electrical repairs, tutoring, and gardening.
              </p>

              {/* Hero Search Box with Dual Marketplace Tabs */}
              <div className="max-w-xl mx-auto lg:mx-0">
                <div className="flex items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setSearchMode('rent')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      searchMode === 'rent'
                        ? 'bg-navy-900 text-white shadow-xs'
                        : 'bg-white/80 text-slate-600 hover:bg-white border border-slate-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Rent Equipment</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSearchMode('hire')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      searchMode === 'hire'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-white/80 text-slate-600 hover:bg-white border border-slate-200'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Hire Local Services</span>
                    <span className="text-[9px] bg-brand-700 text-white px-1.5 py-0.2 rounded-full font-bold">
                      NEW
                    </span>
                  </button>
                </div>

                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-white p-2.5 rounded-2xl shadow-xl border border-slate-200/80 flex flex-col sm:flex-row gap-2"
                >
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        searchMode === 'hire'
                          ? 'Search plumber, kitchen cleaning, ac repair, tutor...'
                          : 'Search DSLR cameras, drills, DJ speakers, tents...'
                      }
                      className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none placeholder:text-slate-400"
                    />
                  </div>

                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 sm:w-44">
                    <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      {INDIAN_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/25 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{searchMode === 'hire' ? 'Find Experts' : 'Search Gear'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Two Prominent Action Buttons (Section 2 Requirement) */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                  <Link
                    to="/explore"
                    className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-black shadow-lg shadow-navy-900/20 transition flex items-center justify-center gap-2"
                  >
                    <Layers className="w-5 h-5 text-brand-400" />
                    <span>RENT EQUIPMENT</span>
                  </Link>

                  <Link
                    to="/hire"
                    className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-black shadow-lg shadow-brand-600/30 transition flex items-center justify-center gap-2"
                  >
                    <Briefcase className="w-5 h-5" />
                    <span>FIND LOCAL SERVICES</span>
                  </Link>
                </div>

                {/* Secondary Prompts: Become an Owner & Offer Services */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-xs font-bold text-slate-700">
                  <Link
                    to="/owner/add-listing"
                    className="hover:text-navy-900 flex items-center gap-1.5 transition underline decoration-slate-300 underline-offset-4"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    <span>Become an Equipment Owner</span>
                  </Link>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <Link
                    to="/hire/register"
                    className="hover:text-emerald-700 text-emerald-800 flex items-center gap-1.5 transition underline decoration-emerald-300 underline-offset-4"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Offer Your Services</span>
                  </Link>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Refundable Security Deposit
                </span>
                <span className="flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-blue-600" /> Verified Neighbours
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-purple-600" /> Digital Rental Agreements
                </span>
              </div>
            </div>

            {/* Right Visual Card Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md">
                {/* Main Hero Card */}
                <div className="bg-white rounded-3xl p-4 shadow-2xl border border-slate-100 overflow-hidden relative">
                  <div className="relative aspect-4/3 rounded-2xl overflow-hidden mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80"
                      alt="Sony Alpha A7 III"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-navy-900 shadow-sm flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-brand-600" /> Featured Camera
                    </div>
                    <div className="absolute bottom-3 right-3 bg-navy-900/90 backdrop-blur-md px-3 py-1 rounded-xl text-white text-xs font-bold">
                      ₹1,200/day
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-navy-900">Sony Alpha A7 III Full-Frame Camera</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Sector 6 Market Hub, Bhilai</p>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                        alt="Rajesh Patel"
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-slate-800">Rajesh Patel (Pro)</span>
                    </div>
                    <RatingStars rating={4.95} showCount count={38} size="sm" />
                  </div>
                </div>

                {/* Floating Micro Card 1: Deposit Guarantee */}
                <div className="absolute -bottom-6 -left-6 bg-white p-3.5 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 hidden sm:flex max-w-xs animate-bounce [animation-duration:4s]">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-900 block">100% Deposit Safety</span>
                    <span className="text-[10px] text-slate-500">Auto-refunded upon verified item return</span>
                  </div>
                </div>

                {/* Floating Micro Card 2: Rental Savings */}
                <div className="absolute -top-4 -right-4 bg-navy-900 text-white p-3 rounded-2xl shadow-xl border border-navy-800 hidden sm:flex items-center gap-2.5">
                  <TrendingUp className="w-4 h-4 text-brand-400" />
                  <span className="text-xs font-bold">Save up to 88% vs Buying</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Browse Catalog</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">{t('categories_title')}</h2>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1 group"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORIES.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-brand-500 hover:shadow-lg transition group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-50 group-hover:bg-brand-600 text-brand-700 group-hover:text-white flex items-center justify-center transition mb-3">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-xs font-bold text-navy-900 group-hover:text-brand-600 transition">
                  {language === 'hi' ? cat.hindiName : cat.name}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
              </div>
              <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                <span>{cat.itemCount} listings</span>
                <span className="text-brand-600 group-hover:translate-x-1 transition">&rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED LISTINGS NEARBY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Handpicked Quality</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">{t('featured_title')}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Top-rated items available for instant booking in Durg, Bhilai and Raipur</p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1 group"
          >
            <span>Explore All ({listings.length})</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition group flex flex-col justify-between"
            >
              <div>
                {/* Photo & badges */}
                <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                  <img
                    src={item.photos[0]}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-900 capitalize">
                      {item.condition.replace('_', ' ')}
                    </span>
                    <span className="bg-brand-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                      {item.category}
                    </span>
                  </div>

                  <button
                    onClick={() => storageService.toggleFavourite(item.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-md text-slate-600 hover:text-rose-600 shadow-sm transition"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        favourites.includes(item.id) ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                  </button>

                  <div className="absolute bottom-3 left-3 bg-navy-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[11px] font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-brand-400" />
                    <span>{item.locality}, {item.city}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">By {item.ownerName}</span>
                    <RatingStars rating={item.rating} showCount count={item.reviewCount} size="sm" />
                  </div>

                  <Link to={`/item/${item.id}`}>
                    <h3 className="text-sm font-bold text-navy-900 hover:text-brand-600 transition line-clamp-2">
                      {item.title}
                    </h3>
                  </Link>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Pricing & CTA */}
              <div className="p-5 pt-0">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Rental Rate</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-navy-900 font-mono">₹{item.dailyPrice}</span>
                      <span className="text-[11px] text-slate-500">{t('per_day')}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Refundable Deposit</span>
                    <span className="text-xs font-bold text-slate-800 font-mono">₹{item.securityDeposit}</span>
                  </div>
                </div>

                <Link
                  to={`/item/${item.id}`}
                  className="mt-3 w-full py-2.5 rounded-xl bg-navy-900 hover:bg-brand-600 text-white text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm"
                >
                  <span>Rent This Equipment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3.5. FEATURED LOCAL SERVICE PROVIDERS (NEW HIRE MARKETPLACE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Skilled Neighbours • Section 4</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">Hire Top-Rated Local Experts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Experienced professionals for home cleaning, electrical repair, tutoring, shifting, and gardening in Durg, Bhilai and Raipur
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/hire/register"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Offer Your Services</span>
            </Link>
            <Link
              to="/hire"
              className="text-xs font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1 group"
            >
              <span>Explore All Experts ({services.length})</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredServices.map((srv) => (
            <div
              key={srv.id}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-500/40 transition duration-200 flex flex-col justify-between group"
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <img
                      src={srv.profilePhoto}
                      alt={srv.name}
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-100 group-hover:ring-emerald-500 transition shadow-sm"
                    />
                    {srv.isAvailableForWork && (
                      <span
                        className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"
                        title="Available for immediate hire"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-extrabold text-navy-900 truncate group-hover:text-emerald-700 transition">
                        {srv.name}
                      </h3>
                      {srv.verified && (
                        <span title="Verified Expert">
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-0.5">
                      <RatingStars rating={srv.rating} size="sm" />
                      <span className="text-xs font-bold text-slate-800">{srv.rating.toFixed(2)}</span>
                      <span className="text-[11px] text-slate-400">({srv.reviewCount})</span>
                    </div>

                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      <span className="truncate">{srv.workingLocation}, {srv.city}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 text-xs font-bold text-slate-800 line-clamp-2 leading-snug">
                  {srv.headline}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {srv.skills.slice(0, 3).map((sk, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-semibold"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between mb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Starting Rate</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-base font-extrabold text-navy-900 font-mono">₹{srv.hourlyPrice}</span>
                      <span className="text-[11px] text-slate-500 font-semibold">/hour</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Jobs Done</span>
                    <span className="text-xs font-bold text-emerald-700 font-mono">{srv.completedJobsCount} completed</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/hire/${srv.id}`}
                    className="py-2.5 rounded-xl bg-white hover:bg-slate-100 text-navy-900 border border-slate-200 text-xs font-bold text-center transition"
                  >
                    View Rates
                  </Link>
                  <Link
                    to={`/hire/${srv.id}`}
                    className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold text-center shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-1"
                  >
                    <span>Book Service</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HOW NEIGHBOURRENT WORKS (STEP-BY-STEP) */}
      <section className="bg-navy-900 text-white py-16 lg:py-24 border-y border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400">Streamlined Process</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">{t('how_it_works')}</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              A transparent, safe rental cycle designed to protect both owners and renters from booking to return.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-navy-800/80 p-6 rounded-3xl border border-navy-700/80 relative">
              <span className="text-3xl font-extrabold text-brand-400/40 font-mono">01</span>
              <h3 className="text-sm font-bold text-white mt-3">Discover & Request</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Browse nearby listings by locality, check availability calendar, and submit a booking request for your required hours or days.
              </p>
            </div>

            <div className="bg-navy-800/80 p-6 rounded-3xl border border-navy-700/80 relative">
              <span className="text-3xl font-extrabold text-brand-400/40 font-mono">02</span>
              <h3 className="text-sm font-bold text-white mt-3">Owner Approval & Checkout</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Owner accepts the request. Pay the rental charge, ₹19 booking fee, and the refundable security deposit via simulated gateway.
              </p>
            </div>

            <div className="bg-navy-800/80 p-6 rounded-3xl border border-navy-700/80 relative">
              <span className="text-3xl font-extrabold text-brand-400/40 font-mono">03</span>
              <h3 className="text-sm font-bold text-white mt-3">Inspection & Handover</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Meet locally. Both parties mutually document item condition, upload photos, sign the digital rental agreement, and enable rental location sharing.
              </p>
            </div>

            <div className="bg-navy-800/80 p-6 rounded-3xl border border-navy-700/80 relative">
              <span className="text-3xl font-extrabold text-brand-400/40 font-mono">04</span>
              <h3 className="text-sm font-bold text-white mt-3">Return & 100% Deposit Refund</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Return the equipment. Owner inspects and signs off. Location sharing terminates, and 100% of the deposit is promptly returned.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DUAL VALUE PROPOSITIONS (RENTERS & OWNERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Renters Card */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-brand-50 to-white border border-brand-200/60 shadow-sm space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-navy-900">Why Rent on NeighbourRent?</h3>
              <p className="text-xs text-slate-600 mt-1">High-end equipment access without purchase burdens</p>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Massive Cost Savings:</strong> Pay only for the few hours or days you need instead of spending thousands on new equipment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Hyperlocal Proximity:</strong> Pick up equipment from neighbours within minutes in Durg, Bhilai or Raipur.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Deposit Safeguard:</strong> Transparent inspection checks ensure you get 100% of your deposit back without hassle.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Digital Rental Agreements:</strong> Transparent legal documentation protecting both parties.</span>
              </li>
            </ul>

            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 hover:bg-brand-700 transition"
            >
              <span>Explore Available Equipment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Owners Card */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-navy-900 to-slate-900 text-white border border-navy-800 shadow-xl space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-brand-400" />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-white">Why List as an Equipment Owner?</h3>
              <p className="text-xs text-slate-400 mt-1">Monetise your unused drills, cameras, speakers, and gear</p>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span><strong>Passive Monthly Cash Flow:</strong> Earn ₹3,000 to ₹15,000+ monthly from items sitting idle in your closet.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span><strong>Refundable Deposit Buffer:</strong> You set the security deposit required to protect against accidental damage or delay.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span><strong>Consent-Based Location Telemetry:</strong> View authorised foreground rental updates for expensive gear.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span><strong>Pro Owner Tools:</strong> Upgrade to Pro (₹149/mo) for 4% commission, maintenance reminders, and analytics.</span>
              </li>
            </ul>

            <Link
              to="/owner/add-listing"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-navy-900 hover:bg-slate-100 font-bold text-xs shadow-md transition"
            >
              <span>List Your Equipment Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE CALCULATOR PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BuyVsRentCalculator />
      </section>

      {/* 7. COMMUNITY IMPACT SUMMARY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-200">Local Economy</span>
              <h2 className="text-3xl font-extrabold text-white">Neighbourhood Economic Impact</h2>
              <p className="text-xs sm:text-sm text-brand-100 leading-relaxed font-normal">
                By recirculating high-value tools and event equipment within Durg, Bhilai and Raipur, NeighbourRent prevents wasteful duplicate purchases and keeps capital circulating among local families.
              </p>
              <div className="pt-2">
                <Link
                  to="/impact"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-brand-800 font-bold text-xs hover:bg-brand-50 transition shadow-sm"
                >
                  <span>View Detailed Impact Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-xs text-brand-200 block">Total Completed Rentals</span>
                <span className="text-2xl sm:text-3xl font-extrabold font-mono mt-1 block">142+</span>
                <span className="text-[10px] text-brand-200">Across 18 Chhattisgarh localities</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-xs text-brand-200 block">Customer Savings Recorded</span>
                <span className="text-2xl sm:text-3xl font-extrabold font-mono mt-1 block">₹4,80,000+</span>
                <span className="text-[10px] text-brand-200">Saved compared to retail buying</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-xs text-brand-200 block">Owner Income Generated</span>
                <span className="text-2xl sm:text-3xl font-extrabold font-mono mt-1 block">₹1,18,500</span>
                <span className="text-[10px] text-brand-200">Paid out to verified owners</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <span className="text-xs text-brand-200 block">Deposit Return Rate</span>
                <span className="text-2xl sm:text-3xl font-extrabold font-mono mt-1 block">98.6%</span>
                <span className="text-[10px] text-brand-200">Returned cleanly without disputes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">Got Questions?</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-500">Everything you need to know about deposits, agreements, and rentals.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs transition"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left font-bold text-sm text-navy-900 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <span>{faq.q}</span>
                <ChevronRight
                  className={`w-4 h-4 text-slate-400 shrink-0 transform transition duration-200 ${
                    activeFaq === idx ? 'rotate-90 text-brand-600' : ''
                  }`}
                />
              </button>
              {activeFaq === idx && (
                <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 9. BOTTOM STARTUP DEMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400">Ready to test?</span>
            <h3 className="text-2xl font-extrabold text-white">Experience NeighbourRent in Full Demo Mode</h3>
            <p className="text-xs text-slate-400 max-w-xl">
              Switch roles with 1-click in the top bar to test the full lifecycle: Request & accept bookings, pay simulated deposits, inspect handovers, view authorized location maps, and resolve disputes.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/explore"
              className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition"
            >
              Start Exploring
            </Link>
            <Link
              to="/login"
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition border border-slate-700"
            >
              Demo Personas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
