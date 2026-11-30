import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import {
  FileText,
  Printer,
  Download,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Layers,
} from 'lucide-react';

export const DigitalRentalAgreementPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const agreement = storageService.getAgreementByBookingId(bookingId || '');
  const booking = storageService.getBookingById(bookingId || '');

  if (!agreement || !booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold">Agreement Record Not Found</h2>
        <Link to="/renter" className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Action Bar (Hidden during print) */}
      <div className="no-print flex items-center justify-between pb-4 border-b border-slate-200">
        <Link to={`/bookings/${booking.id}`} className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-navy-900">
          <ArrowLeft className="w-4 h-4" /> Back to Booking
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-slate-800 transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4 text-brand-400" />
            <span>Print / Save PDF Agreement</span>
          </button>
        </div>
      </div>

      {/* Main Printable Legal Document Container */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-lg space-y-8 text-slate-800 font-sans print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-navy-900 text-white flex items-center justify-center font-bold">
                NR
              </div>
              <span className="text-xl font-extrabold tracking-tight text-navy-900">
                Neighbour<span className="text-brand-600">Rent</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">
              Hyperlocal Equipment Rental Agreement • Chhattisgarh Hub
            </p>
          </div>

          <div className="sm:text-right text-xs">
            <span className="text-slate-400 block font-bold text-[10px] uppercase">Agreement Reference</span>
            <span className="text-base font-extrabold font-mono text-navy-900">{agreement.agreementNumber}</span>
            <span className="text-slate-500 block text-[11px]">Booking ID: #{booking.id.toUpperCase()}</span>
          </div>
        </div>

        {/* 1. Contracting Parties */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Equipment Owner (Bailor)</span>
            <p className="text-sm font-bold text-navy-900">{agreement.ownerName}</p>
            <p className="text-slate-600 mt-0.5">Phone: {agreement.ownerPhone}</p>
            <p className="text-slate-600">Location: {booking.pickupAddressApprox}, Chhattisgarh</p>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Equipment Renter (Bailee)</span>
            <p className="text-sm font-bold text-navy-900">{agreement.renterName}</p>
            <p className="text-slate-600 mt-0.5">Phone: {agreement.renterPhone}</p>
            <p className="text-slate-600">Status: Verified Age 18+ Platform User</p>
          </div>
        </div>

        {/* 2. Equipment Specifications & Condition */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 pb-1 border-b border-slate-200">
            1. Equipment Description & Initial Condition
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Item Name / Model:</span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block">{agreement.equipmentTitle}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Condition Record at Handover:</span>
              <span className="font-semibold text-slate-800 mt-0.5 block">{agreement.equipmentCondition}</span>
            </div>
          </div>
          <div>
            <span className="text-slate-500 text-xs block">Included Accessories:</span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {agreement.accessories.map((acc, i) => (
                <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                  {acc}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Duration & Financial Terms */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 pb-1 border-b border-slate-200">
            2. Rental Period & Commercial Charges
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Rental Commencement:</span>
              <span className="font-bold text-slate-800 mt-0.5 block">
                {new Date(agreement.startDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Scheduled Return:</span>
              <span className="font-bold text-slate-800 mt-0.5 block">
                {new Date(agreement.endDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Rental Fee:</span>
              <span className="font-bold font-mono text-slate-800 mt-0.5 block">₹{agreement.rentalCharge}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Refundable Security Deposit:</span>
              <span className="font-bold font-mono text-emerald-800 mt-0.5 block">₹{agreement.depositAmount}</span>
            </div>
          </div>
        </div>

        {/* 4. Terms, Return & Dispute Covenants */}
        <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 pb-1 border-b border-slate-200">
            3. Standard Rental Covenants & Deposit Protections
          </h3>
          <p>
            <strong>A. Duty of Reasonable Care:</strong> The Renter agrees to exercise reasonable caution and use the equipment solely for permitted household, recreational, or professional purposes. Under no circumstances may the equipment be sub-leased or transferred to third parties.
          </p>
          <p>
            <strong>B. Return Inspection & 100% Deposit Refund:</strong> The equipment must be returned on or before the scheduled return timestamp in substantially the same clean condition as recorded at handover. Upon mutual completion of the return checklist by Bailor and Bailee, 100% of the security deposit shall be released.
          </p>
          <p>
            <strong>C. Photographic Evidence Requirement for Deductions:</strong> No unilateral deductions may be made by the Owner. In the event of alleged damage or missing accessories, the claim must be submitted through the NeighbourRent Dispute Arbitration Center backed by handover and return comparative photographs.
          </p>
          <p>
            <strong>D. Consent-Based Foreground Location Telemetry:</strong> Renter consents to foreground location sharing for the duration of active equipment custody. Sharing automatically ceases upon verified return.
          </p>
        </div>

        {/* 5. Execution Signatures */}
        <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">Owner Electronic Affirmation</span>
            <p className="font-bold text-slate-800">{agreement.ownerName}</p>
            <span className="text-[10px] text-emerald-700 font-semibold block flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Digitally Authenticated on Platform
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 text-[10px] font-bold uppercase block">Renter Electronic Affirmation</span>
            <p className="font-bold text-slate-800">{agreement.renterName}</p>
            <span className="text-[10px] text-emerald-700 font-semibold block flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Digitally Authenticated on Platform
            </span>
          </div>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
          <strong>Academic & Demonstration Notice:</strong> This digital rental agreement is an illustrative contract template generated by the NeighbourRent BCA project platform. In a commercial production environment, electronic agreements must undergo comprehensive legal vetting under the Indian Information Technology Act, 2000 and the Indian Contract Act, 1872. Clicking platform buttons represents internal consent logging rather than an automated CCA-licensed digital signature certificate.
        </div>
      </div>
    </div>
  );
};
