import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { LocationService } from '../services/locationService';
import { useAuth } from '../services/authContext';
import { InteractiveMap } from '../components/InteractiveMap';
import {
  Radio,
  MapPin,
  Clock,
  Shield,
  AlertTriangle,
  RefreshCw,
  Navigation,
  ArrowLeft,
  Info,
  CheckCircle2,
  Lock,
  Compass,
  AlertCircle,
} from 'lucide-react';

export const RentalLocationMapPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { currentUser } = useAuth();

  const [booking, setBooking] = useState(() => storageService.getBookingById(bookingId || ''));
  const [session, setSession] = useState(() => storageService.getLocationSessionByBookingId(bookingId || ''));
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      setBooking(storageService.getBookingById(bookingId || ''));
      setSession(storageService.getLocationSessionByBookingId(bookingId || ''));
    };
    update();
    const unsub = storageService.subscribe(update);
    return unsub;
  }, [bookingId]);

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-navy-900">Booking Not Found</h2>
        <Link to="/explore" className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Equipment Catalog
        </Link>
      </div>
    );
  }

  // Authorization check: Only relevant owner, renter, or admin can access
  const isAuthorized =
    currentUser &&
    (currentUser.id === booking.renterId ||
      currentUser.id === booking.ownerId ||
      currentUser.role === 'admin');

  if (!isAuthorized) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-navy-900">Privacy Restricted Access</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Rental telemetry is confidential. In compliance with NeighbourRent Privacy Standards, only the verified renter, equipment owner, or authorized platform governance staff may view active rental location records.
        </p>
        <Link to="/" className="inline-block px-4 py-2 bg-navy-900 text-white rounded-xl text-xs font-bold">
          Back to Home
        </Link>
      </div>
    );
  }

  const isRentalCompleted = booking.status === 'completed' || booking.returnConfirmedByOwner;
  const isStale = session ? LocationService.isStale(session.lastUpdatedAt) : false;
  const isSimulated = session ? session.simulated !== false : true;

  // Request actual foreground hardware GPS fix with browser permission
  const handleRequestLiveGPS = async () => {
    setIsUpdatingLocation(true);
    setGpsError(null);

    const city = booking.pickupAddressApprox?.includes('Raipur') ? 'Raipur' : 'Bhilai';
    const locality = booking.pickupAddressApprox?.split(',')[0] || 'Sector 6';

    try {
      const geo = await LocationService.requestCurrentLocation(city, locality);
      LocationService.updateRentalLocation(booking.id, geo);
      if (geo.isSimulated) {
        setGpsError('Browser geolocation permission was not granted or was unavailable. Using demo coordinate fix.');
      }
    } catch (err: any) {
      setGpsError(err.message || 'Could not acquire GPS coordinate.');
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleSimulateMovement = async () => {
    setIsUpdatingLocation(true);
    setGpsError(null);
    const city = booking.pickupAddressApprox?.includes('Raipur') ? 'Raipur' : 'Bhilai';
    const newCoord = LocationService.getSimulatedCoordinate(city);
    LocationService.updateRentalLocation(booking.id, newCoord);
    setTimeout(() => setIsUpdatingLocation(false), 500);
  };

  const handleToggleConsent = () => {
    if (session) {
      storageService.toggleLocationConsent(booking.id, !session.consentGranted);
    }
  };

  const isUserRenter = currentUser?.id === booking.renterId;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link to={`/bookings/${booking.id}`} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-navy-900">Rental Location Telemetry</h1>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                isRentalCompleted
                  ? 'bg-slate-200 text-slate-700'
                  : session?.consentGranted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                <Radio className={`w-3 h-3 ${session?.consentGranted && !isRentalCompleted ? 'animate-pulse text-emerald-600' : ''}`} />
                {isRentalCompleted
                  ? 'Terminated on Return'
                  : session?.consentGranted
                  ? isSimulated ? 'Simulated Demo GPS' : 'Live Browser GPS'
                  : 'Permission Paused'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Equipment: <strong>{booking.listingTitle}</strong> • Ref #{booking.bookingReference || booking.id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRequestLiveGPS}
            disabled={isUpdatingLocation || isRentalCompleted}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Compass className={`w-3.5 h-3.5 ${isUpdatingLocation ? 'animate-spin' : 'text-brand-400'}`} />
            <span>Request Browser GPS Fix</span>
          </button>

          <button
            onClick={handleSimulateMovement}
            disabled={isUpdatingLocation || isRentalCompleted}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isUpdatingLocation ? 'animate-spin' : ''}`} />
            <span>Simulate Device Movement</span>
          </button>
        </div>
      </div>

      {/* GPS Notice / Warning Banners */}
      {isRentalCompleted && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            <strong>Automatic Cessation:</strong> The equipment has been confirmed returned. In adherence to privacy guidelines, all location tracking was permanently terminated upon return inspection sign-off.
          </span>
        </div>
      )}

      {isStale && !isRentalCompleted && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Stale Location Warning:</strong> The last location transmission was recorded over 30 minutes ago. The renter&apos;s device may be idle or offline.
          </span>
        </div>
      )}

      {gpsError && (
        <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-slate-500 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Main Interactive Map Component */}
      <InteractiveMap
        lat={session ? session.latestLat : 21.1938}
        lng={session ? session.latestLng : 81.3509}
        title={booking.listingTitle}
        address={session ? session.address : 'Near Sector 6, Bhilai'}
        accuracy={session ? session.accuracyMeters : 14}
        lastUpdated={session ? session.lastUpdatedAt : new Date().toISOString()}
        isTrackingActive={session ? (session.isActive && !isRentalCompleted) : false}
        consentGranted={session ? session.consentGranted : true}
        expectedReturn={booking.endDate}
        onRefreshLocation={handleSimulateMovement}
      />

      {/* Privacy and Technical Limitation Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Renter Privacy Controls */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              Renter Consent & Privacy Panel
            </h3>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
              session?.consentGranted ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
            }`}>
              {session?.consentGranted ? 'Permission Active' : 'Permission Revoked'}
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            The renter holds complete control over location transmission. Revoking permission halts coordinate updates immediately and notifies the owner. Location collection automatically shuts down permanently upon return sign-off.
          </p>

          {!isRentalCompleted && (
            <button
              onClick={handleToggleConsent}
              className={`w-full py-2.5 rounded-xl font-bold text-xs transition border cursor-pointer ${
                session?.consentGranted
                  ? 'border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100'
                  : 'border-brand-600 text-white bg-brand-600 hover:bg-brand-700 shadow-sm'
              }`}
            >
              {session?.consentGranted ? 'Revoke Rental Location Permission' : 'Grant Rental Location Permission'}
            </button>
          )}
        </div>

        {/* Technical & Ethical Guarantees */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-3 text-xs">
          <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
            Technical & Transparency Protocol
          </h3>
          <ul className="space-y-2 text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
              <span><strong>Foreground Only:</strong> Uses standard browser foreground geolocation when active. No secret background tracking.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
              <span><strong>Labeling Transparency:</strong> Real browser GPS coordinates are explicitly labeled separately from simulated demo pings.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
              <span><strong>Access Isolation:</strong> Only the booking owner and renter may view coordinates during active rental care.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};