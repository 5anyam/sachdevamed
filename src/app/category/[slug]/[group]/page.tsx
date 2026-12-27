import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CATEGORIES, getCategoryBySlug, getCategoryGroup, getCategoryItems } from '../../../../../lib/categories';
import { ACC, BG, CategoryHero, ItemCard } from '../../shared';

export function generateStaticParams() {
  return CATEGORIES.flatMap((c) => (c.groups ?? []).map((g) => ({ slug: c.slug, group: g.id })));
}

type Params = Promise<{ slug: string; group: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, group } = await params;
  const cat = getCategoryBySlug(slug);
  const g = cat && getCategoryGroup(cat, group);
  if (!cat || !g) return {};
  const title = `${g.label} | Sachdeva Medline`;
  const description = `Buy Longfian ${g.label} online from Sachdeva Medline. Free pan-India delivery.`;
  const url = `https://sachdevamedline.com/category/${cat.slug}/${g.id}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'Sachdeva Medline' } };
}

export default async function CategoryGroupPage({ params }: { params: Params }) {
  const { slug, group } = await params;
  const cat = getCategoryBySlug(slug);
  const g = cat && getCategoryGroup(cat, group);
  if (!cat || !g) notFound();

  const items = getCategoryItems(cat, g.items);

  return (
    <div style={{ minHeight: '100vh', background: BG }}>
      <CategoryHero title={g.label} />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(24px,4vw,40px) clamp(16px,4vw,32px) clamp(40px,6vw,64px)' }}>
        <Link href={`/category/${cat.slug}`} style={{ display: 'inline-block', fontSize: 13, fontWeight: 700, color: ACC, textDecoration: 'none', marginBottom: 24 }}>
          ← Back to {cat.name}
        </Link>
        {/* flex-wrap so a short last row (e.g. 4th 5 LPM model) stays centred */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 24 }}>
          {items.map((item) => (
            <div key={'product' in item ? item.product.id : item.upcoming.name} className="group-product" style={{ flex: '1 1 300px', maxWidth: 380, display: 'flex', flexDirection: 'column' }}>
              <ItemCard item={item} />
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .group-product > * { flex: 1; }
        @media (max-width: 560px) { .group-product { max-width: none !important; flex-basis: 100% !important; } }
      `}</style>
    </div>
  );
}
