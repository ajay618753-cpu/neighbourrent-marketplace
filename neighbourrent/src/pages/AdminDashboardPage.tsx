import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import {
  User,
  EquipmentListing,
  Booking,
  Dispute,
  PlatformSettings,
  AuditLog,
  EquipmentCategory,
  ServiceListing,
  ServiceBooking,
  ServiceCategoryInfo,
} from '../types';
import { CATEGORIES } from '../services/mockData';
import { AdminBrandSettings } from '../components/AdminBrandSettings';
import {
  Shield,
  Users,
  Layers,
  CalendarCheck,
  IndianRupee,
  AlertTriangle,
  Settings,
  Lock,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Sliders,
  Sparkles,
  TrendingUp,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Calculator,
  UserCheck,
  UserX,
  Star,
  MapPin,
  Clock,
  RotateCcw,
  Briefcase,
  Building,
  Plus,
  CreditCard,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { currentUser, switchDemoUser } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'disputes' | 'users' | 'listings' | 'services' | 'publisher' | 'calculator' | 'settings' | 'audit'
  >('overview');

  const [users, setUsers] = useState(() => storageService.getUsers());
  const [listings, setListings] = useState(() => storageService.getListings());
  const [bookings, setBookings] = useState(() => storageService.getBookings());
  const [services, setServices] = useState<ServiceListing[]>(() => storageService.getServices());
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>(() => storageService.getServiceBookings());
  const [serviceCategories, setServiceCategories] = useState(() => storageService.getServiceCategories());
  const [disputes, setDisputes] = useState(() => storageService.getDisputes());
  const [deposits, setDeposits] = useState(() => storageService.getDeposits());
  const [settings, setSettings] = useState(() => storageService.getSettings());
  const [auditLogs, setAuditLogs] = useState(() => storageService.getAuditLogs());

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setUsers(storageService.getUsers());
      setListings(storageService.getListings());
      setBookings(storageService.getBookings());
      setServices(storageService.getServices());
      setServiceBookings(storageService.getServiceBookings());
      setServiceCategories(storageService.getServiceCategories());
      setDisputes(storageService.getDisputes());
      setDeposits(storageService.getDeposits());
      setSettings(storageService.getSettings());
      setAuditLogs(storageService.getAuditLogs());
    });
    return unsub;
  }, []);

  // Settings form state
  const [feeForm, setFeeForm] = useState<PlatformSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  // Table search & filter states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'renter' | 'owner' | 'admin'>('all');
  const [userPage, setUserPage] = useState(1);

  const [listingSearch, setListingSearch] = useState('');
  const [listingCatFilter, setListingCatFilter] = useState<string>('all');
  const [listingPage, setListingPage] = useState(1);

  // Service Providers Table state
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceCatFilter, setServiceCatFilter] = useState<string>('all');
  const [serviceCityFilter, setServiceCityFilter] = useState<string>('all');
  const [servicePage, setServicePage] = useState(1);

  const [arbitrateDeductions, setArbitrateDeductions] = useState<{ [disputeId: string]: number }>({});
  const [arbitrateNotes, setArbitrateNotes] = useState<{ [disputeId: string]: string }>({});

  // Revenue Calculator inputs
  const [simTransactions, setSimTransactions] = useState(350);
  const [simAvgRental, setSimAvgRental] = useState(1400);
  const [simProUsers, setSimProUsers] = useState(30);

  // Platform Metrics
  const gmvTotal = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);
  const totalRentalVolume = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.rentalCharge : 0), 0);
  const totalCommissionRevenue = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.commissionAmount : 0), 0);
  const totalFacilitationRevenue = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.platformFee : 0), 0);
  const proSubscribersCount = users.filter((u) => u.subscriptionTier === 'pro').length;
  const subscriptionRevenue = proSubscribersCount * settings.proSubscriptionMonthlyFee;

  // Local Services Platform Metrics
  const serviceGmv = serviceBookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);
  const serviceCommissionRev = serviceBookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.commissionAmount : 0), 0);
  const combinedGmv = gmvTotal + serviceGmv;
  const totalPlatformRevenue = totalCommissionRevenue + totalFacilitationRevenue + subscriptionRevenue + serviceCommissionRev;

  const totalHeldDeposits = deposits
    .filter((d) => d.status === 'collected' || d.status === 'eligible_for_refund')
    .reduce((sum, d) => sum + d.amount, 0);

  const activeRentersCount = users.filter((u) => u.role === 'renter').length;
  const activeOwnersCount = users.filter((u) => u.role === 'owner').length;

  // Filtered and paginated Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.city.toLowerCase().includes(userSearch.toLowerCase());
      const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      return matchSearch && matchRole;
    });
  }, [users, userSearch, userRoleFilter]);

  const userPageCount = Math.ceil(filteredUsers.length / 5) || 1;
  const pagedUsers = filteredUsers.slice((userPage - 1) * 5, userPage * 5);

  // Filtered and paginated Listings
  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      const matchSearch =
        l.title.toLowerCase().includes(listingSearch.toLowerCase()) ||
        l.ownerName.toLowerCase().includes(listingSearch.toLowerCase()) ||
        l.city.toLowerCase().includes(listingSearch.toLowerCase());
      const matchCat = listingCatFilter === 'all' || l.category === listingCatFilter;
      return matchSearch && matchCat;
    });
  }, [listings, listingSearch, listingCatFilter]);

  const listingPageCount = Math.ceil(filteredListings.length / 5) || 1;
  const pagedListings = filteredListings.slice((listingPage - 1) * 5, listingPage * 5);

  // Filtered and paginated Services
  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
        s.headline.toLowerCase().includes(serviceSearch.toLowerCase()) ||
        s.city.toLowerCase().includes(serviceSearch.toLowerCase()) ||
        s.skills.some((sk) => sk.toLowerCase().includes(serviceSearch.toLowerCase()));
      const matchCat = serviceCatFilter === 'all' || s.category === serviceCatFilter;
      const matchCity = serviceCityFilter === 'all' || s.city === serviceCityFilter;
      return matchSearch && matchCat && matchCity;
    });
  }, [services, serviceSearch, serviceCatFilter, serviceCityFilter]);

  const servicePageCount = Math.ceil(filteredServices.length / 5) || 1;
  const pagedServices = filteredServices.slice((servicePage - 1) * 5, servicePage * 5);

  const handleToggleServiceAvailability = (serviceId: string) => {
    storageService.toggleServiceAvailability(serviceId);
  };

  const handleDeleteService = (serviceId: string) => {
    if (window.confirm('Are you sure you want to remove this service provider listing from the marketplace?')) {
      storageService.deleteService(serviceId);
    }
  };

  // Handle dispute resolution
  const handleResolveDispute = (disputeId: string) => {
    const disp = disputes.find((d) => d.id === disputeId);
    if (!disp) return;

    const authorizedDeduction = arbitrateDeductions[disputeId] ?? Math.min(disp.claimedAmount, 800);
    const notes = arbitrateNotes[disputeId] || 'Mutual agreement: fair deduction authorized for minor repair, remainder refunded to renter.';

    storageService.resolveDispute(disputeId, authorizedDeduction, notes);
    alert(`Dispute #${disputeId} arbitrated. Authorized deduction: ₹${authorizedDeduction}. Remaining deposit released to renter.`);
  };

  const handleToggleUserSuspension = (userId: string) => {
    storageService.toggleUserSuspension(userId);
  };

  const handleToggleListingFeatured = (listingId: string) => {
    const l = storageService.getListingById(listingId);
    if (l) {
      storageService.updateListing(listingId, { isFeatured: !l.isFeatured });
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.updateSettings(feeForm);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  // Calculator projections
  const simTotalRentalVol = simTransactions * simAvgRental;
  const simCommissionRev = Math.round(simTotalRentalVol * settings.freeTierCommissionRate);
  const simFacilitationRev = simTransactions * settings.bookingFacilitationFee;
  const simSubRev = simProUsers * settings.proSubscriptionMonthlyFee;
  const simTotalRev = simCommissionRev + simFacilitationRev + simSubRev;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Title Bar */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold">NeighbourRent Governance Portal</h1>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold uppercase">
                Admin Control
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Supervising Durg, Bhilai and Raipur hyperlocal peer-to-peer rental marketplace
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Logged in Admin</span>
            <span className="font-bold text-white">{currentUser?.name}</span>
          </div>
          {currentUser?.role !== 'admin' && (
            <button
              onClick={() => switchDemoUser('admin')}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold text-[11px] transition"
            >
              Switch to Admin Account
            </button>
          )}
        </div>
      </div>

      {/* Primary GMV & Platform Revenue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Transacted GMV</span>
          <div className="text-2xl font-extrabold text-navy-900 font-mono">₹{combinedGmv.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-500 block pt-1">
            Gear: ₹{gmvTotal.toLocaleString('en-IN')} • Services: ₹{serviceGmv.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">Net Platform Income</span>
          <div className="text-2xl font-extrabold text-brand-700 font-mono">₹{totalPlatformRevenue.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-brand-800 font-semibold block pt-1">
            Commissions ({settings.freeTierCommissionRate * 100}% gear / 10% srv) + Fees
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Escrow Deposits Held</span>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono">₹{totalHeldDeposits.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-500 block pt-1">0% Commission • 100% Refundable</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Open Disputes</span>
          <div className="text-2xl font-extrabold text-amber-600 font-mono">
            {disputes.filter((d) => d.status === 'under_review' || d.status === 'opened').length}
          </div>
          <span className="text-[10px] text-amber-700 font-semibold block pt-1">Require evidence adjudication</span>
        </div>
      </div>

      {/* Secondary User & Listing Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <span className="text-slate-400 block font-medium">Registered Users</span>
          <span className="font-extrabold text-navy-900 text-lg font-mono">{users.length}</span>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <span className="text-slate-400 block font-medium">Equipment Owners</span>
          <span className="font-extrabold text-brand-700 text-lg font-mono">{activeOwnersCount}</span>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <span className="text-slate-400 block font-medium">Verified Renters</span>
          <span className="font-extrabold text-navy-900 text-lg font-mono">{activeRentersCount}</span>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <span className="text-slate-400 block font-medium">Live Equipment</span>
          <span className="font-extrabold text-emerald-700 text-lg font-mono">{listings.length}</span>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs col-span-2 sm:col-span-1">
          <span className="text-slate-400 block font-medium">Service Providers</span>
          <span className="font-extrabold text-indigo-700 text-lg font-mono">{services.length}</span>
        </div>
      </div>

      {/* ADMIN NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
          <span>Platform Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('disputes')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'disputes' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>Disputes Arbitration ({disputes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Accounts ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'listings' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Equipment Catalog ({listings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'services' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
          <span>Service Providers ({services.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('publisher')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'publisher' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Building className="w-3.5 h-3.5 text-amber-400" />
          <span>Brand & Publisher</span>
        </button>

        <button
          onClick={() => setActiveTab('calculator')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'calculator' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>Revenue Calculator</span>
        </button>

        <Link
          to="/admin/payments"
          className="px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm"
        >
          <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
          <span>Razorpay & Financial Hub</span>
        </Link>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'settings' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Platform Config</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'audit' ? 'bg-navy-900 text-white shadow-sm' : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">City-Wise Marketplace Volume</h3>
            <div className="space-y-3">
              {[
                { city: 'Bhilai', activeRentals: 1, gmv: 7838, listings: 8, share: '55%' },
                { city: 'Raipur', activeRentals: 2, gmv: 9088, listings: 6, share: '32%' },
                { city: 'Durg', activeRentals: 0, gmv: 3200, listings: 4, share: '13%' },
              ].map((c) => (
                <div key={c.city} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-navy-900">{c.city} Hub</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">{c.listings} items • {c.activeRentals} live rentals</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-navy-900 font-mono">₹{c.gmv.toLocaleString('en-IN')} GMV</span>
                    <div className="w-24 bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div className="bg-brand-600 h-full rounded-full" style={{ width: c.share }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">Security Deposit Escrow Ledger</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 flex justify-between">
                <span className="text-slate-500">Currently Held in Escrow:</span>
                <span className="font-bold text-slate-900 font-mono">
                  ₹{deposits.filter((d) => d.status === 'collected' || d.status === 'eligible_for_refund').reduce((sum, d) => sum + d.amount, 0)}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-900 flex justify-between">
                <span>Cleanly Refunded to Renters:</span>
                <span className="font-bold font-mono">
                  ₹{deposits.filter((d) => d.status === 'refunded').reduce((sum, d) => sum + d.refundAmount, 0)}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-900 flex justify-between">
                <span>Subject to Active Claims:</span>
                <span className="font-bold font-mono">
                  ₹{deposits.filter((d) => d.status === 'disputed').reduce((sum, d) => sum + d.amount, 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: DISPUTE ARBITRATION */}
      {activeTab === 'disputes' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-navy-900">Rental Damage & Missing Accessory Disputes</h3>
            <p className="text-xs text-slate-500">
              Administrators review before-and-after photographic evidence and authorize only fact-based deductions from the held deposit.
            </p>
          </div>

          <div className="space-y-6">
            {disputes.map((disp) => (
              <div
                key={disp.id}
                className="p-6 rounded-3xl border border-amber-200 bg-amber-50/30 space-y-4 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-2.5 py-0.5 rounded-full uppercase">
                      Status: {disp.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-mono text-slate-500">#{disp.id}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Opened: {new Date(disp.openedAt).toLocaleString([], { dateStyle: 'medium' })}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-navy-900">Equipment: {disp.equipmentTitle}</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Claimant: <strong>{disp.openedByName}</strong> ({disp.openedByRole}) • Claimed Damage Deduction: <strong className="font-mono text-rose-600">₹{disp.claimedAmount}</strong>
                  </p>
                  <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-amber-100 mt-2">
                    &ldquo;{disp.description}&rdquo;
                  </p>
                </div>

                {/* Evidence Photos */}
                {disp.evidencePhotos.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-600 block mb-1">
                      Submitted Photographic Evidence ({disp.evidencePhotos.length})
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {disp.evidencePhotos.map((src, i) => (
                        <img
                          key={i}
                          src={src}
                          alt="Evidence"
                          className="w-24 h-20 object-cover rounded-xl border border-slate-200"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Arbitration Controls */}
                {disp.status !== 'resolved' ? (
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3 text-xs">
                    <h5 className="font-bold text-navy-900">Admin Arbitration Decision</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-600 font-medium block mb-1">
                          Authorized Deduction Amount (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={disp.claimedAmount}
                          value={arbitrateDeductions[disp.id] ?? Math.min(disp.claimedAmount, 800)}
                          onChange={(e) =>
                            setArbitrateDeductions({ ...arbitrateDeductions, [disp.id]: Number(e.target.value) })
                          }
                          className="w-full px-3 py-1.5 rounded-xl border border-slate-200 font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="text-slate-600 font-medium block mb-1">Arbitration Notes</label>
                        <input
                          type="text"
                          placeholder="e.g. Approved lens cleaning fee of ₹800"
                          value={arbitrateNotes[disp.id] || ''}
                          onChange={(e) =>
                            setArbitrateNotes({ ...arbitrateNotes, [disp.id]: e.target.value })
                          }
                          className="w-full px-3 py-1.5 rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => handleResolveDispute(disp.id)}
                      className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition shadow-sm cursor-pointer"
                    >
                      Authorize Deduction & Release Remaining Balance
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-medium">
                    ✓ Dispute resolved. Authorized deduction: ₹{disp.adminDecisionAmount || 0}. Balance refunded to renter.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: USER ACCOUNTS (PAGINATED & SEARCHABLE) */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">User Account Administration</h3>
              <p className="text-xs text-slate-500">Manage verified accounts, roles, and platform permissions</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search user name/email..."
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setUserPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value as any);
                  setUserPage(1);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="renter">Renters</option>
                <option value="owner">Owners</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100">
              <thead>
                <tr className="text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-3 px-2">User</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2">Subscription</th>
                  <th className="py-3 px-2">Location</th>
                  <th className="py-3 px-2">Rating</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-2 flex items-center gap-2.5">
                      <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <span className="font-bold text-navy-900 block">{u.name}</span>
                        <span className="text-[10px] text-slate-400">{u.email}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 capitalize font-semibold text-slate-700">{u.role}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.subscriptionTier === 'pro' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.subscriptionTier}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-600">{u.city}</td>
                    <td className="py-3 px-2 font-mono font-bold text-amber-600">{u.rating}★</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.isSuspended ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleToggleUserSuspension(u.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            u.isSuspended
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {u.isSuspended ? 'Reinstate' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
            <span>
              Showing {(userPage - 1) * 5 + 1} to {Math.min(userPage * 5, filteredUsers.length)} of {filteredUsers.length} users
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={userPage <= 1}
                onClick={() => setUserPage(userPage - 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold">{userPage} / {userPageCount}</span>
              <button
                disabled={userPage >= userPageCount}
                onClick={() => setUserPage(userPage + 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CATALOG MODERATION (PAGINATED & SEARCHABLE) */}
      {activeTab === 'listings' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Equipment Catalog Moderation</h3>
              <p className="text-xs text-slate-500">Audit listings, enforce deposit ceilings, and toggle featured placement</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search listings..."
                  value={listingSearch}
                  onChange={(e) => {
                    setListingSearch(e.target.value);
                    setListingPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>

              <select
                value={listingCatFilter}
                onChange={(e) => {
                  setListingCatFilter(e.target.value);
                  setListingPage(1);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 cursor-pointer"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100">
              <thead>
                <tr className="text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-3 px-2">Equipment</th>
                  <th className="py-3 px-2">Category</th>
                  <th className="py-3 px-2">Owner</th>
                  <th className="py-3 px-2">Rates</th>
                  <th className="py-3 px-2">Deposit</th>
                  <th className="py-3 px-2">Featured</th>
                  <th className="py-3 px-2 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedListings.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-2 flex items-center gap-2.5">
                      <img src={item.photos[0]} alt="" className="w-10 h-8 rounded-lg object-cover" />
                      <div>
                        <span className="font-bold text-navy-900 block truncate max-w-[200px]">{item.title}</span>
                        <span className="text-[10px] text-slate-400">{item.locality}, {item.city}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 capitalize font-semibold text-slate-600">{item.category}</td>
                    <td className="py-3 px-2 text-slate-700">{item.ownerName}</td>
                    <td className="py-3 px-2 font-mono font-bold">₹{item.dailyPrice}/day</td>
                    <td className="py-3 px-2 font-mono font-bold text-emerald-800">₹{item.securityDeposit}</td>
                    <td className="py-3 px-2">
                      <button
                        onClick={() => handleToggleListingFeatured(item.id)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                          item.isFeatured ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isFeatured ? '★ Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Remove listing "${item.title}"?`)) {
                            storageService.deleteListing(item.id);
                          }
                        }}
                        className="text-rose-600 hover:text-rose-800 font-bold text-[11px] cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
            <span>
              Showing {(listingPage - 1) * 5 + 1} to {Math.min(listingPage * 5, filteredListings.length)} of {filteredListings.length} listings
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={listingPage <= 1}
                onClick={() => setListingPage(listingPage - 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold">{listingPage} / {listingPageCount}</span>
              <button
                disabled={listingPage >= listingPageCount}
                onClick={() => setListingPage(listingPage + 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PLATFORM REVENUE SIMULATION CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-navy-900">Platform Financial Forecast Model</h3>
              <p className="text-xs text-slate-500">
                Simulate marketplace earnings across transaction volume, booking facilitation fees, and Pro tiers
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Projected Monthly Completed Bookings
              </label>
              <input
                type="number"
                min="50"
                max="5000"
                step="25"
                value={simTransactions}
                onChange={(e) => setSimTransactions(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Expected marketplace rental bookings</span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Average Rental Charge per Booking (₹)
              </label>
              <input
                type="number"
                min="200"
                max="10000"
                step="100"
                value={simAvgRental}
                onChange={(e) => setSimAvgRental(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Excludes refundable security deposit</span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Active Pro Subscribers (₹149/mo)
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                step="5"
                value={simProUsers}
                onChange={(e) => setSimProUsers(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono font-bold text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Equipment owners on Pro subscription</span>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Projected GMV</span>
              <div className="text-xl font-extrabold text-navy-900 font-mono">
                ₹{simTotalRentalVol.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500">Gross rental charges</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-brand-600">Rental Commission (8%)</span>
              <div className="text-xl font-extrabold text-brand-700 font-mono">
                ₹{simCommissionRev.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500">From owner transactions</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Facilitation Fees (₹{settings.bookingFacilitationFee})</span>
              <div className="text-xl font-extrabold text-navy-900 font-mono">
                ₹{simFacilitationRev.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500">Digital agreements & support</span>
            </div>

            <div className="space-y-1 bg-emerald-100/70 p-3 rounded-xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-900">Total Net Platform Revenue</span>
              <div className="text-2xl font-extrabold text-emerald-800 font-mono">
                ₹{simTotalRev.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-emerald-900 block font-medium">Monthly recurring earnings</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PLATFORM CONFIGURATION SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-navy-900">Economic Platform Configuration</h3>
            <p className="text-xs text-slate-500">Configure marketplace commission rates, booking fees, and subscription limits</p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 max-w-xl text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Booking Facilitation Fee (₹ per checkout)
              </label>
              <input
                type="number"
                value={feeForm.bookingFacilitationFee}
                onChange={(e) => setFeeForm({ ...feeForm, bookingFacilitationFee: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Disclosed transparently to the renter before checkout.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Free Tier Commission (Rate)</label>
                <input
                  type="number"
                  step="0.01"
                  value={feeForm.freeTierCommissionRate}
                  onChange={(e) => setFeeForm({ ...feeForm, freeTierCommissionRate: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">Default: 0.08 (8%)</span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pro Tier Commission (Rate)</label>
                <input
                  type="number"
                  step="0.01"
                  value={feeForm.proTierCommissionRate}
                  onChange={(e) => setFeeForm({ ...feeForm, proTierCommissionRate: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">Default: 0.04 (4%)</span>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Pro Subscription Monthly Fee (₹)</label>
              <input
                type="number"
                value={feeForm.proSubscriptionMonthlyFee}
                onChange={(e) => setFeeForm({ ...feeForm, proSubscriptionMonthlyFee: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Default: ₹149/month</span>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition flex items-center gap-2 shadow-md shadow-brand-500/20 cursor-pointer"
            >
              <span>{isSaved ? 'Settings Saved Successfully!' : 'Save Platform Settings'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB CONTENT: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">Immutable Audit Trail</h3>
            <p className="text-xs text-slate-500">Security event logging for state changes, refunds, and permission toggles</p>
          </div>

          <div className="divide-y divide-slate-100 font-mono text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-brand-700 font-bold">[{log.action}]</span>{' '}
                  <span className="text-slate-800">{log.details}</span>
                  <span className="text-slate-400 text-[10px] block">
                    Actor: {log.actorName} ({log.actorRole}) • Target: {log.targetResource}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: SERVICE PROVIDERS MANAGEMENT */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-navy-900">Local Service Providers & Experts</h3>
                <p className="text-xs text-slate-500">Moderate skills listings, inspect availability, and audit provider compliance</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search provider, skill or city..."
                    value={serviceSearch}
                    onChange={(e) => {
                      setServiceSearch(e.target.value);
                      setServicePage(1);
                    }}
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <select
                  value={serviceCatFilter}
                  onChange={(e) => {
                    setServiceCatFilter(e.target.value);
                    setServicePage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  {serviceCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <select
                  value={serviceCityFilter}
                  onChange={(e) => {
                    setServiceCityFilter(e.target.value);
                    setServicePage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 cursor-pointer"
                >
                  <option value="all">All Cities</option>
                  <option value="Bhilai">Bhilai</option>
                  <option value="Durg">Durg</option>
                  <option value="Raipur">Raipur</option>
                </select>
              </div>
            </div>

            {/* Providers Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-3">Provider</th>
                    <th className="pb-3">Category & Title</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Pricing Models</th>
                    <th className="pb-3">Availability</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {pagedServices.map((srv) => (
                    <tr key={srv.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={srv.profilePhoto}
                            alt={srv.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <div className="font-bold text-navy-900">{srv.name}</div>
                            <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold mt-0.5">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{srv.rating.toFixed(1)}</span>
                              <span className="text-slate-400 font-normal">({srv.reviewCount})</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 pr-3">
                        <span className="text-[10px] bg-brand-50 text-brand-700 font-bold px-2 py-0.5 rounded-full capitalize">
                          {srv.category.replace('_', ' ')}
                        </span>
                        <div className="font-semibold text-slate-900 text-xs mt-1 max-w-[200px] truncate" title={srv.headline}>
                          {srv.headline}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[200px]">
                          {srv.skills.slice(0, 3).join(', ')}
                        </div>
                      </td>

                      <td className="py-3.5 pr-3">
                        <div className="text-slate-800 font-semibold">{srv.workingLocation}, {srv.city}</div>
                        <span className="text-[10px] text-slate-400 block">{srv.serviceRadiusKm} km radius</span>
                      </td>

                      <td className="py-3.5 pr-3 font-mono">
                        <div className="text-brand-700 font-bold">
                          {srv.hourlyPrice ? `₹${srv.hourlyPrice}/hr` : srv.dailyPrice ? `₹${srv.dailyPrice}/day` : `₹${srv.fixedProjectPrice} fixed`}
                        </div>
                        <span className="text-[10px] text-slate-400 block">
                          {srv.completedJobsCount} jobs completed
                        </span>
                      </td>

                      <td className="py-3.5 pr-3">
                        <button
                          onClick={() => handleToggleServiceAvailability(srv.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition flex items-center gap-1 cursor-pointer ${
                            srv.isAvailableForWork
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${srv.isAvailableForWork ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`} />
                          <span>{srv.isAvailableForWork ? 'Active (Ready)' : 'Paused'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 text-right space-x-2">
                        <a
                          href={`/hire/${srv.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition inline-block"
                        >
                          View
                        </a>
                        <button
                          onClick={() => handleDeleteService(srv.id)}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[11px] font-bold transition cursor-pointer"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {pagedServices.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No service providers match the selected criteria.
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {servicePageCount > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="text-slate-500">
                  Showing page {servicePage} of {servicePageCount} ({filteredServices.length} providers)
                </span>
                <div className="flex gap-1">
                  <button
                    disabled={servicePage === 1}
                    onClick={() => setServicePage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={servicePage === servicePageCount}
                    onClick={() => setServicePage((p) => Math.min(servicePageCount, p + 1))}
                    className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Service Categories Governance Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-navy-900">Service Category Catalog</h4>
                <p className="text-xs text-slate-500">Authorized local skills verticals and safety compliance restrictions</p>
              </div>
              <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                {serviceCategories.length} Active Verticals
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {serviceCategories.map((cat) => {
                const count = services.filter((s) => s.category === cat.id).length;
                return (
                  <div key={cat.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-900">{cat.name}</span>
                      <span className="text-[10px] font-bold bg-white text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                        {count} provider{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{cat.description}</p>
                    <div className="text-[10px] text-slate-400">
                      Subcategories: {cat.subcategories.slice(0, 3).join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Safety Policy Enforcement:</strong> Prohibited services (e.g. hazardous electrical high-voltage wiring, unlicensed medical care, or prohibited chemical applications) are automatically blocked from listing submission.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: BRAND & PUBLISHER SETTINGS */}
      {activeTab === 'publisher' && (
        <AdminBrandSettings />
      )}
    </div>
  );
};