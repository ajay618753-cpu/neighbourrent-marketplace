import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { ServiceCategory } from '../types';
import { INDIAN_CITIES } from '../services/mockData';
import {
  Briefcase,
  Sparkles,
  MapPin,
  Clock,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Upload,
  Camera,
  Layers,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';

export const RegisterServiceProviderPage: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const navigate = useNavigate();

  const categories = storageService.getServiceCategories();

  // Form State
  const [name, setName] = useState(currentUser?.name || '');
  const [profilePhoto, setProfilePhoto] = useState(
    currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
  );
  const [headline, setHeadline] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('cleaning');
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(currentUser?.city || 'Bhilai');
  const [workingLocation, setWorkingLocation] = useState(currentUser?.locality || 'Sector 6 & Civic Centre');
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(15);
  const [hourlyPrice, setHourlyPrice] = useState<number>(250);
  const [dailyPrice, setDailyPrice] = useState<number>(1400);
  const [fixedProjectPrice, setFixedProjectPrice] = useState<number>(2000);
  const [availableDays, setAvailableDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [availableHours, setAvailableHours] = useState('09:00 AM - 06:00 PM');
  const [portfolioPhotos, setPortfolioPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
  ]);
  const [photoInput, setPhotoInput] = useState('');
  const [isAvailableForWork, setIsAvailableForWork] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Available subcategories based on chosen category
  const activeCategoryInfo = categories.find((c) => c.id === category);

  const toggleSubcategory = (sub: string) => {
    if (selectedSubcategories.includes(sub)) {
      setSelectedSubcategories(selectedSubcategories.filter((s) => s !== sub));
    } else {
      setSelectedSubcategories([...selectedSubcategories, sub]);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const toggleDay = (day: string) => {
    if (availableDays.includes(day)) {
      if (availableDays.length === 1) return; // keep at least 1 day
      setAvailableDays(availableDays.filter((d) => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const handleAddPhoto = () => {
    if (photoInput.trim() && !portfolioPhotos.includes(photoInput.trim())) {
      setPortfolioPhotos([...portfolioPhotos, photoInput.trim()]);
      setPhotoInput('');
    }
  };

  const removePhoto = (url: string) => {
    setPortfolioPhotos(portfolioPhotos.filter((p) => p !== url));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!headline.trim()) {
      setError('Please provide a compelling professional headline.');
      return;
    }

    if (skills.length === 0) {
      setError('Please add at least 1 skill or service specialty.');
      return;
    }

    if (!description.trim() || description.length < 30) {
      setError('Please provide a detailed service description (at least 30 characters).');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const userId = currentUser?.id || `user-provider-${Date.now()}`;

      const newListing = storageService.createService({
        userId,
        name,
        profilePhoto,
        headline,
        category,
        subcategories: selectedSubcategories.length > 0 ? selectedSubcategories : (activeCategoryInfo?.subcategories.slice(0, 3) || []),
        skills,
        experienceYears,
        description,
        city,
        workingLocation,
        serviceRadiusKm,
        hourlyPrice,
        dailyPrice,
        fixedProjectPrice,
        availableDays,
        availableHours,
        portfolioPhotos,
        isAvailableForWork,
      });

      setIsSubmitting(false);
      navigate(`/hire/${newListing.id}`);
    }, 600);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <Link
            to="/hire"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-navy-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Hire Marketplace</span>
          </Link>

          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            NeighbourRent 3.0 • Local Services Onboarding
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xl space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>Earn Money Through Your Skills</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 tracking-tight">
              List Your Services on NeighbourRent
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Create your verified local service provider profile. Start receiving direct job requests from verified neighbours in Durg, Bhilai, and Raipur with zero subscription fees.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Basic Identity */}
            <div className="space-y-4">
              <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs">1</span>
                <span>Basic Profile Information</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Your Full Name / Business Trade Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Manoj Sharma or Sen Housekeeping Team"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Profile Photo URL *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={profilePhoto}
                      onChange={(e) => setProfilePhoto(e.target.value)}
                      required
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <img
                      src={profilePhoto}
                      alt="Avatar preview"
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-slate-200 shrink-0"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Professional Headline (Summarize what you do in 1 sentence) *
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  required
                  placeholder="e.g. Certified Electrician & Split AC Servicing Specialist"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Service Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Primary Service Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as ServiceCategory);
                      setSelectedSubcategories([]);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.hindiName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Years of Field Experience *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Subcategories Selector */}
              {activeCategoryInfo && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Select Specific Sub-Services You Offer (Tick all that apply)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {activeCategoryInfo.subcategories.map((sub) => {
                      const isChecked = selectedSubcategories.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => toggleSubcategory(sub)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            isChecked
                              ? 'bg-brand-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Skills & Description */}
            <div className="space-y-4">
              <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs">2</span>
                <span>Skills, Tools & Service Bio</span>
              </h2>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Skills & Tools Tags (Press Enter to add) *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleAddSkill}
                    placeholder="e.g. Tile Descaling, Inverter Diagnostic, MCB Replacement, Python Tutoring..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-bold transition"
                  >
                    Add Skill
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 text-xs font-bold flex items-center gap-1.5 border border-brand-200/60"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:text-rose-600 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Comprehensive Description & Work Standards *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Detail your equipment, background, hygiene standards, response speed, and what customers should expect when hiring you..."
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Step 3: Location & Service Radius */}
            <div className="space-y-4">
              <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs">3</span>
                <span>Work Location & Service Radius</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Operating City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                  >
                    {INDIAN_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}, {c.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Base Locality / Area *
                  </label>
                  <input
                    type="text"
                    value={workingLocation}
                    onChange={(e) => setWorkingLocation(e.target.value)}
                    required
                    placeholder="e.g. Sector 6, Supela, Pandri"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Service Travel Radius (km)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    value={serviceRadiusKm}
                    onChange={(e) => setServiceRadiusKm(parseInt(e.target.value) || 10)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>

            {/* Step 4: Pricing & Availability */}
            <div className="space-y-4">
              <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs">4</span>
                <span>Transparent Pricing & Schedule</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block mb-1">Hourly Rate (₹)</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">₹</span>
                    <input
                      type="number"
                      min={100}
                      max={10000}
                      value={hourlyPrice}
                      onChange={(e) => setHourlyPrice(parseInt(e.target.value) || 0)}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">For short calls & diagnostic work</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block mb-1">Full Day Rate (₹)</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">₹</span>
                    <input
                      type="number"
                      min={500}
                      max={50000}
                      value={dailyPrice}
                      onChange={(e) => setDailyPrice(parseInt(e.target.value) || 0)}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">For 7-8 hours continuous service</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block mb-1">Fixed Project Rate (₹)</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">₹</span>
                    <input
                      type="number"
                      min={200}
                      max={50000}
                      value={fixedProjectPrice}
                      onChange={(e) => setFixedProjectPrice(parseInt(e.target.value) || 0)}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Standard package or visit fee</span>
                </div>
              </div>

              {/* Working Schedule */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Available Days
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const isSelected = availableDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`w-9 h-9 rounded-xl text-xs font-bold transition ${
                            isSelected
                              ? 'bg-brand-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Operating Working Hours
                  </label>
                  <input
                    type="text"
                    value={availableHours}
                    onChange={(e) => setAvailableHours(e.target.value)}
                    placeholder="e.g. 08:30 AM - 07:00 PM"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Immediate Availability Toggle */}
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-950 block">Available for Work Immediately</span>
                  <span className="text-[11px] text-emerald-700">Show the active green indicator on search results</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailableForWork}
                    onChange={(e) => setIsAvailableForWork(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            {/* Step 5: Portfolio Photos */}
            <div className="space-y-4">
              <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                <span className="w-6 h-6 rounded-lg bg-navy-900 text-white flex items-center justify-center text-xs">5</span>
                <span>Portfolio & Previous Work Photos</span>
              </h2>

              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  placeholder="Paste image URL (e.g. Unsplash or hosted photo link)..."
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={handleAddPhoto}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Photo</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {portfolioPhotos.map((photo, i) => (
                  <div key={i} className="aspect-4/3 rounded-xl overflow-hidden bg-slate-100 relative group border border-slate-200">
                    <img src={photo} alt="Work specimen" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo)}
                      className="absolute top-1.5 right-1.5 bg-rose-600/90 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition shadow-sm"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submission CTA */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Zero listing fee. 10% platform facilitation on completed jobs only.</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Publishing Service Listing...</span>
                ) : (
                  <>
                    <span>Publish Service Profile</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};