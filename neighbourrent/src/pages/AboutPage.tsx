import React from 'react';
import { Layers, ShieldCheck, Heart, Users, MapPin, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600">The Startup Story</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          About NeighbourRent
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Empowering Indian neighbourhoods to share high-value equipment, eradicate idle asset waste, and build sustainable local circular economies.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
        <h2 className="text-lg font-bold text-navy-900">Why We Built NeighbourRent</h2>
        <p>
          Every month, millions of Indian households and students purchase expensive tools, DSLR cameras, event speakers, and outdoor gear for single-use occasions. A heavy hammer drill sits on a shelf 360 days a year after drilling three holes. A college student spends ₹50,000 buying a camera for a weekend film project.
        </p>
        <p>
          Meanwhile, right next door, neighbours own the exact equipment needed—lying completely unused. NeighbourRent was born out of a computer department BCA startup incubation initiative in Chhattisgarh to bridge this gap between asset ownership and short-term utility.
        </p>

        <h2 className="text-lg font-bold text-navy-900 pt-2">Our Initial Target Market: Chhattisgarh Tri-City Hub</h2>
        <p>
          While mega-metros have specialized commercial rental warehouses, small and medium-sized Indian cities like <strong>Durg, Bhilai, and Raipur</strong> rely almost entirely on casual word-of-mouth lending without insurance, documentation, or security deposits. NeighbourRent brings structured reliability, digital agreements, and 100% refundable deposit protection to these vital urban centres.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h3 className="text-xs font-bold text-navy-900">100% Deposit Safety</h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Mutual condition sign-offs ensure deposits are returned cleanly without endless delays.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h3 className="text-xs font-bold text-navy-900">Transparent Economics</h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Low 4%-8% commission on completed rentals. Never any hidden fees or commission on deposits.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h3 className="text-xs font-bold text-navy-900">Hyperlocal Community</h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Pick up gear within 15 minutes right from verified neighbours in your sector.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
