import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import {
  DEFAULT_HERO_SLIDES,
  normalizeHeroLayoutConfig,
  sortHeroSlides,
} from '@/lib/cms-defaults';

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
    const bannerConfig = await db.collection('settings').findOne({ _id: 'hero_banner' });

    const rawSlides = Array.isArray(bannerConfig?.slides) && bannerConfig.slides.length > 0
      ? bannerConfig.slides
      : DEFAULT_HERO_SLIDES.map((s, idx) => ({
          ...s,
          image: bannerConfig?.[`heroImage${idx + 1}`] || s.image,
        }));

    const savedSlides = sortHeroSlides(rawSlides);
    const layoutConfig = normalizeHeroLayoutConfig(bannerConfig?.layoutConfig);

    return NextResponse.json({
      success: true,
      banner: {
        heroImage1: bannerConfig?.heroImage1 || savedSlides[0]?.image || '',
        heroImage2: bannerConfig?.heroImage2 || savedSlides[1]?.image || '',
        heroImage3: bannerConfig?.heroImage3 || savedSlides[2]?.image || '',
        layoutConfig,
        slides: savedSlides,
      }
    });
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
    const { slides, layoutConfig, heroImage1, heroImage2, heroImage3 } = body;

    const db = await getDb();
    const normalizedLayout = normalizeHeroLayoutConfig(layoutConfig);
    const normalizedSlides = Array.isArray(slides) ? sortHeroSlides(slides) : null;

    // Derive heroImage1, 2, 3 from normalized slides if provided
    const img1 = heroImage1 || normalizedSlides?.[0]?.image || '';
    const img2 = heroImage2 || normalizedSlides?.[1]?.image || '';
    const img3 = heroImage3 || normalizedSlides?.[2]?.image || '';

    const updateDoc = {
      heroImage1: img1.trim(),
      heroImage2: img2.trim(),
      heroImage3: img3.trim(),
      layoutConfig: normalizedLayout,
      updatedAt: new Date(),
    };

    if (normalizedSlides) {
      updateDoc.slides = normalizedSlides;
    }

    await db.collection('settings').updateOne(
      { _id: 'hero_banner' },
      { $set: updateDoc },
      { upsert: true }
    );

    // Keep cms_sections in sync
    await db.collection('settings').updateOne(
      { _id: 'cms_sections' },
      {
        $set: {
          heroImage1: img1.trim(),
          heroImage2: img2.trim(),
          heroImage3: img3.trim(),
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    try { revalidatePath('/'); } catch {}

    return NextResponse.json({
      success: true,
      layoutConfig: normalizedLayout,
      slides: normalizedSlides || undefined,
      message: 'Hero banners, layout config, and slide contents updated successfully in MongoDB!',
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
