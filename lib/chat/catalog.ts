import { createSupabaseServerClient } from '@/lib/supabase/server';
import { products as localCatalog } from '@/data/products';
import type { ProductSpec } from '@/types/product';

export interface CatalogKnowledgeItem {
  id: string;
  isSupabaseRecord: boolean;
  slug: string;
  name: string;
  category: string;
  description: string;
  keySpecs: ProductSpec[];
  fullSpecs: { category: string; items: ProductSpec[] }[];
  features: string[];
  applications: string[];
}

export interface PublicCatalogOption {
  id: string;
  isSupabaseRecord: boolean;
  slug: string;
  name: string;
  category: string;
}

interface SupabaseCategoryMini {
  id: string;
  name: string;
  slug: string;
}

interface SupabaseProductPublic {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
}

const localBySlug = new Map(localCatalog.map((item) => [item.slug, item]));

function mapLocalFallback(): CatalogKnowledgeItem[] {
  return localCatalog.map((item) => ({
    id: item.id,
    isSupabaseRecord: false,
    slug: item.slug,
    name: item.name,
    category: item.category,
    description: item.description || item.shortDescription,
    keySpecs: item.keySpecs,
    fullSpecs: item.fullSpecs,
    features: item.features,
    applications: item.applications ?? [],
  }));
}

/**
 * Retrieve active products & categories from Supabase (never selecting price or internal stock)
 * and enrich matching models with verified technical specifications from data/products.ts.
 */
export async function getActiveCatalogKnowledge(): Promise<{
  source: 'supabase' | 'local';
  items: CatalogKnowledgeItem[];
}> {
  try {
    const supabase = await createSupabaseServerClient();

    const [{ data: categories, error: catError }, { data: dbProducts, error: prodError }] =
      await Promise.all([
        supabase.from('categories').select('id, name, slug'),
        supabase
          .from('products')
          .select('id, category_id, name, slug, description, is_active')
          .eq('is_active', true)
          .order('name', { ascending: true }),
      ]);

    if (catError) {
      console.warn('Supabase categories lookup skipped:', catError.message);
    }

    if (prodError || !dbProducts || dbProducts.length === 0) {
      if (prodError) {
        console.warn('Supabase products lookup skipped, using verified catalog:', prodError.message);
      }
      return { source: 'local', items: mapLocalFallback() };
    }

    const categoryMap = new Map<string, string>(
      ((categories ?? []) as SupabaseCategoryMini[]).map((cat) => [cat.id, cat.name])
    );

    const items: CatalogKnowledgeItem[] = (dbProducts as SupabaseProductPublic[]).map((row) => {
      const enriched = localBySlug.get(row.slug);
      const categoryName =
        (row.category_id && categoryMap.get(row.category_id)) ||
        enriched?.category ||
        'Test & Measurement Instruments';

      return {
        id: String(row.id),
        isSupabaseRecord: true,
        slug: row.slug,
        name: row.name,
        category: categoryName,
        description:
          row.description?.trim() ||
          enriched?.description ||
          enriched?.shortDescription ||
          '',
        keySpecs: enriched?.keySpecs ?? [],
        fullSpecs: enriched?.fullSpecs ?? [],
        features: enriched?.features ?? [],
        applications: enriched?.applications ?? [],
      };
    });

    return { source: 'supabase', items };
  } catch (err) {
    console.warn('Supabase catalog lookup failed, using verified catalog:', err);
    return { source: 'local', items: mapLocalFallback() };
  }
}

export function toPublicCatalogOptions(items: CatalogKnowledgeItem[]): PublicCatalogOption[] {
  return items.map((item) => ({
    id: item.id,
    isSupabaseRecord: item.isSupabaseRecord,
    slug: item.slug,
    name: item.name,
    category: item.category,
  }));
}

export function formatCatalogForPrompt(items: CatalogKnowledgeItem[]): string {
  return items
    .map((item) => {
      const keySpecs = item.keySpecs.map((s) => `${s.label}: ${s.value}`).join(' | ');
      const fullSpecs = item.fullSpecs
        .map(
          (group) =>
            `${group.category}: ${group.items.map((spec) => `${spec.label}=${spec.value}`).join('; ')}`
        )
        .join(' || ');
      const features = item.features.join('; ');
      const applications = item.applications.join('; ');

      return [
        `PRODUCT: ${item.name}`,
        `Category: ${item.category}`,
        `Page Link: /products/${item.slug}`,
        item.description ? `Description: ${item.description}` : '',
        keySpecs ? `Key Specifications: ${keySpecs}` : '',
        fullSpecs ? `Detailed Technical Specifications: ${fullSpecs}` : '',
        features ? `Features: ${features}` : '',
        applications ? `Applications: ${applications}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n---\n\n');
}
