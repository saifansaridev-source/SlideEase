'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DEFAULT_SIZE_GUIDE_IMAGE } from '@/lib/size-guide-data';

export default function SizeGuideModal({ isOpen, onClose, imageUrl: propImageUrl = null }) {
  const [imgSrc, setImgSrc] = useState(propImageUrl || DEFAULT_SIZE_GUIDE_IMAGE);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (propImageUrl) {
      setImgSrc(propImageUrl);
      return;
    }
    fetch('/api/settings/size-guide', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.imageUrl) {
          setImgSrc(res.data.imageUrl);
        }
      })
      .catch(() => {});
  }, [propImageUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setZoomed(false);
      return;
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay active"
      id="size-guide-modal"
      role="dialog"
      aria-modal="true"
      aria-label="SlideEase Universal Sizing and Fit Guide"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10050,
        backgroundColor: 'rgba(10, 16, 28, 0.78)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '920px',
          maxHeight: '92dvh',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '0.9rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#faf8f5',
            flexShrink: 0,
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)',
                fontWeight: 700,
                color: 'var(--primary-color)',
              }}
            >
              SlideEase™ Universal Sizing &amp; Fit Guide
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Foot length in inches = Your SlideEase™ Size • Between sizes? Round UP.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              style={{
                padding: '0.38rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: zoomed ? 'var(--primary-color)' : '#ffffff',
                color: zoomed ? '#ffffff' : 'var(--primary-color)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {zoomed ? 'Fit to Screen' : '🔍 Zoom In'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close size guide modal"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                fontSize: '1.35rem',
                lineHeight: 1,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              &times;
            </button>
          </div>
        </div>

        {/* Original Size Guide Image Body (Scrollable & Pinch/Zoom Friendly) */}
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            backgroundColor: '#f6f2ea',
            padding: '12px',
            display: 'flex',
            alignItems: zoomed ? 'flex-start' : 'center',
            justifyContent: zoomed ? 'flex-start' : 'center',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <img
            src={imgSrc}
            alt="SlideEase Universal Sizing and Fit Guide for Men and Women"
            onError={() => {
              if (imgSrc !== DEFAULT_SIZE_GUIDE_IMAGE) {
                setImgSrc(DEFAULT_SIZE_GUIDE_IMAGE);
              }
            }}
            onClick={() => setZoomed((z) => !z)}
            style={{
              width: zoomed ? '160%' : '100%',
              maxWidth: zoomed ? 'none' : '100%',
              height: 'auto',
              maxHeight: zoomed ? 'none' : 'calc(92dvh - 150px)',
              objectFit: 'contain',
              borderRadius: '8px',
              cursor: zoomed ? 'zoom-out' : 'zoom-in',
              display: 'block',
              margin: '0 auto',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            }}
          />
        </div>

        {/* Footer Helper Bar */}
        <div
          style={{
            padding: '0.75rem 1.25rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '0.78rem',
            flexShrink: 0,
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>
            Need help finding your exact size?
          </span>
          <Link
            href="/size-guide#fit-finder"
            onClick={onClose}
            style={{
              color: 'var(--accent-dark)',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Take the 30-Second Fit Quiz →
          </Link>
        </div>
      </div>
    </div>
  );
}
