import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { CATEGORIES, INDIAN_CITIES } from '../services/mockData';
import { EquipmentCategory, EquipmentCondition, EquipmentListing } from '../types';
import { RatingStars } from '../components/RatingStars';
import { EquipmentComparisonModal } from '../components/EquipmentComparisonModal';
import { ComparisonBar } from '../components/ComparisonBar';
import {
  Search,
  Filter,
  SlidersHorizontal,
  MapPin,
  Heart,
  RotateCcw,
  Sparkles,
  Check,
  Scale,
  Clock,
  ShieldCheck,
  History,
  X,
  TrendingUp,
} from 'lucide-react';

export const ExploreEquipmentPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL params or state
  const initialSearch = searchParams.get('search') || '';
  const initialCity = searchParams.get('city') || '';
  const initialCategory = (searchParams.get('category') as EquipmentCategory) || '';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedLocality, setSelectedLocality] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EquipmentCategory | ''>(initialCategory);
  const [selectedCondition, setSelectedCondition] = useState<EquipmentCondition | ''>('');
  const [maxPrice, setMaxPrice] = useState<number>(4000);
  const [maxHourlyPrice, setMaxHourlyPrice] = useState<number>(300);
  const [minRating, setMinRating] = useState<number>(0);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'rented'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'popular' | 'price_low' | 'price_high' | 'rating' | 'newest'>('popular');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Comparison & Recently Viewed State
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [comparisonList, setComparisonList] = useState<string[]>(() => storageService.getComparisonList());
  const [searchHistory, setSearchHistory] = useState<string[]>(() => storageService.getSearchHistory());
  const [favourites, setFavourites] = useState<string[]>(() => storageService.getFavourites());
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => storageService.getRecentlyViewed());

  const listings = storageService.getListings();

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setComparisonList(storageService.getComparisonList());
      setFavourites(storageService.getFavourites());
      setSearchHistory(storageService.getSearchHistory());
      setRecentlyViewedIds(storageService.getRecentlyViewed());
    });
    return unsub;
  }, []);

  // Compute available localities based on selected city
  const activeCityLocalities = useMemo(() => {
    if (!selectedCity) return [];
    const found = INDIAN_CITIES.find((c) => c.name.toLowerCase() === selectedCity.toLowerCase());
    return found ? found.localities : [];
  }, [selectedCity]);

  // Filter and sort listings
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchLocality = item.locality.toLowerCase().includes(q);
          const matchCategory = item.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchLocality && !matchCategory) return false;
        }

        // City
        if (selectedCity && item.city.toLowerCase() !== selectedCity.toLowerCase()) {
          return false;
        }

        // Locality
        if (selectedLocality && !item.locality.toLowerCase().includes(selectedLocality.toLowerCase())) {
          return false;
        }

        // Category
        if (selectedCategory && item.category !== selectedCategory) {
          return false;
        }

        // Condition
        if (selectedCondition && item.condition !== selectedCondition) {
          return false;
        }

        // Daily Price
        if (item.dailyPrice > maxPrice) {
          return false;
        }

        // Hourly Price
        if (item.hourlyPrice > maxHourlyPrice) {
          return false;
        }

        // Rating
        if (minRating > 0 && item.rating < minRating) {
          return false;
        }

        // Availability
        if (availabilityFilter === 'available' && item.availabilityStatus !== 'available') {
          return false;
        }
        if (availabilityFilter === 'rented' && item.availabilityStatus !== 'rented') {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') {
          const scoreA = (a.reviewCount || 0) * 10 + (a.rating || 0);
          const scoreB = (b.reviewCount || 0) * 10 + (b.rating || 0);
          return scoreB - scoreA;
        }
        if (sortBy === 'price_low') return a.dailyPrice - b.dailyPrice;
        if (sortBy === 'price_high') return b.dailyPrice - a.dailyPrice;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [
    listings,
    searchQuery,
    selectedCity,
    selectedLocality,
    selectedCategory,
    selectedCondition,
    maxPrice,
    maxHourlyPrice,
    minRating,
    availabilityFilter,
    sortBy,
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      storageService.addSearchHistory(searchQuery.trim());
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedLocality('');
    setSelectedCategory('');
    setSelectedCondition('');
    setMaxPrice(4000);
    setMaxHourlyPrice(300);
    setMinRating(0);
    setAvailabilityFilter('all');
    setSortBy('popular');
    setSearchParams({});
  };

  const toggleCompare = (listingId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (comparisonList.includes(listingId)) {
      storageService.removeFromComparison(listingId);
    } else {
      if (comparisonList.length >= 3) {
        alert('You can compare a maximum of 3 equipment items simultaneously.');
        return;
      }
      storageService.addToComparison(listingId);
    }
  };

  const recentlyViewedListings: EquipmentListing[] = recentlyViewedIds
    .map((id) => storageService.getListingById(id))
    .filter((l): l is EquipmentListing => l !== undefined)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
            Explore Nearby Equipment
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing <strong className="text-slate-800 font-bold">{filteredListings.length}</strong> verified rental items in Chhattisgarh & neighbouring hubs
          </p>
        </div>

        {/* Global Search & Mobile Filter Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cameras, drill machines, speakers, tents..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white shadow-xs"
            />
          </form>

          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="md:hidden px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Filter className="w-4 h-4 text-brand-600" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Search History Chips */}
      {searchHistory.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 -mt-4">
          <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
            <History className="w-3 h-3 text-slate-400" /> Recent:
          </span>
          {searchHistory.map((query) => (
            <button
              key={query}
              onClick={() => setSearchQuery(query)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 text-[11px] font-medium transition border border-slate-200/60"
            >
              {query}
            </button>
          ))}
          <button
            onClick={() => storageService.clearSearchHistory()}
            className="text-[10px] text-slate-400 hover:text-rose-500 underline ml-1"
          >
            Clear
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* SIDEBAR FILTERS (DESKTOP) */}
        <div className={`md:block ${isMobileFilterOpen ? 'block' : 'hidden'} space-y-6 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-brand-600" /> Filter Listings
            </span>
            <button
              onClick={handleResetFilters}
              className="text-[11px] text-slate-400 hover:text-brand-600 flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* City Filter */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">City</label>
            <select
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value);
                setSelectedLocality('');
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              <option value="">All Cities (Chhattisgarh)</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}, {c.state}
                </option>
              ))}
            </select>
          </div>

          {/* Locality Filter */}
          {activeCityLocalities.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Hyperlocal Area</label>
              <select
                value={selectedLocality}
                onChange={(e) => setSelectedLocality(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">All Localities in {selectedCity}</option>
                {activeCityLocalities.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Category Filter */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as EquipmentCategory | '')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              <option value="">All Categories ({CATEGORIES.length})</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Daily Price Slider */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Max Daily Price</span>
              <span className="text-brand-700 font-mono">₹{maxPrice}/day</span>
            </div>
            <input
              type="range"
              min="200"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>₹200</span>
              <span>₹5,000+</span>
            </div>
          </div>

          {/* Hourly Price Slider */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Max Hourly Price</span>
              <span className="text-brand-700 font-mono">₹{maxHourlyPrice}/hr</span>
            </div>
            <input
              type="range"
              min="30"
              max="300"
              step="10"
              value={maxHourlyPrice}
              onChange={(e) => setMaxHourlyPrice(Number(e.target.value))}
              className="w-full accent-brand-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>₹30</span>
              <span>₹300/hr</span>
            </div>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Availability Status</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setAvailabilityFilter('all')}
                className={`py-1.5 font-bold rounded-lg transition ${
                  availabilityFilter === 'all' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setAvailabilityFilter('available')}
                className={`py-1.5 font-bold rounded-lg transition ${
                  availabilityFilter === 'available' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Available
              </button>
              <button
                type="button"
                onClick={() => setAvailabilityFilter('rented')}
                className={`py-1.5 font-bold rounded-lg transition ${
                  availabilityFilter === 'rented' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Rented
              </button>
            </div>
          </div>

          {/* Condition Filter */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Condition</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['like_new', 'excellent', 'good', 'fair'] as EquipmentCondition[]).map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setSelectedCondition(selectedCondition === cond ? '' : cond)}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold capitalize text-center transition ${
                    selectedCondition === cond
                      ? 'border-brand-600 bg-brand-50 text-brand-800 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cond.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Owner Rating Filter */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Minimum Owner Rating</label>
            <div className="space-y-1">
              {[0, 4.5, 4.8].map((stars) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => setMinRating(stars)}
                  className={`w-full p-2 rounded-xl text-left text-xs font-medium flex items-center justify-between transition ${
                    minRating === stars ? 'bg-brand-50 text-brand-800 font-bold' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span>{stars === 0 ? 'Any Rating' : `${stars}+ Stars`}</span>
                  {minRating === stars && <Check className="w-3.5 h-3.5 text-brand-600" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* LISTINGS RESULTS GRID */}
        <div className="md:col-span-3 space-y-6">
          {/* Sorting Bar */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Found:</span>
              <strong className="text-navy-900 font-extrabold">{filteredListings.length} equipment items</strong>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs cursor-pointer"
              >
                <option value="popular">Most Popular & Booked</option>
                <option value="featured">Featured First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="rating">Highest Customer Rated</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>
          </div>

          {/* Results Grid */}
          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3 shadow-xs">
              <Search className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
              <h3 className="text-base font-bold text-navy-900">No equipment found matching criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try widening your price range, clearing specific locality filters, or searching for broader terms like &ldquo;camera&rdquo; or &ldquo;tools&rdquo;.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-brand-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => {
                const isCompared = comparisonList.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      {/* Image */}
                      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                        <img
                          src={item.photos[0]}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                          <span className="bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-900 capitalize shadow-xs">
                            {item.condition.replace('_', ' ')}
                          </span>
                          {item.availabilityStatus === 'rented' && (
                            <span className="bg-amber-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs">
                              Currently Rented
                            </span>
                          )}
                          {item.isFeatured && (
                            <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-xs">
                              <Sparkles className="w-2.5 h-2.5" /> Featured
                            </span>
                          )}
                        </div>

                        {/* Top-right action buttons */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          {/* Compare Toggle Pill */}
                          <button
                            type="button"
                            onClick={(e) => toggleCompare(item.id, e)}
                            className={`p-1.5 rounded-full backdrop-blur-md text-xs shadow-sm transition flex items-center gap-1 ${
                              isCompared
                                ? 'bg-navy-900 text-brand-400 font-bold ring-2 ring-brand-500'
                                : 'bg-white/90 text-slate-600 hover:text-navy-900'
                            }`}
                            title={isCompared ? 'Remove from comparison' : 'Compare item'}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>

                          {/* Favourite Toggle */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              storageService.toggleFavourite(item.id);
                            }}
                            className="p-1.5 rounded-full bg-white/90 backdrop-blur-md text-slate-600 hover:text-rose-600 shadow-sm transition"
                            title="Save to favourites"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                favourites.includes(item.id) ? 'fill-rose-500 text-rose-500' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 bg-navy-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[10px] font-medium flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-brand-400" />
                          <span className="truncate max-w-[170px]">{item.locality}, {item.city}</span>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-500 truncate max-w-[130px]">
                            {item.ownerName}
                          </span>
                          <RatingStars rating={item.rating} showCount count={item.reviewCount} size="sm" />
                        </div>

                        <Link to={`/item/${item.id}`}>
                          <h3 className="text-sm font-bold text-navy-900 hover:text-brand-600 transition line-clamp-2 leading-snug">
                            {item.title}
                          </h3>
                        </Link>

                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Pricing and Action Footer */}
                    <div className="p-4 pt-0 space-y-2.5">
                      <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                        <div>
                          <div className="flex items-baseline gap-0.5">
                            <span className="text-base font-extrabold text-navy-900 font-mono">₹{item.dailyPrice}</span>
                            <span className="text-[10px] text-slate-500">/day</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-medium">₹{item.hourlyPrice}/hr</span>
                        </div>

                        <div className="text-right">
                          <span className="text-[9px] text-slate-400 uppercase font-bold flex items-center gap-0.5 justify-end">
                            <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                            Deposit
                          </span>
                          <span className="text-xs font-bold text-slate-700 font-mono">₹{item.securityDeposit}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/item/${item.id}`}
                          className="flex-1 py-2 rounded-xl bg-navy-900 hover:bg-brand-600 text-white text-xs font-bold transition text-center shadow-xs"
                        >
                          View & Rent
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => toggleCompare(item.id, e)}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-1 ${
                            isCompared
                              ? 'bg-brand-50 border-brand-300 text-brand-700'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                          title="Add to comparison"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{isCompared ? 'Added' : 'Compare'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recently Viewed Equipment Carousel / Grid */}
          {recentlyViewedListings.length > 0 && (
            <div className="pt-8 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-600" />
                  <h3 className="text-base font-extrabold text-navy-900">Recently Viewed by You</h3>
                </div>
                <span className="text-xs text-slate-400">Jump back to items you checked recently</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {recentlyViewedListings.map((rv) => (
                  <Link
                    key={rv.id}
                    to={`/item/${rv.id}`}
                    className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition space-y-2 group"
                  >
                    <div className="aspect-16/10 rounded-xl overflow-hidden bg-slate-100">
                      <img src={rv.photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-navy-900 truncate group-hover:text-brand-600">
                        {rv.title}
                      </h4>
                      <p className="text-[11px] font-mono font-bold text-brand-700 mt-0.5">
                        ₹{rv.dailyPrice}/day
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Comparison Tray */}
      <ComparisonBar onOpenCompare={() => setIsCompareModalOpen(true)} />

      {/* 3-Item Side-by-Side Comparison Modal */}
      <EquipmentComparisonModal
        selectedIds={comparisonList}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemove={(id) => storageService.removeFromComparison(id)}
        onClear={() => storageService.clearComparison()}
      />
    </div>
  );
};