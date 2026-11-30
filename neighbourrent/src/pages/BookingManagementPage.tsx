import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { Booking, BookingStatus } from '../types';
import { CalendarCheck, Clock, MapPin, ArrowRight, Filter, Search } from 'lucide-react';

export const BookingManagementPage: React.FC = () => {
  const { currentUser, isOwner } = useAuth();
  const [filterType, setFilterType] = useState<'all' | 'pending' | 'active' | 'completed' | 'disputed'>('all');
  const [rolePerspective, setRolePerspective] = useState<'all' | 'as_renter' | 'as_owner'>('all');

  const allBookings = storageService.getBookings().filter((b) => {
    if (rolePerspective === 'as_renter') return b.renterId === currentUser?.id;
    if (rolePerspective === 'as_owner') return b.ownerId === currentUser?.id;
    return b.renterId === currentUser?.id || b.ownerId === currentUser?.id;
  });

  const filtered = allBookings.filter((b) => {
    if (filterType === 'all') return true;
    if (filterType === 'pending') return b.status === 'pending' || b.status === 'accepted' || b.status === 'payment_pending';
    if (filterType === 'active') return b.status === 'confirmed' || b.status === 'active' || b.status === 'inspection_pending';
    if (filterType === 'completed') return b.status === 'completed';
    if (filterType === 'disputed') return b.status === 'disputed' || b.status === 'cancelled';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Booking Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage both outgoing rental orders and incoming owner requests</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={rolePerspective}
            onChange={(e) => setRolePerspective(e.target.value as any)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
          >
            <option value="all">All Bookings</option>
            <option value="as_renter">Orders as Renter</option>
            <option value="as_owner">Requests as Owner</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['all', 'pending', 'active', 'completed', 'disputed'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterType(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition ${
              filterType === tab
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
            <h3 className="text-sm font-bold text-slate-800">No bookings found for this filter</h3>
            <p className="text-xs text-slate-500 mt-1">Try switching to All Bookings or browse the catalog.</p>
          </div>
        ) : (
          filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="flex items-center gap-4">
                <img src={b.listingPhoto} alt={b.listingTitle} className="w-16 h-16 rounded-2xl object-cover" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-full uppercase">
                      {b.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">#{b.id}</span>
                  </div>
                  <h4 className="text-sm font-bold text-navy-900 mt-1">{b.listingTitle}</h4>
                  <p className="text-xs text-slate-500">
                    Renter: <strong>{b.renterName}</strong> • Owner: <strong>{b.ownerName}</strong>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Rental: ₹{b.rentalCharge} • Deposit: ₹{b.securityDeposit} • Total: ₹{b.totalAmount}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to={`/bookings/${b.id}`}
                  className="px-4 py-2 bg-navy-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  <span>Open Booking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
