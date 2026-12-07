import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Mail, MapPin, Phone, Search, Send } from 'lucide-react';
import { ANNOUNCEMENTS, AnnouncementItem } from '../data/cropsData';

interface AboutUsViewProps {
  onOpenDashboard: () => void;
}

export const AboutUsView: React.FC<AboutUsViewProps> = ({ onOpenDashboard }) => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            About TerraCrop Initiative
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Replacing Crop Guesswork With Soil Evidence
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            For generations, smallholder and commercial farmers have had to decide what to plant based on household food demand or market habits rather than the actual biological and chemical condition of their soil. Planting a high-demand crop on acidic or nutrient-mismatched land drains fertilizer budgets and suppresses harvests.
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            TerraCrop bridges that gap with an accessible frontend diagnostic tool. By pairing 7-in-1 soil probe measurements (moisture, soil temperature, EC salinity, pH, N, P, K) and Meteo Rwanda climate patterns against 20 verified African crop profiles, farmers receive clear planting rankings and practical lime or compost corrections before sowing.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="px-5 py-2.5 rounded-xl bg-[#1472ff] hover:bg-[#0f5ed6] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Launch Soil Analyzer
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-emerald-200/80 dark:border-emerald-900/60 bg-[#04110b] flex items-center justify-center">
          <img
            src="/assets/aistudio/Smart_Soil_Analyzer_in_the_Field_b8efd3be.png"
            alt="7-in-1 Smart Soil Analyzer hardware on tripod measuring soil moisture, temp, EC, pH, and NPK"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-contain"
          />
        </div>
      </div>

      {/* Quantitative Proof Metrics adjacent to Mission */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-emerald-200/70 dark:border-emerald-900/50">
        <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14]">
          <span className="font-mono-tabular text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            20 Crops
          </span>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
            African & Rwandan Crop Profiles
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Covers staples and cash crops including maize, beans, potatoes, cassava, taro (amateke), sorghum, millet, dodo, banana, avocado, pineapple, coffee, and tea.
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14]">
          <span className="font-mono-tabular text-3xl font-bold text-amber-500 dark:text-amber-400">
            7-in-1 + Meteo
          </span>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
            Soil Probe & Climate Signals
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Evaluates Moisture, Soil Temp, EC Salinity, pH, N, P, K, texture, and Meteo Rwanda station forecasts simultaneously.
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14]">
          <span className="font-mono-tabular text-3xl font-bold text-blue-600 dark:text-sky-400">
            100% Local
          </span>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
            Offline-Ready Frontend Engine
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Computes predictions instantaneously in the browser and persists saved plot profiles locally on the farmer’s device.
          </p>
        </div>
      </div>
    </div>
  );
};

export const AnnouncementsView: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<'All' | AnnouncementItem['category']>('All');
  const [query, setQuery] = useState('');

  const categories: Array<'All' | AnnouncementItem['category']> = [
    'All',
    'Seasonal Advisory',
    'Soil Alert',
    'Seed Update',
    'Agronomy Workshop',
  ];

  const items = useMemo(() => {
    return ANNOUNCEMENTS.filter((item) => {
      const catMatch = selectedCat === 'All' || item.category === selectedCat;
      const textMatch =
        !query.trim() ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.summary.toLowerCase().includes(query.toLowerCase()) ||
        item.region.toLowerCase().includes(query.toLowerCase());
      return catMatch && textMatch;
    });
  }, [selectedCat, query]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Agronomy Advisories & Soil Announcements
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Seasonal soil preparation notices, acidity alerts, and planting calendar guidance.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter advisories..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0d1729] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0d1729] border border-slate-200 dark:border-slate-800 overflow-x-auto w-fit max-w-full">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCat === cat
                ? 'bg-white dark:bg-[#1472ff] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Advisory List */}
      {items.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0a1d14] text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No announcements match your filter. Clear search to view all seasonal advisories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-6 rounded-2xl border border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0a1d14] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.date}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.region}</span>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Action: {item.actionNote}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const ContactView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [farmRegion, setFarmRegion] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email or phone, and inquiry details.');
      return;
    }
    if (email.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Connect With Soil Extension Desk
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Need help interpreting laboratory soil test results or planning cooperative crop rotations? Send your soil question below.
            </p>
          </div>

          <div className="space-y-4 p-5 rounded-2xl border border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0a1d14]">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Agronomy Advisory Center</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Regional Soil Science & Cooperative Desk</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Farmer Helpline</p>
                <p className="font-mono-tabular text-xs text-slate-600 dark:text-slate-400">+250 788 000 412</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Soil Lab Support</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">advisory@terracrop.farm</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-emerald-200/80 dark:border-emerald-900/60 h-48">
            <img
              src="/src/assets/images/home_thumb_soil_hands_1796633954831.jpg"
              alt="African farmer hands holding rich dark moist volcanic soil with healthy green seedling"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover animate-thumb-drift"
            />
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0a1d14]">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Inquiry Recorded
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Thank you, {name}. Your soil advisory note for {farmRegion || 'your farm'} has been prepared. You can also run instant calculations anytime in the Dashboard.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setFarmRegion('');
                  setMessage('');
                }}
                className="px-5 py-2 rounded-lg bg-[#1472ff] text-white text-sm font-medium hover:bg-[#0f5ed6] transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Request Agronomy Consultation
              </h2>

              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jean Bosco Habimana"
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Email or Phone
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  District / Farm Location
                </label>
                <input
                  type="text"
                  value={farmRegion}
                  onChange={(e) => setFarmRegion(e.target.value)}
                  placeholder="e.g. Musanze Highlands, Sector 3"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Soil Observations & Target Season
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your soil color, drainage, previous crop, and any pH/NPK readings..."
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1472ff] hover:bg-[#0f5ed6] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Soil Inquiry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
