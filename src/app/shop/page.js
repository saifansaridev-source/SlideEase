'use client';

import React, { useState, useEffect, useTransition, Suspense, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import PageHero from '@/components/PageHero';

/* ── JSON-LD Breadcrumb ───────────────────────────────────────────────────── */
const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://slideease.in' },
    { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://slideease.in/shop' },
  ],
};

/* ── Shimmer skeleton card ────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="product-card">
      <div
        className="product-card-img-wrapper"
        style={{
          background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.4s infinite',
          height: '260px',
        }}
      />
      <div className="product-card-details" style={{ display:'flex', flexDirection:'column', gap:'0.7rem', padding:'1rem' }}>
        {[60,85,50,100].map((w, i) => (
          <div key={i} style={{ height: i===1?'18px':'14px', width: w+'%', borderRadius:'4px', background:'#e8e8e8' }} />
        ))}
      </div>
    </div>
  );
}

/* ── ShopContent — all filter/sort/fetch logic ───────────────────────────── */
function ShopContent() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  /* ── URL params (Clean Navigation) ── */
  const category    = searchParams.get('category') || 'all';
  const subcategory = searchParams.get('subcategory') || 'all';
  const type        = searchParams.get('type')     || 'all';
  const sort        = searchParams.get('sort')     || 'default';
  const q           = searchParams.get('q')        || '';

  /* ── Fetch state ── */
  const [products,       setProducts]       = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [isFallback,     setIsFallback]     = useState(false);
  const [weavingGuildsImage, setWeavingGuildsImage] = useState('');
  const [pageHeroes, setPageHeroes] = useState({});

  useEffect(() => {
    fetch('/api/categories', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        if (j.success && Array.isArray(j.data)) {
          setCategoriesList(j.data);
        }
      })
      .catch(() => {});

    fetch('/api/settings/cms-sections', { cache: 'no-store' })
      .then(r => r.json())
      .then(res => {
        if (res.success && res.images?.weavingGuildsImage) {
          setWeavingGuildsImage(res.images.weavingGuildsImage);
        }
      })
      .catch(() => {});

    fetch('/api/settings/page-heroes', { cache: 'no-store' })
      .then(r => r.json())
      .then(res => {
        if (res.success && res.pages) {
          setPageHeroes(res.pages);
        }
      })
      .catch(() => {});
  }, []);

  /* ── Fetch products by category / subcategory / search query ── */
  const fetchProducts = useCallback(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (category    !== 'all') p.set('category', category);
    if (subcategory !== 'all') p.set('subcategory', subcategory);
    if (type        !== 'all') p.set('type',     type);
    if (sort        !== 'default') p.set('sort', sort);
    if (q)                     p.set('q',        q);

    fetch('/api/products?' + p.toString())
      .then(r => r.json())
      .then(json => {
        if (json.success && Array.isArray(json.data)) {
          setProducts(json.data);
          setIsFallback(!!json.isFallback);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, subcategory, type, sort, q]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  /* ── Helper: set one URL param, preserve others ── */
  const updateQuery = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all' && value !== 'default') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => router.push(pathname + '?' + params.toString()));
  };

  const isSale = searchParams.get('sale') === 'true';
  const heroKey = isSale ? 'sale' : (category === 'mens' ? 'mens' : category === 'womens' ? 'womens' : 'shop');
  const cmsHero = pageHeroes[heroKey] || {};

  const fallbackConfig = isSale
    ? {
        tagline: '✦ SEASONAL OFFERS',
        title: 'Featured Drops & Seasonal Offers',
        desc: 'Explore limited-time offers on SlideEase™ hands-free sneakers, slip-ons, and everyday walking shoes.',
      }
    : category === 'mens'
    ? {
        tagline: '✦ MEN’S COLLECTION',
        title: 'Everyday Performance. Effortless Style.',
        desc: "Discover men's footwear designed for easy step-in convenience, lightweight comfort, and versatile everyday styling. From busy mornings to daily outings, SlideEase makes every step simpler.",
      }
    : category === 'womens'
    ? {
        tagline: '✦ WOMEN’S COLLECTION',
        title: 'Style That Moves With You.',
        desc: "Discover modern women's footwear that combines effortless convenience, lightweight comfort, and versatile styling. Step in with ease and enjoy comfort throughout your day.",
      }
    : {
        tagline: '✦ SLIDEEASE™ • STEP IN, MOVE FAST',
        title: 'Hands-Free Footwear Catalog',
        desc: "Browse our premium catalog of men's and women's slip-on sneakers, sports runners, and everyday walking shoes — engineered with instant step-in convenience and all-day comfort.",
      };

  const heroConfig = {
    tagline: cmsHero.showTagline !== false ? (cmsHero.tagline || fallbackConfig.tagline) : '',
    title: cmsHero.showHeading !== false ? (cmsHero.heading || fallbackConfig.title) : '',
    desc: cmsHero.showDescription !== false ? (cmsHero.description || fallbackConfig.desc) : '',
    image: cmsHero.image || '',
    objectPosition: cmsHero.objectPosition || 'center center',
    ctaText: cmsHero.showCta !== false ? (cmsHero.ctaText || '') : '',
    ctaLink: cmsHero.ctaLink || '',
  };

  /* ── Dynamic Category Tabs ── */
  const categoryTabs = categoriesList.filter(c => !c.parent).length > 0 
    ? [['all', 'All Products'], ...categoriesList.filter(c => !c.parent).map(c => [c.slug, c.name])]
    : [['all','All Products'],['mens',"Men's Footwear"],['womens',"Women's Footwear"]];

  return (
    <>
      {/* JSON-LD BreadcrumbList */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* ── HERO BANNER ─────────────────────────────────────────────────── */}
      <PageHero
        id="shop-hero-section"
        tagline={heroConfig.tagline}
        title={heroConfig.title}
        description={heroConfig.desc}
        image={heroConfig.image}
        imageAlt={heroConfig.title || 'SlideEase Hands-Free Footwear'}
        objectPosition={heroConfig.objectPosition}
        ctaText={heroConfig.ctaText}
        ctaLink={heroConfig.ctaLink}
      />

      {/* ── CATEGORY NAVIGATION TABS ───────────────────────────────────── */}
      <section className="container" style={{ padding: '2.5rem 1.5rem 1.5rem' }} id="shop-tab-filters-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="shop-categories-tab" style={{ margin: 0 }}>
            {categoryTabs.map(([val, label]) => (
              <button
                key={val}
                id={`tab-${val}`}
                className={`category-tab-btn${category === val ? ' active' : ''}`}
                onClick={() => updateQuery('category', val)}
              >{label}</button>
            ))}
          </div>

          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Showing <strong>{products.length}</strong> styles
          </div>
        </div>

        {/* Search query tag if searching */}
        {q && (
          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Search results for:</span>
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              backgroundColor: 'var(--primary-color)', 
              color: '#fff', 
              padding: '0.2rem 0.6rem', 
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 600
            }}>
              &ldquo;{q}&rdquo;
              <button 
                onClick={() => updateQuery('q', '')} 
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '0.9rem', lineHeight: 1 }}
                title="Clear search"
              >
                &times;
              </button>
            </span>
          </div>
        )}
      </section>

      {/* ── PRODUCT GRID ────────────────────────────────────────────────── */}
      <section
        className="container"
        style={{ padding: '0 1.5rem 4rem', minHeight: '40vh' }}
        id="shop-products-grid-section"
      >
        {(loading || isPending) ? (
          <div className="product-grid shop-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
            <p style={{ fontWeight: 600, fontSize: '1.2rem' }}>No products match your filters.</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Try clearing a filter or exploring other styles!</p>
          </div>
        ) : (
          <>
            {isFallback && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
                ℹ️ Showing catalog preview — database connection unavailable.
              </p>
            )}
            <div className="product-grid shop-grid">
              {products.map(product => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* ── COUNT FOOTER ────────────────────────────────────────────────── */}
      {!loading && products.length > 0 && (
        <section
          className="container"
          style={{ padding: '0 1.5rem 4rem', textAlign: 'center' }}
          id="shop-pagination-section"
        >
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <p>Showing {products.length} hands-free footwear style{products.length !== 1 ? 's' : ''}.</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>Every pair is engineered with our flexible rebound heel counter for effortless entry.</p>
          </div>
        </section>
      )}

      {/* ── STYLE LOOKBOOK ──────────────────────────────────────────────── */}
      <section className="materials-section section-padding" id="shop-style-guide-section" style={{ backgroundColor: '#faf8f5', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
            <span className="craft-eyebrow">✦ Versatile by Design</span>
            <h2 className="section-title">How To Style SlideEase™</h2>
            <p className="section-subtitle">Sleek silhouettes engineered for effortless wear — seamlessly elevating office attire, travel outfits, and off-duty looks.</p>
          </div>
          
          <div className="materials-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            {/* Card 1: Elevated Executive */}
            <div className="material-card" style={{ background: '#ffffff', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', padding: '2rem' }}>
              <div className="material-icon-wrapper" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(26, 35, 50, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                </svg>
              </div>
              <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>Elevated Executive</h3>
              <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem' }}>
                Pair our Executive Step-In Loafers with tailored trousers, blazers, or crisp button-downs for sharp boardroom polish without sacrificing comfort.
              </p>
            </div>

            {/* Card 2: Smart-Casual Daily */}
            <div className="material-card" style={{ background: '#ffffff', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', padding: '2rem' }}>
              <div className="material-icon-wrapper" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(26, 35, 50, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
              </div>
              <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>Smart-Casual Daily</h3>
              <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem' }}>
                Slip into the AeroKnit Slip-On Sneakers with tapered chinos, polo shirts, or dark denim for an understated, contemporary look.
              </p>
            </div>

            {/* Card 3: Effortless Travel & Active */}
            <div className="material-card" style={{ background: '#ffffff', border: '1px solid rgba(201, 169, 97, 0.3)', borderRadius: 'var(--radius-md)', padding: '2rem' }}>
              <div className="material-icon-wrapper" style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(26, 35, 50, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem auto' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--primary-color)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <h3 className="material-h3" style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>Effortless Travel &amp; Active</h3>
              <p className="material-desc" style={{ lineHeight: 1.6, fontSize: '0.88rem' }}>
                Match the CloudStride Comfort Slip-Ons with joggers, athleisure, or weekend wear — built for fast airport security and all-day walking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── EFFORTLESS INNOVATION ────────────────────────────────────────── */}
      <section className="brand-story-section section-padding" id="shop-innovation-section">
        <div className="container">
          <div className="brand-story-grid">
            <div className="brand-story-image">
              <img
                src={weavingGuildsImage}
                alt="SlideEase hands-free heel counter and cushioned sole"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', aspectRatio: '1.25' }}
              />
            </div>
            <div className="brand-story-text">
              <span className="brand-story-sub">Effortless Innovation</span>
              <h2 className="brand-story-h2">Engineered for Instant, Hands-Free Entry</h2>
              <p className="brand-story-p">
                Every pair of SlideEase™ shoes features our signature spring-back heel counter — precision-engineered to flex smoothly under your foot and snap securely back into place the moment you step in.
              </p>
              <p className="brand-story-p">
                Crafted with breathable engineered uppers and cloud-like ergonomic soles, SlideEase™ delivers a locked-in fit for commuters, professionals, and travellers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* shimmer animation */}
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </>
  );
}

/* ── Page export ─────────────────────────────────────────────────────────── */
export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div style={{ textAlign: 'center', padding: '8rem 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: '1.2rem' }}>
          Loading shop catalog…
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
