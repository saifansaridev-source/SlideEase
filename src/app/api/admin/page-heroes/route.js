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

export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await getDb();
    const doc = await db.collection('settings').findOne({ _id: 'page_heroes' });
    return NextResponse.json({ success: true, pages: doc?.pages || {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { pages } = body;

    if (!pages || typeof pages !== 'object' || Array.isArray(pages)) {
      return NextResponse.json({ success: false, error: 'Invalid payload: pages object required.' }, { status: 400 });
    }

    const db = await getDb();
    await db.collection('settings').updateOne(
      { _id: 'page_heroes' },
      { $set: { pages, updatedAt: new Date() } },
      { upsert: true }
    );

    // Sync key hero images into cms_sections for backwards compatibility
    const sectionSync = {};
    if (pages.about?.image !== undefined) sectionSync.aboutHeroImage = pages.about.image;
    if (pages.contact?.image !== undefined) sectionSync.contactHeroImage = pages.contact.image;
    if (Object.keys(sectionSync).length > 0) {
      await db.collection('settings').updateOne(
        { _id: 'cms_sections' },
        { $set: { ...sectionSync, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    ['/', '/shop', '/about', '/contact', '/features', '/faq', '/shipping-returns', '/blog'].forEach((p) => {
      try { revalidatePath(p); } catch {}
    });

    return NextResponse.json({
      success: true,
      message: 'Page hero banners and marketing copy saved and published!',
      pages,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
