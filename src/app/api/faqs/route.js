import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const page = searchParams.get('page');

    const db = await getDb();
    const filter = { isActive: { $ne: false } };
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (page && page !== 'all') {
      filter.$or = [{ page }, { page: 'all' }, { page: { $exists: false } }];
    }

    const faqs = await db.collection('faqs').find(filter).sort({ order: 1, createdAt: 1 }).toArray();
    return NextResponse.json(
      {
        success: true,
        faqs: faqs.map((f) => ({ ...f, _id: f._id.toString() })),
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, faqs: [], error: error.message },
      { status: 500, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  }
}
