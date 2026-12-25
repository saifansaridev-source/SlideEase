'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import HeroCarousel from '@/components/HeroCarousel';
import NewArrivalsSlider from '@/components/NewArrivalsSlider';
import ProductCard from '@/components/ProductCard';
import Turntable360 from '@/components/Turntable360';
import AnimateIn from '@/components/AnimateIn';
import { PRODUCTS } from '@/data/products';
import { DEFAULT_SECTION_IMAGES } from '@/lib/cms-defaults';

export default function Home() {
  const [catalogProducts, setCatalogProducts] = useState(PRODUCTS);
  const [cmsImages, setCmsImages] = useState(DEFAULT_SECTION_IMAGES);

  useEffect(() => {
    // 1. Fetch live database products
    fetch('/api/products')
      .then((r) => r.json())
      .then((res) => {
        const prods = res.data || res.products;
        if (res.success && Array.isArray(prods) && prods.length > 0) {
          setCatalogProducts(prods);
        }
      })
      .catch(() => {});

    // 2. Fetch admin-managed section images
    fetch('/api/settings/cms-sections', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.images) {
          setCmsImages((prev) => ({ ...prev, ...res.images }));
        }
      })
      .catch(() => {});
  }, []);

  // Dynamically derive sections from database products
  const newArrivals = catalogProducts.slice(0, 6);
  const bestSellers = [...catalogProducts]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);

  // Dynamic resolution for Shop By Style circular showcase (using actual catalog products)
  const styleProd1 = catalogProducts.find((p) => p.id === 'prod-09') || catalogProducts[8] || PRODUCTS[8];
  const styleProd2 = catalogProducts.find((p) => p.id === 'prod-07') || catalogProducts[6] || PRODUCTS[6];
  const styleProd3 = catalogProducts.find((p) => p.id === 'prod-06') || catalogProducts[5] || PRODUCTS[5];
  const styleProd4 = catalogProducts.find((p) => p.id === 'prod-02') || catalogProducts[1] || PRODUCTS[1];

  const styleImg1 = (cmsImages.styleImage1 && !cmsImages.styleImage1.includes('/assets/'))
    ? cmsImages.styleImage1
    : (styleProd1?.image || '/products/shoes/shoe_09.png');
  const styleImg2 = (cmsImages.styleImage2 && !cmsImages.styleImage2.includes('/assets/'))
    ? cmsImages.styleImage2
    : (styleProd2?.image || '/products/shoes/shoe_07.png');
  const styleImg3 = (cmsImages.styleImage3 && !cmsImages.styleImage3.includes('/assets/'))
    ? cmsImages.styleImage3
    : (styleProd3?.image || '/products/shoes/shoe_06.png');
  const styleImg4 = (cmsImages.styleImage4 && !cmsImages.styleImage4.includes('/assets/'))
    ? cmsImages.styleImage4
    : (styleProd4?.image || '/products/shoes/shoe_02.png');

  const featuredTestimonial = {
    stars: '★ ★ ★ ★ ★',
    text: '"Game-changer for my daily commute! Being able to just step straight into my shoes without bending down or adjusting laces saves so much time. The CloudStride Slip-Ons look super sharp and feel ridiculously comfortable all day—zero heel rub or shoe bites. Strongly recommend SlideEase™!"',
    author: 'ANJALI NAIR',
    role: 'Verified Buyer, Kochi'
  };

  return (
    <>
      {/* SECTION 1: HERO BANNER CAROUSEL */}
      <HeroCarousel />

      {/* SECTION 2: QUICK CATEGORY GRID (SHOP BY STYLE) */}
      <section className="category-quick-section section-padding" id="category-grid-section">
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">Shop By Style</h2>
            <p className="section-subtitle">Find your perfect hands-free pair from our contemporary footwear collection</p>
          </AnimateIn>

          <div className="category-quick-grid">
            {/* Card 1: Men's Slip-On Sneakers */}
            <AnimateIn variant="fade-up" delay={80}>
              <Link href="/shop?category=mens&subcategory=mens-slip-on" className="category-quick-card" id="category-mens">
                <div className="category-circle-wrapper">
                  <img
                    src={styleImg1}
                    alt="Men's Slip-On Sneakers"
                    className="category-circle-img"
                  />
                  <div className="category-circle-overlay"><span>Shop Now →</span></div>
                </div>
                <span className="category-title-text">Men&apos;s Slip-On Sneakers</span>
                <span className="category-count-text">Instant Step-In</span>
              </Link>
            </AnimateIn>

            {/* Card 2: Women's Slip-On Sneakers */}
            <AnimateIn variant="fade-up" delay={160}>
              <Link href="/shop?category=womens&subcategory=womens-slip-on" className="category-quick-card" id="category-womens">
                <div className="category-circle-wrapper">
                  <img
                    src={styleImg2}
                    alt="Women's Slip-On Sneakers"
                    className="category-circle-img"
                  />
                  <div className="category-circle-overlay"><span>Shop Now →</span></div>
                </div>
                <span className="category-title-text">Women&apos;s Slip-On Sneakers</span>
                <span className="category-count-text">Cloud Comfort</span>
              </Link>
            </AnimateIn>

            {/* Card 3: Hands-Free Everyday Sneakers */}
            <AnimateIn variant="fade-up" delay={240}>
              <Link href="/shop?type=sneakers" className="category-quick-card" id="category-everyday">
                <div className="category-circle-wrapper">
                  <img
                    src={styleImg3}
                    alt="Hands-Free Everyday Sneakers"
                    className="category-circle-img"
                  />
                  <div className="category-circle-overlay"><span>Shop Now →</span></div>
                </div>
                <span className="category-title-text">Hands-Free Everyday Sneakers</span>
                <span className="category-count-text">Smart-Casual</span>
              </Link>
            </AnimateIn>

            {/* Card 4: Sports & Walking Shoes */}
            <AnimateIn variant="fade-up" delay={320}>
              <Link href="/shop?category=mens&subcategory=mens-sports" className="category-quick-card" id="category-sports">
                <div className="category-circle-wrapper">
                  <img
                    src={styleImg4}
                    alt="Sports & Walking Shoes"
                    className="category-circle-img"
                  />
                  <div className="category-circle-overlay"><span>Shop Now →</span></div>
                </div>
                <span className="category-title-text">Sports &amp; Walking Shoes</span>
                <span className="category-count-text">All-Day Motion</span>
              </Link>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE TECHNOLOGY */}
      <section className="craft-journey-section" id="craft-journey">
        <div className="container">
          <AnimateIn variant="fade-up">
            <div className="craft-journey-header">
              <span className="craft-eyebrow">ENGINEERED FOR EFFORTLESS MOTION</span>
              <h2 className="section-title">From Zero-Hands Entry to All-Day Momentum</h2>
              <p className="section-subtitle">We combine flexible rebound heel technology with lightweight ergonomic cushioning—built for commuters, travelers, and busy lifestyles.</p>
            </div>
          </AnimateIn>

          <div className="craft-journey-grid">
            {/* Card 01 */}
            <AnimateIn variant="fade-up" delay={100} style={{ height: '100%' }}>
              <div className="craft-step-card" style={{ height: '100%' }}>
                <span className="craft-step-num">01</span>
                <div className="craft-step-icon-wrap" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <h3 className="craft-step-title">Instant Slide-In Heel</h3>
                <p className="craft-step-text">Our precision-engineered rebound heel counter compresses smoothly as your foot enters and snaps back into place—no hands, no shoehorns, no crushed backs.</p>
                <div className="craft-material-tags">
                  <span className="craft-tag">1-Second Entry</span>
                  <span className="craft-tag">Zero Bending</span>
                  <span className="craft-tag">Spring-Back Cage</span>
                </div>
              </div>
            </AnimateIn>

            {/* Card 02 */}
            <AnimateIn variant="fade-up" delay={200} style={{ height: '100%' }}>
              <div className="craft-step-card" style={{ height: '100%' }}>
                <span className="craft-step-num">02</span>
                <div className="craft-step-icon-wrap" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <h3 className="craft-step-title">Locked-In Fit</h3>
                <p className="craft-step-text">Adaptive stretch-knit uppers and dynamic collar tension hug your foot securely once inside, preventing heel slip whether you&apos;re walking or rushing.</p>
                <div className="craft-material-tags">
                  <span className="craft-tag">Achilles Pillow</span>
                  <span className="craft-tag">Adaptive Upper</span>
                  <span className="craft-tag">Zero Heel Slip</span>
                </div>
              </div>
            </AnimateIn>

            {/* Card 03 */}
            <AnimateIn variant="fade-up" delay={300} style={{ height: '100%' }}>
              <div className="craft-step-card" style={{ height: '100%' }}>
                <span className="craft-step-num">03</span>
                <div className="craft-step-icon-wrap" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                    <path d="M12 12v9"/>
                    <path d="m8 17 4 4 4-4"/>
                  </svg>
                </div>
                <h3 className="craft-step-title">All-Day Propulsion</h3>
                <p className="craft-step-text">Dual-density rebound midsoles absorb impact and return energy with every stride, backed by high-traction outsoles for wet and dry city streets.</p>
                <div className="craft-material-tags">
                  <span className="craft-tag">Rebound Foam</span>
                  <span className="craft-tag">Arch Support</span>
                  <span className="craft-tag">High-Traction Grip</span>
                </div>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 4: NEW ARRIVALS HORIZONTAL SLIDER */}
      <section className="section-padding" id="new-arrivals-section" style={{ backgroundColor: 'var(--bg-light)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">Discover the latest additions to our hands-free step-in footwear collection.</p>
          </AnimateIn>

          <AnimateIn variant="fade-up" delay={150}>
            <NewArrivalsSlider products={newArrivals} />
          </AnimateIn>
        </div>
      </section>

      {/* SECTION 5: CURATED BEST SELLERS GRID */}
      <section className="section-padding" id="bestsellers-products-section">
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">Men&apos;s Hands-Free Collection</h2>
            <p className="section-subtitle">Browse our premium catalog of men&apos;s and women&apos;s slip-on sneakers, loafers, and everyday shoes — engineered with instant step-in heel technology and superior all-day comfort.</p>
          </AnimateIn>

          <div className="product-grid best-sellers-grid">
            {bestSellers.map((product, idx) => (
              <AnimateIn key={product.id} variant="fade-up" delay={idx * 100}>
                <ProductCard product={product} />
              </AnimateIn>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
            <Link href="/shop" className="btn btn-primary">
              View Full Catalog
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 6: INNOVATION & ENGINEERING STORY */}
      <section className="artisan-quote-beat" id="artisan-beat-section">
        <div className="container">
          <div className="artisan-beat-grid">
            <AnimateIn variant="fade-right" style={{ width: '100%', height: '100%' }}>
              <div className="artisan-portrait-wrapper" style={{ height: '100%', backgroundColor: '#111827', borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cmsImages.ramjiLeftImage && (
                  <img
                    src={cmsImages.ramjiLeftImage}
                    alt="SlideEase Flexible Rebound Heel Technology"
                    style={{ width: '100%', height: 'auto', maxHeight: '480px', objectFit: 'contain', objectPosition: 'center', display: 'block' }}
                  />
                )}
                <div className="artisan-portrait-badge">
                  <div className="artisan-name">Rebound Heel Technology</div>
                  <div className="artisan-craft">Tested for Thousands of Hands-Free Entries</div>
                </div>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-left" delay={150}>
              <div className="artisan-quote-content">
                <div className="artisan-quote-mark">“</div>
                <blockquote className="artisan-quote-text">
                  Footwear shouldn&apos;t slow you down at the door. With our flexible rebound heel counter, stepping into your shoes becomes as effortless as taking your first stride.
                </blockquote>
                <p className="artisan-quote-footnote">
                  Every pair of SlideEase™ shoes undergoes rigorous flex-testing to ensure thousands of smooth, hands-free entries without losing structural support or sleek styling.
                </p>
                <div style={{ marginTop: '24px' }}>
                  <Link href="/features" className="btn-hairline-gold">
                    Explore Our Technology →
                  </Link>
                </div>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 7: INTERACTIVE 360° PRODUCT STUDIO */}
      <Turntable360 product={catalogProducts[0] || PRODUCTS[0]} />

      {/* SECTION 8: BRAND STORY */}
      <section className="brand-story-section section-padding" id="brand-heritage-section">
        <div className="container">
          <div className="brand-story-grid">
            <AnimateIn variant="fade-right">
              <div className="brand-story-text">
                <span className="brand-story-sub">EFFORTLESS INNOVATION</span>
                <h2 className="brand-story-h2">Engineered for Instant, Hands-Free Entry</h2>
                <p className="brand-story-p">
                  Say goodbye to untied laces, crushed shoe heels, and bending down every time you head out the door. Every pair of SlideEase™ shoes features our signature spring-back heel counter — precision-engineered to flex smoothly under your foot and snap securely back into place the moment you step in.
                </p>
                <p className="brand-story-p">
                  Crafted with superior, breathable materials and cloud-like ergonomic soles, SlideEase™ delivers a locked-in, tailored fit with zero effort. Whether you are rushing through airport security, heading to the office, or stepping out for the evening, your shoes are ready when you are.
                </p>

                <div className="brand-story-features">
                  <div className="story-feature-item">
                    <div className="story-feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                      </svg>
                    </div>
                    <div>
                      <h4 className="story-feature-title">1-Second Entry</h4>
                      <p className="story-feature-desc">Zero bending, zero laces, zero crushed heels.</p>
                    </div>
                  </div>
                  <div className="story-feature-item">
                    <div className="story-feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                    </div>
                    <div>
                      <h4 className="story-feature-title">Rebound Heel Counter</h4>
                      <p className="story-feature-desc">Precision-built heel spring engineered to last.</p>
                    </div>
                  </div>
                </div>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-left" delay={150}>
              <div className="brand-story-image">
                <img
                  src={cmsImages.modernClassicImage || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800&auto=format&fit=crop&q=80"}
                  alt="Modern hands-free everyday footwear lifestyle"
                />
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 9: STYLING & USE-CASE SECTION */}
      <section className="materials-section section-padding" id="how-to-style-section" style={{ backgroundColor: 'var(--bg-white)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <AnimateIn variant="fade-up">
            <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
              <span className="craft-eyebrow">VERSATILE BY DESIGN</span>
              <h2 className="section-title">How To Style SlideEase™</h2>
              <p className="section-subtitle">Sleek silhouettes engineered for effortless wear — seamlessly elevating office attire, travel outfits, and off-duty looks.</p>
            </div>
          </AnimateIn>

          <div className="materials-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            {/* Card 1: Elevated Executive */}
            <AnimateIn variant="fade-up" delay={80}>
              <div className="material-card" style={{ background: '#fbf9f5', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '100%', padding: 0, textAlign: 'left' }}>
                <img
                  src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80"
                  alt="Elevated Executive office footwear styling"
                  style={{ width: '100%', height: '190px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '1.5rem' }}>
                  <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.15rem', marginBottom: '0.5rem' }}>Elevated Executive</h3>
                  <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem', margin: 0 }}>
                    Pair our Executive Step-In Loafers with tailored trousers, blazers, or crisp button-downs for sharp boardroom polish without sacrificing comfort.
                  </p>
                </div>
              </div>
            </AnimateIn>

            {/* Card 2: Smart-Casual Daily */}
            <AnimateIn variant="fade-up" delay={160}>
              <div className="material-card" style={{ background: '#fbf9f5', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '100%', padding: 0, textAlign: 'left' }}>
                <img
                  src="https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80"
                  alt="Smart-Casual Daily sneaker styling"
                  style={{ width: '100%', height: '190px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '1.5rem' }}>
                  <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.15rem', marginBottom: '0.5rem' }}>Smart-Casual Daily</h3>
                  <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem', margin: 0 }}>
                    Slip into the AeroKnit Slip-On Sneakers with tapered chinos, polo shirts, or dark denim for an understated, contemporary look.
                  </p>
                </div>
              </div>
            </AnimateIn>

            {/* Card 3: Effortless Travel & Active */}
            <AnimateIn variant="fade-up" delay={240}>
              <div className="material-card" style={{ background: '#fbf9f5', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '100%', padding: 0, textAlign: 'left' }}>
                <img
                  src="https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&auto=format&fit=crop&q=80"
                  alt="Effortless Travel and Active walking shoes"
                  style={{ width: '100%', height: '190px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '1.5rem' }}>
                  <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.15rem', marginBottom: '0.5rem' }}>Effortless Travel &amp; Active</h3>
                  <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem', margin: 0 }}>
                    Match the CloudStride Comfort Slip-Ons with joggers, athleisure, or weekend wear — built for fast airport security and all-day walking.
                  </p>
                </div>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 10: MATERIALS & ERGONOMICS SPOTLIGHT */}
      <section className="materials-section section-padding" id="materials-spotlight-section">
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">Designed with Innovation &amp; Ergonomics</h2>
            <p className="section-subtitle">Take a closer look at the performance materials engineered into every pair of SlideEase™ footwear.</p>
          </AnimateIn>

          <div className="materials-grid">
            <AnimateIn variant="fade-up" delay={80}>
              <div className="material-card" style={{ height: '100%' }}>
                <div className="material-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>
                  </svg>
                </div>
                <h3 className="material-h3">Breathable Flex-Knit Upper</h3>
                <p className="material-desc">Lightweight, four-way stretch mesh adapts to your foot shape while keeping airflow constant all day long.</p>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-up" delay={160}>
              <div className="material-card" style={{ height: '100%' }}>
                <div className="material-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
                  </svg>
                </div>
                <h3 className="material-h3">Cloud-Rebound Memory Foam</h3>
                <p className="material-desc">Double-layered ergonomic footbeds contour to your arch to relieve pressure and absorb walking shock.</p>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-up" delay={240}>
              <div className="material-card" style={{ height: '100%' }}>
                <div className="material-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(201, 169, 97, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <h3 className="material-h3">Signature Rebound Heel Cage</h3>
                <p className="material-desc">Reinforced internal rebound structure guides your foot smoothly inside and locks your heel securely in place.</p>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 13: CUSTOMER TESTIMONIAL */}
      <section className="testimonials-section section-padding" id="customer-reviews-section">
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">Loved by Thousands</h2>
            <p className="section-subtitle">See why busy professionals, travelers, and everyday walkers are switching to SlideEase™.</p>
          </AnimateIn>

          <AnimateIn variant="fade-up" delay={150}>
            <div className="testimonial-slider">
              <div className="testimonial-card active" style={{ display: 'block' }}>
                <div className="testimonial-stars" style={{ color: 'var(--accent-color)', fontSize: '1.2rem', marginBottom: '12px' }}>
                  {featuredTestimonial.stars}
                </div>
                <p className="testimonial-text">{featuredTestimonial.text}</p>
                <div className="testimonial-author" style={{ fontWeight: 700, marginTop: '14px', color: 'var(--primary-color)' }}>
                  {featuredTestimonial.author}
                </div>
                <div className="testimonial-author-role" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {featuredTestimonial.role}
                </div>
              </div>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* SECTION 14: TRUST BADGES */}
      <section className="trust-badges-section" id="brand-trust-badges-section">
        <div className="container">
          <div className="trust-badges-grid">
            <AnimateIn variant="fade-up" delay={60}>
              <div className="trust-badge-item">
                <div className="trust-badge-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <h4 className="trust-badge-title">100% Hands-Free</h4>
                <p className="trust-badge-desc">Instant step-in heel technology.</p>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-up" delay={120}>
              <div className="trust-badge-item">
                <div className="trust-badge-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
                  </svg>
                </div>
                <h4 className="trust-badge-title">Superior Comfort</h4>
                <p className="trust-badge-desc">All-day cushioned ergonomic support.</p>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-up" delay={180}>
              <div className="trust-badge-item">
                <div className="trust-badge-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13"/>
                    <polygon points="16 8 20 8 23 11 23 16 16 16 8"/>
                    <circle cx="5.5" cy="18.5" r="2.5"/>
                    <circle cx="18.5" cy="18.5" r="2.5"/>
                  </svg>
                </div>
                <h4 className="trust-badge-title">Free Shipping</h4>
                <p className="trust-badge-desc">On all orders above ₹999.</p>
              </div>
            </AnimateIn>

            <AnimateIn variant="fade-up" delay={240}>
              <div className="trust-badge-item">
                <div className="trust-badge-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 0 1 15.55-6.36L21 8"/>
                    <path d="M21 3v5h-5"/>
                    <path d="M21 12a9 9 0 0 1-15.55 6.36L3 16"/>
                    <path d="M3 21v-5h5"/>
                  </svg>
                </div>
                <h4 className="trust-badge-title">Easy Exchange</h4>
                <p className="trust-badge-desc">7-day hassle-free doorstep exchange.</p>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* SECTION 15: INSTAGRAM COMMUNITY GALLERY */}
      <section className="section-padding" id="instagram-gallery-section" style={{ borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-white)' }}>
        <div className="container">
          <AnimateIn variant="fade-up">
            <h2 className="section-title">Follow Us on Instagram</h2>
            <p className="section-subtitle">
              See how our community steps into effortless style with SlideEase™ Footwear. Follow <a href="https://instagram.com/slideease" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>@SlideEase</a>
            </p>
          </AnimateIn>

          <div className="instagram-grid">
            <AnimateIn variant="fade-up" delay={60}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage1 || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80"} alt="SlideEase hands-free sneakers lifestyle" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 1.2k</span></div>
              </div>
            </AnimateIn>
            <AnimateIn variant="fade-up" delay={120}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage2 || "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&auto=format&fit=crop&q=80"} alt="SlideEase everyday commute shoes" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 980</span></div>
              </div>
            </AnimateIn>
            <AnimateIn variant="fade-up" delay={180}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage3 || "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&auto=format&fit=crop&q=80"} alt="SlideEase travel ready sneakers" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 1.5k</span></div>
              </div>
            </AnimateIn>
            <AnimateIn variant="fade-up" delay={240}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage4 || "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&auto=format&fit=crop&q=80"} alt="SlideEase cushioned outsole detail" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 870</span></div>
              </div>
            </AnimateIn>
            <AnimateIn variant="fade-up" delay={300}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage5 || "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&auto=format&fit=crop&q=80"} alt="SlideEase urban street style" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 2.1k</span></div>
              </div>
            </AnimateIn>
            <AnimateIn variant="fade-up" delay={360}>
              <div className="instagram-item">
                <img src={cmsImages.instagramImage6 || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&auto=format&fit=crop&q=80"} alt="SlideEase minimal slip-on styling" />
                <div className="instagram-overlay"><span className="instagram-likes">❤️ 1.1k</span></div>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>
    </>
  );
}
