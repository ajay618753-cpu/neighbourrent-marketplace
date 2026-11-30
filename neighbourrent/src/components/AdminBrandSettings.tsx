import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { PublisherSettings } from '../types';
import {
  Globe,
  Settings,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  Building,
  User,
  Mail,
  Phone,
  Palette,
  FileText,
  RotateCcw,
} from 'lucide-react';

export const AdminBrandSettings: React.FC = () => {
  const [settings, setSettings] = useState<PublisherSettings>(() => storageService.getPublisherSettings());
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (field: keyof PublisherSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.updatePublisherSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all publisher and brand settings to default values?')) {
      const def = storageService.getSettings().publisherSettings;
      if (def) {
        setSettings(def);
        storageService.updatePublisherSettings(def);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-100 text-navy-800 text-xs font-bold mb-2">
            <Building className="w-3.5 h-3.5" />
            <span>Platform Governance • Section 11</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-navy-900 tracking-tight">
            Brand & Publisher Settings
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure dynamic platform metadata, footer publisher attribution, founder identity, and contact endpoints. Changes reflect immediately across the entire marketplace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Row 1: Brand & Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Website / Brand Name *
            </label>
            <input
              type="text"
              value={settings.websiteName}
              onChange={(e) => handleChange('websiteName', e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Logo Text Display *
            </label>
            <input
              type="text"
              value={settings.logoText}
              onChange={(e) => handleChange('logoText', e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Tagline */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Official Platform Tagline *
          </label>
          <input
            type="text"
            value={settings.tagline}
            onChange={(e) => handleChange('tagline', e.target.value)}
            required
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Row 2: Publisher & Founder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Publisher Display Name (Appears in Dynamic Footer) *
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={settings.publisherDisplayName}
                onChange={(e) => handleChange('publisherDisplayName', e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Renders dynamically: "Published by [Configured Publisher Name]"</span>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Founder / Founding Team Display Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={settings.founderDisplayName}
                onChange={(e) => handleChange('founderDisplayName', e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Support Contact Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Official Support Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => handleChange('supportEmail', e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Official Support Contact Helpline
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={settings.supportContact}
                onChange={(e) => handleChange('supportContact', e.target.value)}
                required
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Copyright Notice */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Dynamic Copyright Notice Text
          </label>
          <input
            type="text"
            value={settings.copyrightText}
            onChange={(e) => handleChange('copyrightText', e.target.value)}
            required
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* About Summary & Description */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Public Website Mission Description (Footer & Meta)
          </label>
          <textarea
            rows={3}
            value={settings.websiteDescription}
            onChange={(e) => handleChange('websiteDescription', e.target.value)}
            required
            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Live Preview Box */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Live Dynamic Footer Preview
          </span>
          <div className="text-xs text-slate-700 flex flex-wrap items-center gap-2">
            <span className="font-bold text-navy-900">Published by:</span>
            <span className="px-2.5 py-0.5 rounded-md bg-brand-100 text-brand-900 font-bold">
              {settings.publisherDisplayName}
            </span>
            <span>•</span>
            <span className="text-slate-500">{settings.copyrightText}</span>
          </div>
        </div>

        {isSaved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Brand & Publisher settings saved and applied dynamically!</span>
          </div>
        )}

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs shadow-md shadow-brand-500/20 transition flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Publisher Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};