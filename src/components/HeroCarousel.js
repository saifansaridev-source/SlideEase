'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_HERO_LAYOUT_CONFIG,
  normalizeHeroLayoutConfig,
  sortHeroSlides,
} from '@/lib/cms-defaults';

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [countdown, setCountdown] = useState({ hours: 14, mins: 42, secs: 18 });
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
  const [layoutConfig, setLayoutConfig] = useState(DEFAULT_HERO_LAYOUT_CONFIG);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const autoplayTimerRef = useRef(null);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  // Fetch admin-configured hero slides & persistent layout config from MongoDB
  useEffect(() => {
    let cancelled = false;
    const fetchBanners = async () => {
      try {
        const res = await fetch('/api/hero-banner', { cache: 'no-store' });
        const data = await res.json();
        if (cancelled) return;
        if (data.success && data.banner) {
          if (Array.isArray(data.banner.slides) && data.banner.slides.length > 0) {
            setSlides(sortHeroSlides(data.banner.slides));
          }
          if (data.banner.layoutConfig) {
            setLayoutConfig(normalizeHeroLayoutConfig(data.banner.layoutConfig));
          }
        }
      } catch {
        // Fallback gracefully to defaults
      }
    };
    fetchBanners();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeSlides = slides.filter((s) => s.isActive !== false);
  const slideCount = activeSlides.length;

  // Keep activeSlide in bounds when slide count changes
  useEffect(() => {
    if (slideCount === 0) return;
    if (activeSlide >= slideCount) {
      setActiveSlide(0);
    }
  }, [activeSlide, slideCount]);

  // Eagerly preload first active slide image
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const firstImg = activeSlides[0]?.image;
    if (firstImg) {
      const img = new Image();
      img.src = firstImg;
    }
  }, [activeSlides]);

  // Clear any running autoplay timer
  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current) {
      clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  const goToSlide = useCallback((idx) => {
    if (slideCount <= 0) return;
    const normalized = ((idx % slideCount) + slideCount) % slideCount;
    setActiveSlide(normalized);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    goToSlide(activeSlide - 1);
  }, [activeSlide, goToSlide]);

  const nextSlide = useCallback(() => {
    goToSlide(activeSlide + 1);
  }, [activeSlide, goToSlide]);

  // Auto-advance slides (~5s default). Resets whenever activeSlide changes manually.
  useEffect(() => {
    clearAutoplay();
    const shouldAutoplay =
      layoutConfig.autoplay !== false &&
      slideCount > 1 &&
      !isHovered &&
      !isFocused &&
      !prefersReducedMotion;

    if (!shouldAutoplay) return undefined;

    const intervalMs = Number(layoutConfig.autoplayIntervalMs) || 5000;
    autoplayTimerRef.current = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, intervalMs);

    return clearAutoplay;
  }, [
    activeSlide,
    slideCount,
    layoutConfig.autoplay,
    layoutConfig.autoplayIntervalMs,
    isHovered,
    isFocused,
    prefersReducedMotion,
    clearAutoplay,
  ]);

  // Countdown timer tick (only runs if at least one active slide displays it)
  const hasCountdown = activeSlides.some((s) => Boolean(s.showCountdown));
  useEffect(() => {
    if (!hasCountdown) return undefined;
    const cdTimer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, mins: 59, secs: 59 };
        return { hours: 23, mins: 59, secs: 59 };
      });
    }, 1000);
    return () => clearInterval(cdTimer);
  }, [hasCountdown]);

  const handleFocusCapture = () => setIsFocused(true);
  const handleBlurCapture = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsFocused(false);
    }
  };

  if (slideCount === 0) return null;

  const isSlideTransition = layoutConfig.transition === 'slide' && !prefersReducedMotion;
  const safeActiveIndex = activeSlide < slideCount ? activeSlide : 0;

  return (
    <section
      className="se-hero-shell"
      id="hero-banner-section"
      aria-label="Featured collections carousel"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
    >
      {/* Preload first slide image */}
      {activeSlides[0]?.image && (
        <link rel="preload" as="image" href={activeSlides[0].image} fetchPriority="high" />
      )}

      <div className={`se-hero-viewport ${isSlideTransition ? 'is-slide-mode' : 'is-fade-mode'}`}>
        <div
          className="se-hero-track"
          style={
            isSlideTransition
              ? {
                  transform: `translate3d(-${safeActiveIndex * 100}%, 0, 0)`,
                  transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                }
              : undefined
          }
        >
          {activeSlides.map((slide, idx) => {
            const isActive = safeActiveIndex === idx;
            const hasImage = Boolean(slide.image);
            const hasMobileImage = Boolean(slide.mobileImage);
            const textAlign =
              slide.textAlign === 'center' || slide.textAlign === 'right'
                ? slide.textAlign
                : 'left';

            return (
              <div
                key={slide.id || idx}
                className={`se-hero-slide ${isActive ? 'is-active' : ''}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${slideCount}`}
                aria-hidden={!isActive}
                style={
                  !isSlideTransition
                    ? {
                        transition: prefersReducedMotion
                          ? 'none'
                          : 'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                      }
                    : undefined
                }
              >
                <div className="container se-hero-grid">
                  {/* PERMANENT LEFT COLUMN: Information & CTAs */}
                  <div
                    className="se-hero-copy"
                    style={{ textAlign }}
                  >
                    {slide.showTagline !== false && slide.tagline && (
                      <span className="se-hero-tagline">{slide.tagline}</span>
                    )}

                    {slide.showHeading !== false && slide.heading && (
                      idx === 0 ? (
                        <h1 className="se-hero-title">{slide.heading}</h1>
                      ) : (
                        <h2 className="se-hero-title">{slide.heading}</h2>
                      )
                    )}

                    {slide.showDescription !== false && slide.description && (
                      <p
                        className="se-hero-desc"
                        style={
                          textAlign === 'center'
                            ? { marginLeft: 'auto', marginRight: 'auto' }
                            : textAlign === 'right'
                              ? { marginLeft: 'auto' }
                              : undefined
                        }
                      >
                        {slide.description}
                      </p>
                    )}

                    {slide.showCountdown && (
                      <div
                        className="se-hero-countdown"
                        aria-label="Offer countdown timer"
                        style={{
                          justifyContent:
                            textAlign === 'center'
                              ? 'center'
                              : textAlign === 'right'
                                ? 'flex-end'
                                : 'flex-start',
                        }}
                      >
                        <span className="se-hero-countdown-label">Limited Offer Ends In:</span>
                        <div className="se-hero-countdown-digits">
                          <span>{String(countdown.hours).padStart(2, '0')}h</span>
                          <span aria-hidden="true">:</span>
                          <span>{String(countdown.mins).padStart(2, '0')}m</span>
                          <span aria-hidden="true">:</span>
                          <span>{String(countdown.secs).padStart(2, '0')}s</span>
                        </div>
                      </div>
                    )}

                    {(slide.showCta !== false || slide.showSecondaryCta !== false) && (
                      <div
                        className="se-hero-actions"
                        style={{
                          justifyContent:
                            textAlign === 'center'
                              ? 'center'
                              : textAlign === 'right'
                                ? 'flex-end'
                                : 'flex-start',
                        }}
                      >
                        {slide.showCta !== false && slide.ctaLink && (
                          <Link
                            href={slide.ctaLink}
                            className="btn btn-primary"
                            tabIndex={isActive ? 0 : -1}
                          >
                            {slide.ctaText || 'Explore Collection'}
                          </Link>
                        )}
                        {slide.showSecondaryCta !== false && slide.secondaryCtaLink && (
                          <Link
                            href={slide.secondaryCtaLink}
                            className="btn btn-outline se-hero-secondary-btn"
                            tabIndex={isActive ? 0 : -1}
                          >
                            {slide.secondaryCtaText || 'Find Your Size'}
                          </Link>
                        )}
                      </div>
                    )}
                  </div>

                  {/* PERMANENT RIGHT COLUMN: Full Uncropped Banner Image */}
                  <div className="se-hero-media">
                    <div className="se-hero-media-frame">
                      {hasImage ? (
                        hasMobileImage ? (
                          <picture className="se-hero-picture">
                            <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                            <img
                              src={slide.image}
                              alt={slide.heading?.replace(/\n/g, ' ') || slide.tagline || 'SlideEase hands-free footwear'}
                              fetchPriority={idx === 0 ? 'high' : 'auto'}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="se-hero-img"
                            />
                          </picture>
                        ) : (
                          <img
                            src={slide.image}
                            alt={slide.heading?.replace(/\n/g, ' ') || slide.tagline || 'SlideEase hands-free footwear'}
                            fetchPriority={idx === 0 ? 'high' : 'auto'}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className="se-hero-img"
                          />
                        )
                      ) : (
                        <div className="se-hero-media-placeholder">
                          <span>SlideEase™ Hands-Free Footwear</span>
                        </div>
                      )}
                    </div>

                    {/* Separate Functional SHOP NOW Button Below the Right-Side Banner Image */}
                    {slide.showRightCta !== false && (slide.rightCtaLink || '/shop?type=sports') && (
                      <div className="se-hero-right-cta-row">
                        <Link
                          href={slide.rightCtaLink || '/shop?type=sports'}
                          className="se-hero-shop-now-btn"
                          tabIndex={isActive ? 0 : -1}
                        >
                          {slide.rightCtaText || 'SHOP NOW →'}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* High-Contrast Prev/Next Arrows */}
        {slideCount > 1 && (
          <>
            <button
              type="button"
              className="se-hero-arrow se-hero-arrow-prev"
              onClick={prevSlide}
              aria-label="Previous banner"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              className="se-hero-arrow se-hero-arrow-next"
              onClick={nextSlide}
              aria-label="Next banner"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Navigation Dots — Centered Directly Below the Hero Section */}
      {slideCount > 1 && (
        <div className="se-hero-dots-bar">
          <div className="se-hero-dots" role="tablist" aria-label="Banner slide indicators">
            {activeSlides.map((slide, idx) => {
              const isSelected = safeActiveIndex === idx;
              return (
                <button
                  key={slide.id || idx}
                  type="button"
                  className={`se-hero-dot ${isSelected ? 'is-active' : ''}`}
                  onClick={() => goToSlide(idx)}
                  role="tab"
                  aria-label={`Go to slide ${idx + 1}${slide.heading ? `: ${slide.heading.replace(/\n/g, ' ')}` : ''}`}
                  aria-selected={isSelected}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
