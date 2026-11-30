import React from 'react';
import { Shield, Lock, CheckCircle2, AlertTriangle, Eye, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      <div className="space-y-2 pb-6 border-b border-slate-200">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Trust & Transparency</span>
        <h1 className="text-3xl font-extrabold text-navy-900">Privacy & Rental Location Policy</h1>
        <p className="text-xs text-slate-500">Effective Date: November 2026 • Governed by Indian Data Protection Principles</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">1. Purpose-Specific Data Collection</h2>
          <p>
            NeighbourRent collects personal information strictly required to facilitate verified peer-to-peer equipment rentals, execute digital rental agreements, process simulated security deposit escrows, and coordinate physical handover and return.
          </p>
        </section>

        <section className="space-y-3 p-5 rounded-2xl bg-brand-50/60 border border-brand-200 text-xs">
          <h2 className="text-sm font-bold text-brand-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-600" /> 2. Consent-Based Rental Location Telemetry (Section 8 Standard)
          </h2>
          <p>
            To protect high-value equipment without invading renter privacy, NeighbourRent provides an explicit, transparent location-sharing system operating under these strict technical rules:
          </p>
          <ul className="space-y-2 list-disc pl-5">
            <li><strong>Affirmative Purpose-Specific Consent:</strong> Geolocation coordinates are only accessed after explicit confirmation by the renter during handover.</li>
            <li><strong>Foreground-Only Tracking:</strong> The browser geolocation API is queried strictly while the application is active in the user foreground. No hidden background browser tracking is conducted.</li>
            <li><strong>Strict Termination Upon Return:</strong> The exact moment equipment return is confirmed by the owner, location session sharing terminates permanently.</li>
            <li><strong>Revocation At Will:</strong> The renter may toggle off location permissions at any time from their dashboard. The owner is notified that updates have been paused.</li>
            <li><strong>Non-Sale of Location Data:</strong> Location coordinates are never sold, shared with third-party advertisers, or used for behavioral profiling.</li>
            <li><strong>Data Retention & Deletion:</strong> Historical coordinates associated with completed rentals are expunged from primary active logs within 30 days.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">3. Protection of Financial Credentials</h2>
          <p>
            In production integrations, NeighbourRent connects exclusively to RBI-authorized payment aggregators and escrow arrangements. We do not store sensitive payment card numbers, CVVs, or UPI PINs on platform servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">4. Photographic Condition Records</h2>
          <p>
            Photographs taken during physical handover and return inspection are securely stored and mapped exclusively to the relevant booking reference ID. They are accessible only to the contracting renter, the owner, and platform administrators adjudicating a dispute.
          </p>
        </section>
      </div>
    </div>
  );
};
