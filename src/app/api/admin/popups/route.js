import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function requireAdmin() {
  const cookieStore = await cookies();
  const sc = cookieStore.get('slidex_session');
  if (!sc) return null;
  const s = verifySession(sc.value);
  return s?.role === 'admin' ? s : null;
}

// GET /api/admin/popups — list all popups
export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await getDb();
    const config = await db.collection('settings').findOne({ _id: 'promo_popups' });
    return NextResponse.json({ success: true, popups: config?.popups || [] });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/admin/popups — create or update popup(s)
export async function POST(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { popups } = body;

    if (!Array.isArray(popups)) {
      return NextResponse.json({ success: false, error: 'Invalid payload: popups must be an array.' }, { status: 400 });
    }

    const db = await getDb();
    await db.collection('settings').updateOne(
      { _id: 'promo_popups' },
      { $set: { popups, updatedAt: new Date() } },
      { upsert: true }
    );

    try { revalidatePath('/'); } catch {}

    return NextResponse.json({ success: true, message: 'Popup configuration saved successfully.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
