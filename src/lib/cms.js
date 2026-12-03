import { getDb } from '@/lib/mongodb';
import { DEFAULT_CMS_PAGES } from '@/lib/cms-defaults';

/**
 * Normalizes page slug for aliases (e.g. shipping -> shipping-returns)
 */
export function normalizePageSlug(slug) {
  if (slug === 'shipping') return 'shipping-returns';
  return slug;
}

/**
 * Retrieves database-backed CMS content for a given page slug,
 * falling back gracefully to code-defined default if no database document exists yet.
 */
export async function getCmsPage(rawSlug) {
  const slug = normalizePageSlug(rawSlug);
  try {
    const db = await getDb();
    const doc = await db.collection('cms_pages').findOne({ slug });
    if (doc) {
      if (doc.published === false) {
        return null;
      }
      return {
        slug: doc.slug,
        title: doc.title,
        content: doc.content,
        metaTitle: doc.metaTitle || doc.title,
        metaDesc: doc.metaDesc || '',
        updatedAt: doc.updatedAt,
        isDbDriven: true,
      };
    }
  } catch (err) {
    console.warn(`CMS retrieval error for slug "${slug}":`, err.message);
  }

  const def = DEFAULT_CMS_PAGES[slug];
  if (def) {
    return {
      ...def,
      isDbDriven: false,
    };
  }

  return null;
}

/**
 * Retrieves all page hero configurations from MongoDB settings.page_heroes
 */
export async function getPageHeroes() {
  try {
    const db = await getDb();
    const doc = await db.collection('settings').findOne({ _id: 'page_heroes' });
    return doc?.pages || {};
  } catch (err) {
    console.warn('getPageHeroes error:', err.message);
    return {};
  }
}

/**
 * Retrieves a single page hero configuration by slug
 */
export async function getPageHero(slug) {
  const pages = await getPageHeroes();
  return pages[slug] || null;
}

/**
 * Retrieves active FAQs from MongoDB faqs collection
 */
export async function getActiveFaqs({ page, category } = {}) {
  try {
    const db = await getDb();
    const filter = { isActive: { $ne: false } };
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (page && page !== 'all') {
      filter.$or = [{ page }, { page: 'all' }, { page: { $exists: false } }];
    }
    const faqs = await db.collection('faqs').find(filter).sort({ order: 1, createdAt: 1 }).toArray();
    return faqs.map((f) => ({
      ...f,
      _id: f._id.toString(),
    }));
  } catch (err) {
    console.warn('getActiveFaqs error:', err.message);
    return [];
  }
}
