import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import {
  SOIL_PRESETS,
  SoilInput,
  SoilTexture,
} from './data/cropsData';
import { LanguageCode, TRANSLATIONS } from './data/translations';
import { predictCrops } from './utils/soilPredictor';
import { HeroGallery } from './components/HeroGallery';
import { DashboardView } from './components/DashboardView';
import {
  AboutUsView,
  AnnouncementsView,
  ContactView,
} from './components/SecondaryViews';

type PageTab = 'home' | 'about' | 'contact' | 'announcements' | 'dashboard';

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'ENGLISH',
  rw: 'KINYARWANDA',
  fr: 'FRANÇAIS',
};

const QUICK_TEXTURES: SoilTexture[] = ['Loamy', 'Volcanic', 'Clay', 'Sandy', 'Silty'];

export default function App() {
  const [activePage, setActivePage] = useState<PageTab>('home');
  const [isDark, setIsDark] = useState(true);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [soilInput, setSoilInput] = useState<SoilInput>(SOIL_PRESETS[0].input);

  const servicesRef = useRef<HTMLElement | null>(null);
  const guideRef = useRef<HTMLElement | null>(null);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleGmpQuota = () => setGmpQuotaExceeded(true);
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('gmp-quota-exceeded', handleGmpQuota);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('gmp-quota-exceeded', handleGmpQuota);
    };
  }, []);

  const topQuickMatches = useMemo(() => predictCrops(soilInput).slice(0, 3), [soilInput]);

  const navigateTo = (page: PageTab) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (ref: React.RefObject<HTMLElement | null>) => {
    if (activePage !== 'home') {
      setActivePage('home');
      setTimeout(() => {
        ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems: Array<{ id: PageTab; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
    { id: 'announcements', label: t.nav.announcements },
    { id: 'dashboard', label: t.nav.dashboard },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f3faf5] text-slate-900 dark:bg-[#04110b] dark:text-slate-100 transition-colors duration-200">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Top Navigation Bar matching reference layout with vibrant agricultural palette */}
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#05140d]/95 backdrop-blur-md border-b border-emerald-200/70 dark:border-emerald-900/60">
        <div className="w-full px-4 sm:px-6 lg:px-10 h-[72px] lg:h-[88px] flex items-center justify-between gap-6">
          {/* Left: Brand Title */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-3 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
          >
            <span className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-slate-950 shadow-sm shadow-emerald-500/30">
              <Sprout className="w-5 h-5 lg:w-6 lg:h-6" />
            </span>
            <span className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
              TerraCrop
            </span>
          </button>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-3" aria-label="Primary">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`px-4 xl:px-5 py-2.5 rounded-xl text-sm xl:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-[#0d2b1d] dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-emerald-50/60 dark:hover:bg-emerald-950/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Theme Toggle, Language Switcher, Primary Dashboard CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-full border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-[#0a2116] text-emerald-700 dark:text-amber-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <div className="relative hidden sm:block" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((o) => !o)}
                aria-expanded={langMenuOpen}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-slate-900 border border-emerald-200 text-xs sm:text-sm font-semibold tracking-wide hover:bg-emerald-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>{LANGUAGE_LABELS[lang]}</span>
                <ChevronDown className="w-4 h-4 text-slate-600" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#0a1d14] shadow-xl py-1 z-50">
                  {(['en', 'rw', 'fr'] as LanguageCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setLang(code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        lang === code
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-emerald-50/70 dark:hover:bg-emerald-900/40'
                      }`}
                    >
                      {LANGUAGE_LABELS[code]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#10b981] hover:bg-[#059669] text-slate-950 text-sm lg:text-base font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm shadow-emerald-950/30"
            >
              <span>{t.nav.openDashboard}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-10 h-10 rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-emerald-200/70 dark:border-emerald-900/60 bg-white dark:bg-[#05140d] px-4 py-3 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                  activePage === item.id
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-[#0d2b1d] dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-emerald-200/70 dark:border-emerald-900/60">
              <div className="flex gap-1.5">
                {(['en', 'rw', 'fr'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      lang === code
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-emerald-950 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="px-4 py-1.5 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
              >
                {t.nav.openDashboard}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1">
        {activePage === 'home' && (
          <>
            {/* Signature Moving Hero Showcase + 5 Moving Thumbnails + 3 Floating CTAs */}
            <HeroGallery
              lang={lang}
              onEnterPortal={() => navigateTo('dashboard')}
              onScrollToGuide={() => scrollToSection(guideRef)}
              onScrollToServices={() => scrollToSection(servicesRef)}
            />

            {/* Instant Interactive Soil-to-Crop Check */}
            <section className="w-full px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 pb-10">
              <div className="p-6 sm:p-8 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {t.home.quickCheckTitle}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {t.home.quickCheckDesc}
                    </p>

                    <div className="space-y-3 pt-1">
                      <div>
                        <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          {t.home.textureLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_TEXTURES.map((tex) => (
                            <button
                              key={tex}
                              type="button"
                              onClick={() => setSoilInput((prev) => ({ ...prev, texture: tex }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                soilInput.texture === tex
                                  ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-semibold'
                                  : 'border-emerald-200 dark:border-emerald-800/80 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                              }`}
                            >
                              {tex}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-600 dark:text-slate-400">{t.home.phLabel}</span>
                            <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-amber-300">
                              {soilInput.ph.toFixed(1)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={4.0}
                            max={8.2}
                            step={0.1}
                            value={soilInput.ph}
                            onChange={(e) =>
                              setSoilInput((prev) => ({ ...prev, ph: parseFloat(e.target.value) }))
                            }
                            className="w-full accent-emerald-500 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-600 dark:text-slate-400">{t.home.moistureLabel}</span>
                            <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                              {soilInput.moisture}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={15}
                            max={90}
                            step={1}
                            value={soilInput.moisture}
                            onChange={(e) =>
                              setSoilInput((prev) => ({
                                ...prev,
                                moisture: parseInt(e.target.value, 10),
                              }))
                            }
                            className="w-full accent-emerald-500 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 dark:text-emerald-300/80">
                        {t.home.topMatchLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateTo('dashboard')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-amber-300 hover:underline cursor-pointer"
                      >
                        <span>{t.home.analyzeFullBtn}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {topQuickMatches.map((match, idx) => (
                        <div
                          key={match.crop.id}
                          onClick={() => navigateTo('dashboard')}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              navigateTo('dashboard');
                            }
                          }}
                          className="group rounded-xl overflow-hidden border border-emerald-200/80 dark:border-emerald-900/60 bg-[#f6fbf8] dark:bg-[#06140d] hover:border-emerald-400 transition-colors cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative h-28 w-full overflow-hidden bg-emerald-950">
                              <img
                                src={match.crop.image}
                                alt={match.crop.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                              <span className="absolute bottom-2 left-3 font-mono-tabular text-xs font-bold text-amber-300">
                                #{idx + 1} · {match.crop.category}
                              </span>
                            </div>

                            <div className="p-3.5">
                              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                                {lang === 'rw'
                                  ? match.crop.nameRw
                                  : lang === 'fr'
                                  ? match.crop.nameFr
                                  : match.crop.name}
                              </h3>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                                {match.crop.expectedYieldRange} · {match.crop.maturityDays}
                              </p>
                            </div>
                          </div>

                          <div className="px-3.5 pb-3.5 pt-2 border-t border-emerald-200/70 dark:border-emerald-900/60 flex items-center justify-between">
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              {match.status}
                            </span>
                            <span className="font-mono-tabular text-lg font-bold text-slate-900 dark:text-white">
                              {match.overallScore}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Our Services Section */}
            <section
              ref={servicesRef}
              id="services-section"
              className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                    {t.home.servicesHeading}
                  </h2>
                  <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                    {t.home.servicesSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-slate-950 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap self-start"
                >
                  <span>Try Soil Diagnostic</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  {
                    num: '01.',
                    title: 'Soil pH & Acidity Diagnostics',
                    desc: 'Detects acidic phosphorus lock-up or alkaline micronutrient blocks and calculates practical dolomitic lime dosages per hectare.',
                    metric: 'Target window: pH 5.5 – 7.0',
                  },
                  {
                    num: '02.',
                    title: 'NPK Nutrient Balance Matching',
                    desc: 'Scores Nitrogen, Phosphorus, and Potassium availability against crop-specific uptake curves to prevent wasted fertilizer spending.',
                    metric: '3 primary macronutrients scored',
                  },
                  {
                    num: '03.',
                    title: 'Moisture, Texture & Climate Fit',
                    desc: 'Pairs soil texture (Volcanic, Loamy, Clay, Sandy, Silty) with root-zone moisture, temperature, and seasonal rainfall patterns.',
                    metric: '20 calibrated African crop models',
                  },
                  {
                    num: '04.',
                    title: 'Crop Rotation & Yield Planning',
                    desc: 'Recommends nitrogen-fixing companion and rotation partners alongside expected harvest yield ranges and spacing guidelines.',
                    metric: 'Exportable CSV farm reports',
                  },
                ].map((service) => (
                  <div
                    key={service.num}
                    className="p-6 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14] flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono-tabular text-sm font-semibold text-amber-600 dark:text-amber-400">
                        {service.num}
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
                        {service.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                        {service.desc}
                      </p>
                    </div>
                    <p className="text-xs font-mono-tabular text-emerald-700 dark:text-emerald-400 pt-3 border-t border-emerald-200/70 dark:border-emerald-900/50">
                      {service.metric}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 7-in-1 Smart Soil Analyzer Hardware Showcase */}
            <section className="w-full px-4 sm:px-6 lg:px-8 py-8">
              <div className="p-6 sm:p-8 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 rounded-xl overflow-hidden border border-emerald-200/70 dark:border-emerald-800/70 bg-[#04110b]">
                  <img
                    src="/assets/aistudio/Smart_Soil_Analyzer_in_the_Field_b8efd3be.png"
                    alt="7-in-1 Smart Soil Analyzer hardware on adjustable tripod with solar panel, LCD screen, and 30-40 cm soil probe"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain"
                  />
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-300">
                      Field Hardware Architecture
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 text-balance">
                      7-in-1 Smart Soil Analyzer Probe
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Solar-powered tripod field unit inserting a stainless 7-in-1 sensor probe 30–40 cm into the root zone, displaying instant readings on a weatherproof LCD before syncing into TerraCrop crop models.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    {[
                      { label: 'Soil Moisture', val: 'Water %' },
                      { label: 'Soil Temp', val: 'Root °C' },
                      { label: 'EC Salinity', val: 'µS/cm' },
                      { label: 'Soil pH', val: '3.5 – 9.0' },
                      { label: 'Nitrogen (N)', val: 'mg/kg' },
                      { label: 'Phosphorus (P)', val: 'mg/kg' },
                      { label: 'Potassium (K)', val: 'mg/kg' },
                      { label: 'Solar + Tripod', val: '60–120 cm' },
                    ].map((spec) => (
                      <div
                        key={spec.label}
                        className="p-2.5 rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 bg-[#f6fbf8] dark:bg-[#06140d]"
                      >
                        <span className="block font-semibold text-slate-900 dark:text-white">
                          {spec.label}
                        </span>
                        <span className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                          {spec.val}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-[#f6fbf8] dark:bg-[#06140d] border border-emerald-200/70 dark:border-emerald-900/50 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      5-Step Field Operation:
                    </p>
                    <p>
                      1. Power on device · 2. Insert stainless probe 30–40 cm into soil · 3. Wait 10–30 sec for stabilization · 4. Read all 7 values on LCD · 5. Enter or import CSV into TerraCrop for ranked crop recommendations.
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-slate-950 text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>Open 7-in-1 Sensor Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Guide Section */}
            <section
              ref={guideRef}
              id="guide-section"
              className="w-full px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-6"
            >
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.home.guideHeading}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                  {t.home.guideSub}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    step: 'Step 1',
                    image: '/src/assets/images/home_thumb_sensor_field_1796633955232.jpg',
                    title: 'Insert 7-in-1 Soil Probe',
                    body: 'Drive the stainless probe 30–40 cm into moist root-zone soil at 6–8 spots across your plot, avoiding fertilizer bands.',
                  },
                  {
                    step: 'Step 2',
                    image: '/src/assets/images/home_thumb_cultivating_rows_1796633954921.jpg',
                    title: 'Record LCD Readings',
                    body: 'Wait 10–30 seconds and capture soil moisture, probe temperature, EC salinity, pH, and N-P-K concentrations.',
                  },
                  {
                    step: 'Step 3',
                    image: '/src/assets/images/home_thumb_soil_hands_1796633954831.jpg',
                    title: 'Sync Meteo Rwanda & Rank',
                    body: 'Pair your 7-in-1 probe values with your district’s Meteo Rwanda forecast to rank the best-suited crops.',
                  },
                  {
                    step: 'Step 4',
                    image: '/src/assets/images/home_thumb_maize_harvest_1796633955820.jpg',
                    title: 'Amend & Harvest Higher Yields',
                    body: 'Apply recommended lime or organic compost before planting and save your plot history for seasonal rotation.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl overflow-hidden border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#0a1d14] flex flex-col"
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-emerald-950">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <span className="absolute bottom-2.5 left-3.5 text-xs font-mono-tabular font-bold text-amber-300">
                        {item.step}
                      </span>
                    </div>
                    <div className="p-5 space-y-2 flex-1">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activePage === 'dashboard' && (
          <DashboardView
            lang={lang}
            soilInput={soilInput}
            onChangeSoilInput={setSoilInput}
          />
        )}

        {activePage === 'about' && (
          <AboutUsView onOpenDashboard={() => navigateTo('dashboard')} />
        )}

        {activePage === 'announcements' && <AnnouncementsView />}

        {activePage === 'contact' && <ContactView />}
      </main>

      {/* Quiet Grounded Footer */}
      <footer className="border-t border-emerald-200/70 dark:border-emerald-900/60 bg-white dark:bg-[#030d08]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-500" />
            <span className="font-display font-semibold text-slate-800 dark:text-slate-200">
              TerraCrop
            </span>
            <span aria-hidden="true">·</span>
            <span>Soil-Driven Crop Prediction Portal</span>
          </div>

          <div className="flex items-center gap-5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <span>© {new Date().getFullYear()} TerraCrop Agronomy</span>
        </div>
      </footer>
    </div>
  );
}
