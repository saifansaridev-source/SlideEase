'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';

export default function FaqClient({ initialFaqs = [], hero }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [openIndex, setOpenIndex] = useState(0);

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'ordering', label: 'Ordering' },
    { id: 'shipping', label: 'Shipping' },
    { id: 'returns', label: 'Returns' },
    { id: 'products', label: 'Products' },
    { id: 'account', label: 'Account' },
  ];

  const filteredFaqs = selectedCat === 'all'
    ? initialFaqs
    : initialFaqs.filter((item) => item.category === selectedCat);

  const toggleFaq = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <>
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link href="/">Home</Link></li>
            <li className="breadcrumb-active">FAQs</li>
          </ol>
        </div>
      </nav>

      <PageHero
        id="faq-hero-section"
        tagline={hero?.showTagline !== false ? (hero?.tagline || '✦ COMFORT & SUPPORT') : ''}
        title={hero?.showHeading !== false ? (hero?.heading || 'Comfort for Every Step.') : ''}
        description={hero?.showDescription !== false ? (hero?.description || 'Enjoy footwear designed around everyday comfort and easy movement.') : ''}
        image={hero?.image || ''}
        imageAlt={hero?.heading || 'SlideEase comfortable everyday footwear'}
        objectPosition={hero?.objectPosition || 'center center'}
        ctaText={hero?.showCta !== false ? (hero?.ctaText || 'Discover More') : ''}
        ctaLink={hero?.ctaLink || '/shop'}
      />

      {/* FAQ Category Tabs */}
      <section className="container" style={{ padding: '3rem 1.5rem 1rem' }}>
        <div className="shop-categories-tab" id="faq-category-tabs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-tab-btn ${selectedCat === cat.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedCat(cat.id);
                setOpenIndex(0);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* FAQ Accordions */}
      <section className="section-padding" style={{ paddingTop: '1rem' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          {filteredFaqs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', backgroundColor: 'var(--bg-white)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <p style={{ margin: 0, fontSize: '1rem' }}>No FAQs available in this category yet. Please check another tab or contact our support team.</p>
            </div>
          ) : (
            <div className="faq-accordion-container" id="faq-container">
              {filteredFaqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item._id || idx} className={`faq-item ${isOpen ? 'active' : ''}`} data-category={item.category}>
                    <button
                      type="button"
                      className="faq-header"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      style={{ cursor: 'pointer', width: '100%', textAlign: 'left', background: 'none', border: 'none' }}
                    >
                      <span className="faq-question">{item.question}</span>
                      <span className="faq-toggle-icon" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
                    </button>
                    <div className="faq-body" style={{ display: isOpen ? 'block' : 'none' }}>
                      <div className="faq-content">{item.answer}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Still need help? */}
          <div style={{ textAlign: 'center', marginTop: '4rem', padding: '3rem 2rem', backgroundColor: 'var(--bg-white)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Still Have Questions?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Our customer support team is available Monday to Saturday, 10 AM to 7 PM IST.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/contact" className="btn btn-primary">Contact Support</Link>
              <Link href="/size-guide" className="btn btn-outline">View Size Guide</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
