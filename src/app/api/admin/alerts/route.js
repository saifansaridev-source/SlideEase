import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';

async function requireAdmin() {
  const cookieStore = await cookies();
  const sc = cookieStore.get('slidex_session');
  if (!sc) return null;
  const s = verifySession(sc.value);
  return s?.role === 'admin' ? s : null;
}

export async function GET() {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await getDb();
    const [priceAlerts, stockAlerts] = await Promise.all([
      db.collection('price_alerts').countDocuments({ status: { $ne: 'fulfilled' } }),
      db.collection('stock_alerts').countDocuments({ status: { $ne: 'fulfilled' } })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        activePriceAlerts: priceAlerts,
        activeStockAlerts: stockAlerts,
        totalActiveAlerts: priceAlerts + stockAlerts
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
