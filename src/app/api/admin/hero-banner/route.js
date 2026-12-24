import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { deleteFromCloudinary } from '@/lib/cloudinary';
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
    const existingHero = await db.collection('settings').findOne({ _id: 'hero_banner' });
    const normalizedLayout = normalizeHeroLayoutConfig(layoutConfig);
    const normalizedSlides = Array.isArray(slides) ? sortHeroSlides(slides) : null;

    // Collect previous hero banner Cloudinary public IDs for safe post-save cleanup
    const oldPublicIds = new Set();
    if (Array.isArray(existingHero?.slides)) {
      for (const s of existingHero.slides) {
        if (s?.imagePublicId) oldPublicIds.add(String(s.imagePublicId));
        if (s?.mobileImagePublicId) oldPublicIds.add(String(s.mobileImagePublicId));
      }
    }

    // Derive heroImage1, 2, 3 from normalized slides if provided (do not overwrite explicit empty slides)
    const img1 = normalizedSlides ? (normalizedSlides[0]?.image || '') : (heroImage1 || '');
    const img2 = normalizedSlides ? (normalizedSlides[1]?.image || '') : (heroImage2 || '');
    const img3 = normalizedSlides ? (normalizedSlides[2]?.image || '') : (heroImage3 || '');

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

    // Safe Cloudinary cleanup: only AFTER DB write succeeds, and only if asset is no longer referenced anywhere
    if (normalizedSlides && oldPublicIds.size > 0) {
      const stillUsedPublicIds = new Set();
      for (const s of normalizedSlides) {
        if (s?.imagePublicId) stillUsedPublicIds.add(String(s.imagePublicId));
        if (s?.mobileImagePublicId) stillUsedPublicIds.add(String(s.mobileImagePublicId));
      }
      // Also guard assets referenced by page_heroes or promo_popups
      try {
        const [pageHeroesDoc, promoDoc] = await Promise.all([
          db.collection('settings').findOne({ _id: 'page_heroes' }),
          db.collection('settings').findOne({ _id: 'promo_popups' }),
        ]);
        if (pageHeroesDoc?.pages && typeof pageHeroesDoc.pages === 'object') {
          for (const p of Object.values(pageHeroesDoc.pages)) {
            if (p?.imagePublicId) stillUsedPublicIds.add(String(p.imagePublicId));
          }
        }
        if (Array.isArray(promoDoc?.popups)) {
          for (const pp of promoDoc.popups) {
            if (pp?.imagePublicId) stillUsedPublicIds.add(String(pp.imagePublicId));
          }
        }
      } catch {
        // Non-fatal guard read
      }

      for (const pid of oldPublicIds) {
        if (!stillUsedPublicIds.has(pid) && pid.startsWith('slideease/cms/hero-banners/')) {
          try {
            await deleteFromCloudinary(pid);
          } catch (cleanupErr) {
            console.warn('[Hero Banner Cleanup Warning]', pid, cleanupErr?.message);
          }
        }
      }
    }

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
