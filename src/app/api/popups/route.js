import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

const DEFAULT_WELCOME_POPUP = {
  id: 'welcome-slide15',
  isActive: true,
  triggerType: 'delay',
  delaySeconds: 4,
  displayFrequency: 'once_per_session',
  targetPages: 'all',
  promoLabel: 'WELCOME TO SLIDEEASE',
  heading: 'A Smarter Way to Step Out',
  subheading: 'Welcome to SlideEase™ — Get 15% OFF your first order!',
  description:
    'Experience zero-lace convenience, instant heel-rebound mechanics, and footwear built for life in motion. No bending, no tying—just slide in and go.',
  showCouponCode: true,
  couponCode: 'SLIDE15',
  ctaText: 'Shop Hands-Free →',
  ctaLink: '/shop',
  showCloseBtn: true,
  image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
  bgColor: '#0f1622',
  accentColor: '#c9a961',
  textColor: '#ffffff',
};

// GET /api/popups — returns only ACTIVE popups for the storefront
export async function GET() {
  try {
    const db = await getDb();
    const config = await db.collection('settings').findOne({ _id: 'promo_popups' });
    const all = config?.popups || [];
    const active = all.filter((p) => p.isActive !== false);

    if (active.length === 0) {
      return NextResponse.json({ success: true, popups: [DEFAULT_WELCOME_POPUP] });
    }

    return NextResponse.json({ success: true, popups: active });
  } catch (error) {
    // Graceful fallback — return default Slide15 welcome popup
    return NextResponse.json({ success: true, popups: [DEFAULT_WELCOME_POPUP], fallback: true });
  }
}
