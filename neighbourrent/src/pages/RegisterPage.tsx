import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { UserRole } from '../types';
import { INDIAN_CITIES } from '../services/mockData';
import { Layers, ShieldCheck, ArrowRight, Check, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bhilai');
  const [locality, setLocality] = useState('Sector 6');
  const [role, setRole] = useState<UserRole>('renter');
  const [isAdult, setIsAdult] = useState(true);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      alert('Please fill out all required fields.');
      return;
    }
    if (!isAdult) {
      alert('You must confirm that you are at least 18 years old to participate in equipment rentals.');
      return;
    }

    register({
      name,
      email,
      phone,
      city,
      locality,
      role,
    });

    if (role === 'owner') {
      navigate('/owner');
    } else {
      navigate('/renter');
    }
  };

  const handleQuickFill = () => {
    setName('Sneha Agrawal');
    setEmail('sneha.agrawal@demo.com');
    setPhone('+91 97521 88410');
    setCity('Durg');
    setLocality('Padmanabhpur');
    setRole('owner');
    setIsAdult(true);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-navy-900">
              Neighbour<span className="text-brand-600">Rent</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold text-navy-900">Join the Hyperlocal Rental Community</h2>
          <p className="text-xs text-slate-500">Rent or list equipment near your doorstep in Chhattisgarh</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-800">Account Details</span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[11px] font-bold text-brand-600 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Quick Demo Fill
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Role Preference */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Primary Intention</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('renter')}
                  className={`p-3 rounded-2xl border text-left transition ${
                    role === 'renter'
                      ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 block">I want to Rent</span>
                  <span className="text-[10px] text-slate-500">Access equipment affordably</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('owner')}
                  className={`p-3 rounded-2xl border text-left transition ${
                    role === 'owner'
                      ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 block">I want to List Equipment</span>
                  <span className="text-[10px] text-slate-500">Earn monthly from idle items</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                * Note: Every account supports both renting and listing equipment with 1-click view switching.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Legal Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone (+91)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98271 00000"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    const c = INDIAN_CITIES.find((cityItem) => cityItem.name === e.target.value);
                    if (c && c.localities.length > 0) setLocality(c.localities[0]);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}, {c.state}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Locality</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Sector 6 / Civil Lines"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Age Verification */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={isAdult}
                  onChange={(e) => setIsAdult(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 accent-brand-600 mt-0.5 shrink-0"
                />
                <span className="leading-tight">
                  I confirm that I am at least 18 years of age and agree to the platform's rental terms, refundable deposit rules, and inspection guidelines.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2"
            >
              <span>Complete Registration</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:underline">
              Log in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
