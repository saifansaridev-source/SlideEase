import React from 'react';
import Link from 'next/link';
import { getCmsPage } from '@/lib/cms';
import PageHero from '@/components/PageHero';

export async function generateMetadata() {
  const cmsPage = await getCmsPage('features');
  return {
    title: cmsPage?.metaTitle || 'Hands-Free Technology | SlideEase™ Footwear',
    description: cmsPage?.metaDesc || 'No bending. No hassle. Just step in. Explore SlideEase™ hands-free footwear engineering and lightweight everyday comfort.',
  };
}

export default async function FeaturesPage() {
  const cmsPage = await getCmsPage('features');
  const heroTitle = cmsPage?.title || 'No Bending. No Hassle. Just Step In.';

  return (
    <>
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link href="/">Home</Link></li>
            <li className="breadcrumb-active">Hands-Free Technology</li>
          </ol>
        </div>
      </nav>

      <PageHero
        id="features-hero-section"
        tagline="✦ HANDS-FREE TECHNOLOGY"
        title={heroTitle}
        description="Experience the convenience of hands-free footwear. SlideEase is designed to make putting on your shoes easier, helping you get ready quickly and move through your day with less effort."
        image="/assets/campaigns/hero-easy-entry.jpg"
        imageAlt="SlideEase easy step-in hands-free footwear demonstration"
        ctaText="Explore Hands-Free Footwear"
        ctaLink="/shop"
      />

      <section className="section-padding" style={{ backgroundColor: 'var(--bg-white)' }}>
        <div className="container legal-content" style={{ maxWidth: '960px' }}>
          {cmsPage?.content ? (
            <div dangerouslySetInnerHTML={{ __html: cmsPage.content }} />
          ) : (
            <div>
              <h2>Engineered for Effortless Movement</h2>
              <p>SlideEase combines flexible rebound heel-counter technology with modern ergonomic footwear engineering.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', margin: '2rem 0' }}>
                <div style={{ background: 'var(--bg-light)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <h3>✦ Hands-Free Slip-On</h3>
                  <p>Precision-molded heel cup and intuitive entry design allowing you to step in effortlessly without bending down or adjusting straps.</p>
                </div>
                <div style={{ background: 'var(--bg-light)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <h3>✦ Dual-Density Memory Foam</h3>
                  <p>Custom-engineered footbed layer that absorbs ground impact and cushions each step with continuous pressure-relief.</p>
                </div>
                <div style={{ background: 'var(--bg-light)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <h3>✦ Water-Resistant Vegan Leather</h3>
                  <p>Cruelty-free, breathable microfiber leather engineered for monsoon durability and easy damp-cloth cleaning.</p>
                </div>
                <div style={{ background: 'var(--bg-light)', padding: '1.5rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <h3>✦ Arch-Support Contoured Footbed</h3>
                  <p>Orthopedic-grade arch contouring that maintains balanced body posture throughout long commute and workday wear.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
