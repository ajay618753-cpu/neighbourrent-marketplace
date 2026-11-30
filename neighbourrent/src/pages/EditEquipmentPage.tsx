import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { CATEGORIES, INDIAN_CITIES } from '../services/mockData';
import { EquipmentCategory, EquipmentCondition } from '../types';
import { ArrowLeft, Check, Camera, X } from 'lucide-react';

export const EditEquipmentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const listing = storageService.getListingById(id || '');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('photography');
  const [description, setDescription] = useState('');
  const [dailyPrice, setDailyPrice] = useState<number>(0);
  const [hourlyPrice, setHourlyPrice] = useState<number>(0);
  const [securityDeposit, setSecurityDeposit] = useState<number>(0);
  const [condition, setCondition] = useState<EquipmentCondition>('excellent');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('Bhilai');
  const [availabilityStatus, setAvailabilityStatus] = useState<'available' | 'rented' | 'maintenance'>('available');

  useEffect(() => {
    if (listing) {
      setTitle(listing.title);
      setCategory(listing.category);
      setDescription(listing.description);
      setDailyPrice(listing.dailyPrice);
      setHourlyPrice(listing.hourlyPrice);
      setSecurityDeposit(listing.securityDeposit);
      setCondition(listing.condition);
      setLocality(listing.locality);
      setCity(listing.city);
      setAvailabilityStatus(listing.availabilityStatus);
    }
  }, [listing]);

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold">Listing not found</h2>
        <Link to="/owner" className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.updateListing(listing.id, {
      title,
      category,
      description,
      dailyPrice,
      hourlyPrice,
      securityDeposit,
      condition,
      locality,
      city,
      availabilityStatus,
    });
    alert('Listing updated successfully!');
    navigate('/owner');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2">
        <Link to="/owner" className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-navy-900">Edit Equipment Listing</h1>
          <p className="text-xs text-slate-500">Update rates, availability, and description</p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Equipment Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Availability Status</label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="available">Available for Rent</option>
              <option value="rented">Currently Rented</option>
              <option value="maintenance">Under Maintenance</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Daily Rate (₹)</label>
            <input
              type="number"
              value={dailyPrice}
              onChange={(e) => setDailyPrice(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Hourly Rate (₹)</label>
            <input
              type="number"
              value={hourlyPrice}
              onChange={(e) => setHourlyPrice(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-emerald-800 block mb-1">Deposit (₹)</label>
            <input
              type="number"
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-xs font-mono font-bold text-emerald-950"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link to="/owner" className="text-xs font-bold text-slate-500">
            Cancel
          </Link>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
