import React from 'react';
import Link from 'next/link';

/**
 * Reusable responsive PageHero component.
 * Displays clean page-specific marketing copy alongside an uncropped campaign visual
 * (never overlaying duplicate text on top of campaign artwork).
 */
export default function PageHero({
  id,
  tagline,
  title,
  description,
  image,
  imageAlt = 'SlideEase hands-free footwear',
  objectPosition = 'center center',
  ctaText,
  ctaLink,
  secondaryCtaText,
  secondaryCtaLink,
  compact = false,
}) {
  if (!image) {
    return (
      <section
        id={id}
        style={{
          background: 'linear-gradient(135deg, #0f1622 0%, #1a2638 100%)',
          color: '#ffffff',
          padding: compact ? '2.5rem 1.5rem' : '3.5rem 1.5rem',
          textAlign: 'center',
        }}
      >
        <div className="container" style={{ maxWidth: '760px' }}>
          {tagline && (
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--accent-color, #c9a961)',
                marginBottom: '0.65rem',
              }}
            >
              {tagline}
            </span>
          )}
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
              fontWeight: 800,
              color: '#ffffff',
              margin: '0 0 0.75rem',
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
          {description && (
            <p
              style={{
                fontSize: '1rem',
                color: 'rgba(255, 255, 255, 0.82)',
                margin: 0,
                lineHeight: 1.65,
              }}
            >
              {description}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      style={{
        background: 'linear-gradient(135deg, #faf8f4 0%, #f1ede4 100%)',
        borderBottom: '1px solid var(--border-color, #e5e7eb)',
        padding: 'clamp(2rem, 4vw, 3.5rem) 0',
      }}
    >
      <div className="container" style={{ padding: '0 1.5rem' }}>
        <div className="campaign-page-hero-grid">
          <div className="campaign-page-hero-copy">
            {tagline && (
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-dark, #9a7b2c)',
                  marginBottom: '0.75rem',
                }}
              >
                {tagline}
              </span>
            )}
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--primary-color, #0f1622)',
                margin: '0 0 1rem',
                lineHeight: 1.18,
              }}
            >
              {title}
            </h1>
            {description && (
              <p
                style={{
                  fontSize: '1.02rem',
                  color: '#374151',
                  margin: '0 0 1.5rem',
                  lineHeight: 1.7,
                  maxWidth: '560px',
                }}
              >
                {description}
              </p>
            )}
            {(ctaText || secondaryCtaText) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
                {ctaText && ctaLink && (
                  <Link href={ctaLink} className="btn btn-primary" style={{ padding: '0.8rem 1.6rem' }}>
                    {ctaText}
                  </Link>
                )}
                {secondaryCtaText && secondaryCtaLink && (
                  <Link href={secondaryCtaLink} className="btn btn-outline" style={{ padding: '0.8rem 1.5rem' }}>
                    {secondaryCtaText}
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="campaign-page-hero-media">
            <img
              src={image}
              alt={imageAlt}
              fetchPriority="high"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                borderRadius: '14px',
                boxShadow: '0 14px 40px rgba(15, 22, 34, 0.12)',
                objectFit: 'contain',
                objectPosition,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
