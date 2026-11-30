import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { Layers, ShieldCheck, Sparkles, User, ArrowRight, Check } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, switchDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('demo123');

  const from = (location.state as any)?.from?.pathname || '/';

  const handleStandardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      alert('Please enter an email address.');
      return;
    }
    const success = login(email);
    if (success) {
      navigate(from, { replace: true });
    } else {
      alert('User not found. You can use any of the 1-click Demo Personas below!');
    }
  };

  const handleDemoSelect = (persona: 'renter' | 'owner_pro' | 'owner_free' | 'admin') => {
    switchDemoUser(persona);
    if (persona === 'admin') {
      navigate('/admin');
    } else if (persona.startsWith('owner')) {
      navigate('/owner');
    } else {
      navigate('/renter');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-navy-900">
              Neighbour<span className="text-brand-600">Rent</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold text-navy-900">Welcome Back</h2>
          <p className="text-xs text-slate-500">Log in to manage bookings, equipment inventory, and deposits</p>
        </div>

        {/* 1-Click Fast Evaluator Personas (Highlight for College Competition) */}
        <div className="bg-gradient-to-br from-brand-50 via-white to-slate-50 p-5 rounded-3xl border border-brand-200/80 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-900">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Instant Demo Logins (No Password Required):</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoSelect('renter')}
              className="p-3 rounded-2xl bg-white hover:bg-brand-50 border border-slate-200 text-left transition hover:border-brand-500 shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-900">Priya Sharma</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">Renter</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Bhilai • Active rental & deposit</p>
            </button>

            <button
              type="button"
              onClick={() => handleDemoSelect('owner_pro')}
              className="p-3 rounded-2xl bg-white hover:bg-brand-50 border border-slate-200 text-left transition hover:border-brand-500 shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-900">Rajesh Patel</span>
                <span className="text-[10px] bg-brand-100 text-brand-800 px-1.5 py-0.5 rounded font-bold">Pro Owner</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Durg • 4% commission, 8 listings</p>
            </button>

            <button
              type="button"
              onClick={() => handleDemoSelect('owner_free')}
              className="p-3 rounded-2xl bg-white hover:bg-brand-50 border border-slate-200 text-left transition hover:border-brand-500 shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-900">Amit Verma</span>
                <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold">Free Owner</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Raipur • 8% commission, 3 listings</p>
            </button>

            <button
              type="button"
              onClick={() => handleDemoSelect('admin')}
              className="p-3 rounded-2xl bg-white hover:bg-amber-50 border border-slate-200 text-left transition hover:border-amber-500 shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-navy-900">Ajay Singh Patel</span>
                <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">Admin</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Platform governance & disputes</p>
            </button>
          </div>
        </div>

        {/* Standard Form */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <form onSubmit={handleStandardLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya.renter@neighbourrent.demo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-brand-600 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <span>Sign In to Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
