import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../services/languageContext';
import { storageService } from '../services/storageService';
import { ServiceCategory } from '../types';
import { INDIAN_CITIES } from '../services/mockData';
import { RatingStars } from '../components/RatingStars';
import {
  Search,
  MapPin,
  Sparkles,
  Wrench,
  Home,
  Flower2,
  Truck,
  GraduationCap,
  Filter,
  CheckCircle2,
  Calendar,
  Clock,
  Briefcase,
  ChevronRight,
  PlusCircle,
  ShieldCheck,
  Zap,
  SlidersHorizontal,
  X,
  IndianRupee,
} from 'lucide-react';

export const HireServicesPage: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') as ServiceCategory | null;
  const cityParam = searchParams.get('city') || '';
  const searchParam = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'all'>(categoryParam || 'all');
  const [selectedCity, setSelectedCity] = useState<string>(cityParam || 'all');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'hourly' | 'daily' | 'fixed'>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'rating' | 'jobs' | 'price_low' | 'price_high'>('rating');

  const categories = storageService.getServiceCategories();
  const allServices = storageService.getServices();

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-4 h-4" />;
      case 'Home':
        return <Home className="w-4 h-4" />;
      case 'Wrench':
        return <Wrench className="w-4 h-4" />;
      case 'Flower2':
        return <Flower2 className="w-4 h-4" />;
      case 'Truck':
        return <Truck className="w-4 h-4" />;
      case 'GraduationCap':
        return <GraduationCap className="w-4 h-4" />;
      default:
        return <Briefcase className="w-4 h-4" />;
    }
  };

  const filteredServices = useMemo(() => {
    return allServices
      .filter((service) => {
        // Category filter
        if (selectedCategory !== 'all' && service.category !== selectedCategory) {
          return false;
        }

        // City filter
        if (selectedCity !== 'all' && service.city.toLowerCase() !== selectedCity.toLowerCase()) {
          return false;
        }

        // Available for work toggle
        if (onlyAvailable && !service.isAvailableForWork) {
          return false;
        }

        // Rating filter
        if (minRating > 0 && service.rating < minRating) {
          return false;
        }

        // Pricing model filter
        if (pricingFilter === 'hourly' && (!service.hourlyPrice || service.hourlyPrice <= 0)) {
          return false;
        }
        if (pricingFilter === 'daily' && (!service.dailyPrice || service.dailyPrice <= 0)) {
          return false;
        }
        if (pricingFilter === 'fixed' && (!service.fixedProjectPrice || service.fixedProjectPrice <= 0)) {
          return false;
        }

        // Keyword query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = service.headline.toLowerCase().includes(q);
          const matchName = service.name.toLowerCase().includes(q);
          const matchSkills = service.skills.some((s) => s.toLowerCase().includes(q));
          const matchSub = service.subcategories.some((s) => s.toLowerCase().includes(q));
          const matchDesc = service.description.toLowerCase().includes(q);
          if (!matchTitle && !matchName && !matchSkills && !matchSub && !matchDesc) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'jobs') return b.completedJobsCount - a.completedJobsCount;
        if (sortBy === 'price_low') return a.hourlyPrice - b.hourlyPrice;
        if (sortBy === 'price_high') return b.hourlyPrice - a.hourlyPrice;
        return 0;
      });
  }, [allServices, selectedCategory, selectedCity, onlyAvailable, minRating, pricingFilter, searchQuery, sortBy]);

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Top Banner */}
      <section className="bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-navy-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 mb-3">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>NeighbourRent Hire • Verified Local Services</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Discover & Hire Local Service Experts
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl mt-2 leading-relaxed">
              Hire trusted neighbours for home deep cleaning, electrical repairs, appliance servicing, gardening, shifting assistance, and academic tutoring in Bhilai, Durg & Raipur.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              to="/hire/register"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-600/30 transition transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>LIST YOUR SERVICES</span>
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-bold transition"
            >
              <span>Rent Equipment Instead</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        {/* Search & Filter Bar Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-4 sm:p-5 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, services (e.g. plumber, deep clean, ac repair, tutor)..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* City Selector */}
            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition cursor-pointer"
              >
                <option value="all">All Cities (Chhattisgarh)</option>
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="md:col-span-3 relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition cursor-pointer"
              >
                <option value="rating">Highest Rated Experts</option>
                <option value="jobs">Most Jobs Completed</option>
                <option value="price_low">Hourly Rate: Low to High</option>
                <option value="price_high">Hourly Rate: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Quick Filter Pills */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                selectedCategory === 'all'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>All Services ({allServices.length})</span>
            </button>

            {categories.map((cat) => {
              const count = allServices.filter((s) => s.category === cat.id).length;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {getCategoryIcon(cat.icon)}
                  <span>{cat.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-brand-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Filter Tags */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-3.5 h-3.5"
                />
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Available for Work Today
                </span>
              </label>

              <div className="h-4 w-px bg-slate-200 hidden sm:block" />

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Min Rating:</span>
                {[0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(r)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      minRating === r ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r === 0 ? 'Any' : `${r}+ ★`}
                  </button>
                ))}
              </div>

              <div className="h-4 w-px bg-slate-200 hidden sm:block" />

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Pricing Model:</span>
                {(['all', 'hourly', 'daily', 'fixed'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPricingFilter(p)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold capitalize ${
                      pricingFilter === p ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-slate-500 font-semibold text-xs">
              Showing <span className="text-navy-900 font-bold">{filteredServices.length}</span> verified providers
            </span>
          </div>
        </div>

        {/* Providers Listing Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-xl mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-navy-900">No service providers match your search</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Try adjusting your category, locality, or rating filters. Or be the first service expert to offer this service in your neighbourhood!
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedCity('all');
                  setMinRating(0);
                  setPricingFilter('all');
                  setOnlyAvailable(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
              >
                Reset All Filters
              </button>
              <Link
                to="/hire/register"
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition"
              >
                List Your Services
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-brand-500/50 transition duration-200 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Top Header Section */}
                  <div className="p-5 pb-3">
                    <div className="flex items-start gap-3.5">
                      <div className="relative">
                        <img
                          src={service.profilePhoto}
                          alt={service.name}
                          className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-100 group-hover:ring-brand-500 transition shadow-sm"
                        />
                        {service.isAvailableForWork && (
                          <span
                            className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"
                            title="Available for work"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-extrabold text-navy-900 truncate group-hover:text-brand-700 transition">
                            {service.name}
                          </h3>
                          {service.verified && (
                            <span title="Verified Service Provider">
                              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mt-0.5">
                          <RatingStars rating={service.rating} size="sm" />
                          <span className="text-xs font-bold text-slate-700">
                            {service.rating.toFixed(2)}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            ({service.reviewCount})
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                          <span className="truncate">{service.workingLocation}, {service.city}</span>
                        </div>
                      </div>
                    </div>

                    {/* Headline */}
                    <p className="mt-3.5 text-xs font-bold text-slate-800 line-clamp-2 leading-snug">
                      {service.headline}
                    </p>

                    {/* Experience & Status Pill */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                        <Briefcase className="w-3 h-3 text-slate-500" />
                        {service.experienceYears}+ years exp
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {service.completedJobsCount} jobs completed
                      </span>
                    </div>

                    {/* Skill Badges */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {service.skills.slice(0, 3).map((skill, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-800 text-[10px] font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                      {service.skills.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px]">
                          +{service.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Portfolio Thumbnail Preview (if present) */}
                  {service.portfolioPhotos && service.portfolioPhotos.length > 0 && (
                    <div className="px-5 py-2 grid grid-cols-2 gap-2">
                      {service.portfolioPhotos.slice(0, 2).map((photo, idx) => (
                        <div key={idx} className="h-20 rounded-xl overflow-hidden bg-slate-100 relative">
                          <img src={photo} alt="Work preview" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Pricing & Actions */}
                <div className="p-5 pt-3 border-t border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Starting from</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-extrabold text-navy-900">
                          ₹{service.hourlyPrice}
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold">/hour</span>
                      </div>
                    </div>

                    {service.dailyPrice > 0 && (
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-semibold">Full Day Rate</span>
                        <span className="text-xs font-bold text-slate-700">₹{service.dailyPrice}/day</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/hire/${service.id}`}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-navy-900 border border-slate-200 text-xs font-bold text-center transition"
                    >
                      View Profile
                    </Link>

                    <Link
                      to={`/hire/${service.id}?book=true`}
                      className="px-3 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold text-center shadow-md shadow-brand-500/20 transition flex items-center justify-center gap-1"
                    >
                      <span>Book Now</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};