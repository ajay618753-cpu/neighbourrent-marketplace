import React, { useState } from 'react';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { INDIAN_CITIES } from '../services/mockData';
import {
  User,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ArrowRightLeft,
  Check,
} from 'lucide-react';

export const UserProfilePage: React.FC = () => {
  const { currentUser, toggleRoleView, updateProfile, activeRole } = useAuth();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Bhilai');
  const [locality, setLocality] = useState(currentUser?.locality || 'Sector 6');
  const [isSaved, setIsSaved] = useState(false);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, city, locality });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Account & Profile Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage identity, phone verification, and dual-role perspectives</p>
      </div>

      {/* Profile Completion Indicator */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-navy-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Profile Trust & Verification Level</span>
          </span>
          <span className="font-mono font-extrabold text-emerald-700">100% Complete</span>
        </div>

        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div className="bg-gradient-to-r from-brand-600 to-emerald-400 h-full rounded-full w-full" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 pt-1">
          <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Phone Verified</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Aadhaar/KYC Verified</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Local Address Verified</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Terms Accepted</span>
          </div>
        </div>
      </div>

      {/* Main Profile Info Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/30" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-navy-900">{currentUser.name}</h3>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> KYC Verified
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Member since {currentUser.joinedDate} • {currentUser.city}
              </p>
            </div>
          </div>

          {/* Dual-Role View Mode Toggle */}
          {currentUser.role !== 'admin' && (
            <button
              onClick={toggleRoleView}
              className="px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-2 transition"
            >
              <ArrowRightLeft className="w-4 h-4 text-brand-600" />
              <span>Active Mode: <strong className="capitalize text-brand-700">{activeRole}</strong> (Switch)</span>
            </button>
          )}
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Legal Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number (+91)</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}, {c.state}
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {isSaved && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <Check className="w-4 h-4" /> Profile updated successfully!
              </span>
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
