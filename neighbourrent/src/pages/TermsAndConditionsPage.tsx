import React from 'react';
import { ShieldCheck, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const TermsAndConditionsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      <div className="space-y-2 pb-6 border-b border-slate-200">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">Platform Governance</span>
        <h1 className="text-3xl font-extrabold text-navy-900">Rental Terms & Conditions</h1>
        <p className="text-xs text-slate-500">Last Updated: November 2026 • NeighbourRent Marketplace Terms</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">1. Nature of the Peer-to-Peer Marketplace</h2>
          <p>
            NeighbourRent is an online marketplace technology platform connecting independent equipment owners with renters. NeighbourRent does not take title to listed equipment and acts as a facilitator providing discovery, digital rental agreements, simulated payment escrows, handover inspection logging, and dispute mediation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">2. Prohibited Equipment Categories</h2>
          <p>
            Users are strictly prohibited from listing, requesting, or exchanging any of the following items:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Firearms, weapons, ammunition, knives, or tactical military equipment.</li>
            <li>Explosives, fireworks, industrial hazardous chemicals, or inflammable gases.</li>
            <li>Prescription pharmaceuticals, medical life-support systems, or regulated biologics.</li>
            <li>Stolen goods, counterfeit items, or items without verifiable legal ownership.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">3. Security Deposit Escrow & Return Covenants</h2>
          <p>
            The refundable security deposit is established by the owner to protect against agreed damage, missing accessories, or unreturned items. 100% of the deposit is refunded to the bailee upon mutual sign-off of the return inspection checklist.
          </p>
          <p>
            Under no circumstances may an equipment owner unilaterally confiscate a deposit without submitting photographic evidence through the platform's formal dispute resolution channel.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">4. Anti-Disintermediation & Platform Protection Value</h2>
          <p>
            Transactions conducted outside the NeighbourRent platform immediately forfeit all platform deposit escrows, automated digital agreements, identity verification warranties, and administrative arbitration. Users attempting to bypass the platform assume all financial, legal, and property risks privately.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-navy-900">5. Limitation of Liability & Demonstration Notice</h2>
          <p>
            This application is constructed for college startup demonstrations and competitions. All simulated transactions, mock payment gateways, and demonstration digital agreements require formal legal and financial partner integrations before full commercial launch.
          </p>
        </section>
      </div>
    </div>
  );
};
