import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function requireAdmin() {
  const cookieStore = await cookies();
  const sc = cookieStore.get('slidex_session');
  if (!sc) return null;
  const s = verifySession(sc.value);
  return s?.role === 'admin' ? s : null;
}

const DEFAULTS = {
  storeName: 'SlideEase',
  storeTagline: 'Step In. Stand Out. Effortless Hands-Free Footwear.',
  supportEmail: 'support@slideease.in',
  supportPhone: '+91 98200 12345',
  whatsappNumber: '919820012345',
  address: 'Shop No. 1, Ground Floor, ENIDS Apartments, 48 Chapel Road, Opposite Kailash / Lovely Stores, Bandra West, Mumbai - 400050, Maharashtra, India',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shop%20No.%201%2C%20Ground%20Floor%2C%20ENIDS%20Apartments%2C%2048%20Chapel%20Road%2C%20Opposite%20Kailash%20Lovely%20Stores%2C%20Bandra%20West%2C%20Mumbai%20400050',
  gstNumber: '27AABCS1234F1Z5',
  maintenanceMode: false,
  loyaltyPointsEnabled: true,
  loyaltyPointsPerRupee: 1,        // pts earned per ₹ spent
  loyaltyRedemptionRate: 100,      // pts needed per ₹1 discount
  reviewModerationEnabled: false,
  maxCartItems: 10,
  defaultCurrency: 'INR',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://slideease.in',
};

export async function GET() {
  try {
    const db = await getDb();

    const doc = await db.collection('settings').findOne({ key: 'general' });

    if (!doc) {
      return NextResponse.json({ success: true, data: DEFAULTS });
    }

    const { _id, key, ...data } = doc;
    return NextResponse.json({ success: true, data: { ...DEFAULTS, ...data } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!await requireAdmin()) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();

    const allowed = Object.keys(DEFAULTS);
    const update = {};
    for (const k of allowed) {
      if (body[k] !== undefined) update[k] = body[k];
    }

    const db = await getDb();

    await db.collection('settings').updateOne(
      { key: 'general' },
      { $set: { key: 'general', ...update, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ success: true, message: 'General settings saved.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
