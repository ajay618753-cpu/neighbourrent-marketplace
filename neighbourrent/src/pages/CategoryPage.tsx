import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { CATEGORIES } from '../services/mockData';
import { EquipmentCategory } from '../types';
import { RatingStars } from '../components/RatingStars';
import { MapPin, ArrowRight, Layers, Heart, Sparkles } from 'lucide-react';

export const CategoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const categoryId = (id as EquipmentCategory) || 'photography';
  const category = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];

  const listings = storageService.getListings().filter((l) => l.category === category.id);
  const favourites = storageService.getFavourites();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Category Hero Banner */}
      <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/40">
            <Layers className="w-3.5 h-3.5 text-brand-400" /> Equipment Category
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {category.name}
          </h1>
          <p className="text-sm font-semibold text-brand-300">{category.hindiName}</p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
            {category.description}
          </p>

          <div className="pt-2 flex items-center gap-4 text-xs text-slate-400">
            <span><strong>{listings.length}</strong> items available in this category</span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">100% Refundable Security Deposit</span>
          </div>
        </div>
      </div>

      {/* Other Categories Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.id}`}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition border ${
              cat.id === category.id
                ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Listings Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">
            Available in {category.name} ({listings.length})
          </h2>
          <Link to="/explore" className="text-xs font-bold text-brand-700 hover:underline">
            View All Categories &rarr;
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <Layers className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No equipment currently listed in this category</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Be the first equipment owner in Durg, Bhilai or Raipur to list gear under this category!
            </p>
            <Link
              to="/owner/add-listing"
              className="mt-4 inline-block px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl shadow-md"
            >
              List Equipment Here
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                    <img
                      src={item.photos[0]}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 flex gap-1">
                      <span className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-900 capitalize">
                        {item.condition.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 bg-navy-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[10px] font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brand-400" />
                      <span>{item.locality}, {item.city}</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500 truncate max-w-[130px]">
                        {item.ownerName}
                      </span>
                      <RatingStars rating={item.rating} showCount count={item.reviewCount} size="sm" />
                    </div>

                    <Link to={`/item/${item.id}`}>
                      <h3 className="text-xs font-bold text-navy-900 hover:text-brand-600 transition line-clamp-2">
                        {item.title}
                      </h3>
                    </Link>

                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs mb-3">
                    <div>
                      <span className="text-sm font-extrabold text-navy-900 font-mono">₹{item.dailyPrice}</span>
                      <span className="text-[10px] text-slate-500"> /day</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-bold">Deposit</span>
                      <span className="text-xs font-bold text-slate-700 font-mono">₹{item.securityDeposit}</span>
                    </div>
                  </div>

                  <Link
                    to={`/item/${item.id}`}
                    className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-brand-600 text-white text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm"
                  >
                    <span>View & Rent</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
