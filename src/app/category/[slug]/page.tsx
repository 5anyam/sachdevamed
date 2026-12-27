import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES, getCategoryBySlug, getCategoryItems } from '../../../../lib/categories';
import { ACC, BG, DARK, CategoryHero, ItemCard } from '../shared';

/** Border that marks out each flow-rate category (client: dark grey). */
const TILE_BORDER = '#374151';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};
  const title = `${cat.name} | Sachdeva Medline`;
  return {
    title,
    description: cat.intro,
    alternates: { canonical: `https://sachdevamedline.com/category/${cat.slug}` },
    openGraph: { title, description: cat.intro, url: `https://sachdevamedline.com/category/${cat.slug}`, siteName: 'Sachdeva Medline' },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  return (
    <div style={{ minHeight: '100vh', background: BG }}>
      <CategoryHero title={cat.name} intro={cat.groups ? undefined : cat.intro} />

      {cat.groups ? (
        /* Only the category tiles, one per row; each opens its own page with the products. */
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 'clamp(32px,5vw,48px) clamp(16px,4vw,32px)' }}>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: ACC, textAlign: 'center', marginBottom: 22 }}>
            Categories by flow rate (LPM)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(20px,3vw,28px)' }}>
            {cat.groups.map((g, i) => (
              <Link key={g.id} href={`/category/${cat.slug}/${g.id}`} className="group-tile" style={{ display: 'block', background: '#fff', border: `2.5px solid ${TILE_BORDER}`, borderRadius: 16, overflow: 'hidden', textDecoration: 'none' }}>
                <div style={{ position: 'relative', aspectRatio: '1/1', background: '#fff' }}>
                  <Image src={g.image} alt={g.label} fill sizes="(max-width:640px) 100vw, 600px" style={{ objectFit: 'cover' }} priority={i < 2} />
                </div>
                <div style={{ padding: 'clamp(14px,2.5vw,20px) 16px', borderTop: `2.5px solid ${TILE_BORDER}`, textAlign: 'center' }}>
                  <h2 style={{ fontSize: 'clamp(18px,3vw,24px)', fontWeight: 800, color: DARK, lineHeight: 1.25, letterSpacing: '-0.01em' }}>{g.label}</h2>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(32px,5vw,48px) clamp(16px,4vw,32px)' }}>
          <div className="cat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {getCategoryItems(cat).map((item) => <ItemCard key={'product' in item ? item.product.id : item.upcoming.name} item={item} />)}
          </div>
        </div>
      )}

      <style>{`
        .group-tile { transition: transform 0.15s, box-shadow 0.15s; }
        .group-tile:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(15,17,23,0.18); }
        @media (max-width: 900px) { .cat-grid { grid-template-columns: 1fr 1fr !important; } }
        @media (max-width: 560px) { .cat-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
