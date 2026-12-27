import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { CATEGORIES, getCategoryBySlug, getCategoryItems, type CategoryItem } from '../../../../lib/categories';
import { ProductCard } from '../../shop/shopPageClient';

const ACC = '#2D3748';
const GREY = '#6B7280';
const DARK = '#0F1117';
const BG = '#F8F9FA';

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


function ItemCard({ item }: { item: CategoryItem }) {
  return 'product' in item ? (
              <ProductCard product={item.product} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 10px rgba(45,55,72,0.07)' }}>
                <div style={{ position: 'relative', aspectRatio: '4/3', background: '#F8F9FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ position: 'absolute', top: 12, left: 12, background: ACC, color: '#fff', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '4px 10px', borderRadius: 4 }}>{item.upcoming.badge}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: GREY, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Images coming soon</span>
                </div>
                <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: DARK, marginBottom: 6, lineHeight: 1.2, letterSpacing: '-0.01em' }}>{item.upcoming.name}</h3>
                  <p style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: ACC, marginBottom: 12, fontWeight: 600 }}>{item.upcoming.category}</p>
                  <div style={{ marginTop: 'auto' }}>
                    <p style={{ fontSize: 17, fontWeight: 800, color: DARK, marginBottom: 12 }}>Price on Request</p>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <a href="tel:+919891521090" style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DARK, border: `2px solid ${ACC}`, borderRadius: 8, padding: '9px 12px', textDecoration: 'none' }}>Call Us</a>
                      <a href="https://wa.me/919891521090" target="_blank" rel="noopener noreferrer" style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', background: ACC, borderRadius: 8, padding: '11px 12px', textDecoration: 'none' }}>WhatsApp</a>
                    </div>
                  </div>
                </div>
              </div>
            );
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const [first, ...rest] = cat.name.toUpperCase().split(' ');
  const items = getCategoryItems(cat);

  return (
    <div style={{ minHeight: '100vh', background: BG }}>

      {/* Hero */}
      <section style={{ background: DARK, padding: 'clamp(44px,8vw,64px) 16px', borderBottom: `4px solid ${ACC}` }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(34px,8vw,96px)', fontWeight: 900, color: '#fff', lineHeight: 0.95, marginBottom: 16, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
            {first}{rest.length > 0 && <><br /><span style={{ color: 'rgba(255,255,255,0.6)' }}>{rest.join(' ')}.</span></>}
          </h1>
          <p style={{ fontSize: 14, fontWeight: 300, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto', lineHeight: 1.85 }}>{cat.intro}</p>
        </div>
      </section>

      {cat.groups ? (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(32px,5vw,48px) clamp(16px,4vw,32px)' }}>
          {/* flow-rate tiles */}
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: ACC, textAlign: 'center', marginBottom: 18 }}>
            Categories by flow rate (litres / min)
          </p>
          <div className="group-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 'clamp(40px,6vw,64px)' }}>
            {cat.groups.map((g, i) => (
              <a key={g.id} href={`#${g.id}`} className="group-tile" style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 14, overflow: 'hidden', textDecoration: 'none', boxShadow: '0 2px 10px rgba(45,55,72,0.07)' }}>
                <div style={{ position: 'relative', aspectRatio: '1/1', background: '#fff' }}>
                  <Image src={g.image} alt={`Longfian oxygen concentrator — ${g.label}`} fill sizes="(max-width:560px) 50vw, (max-width:900px) 33vw, 20vw" style={{ objectFit: 'cover' }} priority={i < 3} />
                </div>
                <div style={{ padding: '12px 14px 14px', borderTop: '1.5px solid #E5E7EB' }}>
                  <p style={{ fontSize: 15, fontWeight: 800, color: DARK, lineHeight: 1.2 }}>{g.label}</p>
                  <p style={{ fontSize: 11, color: GREY, lineHeight: 1.45, marginTop: 4 }}>{g.sub}</p>
                </div>
              </a>
            ))}
          </div>

          {/* one section per flow rate */}
          {cat.groups.map((g) => {
            const groupItems = getCategoryItems(cat, g.items);
            if (groupItems.length === 0) return null;
            return (
              <section key={g.id} id={g.id} style={{ scrollMarginTop: 96, marginBottom: 'clamp(40px,6vw,64px)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 14px', borderBottom: `2px solid ${ACC}`, paddingBottom: 10, marginBottom: 22 }}>
                  <h2 style={{ fontSize: 'clamp(22px,3vw,32px)', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>{g.label}</h2>
                  <span style={{ fontSize: 13, color: GREY }}>{g.sub}</span>
                </div>
                <div className="cat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
                  {groupItems.map((item) => <ItemCard key={'product' in item ? item.product.id : item.upcoming.name} item={item} />)}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(32px,5vw,48px) clamp(16px,4vw,32px)' }}>
          <div className="cat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {items.map((item) => <ItemCard key={'product' in item ? item.product.id : item.upcoming.name} item={item} />)}
          </div>
        </div>
      )}

      <style>{`
        .group-tile { transition: transform 0.15s, box-shadow 0.15s; }
        .group-tile:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(45,55,72,0.14) !important; }
        @media (max-width: 900px) { .cat-grid { grid-template-columns: 1fr 1fr !important; } .group-grid { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 560px) { .cat-grid { grid-template-columns: 1fr !important; } .group-grid { grid-template-columns: 1fr 1fr !important; } }
      `}</style>
    </div>
  );
}
