'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ImageUploadSlot from '@/components/ImageUploadSlot';
import {
  DEFAULT_SECTION_IMAGES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_HERO_LAYOUT_CONFIG,
  DEFAULT_HERO_RIGHT_CTA,
  normalizeHeroLayoutConfig,
  sortHeroSlides,
} from '@/lib/cms-defaults';

// ─── Reusable Field Components ───────────────────────────────────────────────

function FieldLabel({ children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
      {children}
    </label>
  );
}

function TextField({ id, value, onChange, placeholder, multiline = false }) {
  const style = {
    width: '100%', padding: '0.55rem 0.75rem', border: '1px solid var(--border-color)',
    borderRadius: '6px', fontSize: '0.88rem', color: 'var(--primary-color)',
    background: 'var(--bg-primary, #fff)', fontFamily: 'inherit', boxSizing: 'border-box',
    transition: 'border-color 0.2s', outline: 'none', resize: 'vertical',
  };
  if (multiline) {
    return <textarea id={id} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} style={style} />;
  }
  return <input id={id} type="text" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ ...style, resize: undefined }} />;
}

function Toggle({ id, checked, onChange, label }) {
  return (
    <label htmlFor={id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', userSelect: 'none' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: '40px', height: '22px', borderRadius: '11px', position: 'relative',
          background: checked ? 'var(--accent-color, #b8973e)' : '#d1d5db',
          transition: 'background 0.2s', cursor: 'pointer', flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute', top: '3px', left: checked ? '21px' : '3px',
          width: '16px', height: '16px', borderRadius: '50%', background: '#fff',
          transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }} />
      </div>
      <span style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>{label}</span>
    </label>
  );
}

// ─── SlideContentEditor ───────────────────────────────────────────────────────

function SlideContentEditor({ slide, index, totalSlides, onPatch, onMoveUp, onMoveDown, onDelete, onSave, saving }) {
  const update = (field, value) => onPatch(index, { [field]: value });

  const handleDesktopUpload = (asset) => {
    onPatch(index, {
      image: asset.url,
      imagePublicId: asset.publicId || '',
      imageFileName: asset.name || '',
    });
  };
  handleDesktopUpload.__handlesUrl = true;

  const handleMobileUpload = (asset) => {
    onPatch(index, {
      mobileImage: asset.url,
      mobileImagePublicId: asset.publicId || '',
      mobileImageFileName: asset.name || '',
    });
  };
  handleMobileUpload.__handlesUrl = true;

  return (
    <div id={`hero-banner-card-${slide.id || index}`} style={{ border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
      {/* Slide Header */}
      <div style={{ background: 'var(--bg-secondary, #f9f6f0)', padding: '1rem 1.4rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-color, #b8973e)' }}>Banner {index + 1} (Order {index + 1})</span>
          <h4 style={{ margin: '0.1rem 0 0', fontSize: '1rem', fontWeight: 600, color: 'var(--primary-color)' }}>{slide.heading?.split('\n')[0] || `Banner ${index + 1}`}</h4>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
            title="Move banner up"
            style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: '#fff', cursor: index === 0 ? 'not-allowed' : 'pointer', opacity: index === 0 ? 0.45 : 1 }}
          >
            ↑ Up
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={index === totalSlides - 1}
            title="Move banner down"
            style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: '#fff', cursor: index === totalSlides - 1 ? 'not-allowed' : 'pointer', opacity: index === totalSlides - 1 ? 0.45 : 1 }}
          >
            ↓ Down
          </button>
          {totalSlides > 1 && (
            <button
              type="button"
              onClick={() => onDelete(index)}
              title="Remove banner"
              style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', borderRadius: '6px', border: '1px solid rgba(185,28,28,0.35)', background: 'rgba(185,28,28,0.06)', color: '#b91c1c', cursor: 'pointer' }}
            >
              Remove
            </button>
          )}
          <Toggle
            id={`slide-${index}-active`}
            checked={slide.isActive !== false}
            onChange={v => update('isActive', v)}
            label={slide.isActive !== false ? 'Active' : 'Hidden'}
          />
        </div>
      </div>

      {/* Slide Body */}
      <div style={{ padding: '1.4rem', background: '#fff', display: 'grid', gap: '1.1rem' }}>
        {/* 1. BANNER IMAGE UPLOAD (MANDATORY) — FIRST FIELD */}
        <div className="admin-form-row-2">
          <div>
            <FieldLabel>1. Banner Image Upload (Mandatory • Cloudinary)</FieldLabel>
            <ImageUploadSlot
              id={`hero-img-${index}`}
              label={`Banner ${index + 1} Desktop Image`}
              folder="slideease/cms/hero-banners"
              value={slide.image || ''}
              publicId={slide.imagePublicId || ''}
              fileName={slide.imageFileName || ''}
              onChange={val => onPatch(index, { image: val, ...(val ? {} : { imagePublicId: '', imageFileName: '' }) })}
              onUploadComplete={handleDesktopUpload}
              onRemove={() => onPatch(index, { image: '', imagePublicId: '', imageFileName: '' })}
            />
          </div>
          <div>
            <FieldLabel>Mobile Banner Image (Optional • Cloudinary)</FieldLabel>
            <ImageUploadSlot
              id={`hero-mobile-img-${index}`}
              label={`Banner ${index + 1} Mobile Image (optional)`}
              folder="slideease/cms/hero-banners"
              value={slide.mobileImage || ''}
              publicId={slide.mobileImagePublicId || ''}
              fileName={slide.mobileImageFileName || ''}
              onChange={val => onPatch(index, { mobileImage: val, ...(val ? {} : { mobileImagePublicId: '', mobileImageFileName: '' }) })}
              onUploadComplete={handleMobileUpload}
              onRemove={() => onPatch(index, { mobileImage: '', mobileImagePublicId: '', mobileImageFileName: '' })}
            />
          </div>
        </div>

        {/* 2. IMAGE PREVIEW — LIVE SPLIT LAYOUT PREVIEW */}
        <div style={{ background: 'linear-gradient(135deg, #faf8f4 0%, #f1ede4 100%)', border: '1px solid rgba(15,22,34,0.1)', borderRadius: '10px', padding: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'center' }}>
          <div style={{ textAlign: slide.textAlign || 'left' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9a7b2c', marginBottom: '0.25rem' }}>
              2. Image Preview • Split Hero Layout
            </div>
            {slide.showTagline !== false && slide.tagline && (
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9a7b2c', marginBottom: '0.25rem' }}>{slide.tagline}</div>
            )}
            {slide.showHeading !== false && slide.heading && (
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f1622', whiteSpace: 'pre-line', lineHeight: 1.2, marginBottom: '0.35rem' }}>{slide.heading}</div>
            )}
            {slide.showDescription !== false && slide.description && (
              <div style={{ fontSize: '0.76rem', color: '#374151', lineHeight: 1.45, marginBottom: '0.5rem' }}>{slide.description.slice(0, 120)}{slide.description.length > 120 ? '…' : ''}</div>
            )}
            <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {slide.showCta !== false && slide.ctaText && (
                <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.28rem 0.6rem', background: '#0f1622', color: '#fff', borderRadius: '4px' }}>{slide.ctaText}</span>
              )}
              {slide.showSecondaryCta !== false && slide.secondaryCtaText && (
                <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.28rem 0.6rem', border: '1px solid #0f1622', color: '#0f1622', borderRadius: '4px' }}>{slide.secondaryCtaText}</span>
              )}
            </div>
          </div>
          <div>
            <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid rgba(15,22,34,0.08)', aspectRatio: '16 / 10', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.35rem', overflow: 'hidden' }}>
              {slide.image ? (
                <img src={slide.image} alt={`Slide ${index + 1} preview`} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', borderRadius: '6px' }} />
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Upload an image above to preview</span>
              )}
            </div>
            {slide.showRightCta !== false && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '0.38rem 0.85rem', background: '#0f1622', color: '#fff', borderRadius: '6px' }}>
                  {slide.rightCtaText || DEFAULT_HERO_RIGHT_CTA.rightCtaText}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tagline + Heading */}
        <div className="admin-form-row-2">
          <div>
            <FieldLabel htmlFor={`slide-${index}-tagline`}>Tagline / Eyebrow</FieldLabel>
            <TextField id={`slide-${index}-tagline`} value={slide.tagline} onChange={v => update('tagline', v)} placeholder="e.g. ✦ Step In. Stand Out." />
            <div style={{ marginTop: '0.5rem' }}>
              <Toggle id={`slide-${index}-showtag`} checked={slide.showTagline !== false} onChange={v => update('showTagline', v)} label="Show tagline" />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor={`slide-${index}-align`}>Text Alignment</FieldLabel>
            <select
              id={`slide-${index}-align`}
              value={slide.textAlign || 'left'}
              onChange={e => update('textAlign', e.target.value)}
              style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.88rem', color: 'var(--primary-color)', background: '#fff', boxSizing: 'border-box' }}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>

        {/* Heading */}
        <div>
          <FieldLabel htmlFor={`slide-${index}-heading`}>Main Heading (use \n for line breaks)</FieldLabel>
          <TextField id={`slide-${index}-heading`} value={slide.heading} onChange={v => update('heading', v)} placeholder="e.g. Every stitch carries a hand.\nEvery step carries a story." multiline />
          <div style={{ marginTop: '0.5rem' }}>
            <Toggle id={`slide-${index}-showhead`} checked={slide.showHeading !== false} onChange={v => update('showHeading', v)} label="Show heading" />
          </div>
        </div>

        {/* Description */}
        <div>
          <FieldLabel htmlFor={`slide-${index}-desc`}>Description</FieldLabel>
          <TextField id={`slide-${index}-desc`} value={slide.description} onChange={v => update('description', v)} placeholder="Short supporting description for the slide..." multiline />
          <div style={{ marginTop: '0.5rem' }}>
            <Toggle id={`slide-${index}-showdesc`} checked={slide.showDescription !== false} onChange={v => update('showDescription', v)} label="Show description" />
          </div>
        </div>

        {/* Primary CTA */}
        <div style={{ background: 'var(--bg-secondary, #f9f6f0)', borderRadius: '8px', padding: '1rem', display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Primary CTA Button</span>
            <Toggle id={`slide-${index}-showcta`} checked={slide.showCta !== false} onChange={v => update('showCta', v)} label="Show" />
          </div>
          <div className="admin-form-row-2">
            <div>
              <FieldLabel htmlFor={`slide-${index}-ctatext`}>Button Text</FieldLabel>
              <TextField id={`slide-${index}-ctatext`} value={slide.ctaText} onChange={v => update('ctaText', v)} placeholder="e.g. Explore the Collection" />
            </div>
            <div>
              <FieldLabel htmlFor={`slide-${index}-ctalink`}>Button Link (URL)</FieldLabel>
              <TextField id={`slide-${index}-ctalink`} value={slide.ctaLink} onChange={v => update('ctaLink', v)} placeholder="e.g. /shop or /shop?category=womens" />
            </div>
          </div>
        </div>

        {/* Secondary CTA */}
        <div style={{ background: 'var(--bg-secondary, #f9f6f0)', borderRadius: '8px', padding: '1rem', display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Secondary CTA Button</span>
            <Toggle id={`slide-${index}-showseccta`} checked={slide.showSecondaryCta !== false} onChange={v => update('showSecondaryCta', v)} label="Show" />
          </div>
          <div className="admin-form-row-2">
            <div>
              <FieldLabel htmlFor={`slide-${index}-secctatext`}>Button Text</FieldLabel>
              <TextField id={`slide-${index}-secctatext`} value={slide.secondaryCtaText} onChange={v => update('secondaryCtaText', v)} placeholder="e.g. See the Craft" />
            </div>
            <div>
              <FieldLabel htmlFor={`slide-${index}-secctalink`}>Button Link (URL)</FieldLabel>
              <TextField id={`slide-${index}-secctalink`} value={slide.secondaryCtaLink} onChange={v => update('secondaryCtaLink', v)} placeholder="e.g. /#craft-journey" />
            </div>
          </div>
        </div>

        {/* Below-Image Shop Now Button (Right Column) */}
        <div style={{ background: 'rgba(15,22,34,0.03)', border: '1px solid rgba(15,22,34,0.09)', borderRadius: '8px', padding: '1rem', display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-color)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Shop Now Button (Below Right Image)
            </span>
            <Toggle
              id={`slide-${index}-showrightcta`}
              checked={slide.showRightCta !== false}
              onChange={v => update('showRightCta', v)}
              label="Show below image"
            />
          </div>
          <div className="admin-form-row-2">
            <div>
              <FieldLabel htmlFor={`slide-${index}-rightctatext`}>Button Label</FieldLabel>
              <TextField
                id={`slide-${index}-rightctatext`}
                value={slide.rightCtaText ?? DEFAULT_HERO_RIGHT_CTA.rightCtaText}
                onChange={v => update('rightCtaText', v)}
                placeholder="SHOP NOW →"
              />
            </div>
            <div>
              <FieldLabel htmlFor={`slide-${index}-rightctalink`}>Destination URL</FieldLabel>
              <TextField
                id={`slide-${index}-rightctalink`}
                value={slide.rightCtaLink ?? DEFAULT_HERO_RIGHT_CTA.rightCtaLink}
                onChange={v => update('rightCtaLink', v)}
                placeholder="/shop?type=sports"
              />
            </div>
          </div>
        </div>

        {/* Extra Options */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-color)' }}>
          <Toggle id={`slide-${index}-countdown`} checked={!!slide.showCountdown} onChange={v => update('showCountdown', v)} label="Show countdown timer" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FieldLabel htmlFor={`slide-${index}-overlay`}>Overlay opacity</FieldLabel>
            <input
              id={`slide-${index}-overlay`}
              type="range" min="0" max="90" step="5"
              value={slide.overlayOpacity ?? 65}
              onChange={e => update('overlayOpacity', Number(e.target.value))}
              style={{ width: '100px' }}
            />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', minWidth: '36px' }}>{slide.overlayOpacity ?? 65}%</span>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="btn btn-primary"
              style={{ padding: '0.5rem 1.15rem', fontSize: '0.84rem', fontWeight: 600 }}
            >
              {saving ? 'Saving...' : 'Save Banner'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

const DEFAULT_PAGE_HERO_KEYS = [
  { slug: 'shop', label: 'Shop All (/shop)' },
  { slug: 'mens', label: "Men's Collection (/shop?category=mens)" },
  { slug: 'womens', label: "Women's Collection (/shop?category=womens)" },
  { slug: 'sale', label: 'Seasonal Offers (/shop?sale=true)' },
  { slug: 'about', label: 'About Us (/about)' },
  { slug: 'contact', label: 'Contact Us (/contact)' },
  { slug: 'features', label: 'Hands-Free Technology (/features)' },
  { slug: 'faq', label: 'FAQ (/faq)' },
  { slug: 'shipping-returns', label: 'Shipping & Returns (/shipping-returns)' },
  { slug: 'blog', label: 'Blog & Guides (/blog)' },
];

export default function AdminVisualCMS() {
  const [activeTab, setActiveTab] = useState('hero');
  const [images, setImages] = useState(DEFAULT_SECTION_IMAGES);
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
  const [layoutConfig, setLayoutConfig] = useState(DEFAULT_HERO_LAYOUT_CONFIG);
  const [pageHeroes, setPageHeroes] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSlides, setSavingSlides] = useState(false);
  const [savingPages, setSavingPages] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [sectionsRes, heroRes, pagesRes] = await Promise.all([
          fetch('/api/admin/cms/sections', { cache: 'no-store' }),
          fetch('/api/admin/hero-banner', { cache: 'no-store' }),
          fetch('/api/admin/page-heroes', { cache: 'no-store' }),
        ]);
        const sectionsData = await sectionsRes.json();
        const heroData = await heroRes.json();
        const pagesData = await pagesRes.json();

        if (sectionsData.success && sectionsData.images) {
          setImages(prev => ({ ...prev, ...sectionsData.images }));
        }
        if (heroData.success && heroData.banner?.slides?.length > 0) {
          setSlides(sortHeroSlides(heroData.banner.slides));
        }
        if (heroData.success && heroData.banner?.layoutConfig) {
          setLayoutConfig(normalizeHeroLayoutConfig(heroData.banner.layoutConfig));
        }
        if (pagesData.success && pagesData.pages) {
          setPageHeroes(pagesData.pages);
        }
      } catch (err) {
        setError('Failed to load CMS configuration.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handlePageHeroChange = (slug, field, value) => {
    setPageHeroes(prev => ({
      ...prev,
      [slug]: {
        ...(prev[slug] || { slug }),
        [field]: value,
      },
    }));
  };

  const handleSavePageHeroes = async () => {
    setSavingPages(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/admin/page-heroes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: pageHeroes }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('All page hero banners & marketing copy saved and published!');
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to save page heroes.');
      }
    } catch {
      setError('Network error while saving page heroes.');
    } finally {
      setSavingPages(false);
    }
  };

  const handleImageChange = (key, value) => {
    setImages(prev => ({ ...prev, [key]: value }));
  };

  const handlePatchSlide = useCallback((index, patch) => {
    setSlides(prev => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }, []);

  const handleMoveSlide = useCallback((index, direction) => {
    setSlides(prev => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((s, idx) => ({ ...s, order: idx }));
    });
  }, []);

  const handleDeleteSlide = useCallback((index) => {
    setSlides(prev => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index).map((s, idx) => ({ ...s, order: idx }));
    });
  }, []);

  const handleAddSlide = useCallback(() => {
    const newId = `slide-${Date.now()}`;
    setSlides(prev => [
      ...prev,
      {
        id: newId,
        image: '',
        mobileImage: '',
        order: prev.length,
        tagline: '✦ SLIDEEASE™ • NEW CAMPAIGN',
        heading: 'New Hero Headline',
        description: 'Add a short marketing description for this banner.',
        ctaText: 'Explore Collection',
        ctaLink: '/shop',
        secondaryCtaText: 'Find Your Size',
        secondaryCtaLink: '/size-guide',
        showRightCta: true,
        rightCtaText: DEFAULT_HERO_RIGHT_CTA.rightCtaText,
        rightCtaLink: DEFAULT_HERO_RIGHT_CTA.rightCtaLink,
        showTagline: true,
        showHeading: true,
        showDescription: true,
        showCta: true,
        showSecondaryCta: true,
        showCountdown: false,
        isActive: true,
        textAlign: 'left',
        overlayOpacity: 0,
      },
    ]);
    // Smoothly scroll to the newly added banner card so its upload field is immediately visible
    setTimeout(() => {
      const el = document.getElementById(`hero-banner-card-${newId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }, []);

  const handleSaveImages = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/admin/cms/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(images),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Section images saved successfully!');
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to save section images.');
      }
    } catch (err) {
      setError('An unexpected error occurred while saving images.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSlides = async () => {
    setSavingSlides(true);
    setMessage('');
    setError('');
    const slidesToSave = slides.map((slide, idx) => ({
      ...slide,
      order: idx,
      image: typeof slide.image === 'string' ? slide.image.trim() : '',
      mobileImage: typeof slide.mobileImage === 'string' ? slide.mobileImage.trim() : '',
    }));

    const missingActiveImage = slidesToSave.findIndex(s => s.isActive !== false && !s.image);
    if (missingActiveImage !== -1) {
      setError(`Banner ${missingActiveImage + 1} is Active and requires an uploaded image before saving. Please upload a banner image or mark it Hidden.`);
      setSavingSlides(false);
      return;
    }

    try {
      const normalizedLayout = normalizeHeroLayoutConfig(layoutConfig);

      const res = await fetch('/api/admin/hero-banner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides: slidesToSave, layoutConfig: normalizedLayout }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.layoutConfig) setLayoutConfig(normalizeHeroLayoutConfig(data.layoutConfig));
        if (Array.isArray(data.slides)) setSlides(sortHeroSlides(data.slides));
        setMessage('Hero layout settings & banners saved! Live storefront updated.');
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to save hero slide content.');
      }
    } catch (err) {
      setError('An unexpected error occurred while saving slide content.');
    } finally {
      setSavingSlides(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Loading Visual CMS...
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'hero', label: 'Homepage Hero' },
    { id: 'pageHeroes', label: 'All Page Heroes & Copy' },
    { id: 'pages', label: 'Section Images' },
    { id: 'style', label: 'Shop by Style' },
    { id: 'story', label: 'Innovation & Tech' },
    { id: 'instagram', label: 'Instagram Gallery' },
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', color: 'var(--primary-color)', margin: 0 }}>
            Visual CMS & Section Management
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.4rem' }}>
            Manage hero banner content, site imagery, and storefront sections via MongoDB persistence.
          </p>
        </div>
      </div>

      {/* Status Messages */}
      {message && (
        <div style={{ padding: '12px 16px', background: 'rgba(21, 128, 61, 0.08)', border: '1px solid #15803d', borderRadius: '8px', color: '#15803d', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          {message}
        </div>
      )}
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(185, 28, 28, 0.08)', border: '1px solid #b91c1c', borderRadius: '8px', color: '#b91c1c', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
          {error}
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0', borderBottom: '2px solid var(--border-color)', marginBottom: '2rem', overflowX: 'auto' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.75rem 1.3rem',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-color)' : '2px solid transparent',
              marginBottom: '-2px',
              color: activeTab === tab.id ? 'var(--primary-color)' : 'var(--text-muted)',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '0.9rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1: HERO BANNERS ── */}
      {activeTab === 'hero' && (
        <div>
          {/* Info Banner */}
          <div style={{ background: 'linear-gradient(135deg, rgba(184,151,62,0.08), rgba(184,151,62,0.03))', border: '1px solid rgba(184,151,62,0.3)', borderRadius: '10px', padding: '1rem 1.4rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color,#b8973e)" strokeWidth="2" style={{ marginTop: '1px', flexShrink: 0 }}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <div style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>
              <strong>Hero Slide Content:</strong> Edit heading, description, CTA buttons, and visibility per slide. Each slide also has its own background image upload. Click <strong>Save Slide Content</strong> to persist changes.
            </div>
          </div>

          {/* Permanent Hero Layout & Carousel Settings */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.35rem 1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)', display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--primary-color)' }}>Permanent Hero Layout &amp; Carousel Settings</h3>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Saved in MongoDB. Applies automatically to every current and future banner uploaded via Visual CMS.
                </p>
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.6rem', borderRadius: '999px', background: 'rgba(15,22,34,0.08)', color: 'var(--primary-color)' }}>
                Split Layout Locked
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {[
                'Layout: Split (2-Column)',
                'Content: Left',
                'Image: Right',
                'Image Fit: Contain (No Crop)',
                'Full Image Visibility: Enabled',
              ].map((pill) => (
                <span key={pill} style={{ fontSize: '0.76rem', fontWeight: 600, padding: '0.3rem 0.65rem', borderRadius: '6px', background: 'var(--bg-secondary, #f9f6f0)', border: '1px solid var(--border-color)', color: 'var(--primary-color)' }}>
                  {pill}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-color)' }}>
              <Toggle
                id="hero-layout-autoplay"
                checked={layoutConfig.autoplay !== false}
                onChange={v => setLayoutConfig(prev => ({ ...prev, autoplay: v }))}
                label="Auto-rotate banners"
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <FieldLabel htmlFor="hero-layout-interval">Interval (sec)</FieldLabel>
                <input
                  id="hero-layout-interval"
                  type="number"
                  min={2}
                  max={15}
                  step={1}
                  value={Math.round((Number(layoutConfig.autoplayIntervalMs) || 5000) / 1000)}
                  onChange={e => {
                    const secs = Math.min(15, Math.max(2, Number(e.target.value) || 5));
                    setLayoutConfig(prev => ({ ...prev, autoplayIntervalMs: secs * 1000 }));
                  }}
                  style={{ width: '72px', padding: '0.4rem 0.55rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.88rem' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <FieldLabel htmlFor="hero-layout-transition">Transition</FieldLabel>
                <select
                  id="hero-layout-transition"
                  value={layoutConfig.transition === 'slide' ? 'slide' : 'fade'}
                  onChange={e => setLayoutConfig(prev => ({ ...prev, transition: e.target.value }))}
                  style={{ padding: '0.4rem 0.65rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.88rem', background: '#fff' }}
                >
                  <option value="fade">Fade</option>
                  <option value="slide">Horizontal Slide</option>
                </select>
              </div>
            </div>
          </div>

          {/* Slide Editors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {slides.map((slide, idx) => (
              <SlideContentEditor
                key={slide.id || idx}
                slide={slide}
                index={idx}
                totalSlides={slides.length}
                onPatch={handlePatchSlide}
                onMoveUp={(i) => handleMoveSlide(i, -1)}
                onMoveDown={(i) => handleMoveSlide(i, 1)}
                onDelete={handleDeleteSlide}
                onSave={handleSaveSlides}
                saving={savingSlides}
              />
            ))}
          </div>

          {/* Add Banner & Save Slide Content */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={handleAddSlide}
              className="btn btn-outline"
              style={{ padding: '0.68rem 1.3rem', fontWeight: 600 }}
            >
              + Add New Banner
            </button>
            <button
              type="button"
              onClick={handleSaveSlides}
              disabled={savingSlides}
              className="btn btn-primary"
              style={{ padding: '0.75rem 1.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              {savingSlides ? (
                <>
                  <div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Saving...
                </>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                  Save Layout &amp; Banners
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 1B: ALL PAGE HEROES & COPY ── */}
      {activeTab === 'pageHeroes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary-color)' }}>Page-by-Page Hero Banners &amp; Marketing Copy</h3>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Upload Cloudinary hero images, adjust focal position, and edit taglines, headings, descriptions, and CTAs for every page.
              </p>
            </div>
            <button type="button" onClick={handleSavePageHeroes} disabled={savingPages} className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontWeight: 600 }}>
              {savingPages ? 'Publishing...' : 'Save & Publish All Page Heroes'}
            </button>
          </div>

          {DEFAULT_PAGE_HERO_KEYS.map(({ slug, label }) => {
            const p = pageHeroes[slug] || { slug, showTagline: true, showHeading: true, showDescription: true, showCta: true };
            return (
              <div key={slug} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--primary-color)' }}>{label}</h4>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Slug: {slug}</span>
                </div>

                <ImageUploadSlot
                  id={`page-hero-img-${slug}`}
                  label="Hero Image (Cloudinary)"
                  folder="slideease/cms/pages"
                  value={p.image || ''}
                  onChange={val => handlePageHeroChange(slug, 'image', val)}
                  onUploadComplete={asset => handlePageHeroChange(slug, 'imagePublicId', asset.publicId)}
                />

                <div className="admin-form-row-2">
                  <div>
                    <FieldLabel htmlFor={`ph-${slug}-tagline`}>Tagline / Eyebrow</FieldLabel>
                    <TextField id={`ph-${slug}-tagline`} value={p.tagline} onChange={v => handlePageHeroChange(slug, 'tagline', v)} placeholder="✦ SLIDEEASE™" />
                    <div style={{ marginTop: '0.4rem' }}>
                      <Toggle id={`ph-${slug}-showtag`} checked={p.showTagline !== false} onChange={v => handlePageHeroChange(slug, 'showTagline', v)} label="Show tagline" />
                    </div>
                  </div>
                  <div>
                    <FieldLabel htmlFor={`ph-${slug}-pos`}>Image Focal Position</FieldLabel>
                    <select
                      id={`ph-${slug}-pos`}
                      value={p.objectPosition || 'center center'}
                      onChange={e => handlePageHeroChange(slug, 'objectPosition', e.target.value)}
                      style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.88rem', background: '#fff' }}
                    >
                      <option value="center center">Center</option>
                      <option value="center top">Top Center</option>
                      <option value="center bottom">Bottom Center</option>
                      <option value="left center">Left</option>
                      <option value="right center">Right</option>
                    </select>
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor={`ph-${slug}-heading`}>Main Heading</FieldLabel>
                  <TextField id={`ph-${slug}-heading`} value={p.heading} onChange={v => handlePageHeroChange(slug, 'heading', v)} placeholder="Page hero headline..." />
                  <div style={{ marginTop: '0.4rem' }}>
                    <Toggle id={`ph-${slug}-showhead`} checked={p.showHeading !== false} onChange={v => handlePageHeroChange(slug, 'showHeading', v)} label="Show heading" />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor={`ph-${slug}-desc`}>Marketing Description</FieldLabel>
                  <TextField id={`ph-${slug}-desc`} value={p.description} onChange={v => handlePageHeroChange(slug, 'description', v)} multiline placeholder="Page-specific description..." />
                  <div style={{ marginTop: '0.4rem' }}>
                    <Toggle id={`ph-${slug}-showdesc`} checked={p.showDescription !== false} onChange={v => handlePageHeroChange(slug, 'showDescription', v)} label="Show description" />
                  </div>
                </div>

                <div className="admin-form-row-2">
                  <div>
                    <FieldLabel htmlFor={`ph-${slug}-cta`}>Primary CTA Label</FieldLabel>
                    <TextField id={`ph-${slug}-cta`} value={p.ctaText} onChange={v => handlePageHeroChange(slug, 'ctaText', v)} placeholder="e.g. Explore Collection" />
                  </div>
                  <div>
                    <FieldLabel htmlFor={`ph-${slug}-ctalink`}>Primary CTA Link</FieldLabel>
                    <TextField id={`ph-${slug}-ctalink`} value={p.ctaLink} onChange={v => handlePageHeroChange(slug, 'ctaLink', v)} placeholder="/shop" />
                  </div>
                </div>
                <Toggle id={`ph-${slug}-showcta`} checked={p.showCta !== false} onChange={v => handlePageHeroChange(slug, 'showCta', v)} label="Show Primary CTA button" />
              </div>
            );
          })}

          <div style={{ textAlign: 'right' }}>
            <button type="button" onClick={handleSavePageHeroes} disabled={savingPages} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontWeight: 600 }}>
              {savingPages ? 'Publishing...' : 'Save & Publish All Page Heroes'}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: ABOUT & CONTACT ── */}
      {activeTab === 'pages' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {[
            { key: 'aboutHeroImage', label: 'About Page Hero Banner', hint: 'Top header banner on the /about story page.' },
            { key: 'contactHeroImage', label: 'Contact Page Hero Banner', hint: 'Top header banner on the /contact page.' },
          ].map(({ key, label, hint }) => (
            <div key={key} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.8rem', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.1rem', color: 'var(--primary-color)' }}>{label}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.2rem' }}>{hint}</p>
              <ImageUploadSlot id={`slot-${key}`} label={label} value={images[key]} onChange={val => handleImageChange(key, val)} />
            </div>
          ))}

          {/* Shop Page — Effortless Innovation Banner */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.8rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.1rem', color: 'var(--primary-color)' }}>Shop Page — Effortless Innovation</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.2rem' }}>
              Feature image shown in the &quot;Engineered for Instant, Hands-Free Entry&quot; banner on the Shop (/shop) page.
            </p>
            <ImageUploadSlot
              id="slot-weavingGuildsImage"
              label="Shop Page — Effortless Innovation"
              value={images.weavingGuildsImage}
              onChange={val => handleImageChange('weavingGuildsImage', val)}
            />
          </div>

          {/* About Page — Walk Light, Walk Right */}
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.8rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.1rem', color: 'var(--primary-color)' }}>About Page — Walk Light, Walk Right</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.2rem' }}>
              Right-side feature image in the "Walk Light, Walk Right" section on the About (/about) page.
            </p>
            <ImageUploadSlot
              id="slot-walkLightImage"
              label="About Page — Walk Light"
              value={images.walkLightImage}
              onChange={val => handleImageChange('walkLightImage', val)}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
            <button type="button" onClick={handleSaveImages} disabled={saving} className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontWeight: 600 }}>
              {saving ? 'Saving...' : 'Save Page Images'}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 3: SHOP BY STYLE ── */}
      {activeTab === 'style' && (
        <div>
          <div style={{ marginBottom: '1.2rem' }}>
            <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.2rem', color: 'var(--primary-color)' }}>Homepage → Shop by Style (4 Category Images)</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Control the four circular category showcase images on the homepage.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {[
              { key: 'styleImage1', label: "Men's Slip-On Sneakers" },
              { key: 'styleImage2', label: "Women's Slip-On Sneakers" },
              { key: 'styleImage3', label: 'Hands-Free Everyday Sneakers' },
              { key: 'styleImage4', label: 'Sports & Walking Shoes' },
            ].map(({ key, label }) => (
              <div key={key} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
                <ImageUploadSlot id={`slot-${key}`} label={label} value={images[key]} onChange={val => handleImageChange(key, val)} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="button" onClick={handleSaveImages} disabled={saving} className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontWeight: 600 }}>
              {saving ? 'Saving...' : 'Save Style Images'}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 4: INNOVATION & TECH ── */}
      {activeTab === 'story' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.8rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem', color: 'var(--primary-color)' }}>Innovation &amp; Engineering Section</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Feature images for the flexible rebound heel technology and engineering showcase.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              <ImageUploadSlot id="slot-ramji-left" label="Left Image (Heel Tech)" value={images.ramjiLeftImage} onChange={val => handleImageChange('ramjiLeftImage', val)} />
              <ImageUploadSlot id="slot-ramji-right" label="Right Image (Cushioning Detail)" value={images.ramjiRightImage} onChange={val => handleImageChange('ramjiRightImage', val)} />
            </div>
          </div>
          <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.8rem', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem', color: 'var(--primary-color)' }}>Effortless Innovation Section</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Right-side footwear lifestyle image in the &quot;Engineered for Instant, Hands-Free Entry&quot; section.</p>
            <ImageUploadSlot id="slot-modern-classic" label="Modern Indian Classic — Right Image" value={images.modernClassicImage} onChange={val => handleImageChange('modernClassicImage', val)} />
          </div>
          <div style={{ textAlign: 'right' }}>
            <button type="button" onClick={handleSaveImages} disabled={saving} className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontWeight: 600 }}>
              {saving ? 'Saving...' : 'Save Story Images'}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 5: INSTAGRAM GALLERY ── */}
      {activeTab === 'instagram' && (
        <div>
          <div style={{ marginBottom: '1.2rem' }}>
            <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.2rem', color: 'var(--primary-color)' }}>Homepage → Instagram Community Grid (6 Images)</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Each of the 6 community styling photos can be replaced independently.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div key={num} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.4rem', boxShadow: 'var(--shadow-sm)' }}>
                <ImageUploadSlot id={`slot-instagram-${num}`} label={`Instagram — Image ${num}`} value={images[`instagramImage${num}`]} onChange={val => handleImageChange(`instagramImage${num}`, val)} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="button" onClick={handleSaveImages} disabled={saving} className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontWeight: 600 }}>
              {saving ? 'Saving...' : 'Save Instagram Images'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
