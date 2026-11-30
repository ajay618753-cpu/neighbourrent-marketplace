import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { CATEGORIES, INDIAN_CITIES } from '../services/mockData';
import { EquipmentCategory, EquipmentCondition } from '../types';
import {
  Layers,
  Upload,
  Camera,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';

export const AddEquipmentPage: React.FC = () => {
  const { currentUser, isPro } = useAuth();
  const navigate = useNavigate();
  const settings = storageService.getSettings();

  const userListings = storageService.getListings().filter((l) => l.ownerId === currentUser?.id);
  const maxListings = isPro ? settings.proMaxListings : settings.freeMaxListings;
  const isLimitReached = userListings.length >= maxListings;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('photography');
  const [description, setDescription] = useState('');
  const [hourlyPrice, setHourlyPrice] = useState<number>(100);
  const [dailyPrice, setDailyPrice] = useState<number>(750);
  const [securityDeposit, setSecurityDeposit] = useState<number>(2000);
  const [condition, setCondition] = useState<EquipmentCondition>('excellent');
  const [city, setCity] = useState(currentUser?.city || 'Bhilai');
  const [locality, setLocality] = useState(currentUser?.locality || 'Sector 6');
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
  ]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [accessoriesInput, setAccessoriesInput] = useState('Padded carrying case, Original charger, 2x Cables');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const samplePhotoPresets: Record<EquipmentCategory, string[]> = {
    photography: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80',
    ],
    tools: [
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=800&auto=format&fit=crop&q=80',
    ],
    events: [
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
    ],
    audio: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80',
    ],
    electronics: [
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&auto=format&fit=crop&q=80',
    ],
    sports: [
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&auto=format&fit=crop&q=80',
    ],
    camping: [
      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80',
    ],
    garden: [
      'https://images.unsplash.com/photo-1589365278144-c9e705f843ba?w=800&auto=format&fit=crop&q=80',
    ],
    other: [
      'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=800&auto=format&fit=crop&q=80',
    ],
  };

  const handleAddPhoto = () => {
    if (photoUrlInput.trim()) {
      setPhotos([...photos, photoUrlInput.trim()]);
      setPhotoUrlInput('');
    } else {
      const presets = samplePhotoPresets[category] || samplePhotoPresets.tools;
      const nextPhoto = presets[photos.length % presets.length];
      setPhotos([...photos, nextPhoto]);
    }
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (isLimitReached) {
      alert(`You have reached the maximum listing limit (${maxListings}) for your current plan.`);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const accessories = accessoriesInput
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const newListing = storageService.addListing({
        title,
        category,
        description,
        photos: photos.length > 0 ? photos : ['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80'],
        hourlyPrice,
        dailyPrice,
        securityDeposit,
        condition,
        locality,
        city,
        lat: city === 'Raipur' ? 21.2514 : city === 'Durg' ? 21.1904 : 21.1938,
        lng: city === 'Raipur' ? 81.6296 : city === 'Durg' ? 81.2849 : 81.3509,
        ownerId: currentUser.id,
        ownerName: currentUser.name,
        ownerRating: currentUser.rating,
        ownerVerified: true,
        availabilityStatus: 'available',
        isFeatured: false,
        accessories,
      });

      setIsSubmitting(false);
      navigate(`/item/${newListing.id}`);
    }, 600);
  };

  if (isLimitReached) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-navy-900">Listing Limit Reached ({maxListings} Listings)</h2>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          On the Free Owner plan, you can maintain up to 3 active equipment listings. Upgrade to <strong>Pro Owner (₹149/mo)</strong> to list up to 20 items, lower platform commission to 4%, and access rental maintenance reminders.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            to="/subscriptions"
            className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md"
          >
            Upgrade to Pro Now
          </Link>
          <Link
            to="/owner"
            className="px-5 py-3 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">List Equipment for Rent</h1>
        <p className="text-xs text-slate-500 mt-1">
          Share unused tools, camera gear, audio, and party equipment with verified neighbours in your city
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        {/* Title */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Equipment Name / Model</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Bosch 13mm Impact Drill Machine GSB 550"
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Category & Condition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Current Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white capitalize"
            >
              <option value="like_new">Like New (Mint)</option>
              <option value="excellent">Excellent (Fully working, minor cosmetics)</option>
              <option value="good">Good (Normal wear, 100% functional)</option>
              <option value="fair">Fair (Visible signs of use)</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Detailed Description & Included Specs</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what the equipment is best used for, included accessories, power requirements, and care instructions..."
            required
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Pricing & Refundable Security Deposit */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-navy-900 block">
            Pricing & Deposit Protection
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Daily Rate (₹)</label>
              <input
                type="number"
                min="50"
                max="50000"
                value={dailyPrice}
                onChange={(e) => setDailyPrice(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hourly Rate (₹)</label>
              <input
                type="number"
                min="10"
                max="10000"
                value={hourlyPrice}
                onChange={(e) => setHourlyPrice(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-emerald-800 block mb-1">
                Refundable Deposit (₹)
              </label>
              <input
                type="number"
                min="100"
                max="100000"
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                required
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs font-bold text-emerald-900 font-mono bg-emerald-50/50"
              />
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong>Platform Rule:</strong> The security deposit protects your equipment against damage or missing pieces. It is 100% refunded to the renter after clean return inspection. Commission is only deducted from the rental rate (not the deposit).
            </span>
          </div>
        </div>

        {/* Hyperlocal Pickup Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">City (Chhattisgarh)</label>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                const c = INDIAN_CITIES.find((cityItem) => cityItem.name === e.target.value);
                if (c && c.localities.length > 0) setLocality(c.localities[0]);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
            >
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Locality / Sector</label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Sector 6 Commercial / Pandri"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Accessories Checklist */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Included Accessories (Comma-Separated)</label>
          <input
            type="text"
            value={accessoriesInput}
            onChange={(e) => setAccessoriesInput(e.target.value)}
            placeholder="e.g. 2x Batteries, Charger, Carrying Bag, Chuck key"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Photographs Upload / Preset */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-700">Product Photographs ({photos.length})</label>
            <button
              type="button"
              onClick={handleAddPhoto}
              className="text-xs text-brand-700 font-bold hover:underline flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5" /> + Add Sample Photo
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {photos.map((src, i) => (
              <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 group">
                <img src={src} alt="Upload" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(i)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white hover:bg-rose-600 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link to="/owner" className="text-xs font-bold text-slate-500 hover:text-navy-900">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition disabled:opacity-50 flex items-center gap-2"
          >
            <span>{isSubmitting ? 'Publishing...' : 'Publish Equipment Listing'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
