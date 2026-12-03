'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';

export default function FaqPage() {
  const [selectedCat, setSelectedCat] = useState('all');
  const [openIndex, setOpenIndex] = useState(7); // default open return policy (index 7) or first item

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'ordering', label: 'Ordering' },
    { id: 'shipping', label: 'Shipping' },
    { id: 'returns', label: 'Returns' },
    { id: 'products', label: 'Products' },
    { id: 'account', label: 'Account' },
  ];

  const faqItems = [
    // ORDERING
    {
      category: 'ordering',
      q: 'How do I place an order?',
      a: 'Browse our catalog, select your size and quantity, and click "Add to Cart." Proceed to checkout, enter your shipping details, and choose a payment method. You\'ll receive an order confirmation email immediately after placing the order.',
    },
    {
      category: 'ordering',
      q: 'Can I modify or cancel my order after placing it?',
      a: 'Yes, you can modify or cancel your order anytime before it has been shipped. Contact us via email at support@slideease.in. Once shipped, cancellations are not possible, but you can return the product after delivery.',
    },
    {
      category: 'ordering',
      q: 'What payment methods do you accept?',
      a: 'We accept UPI (Google Pay, PhonePe, Paytm, BHIM), Debit/Credit Cards (Visa, Mastercard, RuPay), Net Banking, mobile wallets, and Cash on Delivery (COD) for select pin codes. All online payments are secured with 256-bit SSL encryption.',
    },
    {
      category: 'ordering',
      q: 'Can I checkout without creating an account?',
      a: 'Yes! We offer guest checkout. However, creating an account lets you track orders, manage addresses, earn loyalty points, and enjoy faster future checkouts.',
    },
    // SHIPPING
    {
      category: 'shipping',
      q: 'How long does delivery take?',
      a: 'Standard delivery takes 3-5 business days across India and is FREE on orders above ₹999. Express delivery (₹99) is available for metro cities and takes 24-48 hours. You\'ll receive tracking updates via email and SMS.',
    },
    {
      category: 'shipping',
      q: 'Do you ship internationally?',
      a: 'Currently, we ship within India only. International shipping is planned for Q4 2026. Sign up for our newsletter to be notified when international shipping launches.',
    },
    {
      category: 'shipping',
      q: 'How can I track my order?',
      a: 'Once your order is shipped, you\'ll receive a tracking link via email. You can also track your order by logging into your account and visiting the "My Orders" section. If you checked out as a guest, use the tracking link in your confirmation email.',
    },
    // RETURNS
    {
      category: 'returns',
      q: 'What is your return and exchange policy?',
      a: 'We offer a 7-day hassle-free return and exchange policy. Products must be returned in their original, unworn condition with tags intact. We arrange free reverse pickup from your address. Full details are on our Shipping & Returns page.',
    },
    {
      category: 'returns',
      q: 'How long do refunds take?',
      a: 'Refunds are processed within 5-7 business days after we receive and inspect the returned product. UPI and wallet refunds are faster (24-48 hours). Card and net banking refunds may take 5-7 business days depending on your bank.',
    },
    {
      category: 'returns',
      q: 'What if I receive a damaged or wrong product?',
      a: 'Contact us within 48 hours of delivery with photos of the damage. We\'ll arrange an immediate free replacement or full refund. In most cases, you don\'t need to return the damaged product.',
    },
    // PRODUCTS & SIZING
    {
      category: 'products',
      q: 'How does SlideEase™ hands-free technology work compared to regular shoes?',
      a: 'Unlike traditional shoes that crush at the back or require laces and shoehorns, SlideEase™ features a flexible, structural rebound heel counter. It compresses smoothly as your foot slides in and springs back to hug your heel securely.',
    },
    {
      category: 'products',
      q: 'Who are SlideEase™ shoes designed for?',
      a: 'SlideEase™ is built for anyone who values effortless convenience, superior comfort, and modern style—including busy professionals, frequent travelers, parents on the go, and anyone looking to eliminate bending or tying laces.',
    },
    {
      category: 'products',
      q: 'How do I choose the correct shoe size?',
      a: 'SlideEase™ shoes fit true to standard sizing with a snug, adaptive heel lock. If you are between sizes or prefer extra room for thicker socks, we recommend sizing up by half a size. Check our Size Guide for exact foot-length measurements.',
    },
    {
      category: 'products',
      q: 'How does SlideEase™ sizing work?',
      a: 'SlideEase™ uses a direct 1-to-1 inch system: measure your foot from heel to longest toe in inches, and that number is your SlideEase™ Size (for example, 9.5 inches = Size 9.5). You can also select using your familiar UK, US, or EU size.',
    },
    {
      category: 'products',
      q: 'What if my measurement falls between two sizes?',
      a: 'We recommend rounding UP to the next half size (for example, if your foot measures 9.75 inches, choose Size 10) for optimal step-in ease and toe room.',
    },
    {
      category: 'products',
      q: 'What is covered under the 100% Perfect Fit Guarantee?',
      a: 'If you follow our 5-step measuring guide and your pair doesn’t fit as expected, we offer a free 7-day doorstep size exchange in accordance with our online exchange policy.',
    },
    {
      category: 'products',
      q: 'How do I clean and care for my SlideEase™ shoes?',
      a: 'Wipe the sleek outer upper with a damp microfiber cloth and mild soap. Air-dry away from direct heat. Avoid machine washing to preserve the structural integrity of the rebound heel counter.',
    },
    // ACCOUNT
    {
      category: 'account',
      q: 'How do I create an account?',
      a: 'Visit our Account Portal and click the "Register" tab. Fill in your name, email, and password. You\'ll receive a welcome email with a 10% discount code for your first purchase.',
    },
    {
      category: 'account',
      q: 'I forgot my password. How do I reset it?',
      a: 'Click the "Forgot Password?" link on the login page. Enter your registered email address, and we\'ll send a password reset link. Follow the link to set a new password. If you don\'t receive the email, check your spam folder or contact us.',
    },
    {
      category: 'account',
      q: 'What is the SlideEase Loyalty Club?',
      a: 'The SlideEase Club is our free loyalty program. Members earn 5 reward points for every ₹100 spent, receive early access to sales, and get a 10% welcome discount. Points can be redeemed as discounts on future orders.',
    },
  ];

  const filteredFaqs = selectedCat === 'all' 
    ? faqItems 
    : faqItems.filter(item => item.category === selectedCat);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  const [cmsData, setCmsData] = useState(null);

  React.useEffect(() => {
    fetch('/api/admin/cms?slug=faq')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data?.hasOverride && json.data.published !== false) {
          setCmsData(json.data);
        }
      })
      .catch(() => {});
  }, []);

  const heroHeading = cmsData?.title || 'Frequently Asked Questions';

  return (
    <>
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link href="/">Home</Link></li>
            <li className="breadcrumb-active">{heroHeading}</li>
          </ol>
        </div>
      </nav>

      <PageHero
        id="faq-hero-section"
        tagline="✦ COMFORT &amp; SUPPORT"
        title="Comfort for Every Step."
        description="Enjoy footwear designed around everyday comfort and easy movement. SlideEase brings together convenient step-in design, lightweight construction, and comfortable styling for your daily routine."
        image="/assets/campaigns/hero-elderly-comfort.jpg"
        imageAlt="SlideEase comfortable everyday footwear for all ages"
        ctaText="Discover More"
        ctaLink="/shop"
      />

      {cmsData?.content ? (
        <section className="section-padding">
          <div className="container legal-content" style={{ maxWidth: '850px' }} dangerouslySetInnerHTML={{ __html: cmsData.content }} />
        </section>
      ) : (
        <>
          {/* FAQ Category Tabs */}
          <section className="container" style={{ padding: '3rem 1.5rem 1rem' }}>
            <div className="shop-categories-tab" id="faq-category-tabs">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`category-tab-btn ${selectedCat === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCat(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </section>

          {/* FAQ Accordions */}
          <section className="section-padding" style={{ paddingTop: '1rem' }}>
            <div className="container" style={{ maxWidth: '850px' }}>
              <div className="faq-accordion-container" id="faq-container">

            {filteredFaqs.map((item, idx) => {
              // Find index of this item in the master list so openIndex remains correct
              const masterIndex = faqItems.findIndex(f => f.q === item.q);
              const isOpen = openIndex === masterIndex;

              return (
                <div key={idx} className={`faq-item ${isOpen ? 'active' : ''}`} data-category={item.category}>
                  <div className="faq-header" onClick={() => toggleFaq(masterIndex)} style={{ cursor: 'pointer' }}>
                    <span className="faq-question">{item.q}</span>
                    <span className="faq-toggle-icon">{isOpen ? '▲' : '▼'}</span>
                  </div>
                  <div className="faq-body" style={{ display: isOpen ? 'block' : 'none' }}>
                    <div className="faq-content" dangerouslySetInnerHTML={{ __html: item.a }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Still need help? */}
          <div style={{ textAlign: 'center', marginTop: '4rem', padding: '3rem 2rem', backgroundColor: 'var(--bg-white)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Still Have Questions?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Our customer support team is available Monday to Saturday, 9 AM to 6 PM.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/contact" className="btn btn-primary">Contact Support</Link>
              <a href="mailto:support@slideease.in" className="btn btn-outline">Email Us</a>
            </div>
          </div>
          </div>
        </section>
      </>
    )}
    </>
  );
}

