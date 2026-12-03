import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { DEFAULT_SECTION_IMAGES, DEFAULT_HERO_SLIDES } from '@/lib/cms-defaults';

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
    const doc = await db.collection('settings').findOne({ _id: 'cms_sections' });
    const heroDoc = await db.collection('settings').findOne({ _id: 'hero_banner' });

    const merged = {
      ...DEFAULT_SECTION_IMAGES,
      ...(doc?.images || doc || {}),
      heroImage1: doc?.heroImage1 || heroDoc?.heroImage1 || DEFAULT_SECTION_IMAGES.heroImage1,
      heroImage2: doc?.heroImage2 || heroDoc?.heroImage2 || DEFAULT_SECTION_IMAGES.heroImage2,
      heroImage3: doc?.heroImage3 || heroDoc?.heroImage3 || DEFAULT_SECTION_IMAGES.heroImage3,
    };

    return NextResponse.json({
      success: true,
      images: merged,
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
    const db = await getDb();

    // Sanitize and keep keys clean
    const updateFields = {};
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string') {
        updateFields[key] = value.trim();
      }
    }

    updateFields.updatedAt = new Date();

    // 1. Update cms_sections
    await db.collection('settings').updateOne(
      { _id: 'cms_sections' },
      { $set: updateFields },
      { upsert: true }
    );

    // 2. Synchronize hero banner document (including slides[] array!) if hero images were passed
    if (updateFields.heroImage1 !== undefined || updateFields.heroImage2 !== undefined || updateFields.heroImage3 !== undefined) {
      const existingHero = await db.collection('settings').findOne({ _id: 'hero_banner' });
      const baseSlides = Array.isArray(existingHero?.slides) && existingHero.slides.length > 0
        ? existingHero.slides
        : DEFAULT_HERO_SLIDES;

      const syncedSlides = baseSlides.map((s, idx) => {
        const key = `heroImage${idx + 1}`;
        return updateFields[key] !== undefined ? { ...s, image: updateFields[key] } : s;
      });

      await db.collection('settings').updateOne(
        { _id: 'hero_banner' },
        { 
          $set: {
            heroImage1: updateFields.heroImage1 ?? existingHero?.heroImage1 ?? '',
            heroImage2: updateFields.heroImage2 ?? existingHero?.heroImage2 ?? '',
            heroImage3: updateFields.heroImage3 ?? existingHero?.heroImage3 ?? '',
            slides: syncedSlides,
            updatedAt: new Date()
          } 
        },
        { upsert: true }
      );
    }

    // 3. Synchronize aboutHeroImage / contactHeroImage into page_heroes if present
    const pageHeroUpdates = {};
    if (updateFields.aboutHeroImage !== undefined) {
      pageHeroUpdates['pages.about.image'] = updateFields.aboutHeroImage;
    }
    if (updateFields.contactHeroImage !== undefined) {
      pageHeroUpdates['pages.contact.image'] = updateFields.contactHeroImage;
    }
    if (Object.keys(pageHeroUpdates).length > 0) {
      await db.collection('settings').updateOne(
        { _id: 'page_heroes' },
        { $set: { ...pageHeroUpdates, updatedAt: new Date() } },
        { upsert: true }
      );
    }

    ['/', '/shop', '/about', '/contact'].forEach((p) => {
      try { revalidatePath(p); } catch {}
    });

    return NextResponse.json({
      success: true,
      message: 'Storefront section images updated successfully in database!',
      images: updateFields,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
