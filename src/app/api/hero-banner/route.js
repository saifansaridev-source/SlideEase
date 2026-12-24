import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_HERO_LAYOUT_CONFIG,
  normalizeHeroLayoutConfig,
  sortHeroSlides,
} from '@/lib/cms-defaults';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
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
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: true,
      banner: {
        heroImage1: '',
        heroImage2: '',
        heroImage3: '',
        layoutConfig: DEFAULT_HERO_LAYOUT_CONFIG,
        slides: DEFAULT_HERO_SLIDES,
      },
      fallback: true,
    });
  }
}
