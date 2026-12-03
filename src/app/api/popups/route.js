import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

const DEFAULT_WELCOME_POPUP = {
  id: 'welcome-slideease-campaign',
  isActive: true,
  triggerType: 'delay',
  delaySeconds: 4,
  displayFrequency: 'once_per_session',
  targetPages: 'all',
  promoLabel: 'SLIDEEASE™ • HANDS-FREE FOOTWEAR',
  heading: 'Step Into Effortless Comfort!',
  subheading: 'Explore the Latest Collection',
  description:
    'Discover lightweight, stylish hands-free sneakers designed to make every step easier. No bending, no hassle — just step in and move.',
  showCouponCode: false,
  couponCode: '',
  ctaText: 'SHOP NOW',
  ctaLink: '/shop',
  showCloseBtn: true,
  image: '',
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
      return NextResponse.json({ success: true, popups: [DEFAULT_WELCOME_POPUP] }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json({ success: true, popups: active }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json({ success: true, popups: [DEFAULT_WELCOME_POPUP], fallback: true }, { headers: NO_STORE_HEADERS });
  }
}
