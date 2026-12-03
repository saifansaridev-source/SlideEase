import React from 'react';
import Link from 'next/link';
import { getDb } from '@/lib/mongodb';
import { getPageHero } from '@/lib/cms';
import ContactFormClient from '@/components/ContactFormClient';
import PageHero from '@/components/PageHero';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Contact Us | SlideEase™ — Customer Care & Bandra West Office',
  description: 'Get in touch with SlideEase™ customer support for hands-free footwear sizing, 7-day doorstep exchanges, and order assistance.',
};

async function getContactData() {
  try {
    const db = await getDb();
    const [doc, hero] = await Promise.all([
      db.collection('settings').findOne({ _id: 'cms_sections' }),
      getPageHero('contact'),
    ]);
    return {
      hero,
      heroImage: hero?.image || doc?.contactHeroImage || '',
    };
  } catch (e) {
    return { hero: null, heroImage: '' };
  }
}

export default async function ContactPage() {
  const { hero, heroImage } = await getContactData();

  return (
    <>
      {/* BREADCRUMB */}
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link href="/">Home</Link></li>
            <li className="breadcrumb-active">Contact Us</li>
          </ol>
        </div>
      </nav>

      {/* HERO */}
      <PageHero
        id="contact-hero-section"
        tagline={hero?.showTagline !== false ? (hero?.tagline || '✦ CUSTOMER SUPPORT') : ''}
        title={hero?.showHeading !== false ? (hero?.heading || "We're Here to Help You Step In.") : ''}
        description={hero?.showDescription !== false ? (hero?.description || 'Have a question about our hands-free step-in technology, sizing, or a 7-day doorstep exchange? Reach our Bandra West support team for prompt, friendly assistance.') : ''}
        image={heroImage}
        imageAlt={hero?.heading || 'SlideEase hands-free step-in footwear'}
        objectPosition={hero?.objectPosition || 'center center'}
        ctaText={hero?.showCta !== false ? (hero?.ctaText || 'Browse FAQ') : ''}
        ctaLink={hero?.ctaLink || '/faq'}
      />

      {/* INTERACTIVE CLIENT CARDS, FORM, MAP & FAQ */}
      <ContactFormClient />
    </>
  );
}
