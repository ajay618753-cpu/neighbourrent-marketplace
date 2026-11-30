import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { useLanguage } from '../services/languageContext';
import { storageService } from '../services/storageService';
import { NotificationDrawer } from './NotificationDrawer';
import { INDIAN_CITIES, CATEGORIES } from '../services/mockData';
import {
  Search,
  Bell,
  Heart,
  PlusCircle,
  Menu,
  X,
  ChevronDown,
  User,
  Shield,
  Layers,
  MapPin,
  Globe,
  Sliders,
  Sparkles,
  Calculator,
  HelpCircle,
  LogOut,
  ArrowRightLeft,
  CalendarCheck,
  Compass,
  Briefcase,
  Wrench,
  CreditCard,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, activeRole, logout, toggleRoleView, isAdmin, isOwner, isRenter } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Bhilai');
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    const updateCount = () => {
      const notifs = storageService.getNotifications(currentUser.id);
      setUnreadNotifCount(notifs.filter((n) => !n.read).length);
    };
    updateCount();
    const unsub = storageService.subscribe(updateCount);
    return unsub;
  }, [currentUser]);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
    setIsCategoryMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
            {/* 1. Brand Logo */}
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-navy-900 flex items-center gap-1 font-sans">
                    Neighbour<span className="text-brand-600">Rent</span>
                  </span>
                  <p className="text-[10px] text-slate-600 hidden sm:block -mt-1 font-medium">
                    {t('tagline')}
                  </p>
                </div>
              </Link>

              {/* City Selector Pill */}
              <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/90 text-slate-700 text-xs font-semibold hover:bg-slate-200/80 transition border border-slate-200/60 cursor-pointer">
                <MapPin className="w-3.5 h-3.5 text-brand-600" />
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    navigate(`/explore?city=${e.target.value}`);
                  }}
                  className="bg-transparent border-none text-xs font-semibold focus:outline-none cursor-pointer pr-1 text-slate-800"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}, {c.state}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Middle Navigation Links (Desktop) */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              <Link
                to="/explore"
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                  location.pathname === '/explore'
                    ? 'text-brand-600 bg-brand-50'
                    : 'text-slate-700 hover:text-navy-900 hover:bg-slate-50'
                }`}
              >
                <Layers className="w-4 h-4 text-brand-600" />
                <span>Rent Equipment</span>
              </Link>

              <Link
                to="/hire"
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                  location.pathname.startsWith('/hire')
                    ? 'text-emerald-700 bg-emerald-50'
                    : 'text-slate-700 hover:text-navy-900 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span>Hire Services</span>
                <span className="text-[9px] uppercase font-extrabold tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full">
                  NEW
                </span>
              </Link>

              {/* Categories Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition"
                >
                  <span>Categories</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {isCategoryMenuOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-96 overflow-y-auto">
                    <div className="text-[11px] font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
                      Equipment Categories
                    </div>
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.id}`}
                        onClick={() => setIsCategoryMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition"
                      >
                        <span>{language === 'hi' ? cat.hindiName : cat.name}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                          {cat.itemCount}
                        </span>
                      </Link>
                    ))}

                    <div className="border-t border-slate-100 my-1" />
                    <div className="text-[11px] font-bold text-emerald-700 px-3 py-1 uppercase tracking-wider">
                      Local Hire Services
                    </div>
                    {storageService.getServiceCategories().map((sc) => (
                      <Link
                        key={sc.id}
                        to={`/hire?category=${sc.id}`}
                        onClick={() => setIsCategoryMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
                      >
                        <span>{sc.name}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-bold">
                          {sc.providerCount}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/how-it-works"
                className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition"
              >
                How It Works
              </Link>

              <Link
                to="/calculators"
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-navy-900 hover:bg-slate-50 transition"
              >
                <Calculator className="w-4 h-4 text-brand-600" />
                <span>Calculators</span>
              </Link>
            </nav>

            {/* 3. Right Action Tools */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Language Switcher */}
              <button
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
                title="Toggle Language (English / हिन्दी)"
              >
                <Globe className="w-3.5 h-3.5 text-brand-600" />
                <span className="font-bold">{language === 'en' ? 'HI' : 'EN'}</span>
              </button>

              {/* Favourites */}
              <Link
                to="/favourites"
                className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition hidden sm:flex"
                title="Saved Equipment"
              >
                <Heart className="w-5 h-5" />
              </Link>

              {/* Notifications Bell */}
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-xl transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Primary Call-to-Actions: List Equipment & Offer Services */}
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/owner/add-listing"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-xs transition"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-brand-400" />
                  <span>List Equipment</span>
                </Link>

                <Link
                  to="/hire/register"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Offer Services</span>
                </Link>
              </div>

              {/* User Avatar & Dropdown */}
              {currentUser && (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition focus:outline-none border border-slate-200/60"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-lg object-cover ring-2 ring-brand-500/40"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
                  </button>

                  {/* Profile Dropdown Menu */}
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50">
                      <div className="p-3 border-b border-slate-100 bg-slate-50/60 rounded-xl mb-1">
                        <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                        <div className="mt-2 flex items-center justify-between text-[11px]">
                          <span className="capitalize px-2 py-0.5 rounded-md bg-brand-100 text-brand-800 font-bold">
                            {activeRole} view
                          </span>
                          <span className="text-slate-500 font-medium">{currentUser.city}</span>
                        </div>
                      </div>

                      {/* Role Dashboard Links */}
                      {isAdmin && (
                        <>
                          <Link
                            to="/admin"
                            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-50 rounded-xl transition"
                          >
                            <Shield className="w-4 h-4 text-amber-600" />
                            <span>Admin Control Center</span>
                          </Link>
                          <Link
                            to="/admin/payments"
                            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 rounded-xl transition"
                          >
                            <CreditCard className="w-4 h-4 text-emerald-600" />
                            <span>Razorpay & Revenues</span>
                          </Link>
                        </>
                      )}

                      <Link
                        to="/renter"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition"
                      >
                        <CalendarCheck className="w-4 h-4 text-blue-600" />
                        <span>Renter Dashboard</span>
                      </Link>

                      <Link
                        to="/owner"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition"
                      >
                        <Layers className="w-4 h-4 text-emerald-600" />
                        <span>Owner Dashboard</span>
                      </Link>

                      <Link
                        to="/messages"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition"
                      >
                        <Bell className="w-4 h-4 text-purple-600" />
                        <span>In-App Messages</span>
                      </Link>

                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        <span>My Account Profile</span>
                      </Link>

                      <Link
                        to="/subscriptions"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition"
                      >
                        <Sparkles className="w-4 h-4 text-brand-600" />
                        <span>Owner Pro Plans</span>
                      </Link>

                      <div className="border-t border-slate-100 my-1" />

                      {/* Dual-role toggle */}
                      {currentUser.role !== 'admin' && (
                        <button
                          onClick={() => {
                            toggleRoleView();
                            setIsProfileMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50 rounded-xl transition text-left"
                        >
                          <ArrowRightLeft className="w-4 h-4 text-brand-600" />
                          <span>Switch to {activeRole === 'owner' ? 'Renting' : 'Owner'} Mode</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          logout();
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition text-left"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>{t('logout')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-slate-900 rounded-xl md:hidden"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500">Current City:</span>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  navigate(`/explore?city=${e.target.value}`);
                  setIsMobileMenuOpen(false);
                }}
                className="text-xs font-bold bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-800"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/explore"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold"
              >
                <Layers className="w-4 h-4 text-brand-600" />
                <span>Rent Equipment</span>
              </Link>
              <Link
                to="/hire"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-bold border border-emerald-200/50"
              >
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span>Hire Services</span>
              </Link>
              <Link
                to="/how-it-works"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold"
              >
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>How It Works</span>
              </Link>
              <Link
                to="/calculators"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold"
              >
                <Calculator className="w-4 h-4 text-amber-600" />
                <span>Calculators</span>
              </Link>
            </div>

            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <Link
                to="/owner/add-listing"
                className="text-center py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs shadow-xs"
              >
                + List Equipment
              </Link>
              <Link
                to="/hire/register"
                className="text-center py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20"
              >
                + Offer Services
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Notification Drawer Modal */}
      <NotificationDrawer isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </>
  );
};
