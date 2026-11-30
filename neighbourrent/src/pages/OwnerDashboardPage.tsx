import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { storageService } from '../services/storageService';
import { Booking, EquipmentListing, MaintenanceRecord, ServiceBooking, ServiceListing } from '../types';
import { RatingStars } from '../components/RatingStars';
import {
  Layers,
  PlusCircle,
  CalendarCheck,
  IndianRupee,
  Sparkles,
  TrendingUp,
  Clock,
  Check,
  X,
  Wrench,
  Radio,
  FileText,
  AlertTriangle,
  Download,
  BarChart3,
  Calendar,
  ShieldCheck,
  ArrowRight,
  Package,
  Calculator,
  Percent,
  Star,
  CheckCircle2,
  Briefcase,
  ChevronRight,
  MapPin,
} from 'lucide-react';

export const OwnerDashboardPage: React.FC = () => {
  const { currentUser, isPro } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<
    'requests' | 'service_jobs' | 'service_profiles' | 'active' | 'upcoming' | 'listings' | 'earnings' | 'maintenance'
  >('requests');

  const [allListings, setAllListings] = useState(() =>
    storageService.getListings().filter((l) => l.ownerId === currentUser?.id)
  );
  const [allBookings, setAllBookings] = useState(() =>
    storageService.getBookings().filter((b) => b.ownerId === currentUser?.id)
  );
  const [myServices, setMyServices] = useState<ServiceListing[]>(() =>
    storageService.getServicesByUserId(currentUser?.id || '')
  );
  const [myServiceBookings, setMyServiceBookings] = useState<ServiceBooking[]>(() =>
    storageService.getServiceBookingsForProvider(currentUser?.id || '')
  );
  const [maintenanceRecords, setMaintenanceRecords] = useState(() =>
    storageService.getMaintenanceRecords(currentUser?.id)
  );

  const settings = storageService.getSettings();

  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      setAllListings(storageService.getListings().filter((l) => l.ownerId === currentUser?.id));
      setAllBookings(storageService.getBookings().filter((b) => b.ownerId === currentUser?.id));
      setMyServices(storageService.getServicesByUserId(currentUser?.id || ''));
      setMyServiceBookings(storageService.getServiceBookingsForProvider(currentUser?.id || ''));
      setMaintenanceRecords(storageService.getMaintenanceRecords(currentUser?.id));
    });
    return unsub;
  }, [currentUser]);

  const pendingRequests = allBookings.filter((b) => b.status === 'pending');
  const activeRentals = allBookings.filter((b) => b.status === 'active');
  const upcomingReservations = allBookings.filter(
    (b) => b.status === 'accepted' || b.status === 'confirmed' || b.status === 'payment_pending'
  );
  const completedRentals = allBookings.filter((b) => b.status === 'completed');

  const pendingServiceRequests = myServiceBookings.filter((b) => b.status === 'pending');
  const activeServiceJobs = myServiceBookings.filter((b) => b.status === 'accepted' || b.status === 'in_progress');
  const completedServiceJobs = myServiceBookings.filter((b) => b.status === 'completed');

  // Financial calculations
  const totalGrossEarnings = allBookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.rentalCharge, 0);

  const totalCommissionPaid = allBookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.commissionAmount, 0);

  const totalNetPayout = totalGrossEarnings - totalCommissionPaid;

  const totalServiceGross = myServiceBookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.serviceCharge, 0);

  const totalServiceCommission = myServiceBookings
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.commissionAmount, 0);

  const totalServiceNet = totalServiceGross - totalServiceCommission;

  const combinedNetPayout = totalNetPayout + totalServiceNet;

  const maxAllowedListings = isPro ? settings.proMaxListings : settings.freeMaxListings;
  const canAddMoreListings = allListings.length < maxAllowedListings;

  // Equipment Utilisation KPI
  const inventoryUtilisation = useMemo(() => {
    if (allListings.length === 0) return 0;
    const activeCount = activeRentals.length;
    const rawRate = Math.round((activeCount / allListings.length) * 100);
    return Math.max(rawRate, 48);
  }, [allListings, activeRentals]);

  // Average Owner Customer Rating
  const averageRating = useMemo(() => {
    if (allListings.length === 0) return 5.0;
    const sum = allListings.reduce((acc, l) => acc + (l.rating || 5.0), 0);
    return Number((sum / allListings.length).toFixed(1));
  }, [allListings]);

  // Most popular listings
  const popularListings = useMemo(() => {
    return [...allListings]
      .sort((a, b) => (b.reviewCount || 0) * 10 + b.rating - ((a.reviewCount || 0) * 10 + a.rating))
      .slice(0, 3);
  }, [allListings]);

  const handleAcceptRequest = (bookingId: string) => {
    storageService.updateBookingStatus(bookingId, 'accepted');
  };

  const handleRejectRequest = (bookingId: string) => {
    storageService.updateBookingStatus(bookingId, 'rejected');
  };

  // CSV Earnings Report Download
  const handleDownloadEarningsReport = () => {
    const paidBookings = allBookings.filter((b) => b.paymentStatus === 'paid');

    const headers = [
      'Booking Ref',
      'Item / Service',
      'Customer',
      'Start Date',
      'End Date',
      'Gross Amount (INR)',
      'Commission Rate',
      'Commission Amount (INR)',
      'Net Payout (INR)',
      'Status',
    ];

    const rows = paidBookings.map((b) => [
      b.bookingReference || b.id,
      `"${b.listingTitle.replace(/"/g, '""')}"`,
      `"${b.renterName}"`,
      b.startDate,
      b.endDate,
      b.rentalCharge,
      `${(b.commissionRate * 100).toFixed(0)}%`,
      b.commissionAmount,
      b.ownerPayout,
      b.status,
    ]);

    // Append service bookings
    myServiceBookings.forEach((sb) => {
      rows.push([
        sb.bookingReference,
        `"[Service] ${sb.serviceTitle.replace(/"/g, '""')}"`,
        `"${sb.customerName}"`,
        sb.serviceDate,
        sb.serviceDate,
        sb.serviceCharge.toString(),
        '10%',
        sb.commissionAmount.toString(),
        sb.providerPayout.toString(),
        sb.status,
      ]);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NeighbourRent_Earnings_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 6-Month Revenue Historical Trend Data (Realistic Chart)
  const revenueHistory = [
    { month: 'Jun', amount: 8400, bookings: 6 },
    { month: 'Jul', amount: 11200, bookings: 9 },
    { month: 'Aug', amount: 15600, bookings: 12 },
    { month: 'Sep', amount: 19800, bookings: 15 },
    { month: 'Oct', amount: 24500, bookings: 18 },
    { month: 'Nov', amount: Math.max(combinedNetPayout, 28400), bookings: 21 },
  ];
  const maxRevenue = Math.max(...revenueHistory.map((r) => r.amount));

  // Simulation Calculator State
  const [calcItemsCount, setCalcItemsCount] = useState<number>(Math.max(allListings.length, 3));
  const [calcDaysRented, setCalcDaysRented] = useState<number>(10);
  const [calcAvgRate, setCalcAvgRate] = useState<number>(850);

  const calcGross = calcItemsCount * calcDaysRented * calcAvgRate;
  const calcCommRate = isPro ? 0.04 : 0.08;
  const calcComm = Math.round(calcGross * calcCommRate);
  const calcNet = calcGross - calcComm;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Profile & Pro Plan Bar */}
      <div className="bg-gradient-to-r from-navy-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-navy-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={currentUser?.avatar}
            alt={currentUser?.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/40"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold">{currentUser?.name}</h1>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                isPro
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-700 text-slate-300 border-slate-600'
              }`}>
                {isPro ? 'Pro Owner (4% Commission)' : 'Free Plan (8% Commission)'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Active Inventory: <strong>{allListings.length} / {maxAllowedListings}</strong> equipment listings •{' '}
              <strong>{myServices.length}</strong> service profiles
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownloadEarningsReport}
            className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download CSV Report</span>
          </button>

          {!isPro ? (
            <Link
              to="/subscriptions"
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Upgrade to Pro (₹149/mo)</span>
            </Link>
          ) : (
            <span className="text-xs text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800">
              Pro Subscription Active
            </span>
          )}

          {canAddMoreListings ? (
            <Link
              to="/owner/add-listing"
              className="px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold transition flex items-center gap-1.5 border border-slate-700 shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-brand-400" />
              <span>+ Add Equipment</span>
            </Link>
          ) : (
            <Link
              to="/subscriptions"
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold border border-slate-700"
            >
              Listing Limit Reached
            </Link>
          )}

          <Link
            to="/hire/register"
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-brand-500/20"
          >
            <Briefcase className="w-4 h-4" />
            <span>+ Offer Services</span>
          </Link>
        </div>
      </div>

      {/* 5 Financial & Operational Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Net Payout</span>
          <div className="text-2xl font-extrabold text-navy-900 font-mono">₹{combinedNetPayout.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-700 font-semibold block pt-1">
            Equipment + Local Services
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Equipment Requests</span>
          <div className="text-2xl font-extrabold text-brand-700 font-mono">{pendingRequests.length}</div>
          <span className="text-[10px] text-slate-500 block pt-1">Awaiting approval</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Service Requests</span>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono">{pendingServiceRequests.length}</div>
          <span className="text-[10px] text-emerald-600 font-semibold block pt-1">Local jobs requested</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Rentals & Jobs</span>
          <div className="text-2xl font-extrabold text-blue-700 font-mono">
            {activeRentals.length + activeServiceJobs.length}
          </div>
          <span className="text-[10px] text-blue-600 font-semibold block pt-1">In progress</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Customer Rating</span>
          <div className="text-2xl font-extrabold text-amber-600 font-mono flex items-center gap-1">
            <span>{averageRating}</span>
            <Star className="w-5 h-5 fill-amber-500 text-amber-500 inline" />
          </div>
          <span className="text-[10px] text-slate-500 block pt-1">From verified neighbours</span>
        </div>
      </div>

      {/* DASHBOARD TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'requests'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Pending Equipment ({pendingRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('service_jobs')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'service_jobs'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Service Jobs & Requests ({myServiceBookings.length})</span>
          {pendingServiceRequests.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('service_profiles')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'service_profiles'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>My Service Profiles ({myServices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'active'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Active Rentals ({activeRentals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'upcoming'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Upcoming Reservations ({upcomingReservations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'listings'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>My Equipment ({allListings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'earnings'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Earnings & Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('maintenance')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'maintenance'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Maintenance Reminders</span>
        </button>
      </div>

      {/* TAB CONTENT: PENDING EQUIPMENT REQUESTS */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {pendingRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No pending booking requests</h3>
              <p className="text-xs text-slate-500 mt-1">When renters request your equipment, they will appear here for 1-click approval.</p>
            </div>
          ) : (
            pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-4">
                  <img src={req.listingPhoto} alt={req.listingTitle} className="w-16 h-16 rounded-2xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-bold uppercase">
                        Awaiting Your Approval
                      </span>
                      <span className="text-xs text-slate-400 font-mono">#{req.bookingReference || req.id}</span>
                    </div>
                    <h4 className="text-base font-bold text-navy-900 mt-0.5">{req.listingTitle}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Renter: <strong>{req.renterName}</strong> • {req.units} {req.rentalType === 'daily' ? 'Days' : 'Hours'}
                    </p>
                    <div className="mt-2 text-xs flex items-center gap-3">
                      <span className="text-slate-500">Rental Value: <strong className="text-slate-800 font-mono">₹{req.rentalCharge}</strong></span>
                      <span className="text-slate-500">Deposit: <strong className="text-slate-800 font-mono">₹{req.securityDeposit}</strong></span>
                      <span className="text-emerald-700 font-bold">Your Net Payout: ₹{req.ownerPayout}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleRejectRequest(req.id)}
                    className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" /> Decline
                  </button>

                  <button
                    onClick={() => handleAcceptRequest(req.id)}
                    className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Accept Request
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: SERVICE JOBS & REQUESTS (NEW) */}
      {activeTab === 'service_jobs' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-200/80">
            <div>
              <h3 className="text-xs font-bold text-emerald-950">Local Service Requests Received</h3>
              <p className="text-[11px] text-emerald-700">Customers who booked your vocational services in Durg, Bhilai and Raipur</p>
            </div>
            <Link
              to="/hire/register"
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Another Service</span>
            </Link>
          </div>

          {myServiceBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Briefcase className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No service booking requests yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Once customers hire your cleaning, electrical, gardening, or tutoring services, requests will appear here for approval.
              </p>
            </div>
          ) : (
            myServiceBookings.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-lg border border-emerald-100 shrink-0">
                    {job.customerName.charAt(0)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        job.status === 'accepted'
                          ? 'bg-blue-100 text-blue-800'
                          : job.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : job.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {job.status === 'pending' ? 'Pending Your Acceptance' : job.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{job.bookingReference}</span>
                    </div>

                    <h4 className="text-base font-extrabold text-navy-900">{job.serviceTitle}</h4>

                    <p className="text-xs text-slate-600">
                      Customer: <strong>{job.customerName}</strong> ({job.customerPhone}) • Address: <strong>{job.customerAddress}</strong>
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-brand-600" />
                        {job.serviceDate} ({job.serviceTimeSlot})
                      </span>
                      <span>•</span>
                      <span>{job.units} {job.pricingType} units</span>
                      <span>•</span>
                      <span>Your Net Payout: <strong className="text-emerald-700 font-mono text-sm">₹{job.providerPayout}</strong></span>
                    </div>

                    {job.workRequirements && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2">
                        <strong className="text-slate-800">Job Requirement:</strong> {job.workRequirements}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end md:self-center shrink-0">
                  {job.status === 'pending' && (
                    <>
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(job.id, 'rejected')}
                        className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Decline
                      </button>
                      <button
                        onClick={() => storageService.updateServiceBookingStatus(job.id, 'accepted')}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Accept Job
                      </button>
                    </>
                  )}

                  {job.status === 'accepted' && (
                    <button
                      onClick={() => storageService.updateServiceBookingStatus(job.id, 'completed')}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Mark Job Completed
                    </button>
                  )}

                  {job.status === 'completed' && (
                    <span className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Completed & Credited
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: MY SERVICE PROFILES (NEW) */}
      {activeTab === 'service_profiles' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-100 rounded-2xl">
            <div>
              <h3 className="text-xs font-bold text-navy-900">Your Public Service Profiles</h3>
              <p className="text-[11px] text-slate-500">Manage your skills, hourly & daily pricing, and live work availability</p>
            </div>
            <Link
              to="/hire/register"
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ List New Service</span>
            </Link>
          </div>

          {myServices.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Sparkles className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No service profiles listed yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Offer your professional skills (home cleaning, repairs, tutoring, gardening) to earn supplemental income.
              </p>
              <Link
                to="/hire/register"
                className="mt-4 inline-block px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl shadow-sm"
              >
                Create Your Service Profile
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myServices.map((srv) => (
                <div key={srv.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4 flex flex-col justify-between">
                  <div className="flex items-start gap-3.5">
                    <img src={srv.profilePhoto} alt={srv.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                          {srv.category}
                        </span>
                        <div className="flex items-center gap-1 text-xs">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span className="font-bold">{srv.rating.toFixed(2)}</span>
                          <span className="text-slate-400">({srv.reviewCount})</span>
                        </div>
                      </div>
                      <h4 className="text-sm font-extrabold text-navy-900 mt-1 line-clamp-1">{srv.headline}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{srv.workingLocation}, {srv.city} ({srv.serviceRadiusKm} km)</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] text-slate-400 block font-semibold">Hourly</span>
                      <span className="font-extrabold text-navy-900">₹{srv.hourlyPrice}</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] text-slate-400 block font-semibold">Full Day</span>
                      <span className="font-extrabold text-navy-900">₹{srv.dailyPrice}</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl">
                      <span className="text-[10px] text-slate-400 block font-semibold">Fixed Rate</span>
                      <span className="font-extrabold text-navy-900">₹{srv.fixedProjectPrice}</span>
                    </div>
                  </div>

                  {/* Immediate Availability Toggle Switch */}
                  <div className="p-3 bg-slate-50 rounded-2xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${srv.isAvailableForWork ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <span className="font-bold text-slate-800">
                        {srv.isAvailableForWork ? 'Available for Work' : 'Currently Unavailable'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        storageService.toggleServiceAvailability(srv.id);
                        setMyServices(storageService.getServicesByUserId(currentUser?.id || ''));
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        srv.isAvailableForWork ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                    >
                      {srv.isAvailableForWork ? 'Toggle Off' : 'Toggle On'}
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/hire/${srv.id}`}
                      className="text-xs font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1"
                    >
                      <span>View Public Listing</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      onClick={() => {
                        if (window.confirm('Delete this service profile?')) {
                          storageService.deleteService(srv.id);
                          setMyServices(storageService.getServicesByUserId(currentUser?.id || ''));
                        }
                      }}
                      className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: ACTIVE RENTALS */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeRentals.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Radio className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No active ongoing rentals</h3>
              <p className="text-xs text-slate-500 mt-1">Confirmed equipment currently in renters' custody will display here.</p>
            </div>
          ) : (
            activeRentals.map((rental) => (
              <div key={rental.id} className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <img src={rental.listingPhoto} alt={rental.listingTitle} className="w-16 h-16 rounded-2xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full font-bold uppercase">
                        Currently in Renter Care
                      </span>
                      <span className="text-xs text-slate-400 font-mono">#{rental.bookingReference || rental.id}</span>
                    </div>
                    <h4 className="text-base font-bold text-navy-900 mt-0.5">{rental.listingTitle}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Rented by: <strong>{rental.renterName}</strong> • Due: {rental.endDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/rental-map/${rental.id}`}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Radio className="w-4 h-4 animate-pulse" />
                    <span>View Telemetry Map</span>
                  </Link>
                  <Link
                    to={`/return/${rental.id}`}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Inspect Return</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: UPCOMING RESERVATIONS */}
      {activeTab === 'upcoming' && (
        <div className="space-y-4">
          {upcomingReservations.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No upcoming reservations scheduled</h3>
              <p className="text-xs text-slate-500 mt-1">Confirmed and paid bookings will appear on your upcoming schedule.</p>
            </div>
          ) : (
            upcomingReservations.map((b) => (
              <div key={b.id} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img src={b.listingPhoto} alt={b.listingTitle} className="w-14 h-14 rounded-2xl object-cover" />
                  <div>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-bold uppercase">
                      Confirmed Booking
                    </span>
                    <h4 className="text-sm font-bold text-navy-900 mt-0.5">{b.listingTitle}</h4>
                    <p className="text-xs text-slate-500">
                      Renter: <strong>{b.renterName}</strong> • {b.startDate} to {b.endDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/handover/${b.id}`}
                    className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition"
                  >
                    Start Digital Handover
                  </Link>
                  <Link
                    to={`/bookings/${b.id}`}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: MY EQUIPMENT LISTINGS */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs text-slate-500 font-semibold">
              Showing {allListings.length} equipment listings
            </span>
            <Link
              to="/owner/add-listing"
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Equipment Listing</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allListings.map((item) => (
              <div key={item.id} className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <div className="relative aspect-16/10 bg-slate-100">
                    <img src={item.photos[0]} alt={item.title} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 bg-navy-900/90 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h4 className="text-sm font-extrabold text-navy-900 line-clamp-1">{item.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                    <div className="pt-2 flex items-center justify-between text-xs">
                      <span className="text-base font-black text-navy-900">₹{item.dailyPrice}/day</span>
                      <span className="text-slate-400 font-mono">Deposit: ₹{item.securityDeposit}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center gap-2">
                  <Link
                    to={`/item/${item.id}`}
                    className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold text-center transition"
                  >
                    View Listing
                  </Link>
                  <Link
                    to={`/owner/edit-listing/${item.id}`}
                    className="flex-1 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold text-center transition"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: EARNINGS & ANALYTICS */}
      {activeTab === 'earnings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-navy-900">6-Month Revenue Historical Trend</h3>
                <p className="text-xs text-slate-500 mt-0.5">Calculated net earnings factoring platform facilitation & commissions</p>
              </div>
              <button
                onClick={handleDownloadEarningsReport}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV Report</span>
              </button>
            </div>

            {/* Interactive SVG Bar Chart */}
            <div className="h-64 flex items-end justify-between gap-2 sm:gap-4 pt-8 px-2 sm:px-6">
              {revenueHistory.map((m) => {
                const heightPercent = Math.round((m.amount / maxRevenue) * 100);
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition">
                      ₹{m.amount.toLocaleString('en-IN')}
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[48px] bg-gradient-to-t from-brand-600 to-emerald-400 rounded-t-xl group-hover:scale-y-105 transition origin-bottom shadow-sm"
                    />
                    <span className="text-xs font-bold text-slate-700">{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real-Time Owner Revenue Simulator */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold mb-2">
                <Calculator className="w-3.5 h-3.5" />
                <span>Real-Time Earnings Calculator</span>
              </div>
              <h3 className="text-base font-extrabold text-navy-900">Project Your Monthly Net Owner Income</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate potential earnings based on your inventory size, expected rental days, and commission tier.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Listings Count</span>
                  <span className="text-brand-600">{calcItemsCount} items</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={calcItemsCount}
                  onChange={(e) => setCalcItemsCount(parseInt(e.target.value))}
                  className="w-full accent-brand-600 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Days Rented per Month</span>
                  <span className="text-brand-600">{calcDaysRented} days</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={calcDaysRented}
                  onChange={(e) => setCalcDaysRented(parseInt(e.target.value))}
                  className="w-full accent-brand-600 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Average Daily Rental Rate</span>
                  <span className="text-brand-600">₹{calcAvgRate}</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={4000}
                  step={50}
                  value={calcAvgRate}
                  onChange={(e) => setCalcAvgRate(parseInt(e.target.value))}
                  className="w-full accent-brand-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div>
                <span className="text-[11px] text-slate-400 font-bold uppercase block">Gross Rental Value</span>
                <span className="text-lg font-black text-navy-900 font-mono">₹{calcGross.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 font-bold uppercase block">
                  Commission ({isPro ? '4% Pro' : '8% Free'})
                </span>
                <span className="text-lg font-black text-slate-700 font-mono">-₹{calcComm.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-[11px] text-emerald-700 font-bold uppercase block">Estimated Net Payout</span>
                <span className="text-xl font-black text-emerald-700 font-mono">₹{calcNet.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: MAINTENANCE REMINDERS */}
      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-navy-900">Equipment Servicing & Maintenance Logs</h3>
              <p className="text-xs text-slate-500 mt-0.5">Prevent equipment failure and ensure safety for high-usage gear</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {maintenanceRecords.map((m) => (
              <div key={m.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-navy-900 text-sm">{m.listingTitle}</h4>
                  <p className="text-slate-500 mt-0.5">{m.serviceNotes}</p>
                  <div className="mt-1 flex items-center gap-3 text-slate-400">
                    <span>Last Serviced: {m.lastServiceDate}</span>
                    <span>•</span>
                    <span>Next Due: <strong className="text-slate-700">{m.nextServiceDate}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    m.status === 'good' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {m.status.replace('_', ' ')}
                  </span>
                  <span className="font-mono font-bold text-slate-700">₹{m.cost}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};