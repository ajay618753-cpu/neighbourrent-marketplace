import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  MapPin,
  PhoneCall,
  Mail,
  Sparkles,
  CheckCircle2,
  Briefcase,
  Wrench,
  Sparkle,
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { INDIAN_CITIES } from '../services/mockData';
import { PublisherSettings } from '../types';

export const Footer: React.FC = () => {
  const [publisher, setPublisher] = useState<PublisherSettings>(() => storageService.getPublisherSettings());

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setPublisher(storageService.getPublisherSettings());
    });
    return unsub;
  }, []);

  return (
    <footer className="bg-navy-950 text-slate-300 pt-16 pb-12 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-navy-800">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                {publisher.logoText || 'NeighbourRent'}
              </span>
            </Link>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              {publisher.websiteDescription ||
                'The unified hyperlocal peer-to-peer equipment rental and verified local on-demand services marketplace for Durg, Bhilai, Raipur and beyond.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-brand-300 text-xs border border-navy-800">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-400" /> 100% Refundable Deposits
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 text-emerald-300 text-xs border border-navy-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified Local Experts
              </span>
            </div>

            <div className="pt-2 text-xs text-slate-400 space-y-1.5">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Hyperlocal Hub: Durg • Bhilai • Raipur (Chhattisgarh)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <a href={`mailto:${publisher.supportEmail}`} className="hover:text-white transition">
                  {publisher.supportEmail}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>{publisher.supportContact}</span>
              </p>
            </div>
          </div>

          {/* Column 1: Rent Equipment */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-brand-400" />
              <span>Rent Equipment</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/explore" className="hover:text-brand-400 transition">Explore All Equipment</Link></li>
              <li><Link to="/category/photography" className="hover:text-brand-400 transition">Cameras & Lenses</Link></li>
              <li><Link to="/category/tools" className="hover:text-brand-400 transition">Drills & Power Tools</Link></li>
              <li><Link to="/category/events" className="hover:text-brand-400 transition">DJ Speakers & Lights</Link></li>
              <li><Link to="/category/electronics" className="hover:text-brand-400 transition">HD Cinema Projectors</Link></li>
              <li><Link to="/category/camping" className="hover:text-brand-400 transition">Waterproof Tents</Link></li>
              <li><Link to="/owner/add-listing" className="hover:text-brand-400 text-brand-400 font-bold transition">+ List Equipment</Link></li>
            </ul>
          </div>

          {/* Column 2: Hire Local Services (NEW) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
              <span>Hire Local Services</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/hire" className="hover:text-brand-400 transition">All Local Experts</Link></li>
              <li><Link to="/hire?category=cleaning" className="hover:text-brand-400 transition">Home & Kitchen Cleaning</Link></li>
              <li><Link to="/hire?category=repairs" className="hover:text-brand-400 transition">Electrician & AC Repairs</Link></li>
              <li><Link to="/hire?category=gardening" className="hover:text-brand-400 transition">Gardening & Lawn Care</Link></li>
              <li><Link to="/hire?category=household" className="hover:text-brand-400 transition">Domestic & Ironing Help</Link></li>
              <li><Link to="/hire?category=moving_events" className="hover:text-brand-400 transition">Moving & Shifting Helpers</Link></li>
              <li><Link to="/hire?category=education_digital" className="hover:text-brand-400 transition">Home Tutors & PC Repair</Link></li>
              <li><Link to="/hire/register" className="hover:text-emerald-400 text-emerald-400 font-bold transition">+ Offer Your Services</Link></li>
            </ul>
          </div>

          {/* Column 3: Governance, Dashboards & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Trust, Safety & Roles</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/renter" className="hover:text-brand-400 transition">Customer / Renter Portal</Link></li>
              <li><Link to="/owner" className="hover:text-brand-400 transition">Owner & Provider Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-brand-400 transition">Admin Governance Portal</Link></li>
              <li><Link to="/how-it-works" className="hover:text-brand-400 transition">How Platform Works</Link></li>
              <li><Link to="/calculators" className="hover:text-brand-400 transition">Earnings & Savings Calc</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-400 transition">Privacy & Location Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-400 transition">Terms & Conditions</Link></li>
              <li><Link to="/disputes" className="hover:text-brand-400 transition">Dispute Resolution Centre</Link></li>
            </ul>
          </div>
        </div>

        {/* Operating Cities */}
        <div className="py-6 border-b border-navy-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <MapPin className="w-4 h-4 text-brand-400" />
            <span className="font-semibold text-white">Hyperlocal City Network:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {INDIAN_CITIES.map((city) => (
              <Link
                key={city.name}
                to={`/explore?city=${city.name}`}
                className="px-3 py-1 rounded-full bg-navy-900 hover:bg-brand-600/20 text-slate-300 hover:text-brand-300 text-xs transition border border-navy-800"
              >
                {city.name} ({city.state})
              </Link>
            ))}
          </div>
        </div>

        {/* Dynamic Footer Publisher Attribution (Section 11 requirement) */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-semibold text-slate-300">
              Published by <span className="text-white font-extrabold">{publisher.publisherDisplayName}</span>
            </p>
            <p className="text-[11px] text-slate-500">
              {publisher.copyrightText} • Founded by {publisher.founderDisplayName}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-navy-900 px-3.5 py-1.5 rounded-xl border border-navy-800 text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span className="font-medium text-[11px]">
              NeighbourRent 3.0 • Rapid Launch Edition • P2P Rentals + Local Services
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};