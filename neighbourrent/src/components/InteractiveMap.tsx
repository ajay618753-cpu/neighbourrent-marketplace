import React, { useState } from 'react';
import { MapPin, Navigation, Shield, AlertTriangle, RefreshCw, Radio, Clock, Eye, Layers } from 'lucide-react';
import { LocationService } from '../services/locationService';

interface InteractiveMapProps {
  lat: number;
  lng: number;
  title: string;
  address: string;
  accuracy?: number;
  lastUpdated?: string;
  isSimulated?: boolean;
  isTrackingActive?: boolean;
  consentGranted?: boolean;
  onRefreshLocation?: () => void;
  expectedReturn?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  lat,
  lng,
  title,
  address,
  accuracy = 15,
  lastUpdated = new Date().toISOString(),
  isSimulated = true,
  isTrackingActive = true,
  consentGranted = true,
  onRefreshLocation,
  expectedReturn,
}) => {
  const [mapType, setMapType] = useState<'street' | 'satellite'>('street');
  const [zoomLevel, setZoomLevel] = useState(15);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isStale = LocationService.isStale(lastUpdated);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (onRefreshLocation) {
      await onRefreshLocation();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Convert coords to percentage offset inside map container for visual illustration
  // Centered around Bhilai (21.1938, 81.3509)
  const normX = Math.min(Math.max(50 + (lng - 81.3509) * 300, 15), 85);
  const normY = Math.min(Math.max(50 - (lat - 21.1938) * 300, 15), 85);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Top Map Control Bar */}
      <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl ${isTrackingActive && consentGranted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
            <Radio className={`w-4 h-4 ${isTrackingActive && consentGranted ? 'animate-pulse text-emerald-400' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white truncate max-w-xs">{title}</h3>
              {isSimulated && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                  Demo Simulated GPS
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" /> Last Ping:{' '}
              <span className="text-slate-200 font-medium">
                {new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMapType(mapType === 'street' ? 'satellite' : 'street')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1 transition"
          >
            <Layers className="w-3.5 h-3.5 text-brand-400" />
            <span className="capitalize">{mapType}</span>
          </button>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-xs text-white font-bold flex items-center gap-1.5 transition disabled:opacity-50"
            title="Request Foreground Location Update"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Update Fix</span>
          </button>
        </div>
      </div>

      {/* Main Map Canvas Display */}
      <div className="relative w-full h-80 sm:h-96 bg-slate-100 overflow-hidden select-none">
        {/* Render Map Background (Street grid or Satellite simulated imagery) */}
        {mapType === 'street' ? (
          <div className="absolute inset-0 bg-[#e5e3df] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
            {/* Simulated Road network */}
            <svg className="w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
              <line x1="0" y1="50" x2="100%" y2="80" stroke="#ffffff" strokeWidth="18" />
              <line x1="0" y1="50" x2="100%" y2="80" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 6" />

              <line x1="20%" y1="0" x2="40%" y2="100%" stroke="#ffffff" strokeWidth="12" />
              <line x1="60%" y1="0" x2="55%" y2="100%" stroke="#ffffff" strokeWidth="14" />
              <line x1="0" y1="65%" x2="100%" y2="40%" stroke="#ffffff" strokeWidth="16" />

              {/* Highway NH-53 label */}
              <rect x="35%" y="62%" width="80" height="20" rx="4" fill="#3b82f6" />
              <text x="36%" y="66%" fill="white" fontSize="10" fontWeight="bold">NH-53 Bypass</text>

              {/* Park green patches */}
              <rect x="10%" y="15%" width="90" height="70" rx="8" fill="#d1fae5" />
              <text x="14%" y="30%" fill="#065f46" fontSize="10" fontWeight="600">Civic Park</text>

              <rect x="70%" y="30%" width="120" height="90" rx="8" fill="#d1fae5" />
              <text x="73%" y="45%" fill="#065f46" fontSize="10" fontWeight="600">Sector Lake Area</text>
            </svg>
          </div>
        ) : (
          <div className="absolute inset-0 bg-slate-900 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]">
            {/* Satellite mock overlay */}
            <div className="absolute inset-0 opacity-70 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-navy-950" />
          </div>
        )}

        {/* Geofence & Location Marker Pin */}
        {consentGranted && isTrackingActive ? (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out z-20 cursor-pointer"
            style={{ left: `${normX}%`, top: `${normY}%` }}
          >
            {/* Accuracy Radius Circle */}
            <div className="w-28 h-28 -ml-9 -mt-9 rounded-full bg-brand-500/20 border border-brand-500/40 animate-pulse pointer-events-none" />

            {/* Core Pin */}
            <div className="relative z-30">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 text-white flex items-center justify-center shadow-xl border-2 border-white map-location-pulse">
                <Navigation className="w-5 h-5 text-white" />
              </div>
              <div className="w-2 h-2 rounded-full bg-slate-900 mx-auto -mt-1" />
            </div>

            {/* Popup tooltip on pin */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2.5 bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-2xl border border-slate-700 pointer-events-none text-center">
              <p className="text-[11px] font-bold text-brand-300 truncate">{title}</p>
              <p className="text-[10px] text-slate-300 leading-tight mt-0.5">{address}</p>
              <div className="mt-1 pt-1 border-t border-slate-800 flex items-center justify-between text-[9px] text-slate-400">
                <span>Accuracy: ±{accuracy}m</span>
                <span className="text-emerald-400 font-semibold">Active Rental</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-6 text-center z-30">
            <div className="max-w-sm p-6 bg-white rounded-2xl shadow-xl">
              <Shield className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">Location Sharing Paused / Revoked</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                The renter has currently paused or not enabled foreground location sharing. No private location data is being collected.
              </p>
            </div>
          </div>
        )}

        {/* Map Legend Overlay */}
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200 text-xs z-30 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
            <span className="font-semibold text-slate-800">Latest Ping Fix</span>
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            {lat.toFixed(4)}° N, {lng.toFixed(4)}° E (±{accuracy}m)
          </p>
        </div>

        {/* Map Zoom Controls */}
        <div className="absolute bottom-3 right-3 flex flex-col bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden z-30">
          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 1, 18))}
            className="w-8 h-8 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 border-b border-slate-100 text-sm"
          >
            +
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 1, 10))}
            className="w-8 h-8 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 text-sm"
          >
            -
          </button>
        </div>
      </div>

      {/* Bottom Status Information Banner */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <span className="text-slate-400 block text-[11px] font-medium">Approximate Locality</span>
          <span className="font-semibold text-slate-800 truncate block mt-0.5">{address}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] font-medium">Consent & Policy Status</span>
          <span className={`inline-flex items-center gap-1 font-semibold mt-0.5 ${consentGranted ? 'text-emerald-700' : 'text-slate-500'}`}>
            <Shield className="w-3.5 h-3.5" />
            {consentGranted ? 'Explicit Consent Active' : 'Consent Withdrawn'}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] font-medium">Expected Return Due</span>
          <span className="font-semibold text-slate-800 block mt-0.5">
            {expectedReturn ? new Date(expectedReturn).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Pending Confirmation'}
          </span>
        </div>
      </div>

      {/* Privacy Notice Disclaimer Box */}
      <div className="p-3 bg-brand-50/60 border-t border-brand-100/80 text-[11px] text-brand-900 flex items-start gap-2">
        <Shield className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Privacy Safeguard:</strong> Location updates are collected on an explicit, foreground-consent basis only while the equipment is on an active rental. When the return inspection is completed, location sharing ends automatically. Phone GPS represents phone proximity and does not constitute guaranteed hardware telemetry.
        </p>
      </div>
    </div>
  );
};
