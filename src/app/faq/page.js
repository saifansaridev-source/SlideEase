import React from 'react';
import { getActiveFaqs, getPageHero } from '@/lib/cms';
import FaqClient from '@/components/FaqClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Frequently Asked Questions | SlideEase™ Footwear',
  description: 'Find answers about SlideEase™ hands-free step-in technology, sizing, free shipping, and our 7-day doorstep exchange and return policy.',
};

export default async function FaqPage() {
  const [faqs, hero] = await Promise.all([
    getActiveFaqs({ page: 'faq' }),
    getPageHero('faq'),
  ]);

  return <FaqClient initialFaqs={faqs} hero={hero} />;
}
