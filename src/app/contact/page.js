import React from 'react';
import Link from 'next/link';
import { getDb } from '@/lib/mongodb';
import ContactFormClient from '@/components/ContactFormClient';
import PageHero from '@/components/PageHero';

export const metadata = {
  title: 'Contact Us | SlideEase™ — Customer Care & Bandra West Office',
  description: 'Get in touch with SlideEase™ customer support for hands-free footwear sizing, 7-day doorstep exchanges, and order assistance.',
};

async function getContactData() {
  try {
    const db = await getDb();
    const doc = await db.collection('settings').findOne({ _id: 'cms_sections' });
    return {
      heroImage: doc?.contactHeroImage && doc.contactHeroImage !== '/og_image.png'
        ? doc.contactHeroImage
        : '/assets/campaigns/hero-easy-entry.jpg',
    };
  } catch (e) {
    return { heroImage: '/assets/campaigns/hero-easy-entry.jpg' };
  }
}

export default async function ContactPage() {
  const { heroImage } = await getContactData();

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
        tagline="✦ CUSTOMER SUPPORT"
        title="We're Here to Help You Step In."
        description="Have a question about our hands-free step-in technology, sizing, or a 7-day doorstep exchange? Reach our Bandra West support team for prompt, friendly assistance."
        image={heroImage}
        imageAlt="SlideEase hands-free step-in footwear demonstration"
        ctaText="Browse FAQ"
        ctaLink="/faq"
      />

      {/* INTERACTIVE CLIENT CARDS, FORM, MAP & FAQ */}
      <ContactFormClient />
    </>
  );
}
