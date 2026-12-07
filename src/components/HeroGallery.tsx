import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sprout,
} from 'lucide-react';
import { GALLERY_SLIDES, GallerySlide } from '../data/cropsData';
import { LanguageCode, TRANSLATIONS } from '../data/translations';

interface HeroGalleryProps {
  lang: LanguageCode;
  onEnterPortal: () => void;
  onScrollToGuide: () => void;
  onScrollToServices: () => void;
}

export const HeroGallery: React.FC<HeroGalleryProps> = ({
  lang,
  onEnterPortal,
  onScrollToGuide,
  onScrollToServices,
}) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const t = TRANSLATIONS[lang].hero;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % GALLERY_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeSlide: GallerySlide = GALLERY_SLIDES[activeSlideIndex];
  const thumbnailSlides = GALLERY_SLIDES.slice(1, 6);

  const getTitle = (slide: GallerySlide) =>
    lang === 'rw' ? slide.titleRw : lang === 'fr' ? slide.titleFr : slide.title;

  const getSubtitle = (slide: GallerySlide) =>
    lang === 'rw' ? slide.subtitleRw : lang === 'fr' ? slide.subtitleFr : slide.subtitle;

  const handleImageError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  const goPrev = () => {
    setActiveSlideIndex((prev) => (prev - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length);
  };

  const goNext = () => {
    setActiveSlideIndex((prev) => (prev + 1) % GALLERY_SLIDES.length);
  };

  return (
    <section
      aria-label="Featured agricultural showcase"
      className="w-full pt-0 pb-10"
    >
      {/* Full-Screen Width Moving Hero Showcase */}
      <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[540px] overflow-hidden border-b border-emerald-200/80 dark:border-emerald-900/60 bg-[#04110b] shadow-xl shadow-emerald-950/20">
        {GALLERY_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlideIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {!imgErrors[slide.id] ? (
                <img
                  src={slide.image}
                  alt={getTitle(slide)}
                  referrerPolicy="no-referrer"
                  onError={() => handleImageError(slide.id)}
                  className={`w-full h-full object-cover ${isActive ? 'animate-ken-burns' : ''}`}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-[#071f14] to-amber-950/40 flex flex-col items-center justify-center p-8 text-center">
                  <Sprout className="w-12 h-12 text-emerald-400 mb-3" />
                  <p className="text-lg font-semibold text-white">{getTitle(slide)}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Measured Scrim for 4.5:1+ contrast */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#030d08]/92 via-[#04120b]/35 to-transparent pointer-events-none" />

        {/* Slide Controls (Top-Right) */}
        <div className="absolute top-4 right-4 z-[3] flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-sm text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-sm text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-sm text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Editorial Caption Anchored Bottom-Left */}
        <div className="absolute bottom-7 left-6 right-6 sm:bottom-9 sm:left-8 max-w-2xl z-[3]">
          <p className="text-xs font-semibold tracking-wide text-amber-300 mb-1.5">
            {activeSlide.tag}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance leading-[1.15]">
            {getTitle(activeSlide)}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-emerald-50/90 leading-relaxed max-w-xl">
            {getSubtitle(activeSlide)}
          </p>
        </div>

        {/* Smooth Auto-Advance Progress Line */}
        {isPlaying && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 z-[3]">
            <div
              key={activeSlideIndex}
              className="h-full bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-400 animate-slide-progress"
            />
          </div>
        )}
      </div>

      {/* 5-Thumbnail Gallery Strip spanning full width + Floating 3-Button Action Bar */}
      <div className="relative mt-4 px-3 sm:px-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {thumbnailSlides.map((slide, idx) => {
            const actualIndex = idx + 1;
            const isSelected = activeSlideIndex === actualIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlideIndex(actualIndex)}
                aria-label={`${t.slideLabel}: ${getTitle(slide)}`}
                className={`group relative h-32 sm:h-36 lg:h-40 rounded-xl overflow-hidden border text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isSelected
                    ? 'border-emerald-400 ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-950/40'
                    : 'border-emerald-200/80 dark:border-emerald-900/60 hover:border-amber-400/80'
                }`}
              >
                {!imgErrors[slide.id] ? (
                  <img
                    src={slide.image}
                    alt={getTitle(slide)}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(slide.id)}
                    style={{ animationDelay: `${idx * 1.4}s` }}
                    className="w-full h-full object-cover animate-thumb-drift group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-950 flex items-center justify-center p-3 text-center">
                    <Sprout className="w-6 h-6 text-emerald-400" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <span className="block text-[11px] font-medium text-amber-300 truncate">
                    {slide.tag}
                  </span>
                  <span className="block text-xs font-semibold text-white truncate">
                    {getTitle(slide)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Floating 3-CTA Action Cluster matching reference screenshot */}
        <div className="mt-5 lg:mt-0 lg:absolute lg:-bottom-6 lg:left-1/2 lg:-translate-x-1/2 flex flex-wrap items-center justify-center gap-3 z-10">
          <button
            type="button"
            onClick={onEnterPortal}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1472ff] hover:bg-[#0f5ed6] text-white text-xs sm:text-sm font-semibold tracking-wide shadow-lg shadow-blue-950/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t.enterPortal}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onScrollToGuide}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-lg shadow-amber-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t.quickGuide}</span>
          </button>

          <button
            type="button"
            onClick={onScrollToServices}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#10b981] hover:bg-[#059669] text-slate-950 text-xs sm:text-sm font-bold tracking-wide shadow-lg shadow-emerald-950/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sprout className="w-4 h-4" />
            <span>{t.ourServices}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
