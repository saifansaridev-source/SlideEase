import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { DEFAULT_SIZE_GUIDE_SETTINGS, DEFAULT_SIZE_GUIDE_IMAGE } from '@/lib/size-guide-data';

async function requireAdmin() {
  const cookieStore = await cookies();
  const sc = cookieStore.get('slidex_session');
  if (!sc) return null;
  const s = verifySession(sc.value);
  return s?.role === 'admin' ? s : null;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await getDb();
    const doc = await db.collection('settings').findOne({ _id: 'size_guide' });
    const data = doc
      ? {
          enabled: doc.enabled !== false,
          showOnProductDetail: doc.showOnProductDetail !== false,
          showOnQuickView: doc.showOnQuickView !== false,
          imageUrl: (doc.imageUrl && doc.imageUrl.trim()) || DEFAULT_SIZE_GUIDE_IMAGE,
          previousImageUrl: doc.previousImageUrl || '',
          title: doc.title || DEFAULT_SIZE_GUIDE_SETTINGS.title,
          updatedAt: doc.updatedAt || null,
        }
      : DEFAULT_SIZE_GUIDE_SETTINGS;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const db = await getDb();

    const existing = await db.collection('settings').findOne({ _id: 'size_guide' });

    const nextImageUrl =
      typeof body.imageUrl === 'string' && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : existing?.imageUrl || DEFAULT_SIZE_GUIDE_IMAGE;

    // Preserve previous valid image URL for restore/rollback
    let previousImageUrl = existing?.previousImageUrl || '';
    if (existing?.imageUrl && existing.imageUrl !== nextImageUrl) {
      previousImageUrl = existing.imageUrl;
    }

    const updatePayload = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : (existing?.enabled ?? true),
      showOnProductDetail:
        body.showOnProductDetail !== undefined
          ? Boolean(body.showOnProductDetail)
          : (existing?.showOnProductDetail ?? true),
      showOnQuickView:
        body.showOnQuickView !== undefined
          ? Boolean(body.showOnQuickView)
          : (existing?.showOnQuickView ?? true),
      imageUrl: nextImageUrl,
      previousImageUrl,
      title:
        typeof body.title === 'string' && body.title.trim()
          ? body.title.trim()
          : existing?.title || DEFAULT_SIZE_GUIDE_SETTINGS.title,
      updatedAt: new Date(),
    };

    await db.collection('settings').updateOne(
      { _id: 'size_guide' },
      { $set: updatePayload },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Size Guide settings saved and published successfully.',
      data: updatePayload,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
