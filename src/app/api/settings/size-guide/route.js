import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { DEFAULT_SIZE_GUIDE_SETTINGS } from '@/lib/size-guide-data';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const db = await getDb();
    const doc = await db.collection('settings').findOne({ _id: 'size_guide' });

    const data = doc
      ? {
          enabled: doc.enabled !== false,
          showOnProductDetail: doc.showOnProductDetail !== false,
          showOnQuickView: doc.showOnQuickView !== false,
          imageUrl: (doc.imageUrl && doc.imageUrl.trim()) || DEFAULT_SIZE_GUIDE_SETTINGS.imageUrl,
          previousImageUrl: doc.previousImageUrl || '',
          title: doc.title || DEFAULT_SIZE_GUIDE_SETTINGS.title,
          updatedAt: doc.updatedAt || null,
        }
      : DEFAULT_SIZE_GUIDE_SETTINGS;

    return NextResponse.json(
      { success: true, data },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (error) {
    return NextResponse.json(
      { success: true, data: DEFAULT_SIZE_GUIDE_SETTINGS, fallback: true },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  }
}
