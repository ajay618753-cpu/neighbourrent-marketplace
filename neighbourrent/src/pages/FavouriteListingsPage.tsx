import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { EquipmentListing } from '../types';
import { RatingStars } from '../components/RatingStars';
import { Heart, Trash2, MapPin, ArrowRight, Layers } from 'lucide-react';

export const FavouriteListingsPage: React.FC = () => {
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() => storageService.getFavourites());
  const listings = storageService.getListings();

  const favListings = listings.filter((l) => favouriteIds.includes(l.id));

  const handleRemove = (id: string) => {
    storageService.toggleFavourite(id);
    setFavouriteIds(storageService.getFavourites());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Saved Equipment ({favListings.length})</h1>
        <p className="text-xs text-slate-500 mt-0.5">Your bookmarked items for upcoming events and projects</p>
      </div>

      {favListings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <Heart className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
          <h3 className="text-sm font-bold text-slate-800">No saved equipment yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any camera, power drill, or sound system to save it for quick booking.
          </p>
          <Link to="/explore" className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-md">
            Explore Equipment Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favListings.map((item) => (
            <div key={item.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="relative aspect-video overflow-hidden bg-slate-100">
                  <img src={item.photos[0]} alt={item.title} className="w-full h-full object-cover" />
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 text-rose-600 hover:bg-rose-50 shadow-sm"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">{item.ownerName}</span>
                    <RatingStars rating={item.rating} size="sm" />
                  </div>
                  <Link to={`/item/${item.id}`}>
                    <h3 className="text-xs font-bold text-navy-900 hover:text-brand-600 transition line-clamp-1">{item.title}</h3>
                  </Link>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <div className="p-2.5 rounded-2xl bg-slate-50 flex items-center justify-between text-xs mb-3">
                  <span className="font-extrabold text-navy-900 font-mono">₹{item.dailyPrice}/day</span>
                  <span className="text-slate-500 text-[11px]">Deposit: ₹{item.securityDeposit}</span>
                </div>
                <Link
                  to={`/item/${item.id}`}
                  className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 shadow-sm"
                >
                  <span>Rent Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
