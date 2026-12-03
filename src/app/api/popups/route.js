import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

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
  image: '/assets/campaigns/popup-pink-sneakers.jpg',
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
