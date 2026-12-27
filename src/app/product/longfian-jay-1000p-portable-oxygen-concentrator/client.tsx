'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ShieldCheck, Truck, RotateCcw, Package, Zap, ChevronRight, Star, FileDown } from 'lucide-react';
import { useCart } from '../../../../lib/cart';
import { toast } from '../../../../hooks/use-toast';
import { getReviewStats } from '../../../../lib/product-reviews';

const ProductReviews = dynamic(() => import('../../../../components/ProductReviews'), { ssr: false });
const ProductFAQ = dynamic(() => import('../../../../components/ProductFaq'), { ssr: false });

const ACC  = '#2D3748';
const GREY = '#6B7280';
const DARK = '#0F1117';
const BG   = '#F8F9FA';
const SELECT_BLUE = '#1E3A8A'; // battery option selector (client: dark blue)

const PID   = 4;
const PNAME = 'Longfian JAY-1000P';
const PSLUG = 'longfian-jay-1000p-portable-oxygen-concentrator';
const FAA_REPORT = '/docs/longfian-jay-1000p-faa-test-report.pdf';

/* ─── battery variations ──────────────────────────────────────
   Single vs Double battery. Everything that differs between the two lives here:
   price, cart line id, the "In the Box" image and the battery wording.
   Both options are ordered as WooCommerce product PID; the chosen battery
   option goes on the order line as meta ("Battery: Single Battery"). */
type VariantKey = 'single' | 'double';
interface Variant {
  label: string;
  cartId: number;         // cart line key — must differ per option
  price: number;
  mrp: number;
  image3: string;         // "In the Box" image (new image 3) — differs per variation
  tag: string;            // tag under the price
  icon: string;
  highlight: string;      // highlights box line
  highlightSub: string;   // backup time under it
  inBox: string;          // "comes with …" note
  benefitTitle: string;
  benefitSub: string;
  tableNote: string;
}
const VARIANTS: Record<VariantKey, Variant> = {
  double: {
    label: 'Double Battery',
    cartId: PID, price: 95000, mrp: 149000,
    image3: '/products/jay-1000p/in-the-box-double.jpg',
    tag: 'With Double Batteries',
    icon: '🔋🔋',
    highlight: '2 Batteries Included in the Box',
    highlightSub: 'Up to 10 hours backup',
    inBox: '2 rechargeable batteries',
    benefitTitle: 'Up to 10 Hours of Total Combined Battery Backup',
    benefitSub: 'Comes with 2 rechargeable lithium-ion batteries.',
    tableNote: 'Two batteries are included in the box.',
  },
  single: {
    label: 'Single Battery',
    cartId: 4001, price: 85000, mrp: 139000,      // ₹10k less than double (client, Dec 2026)
    image3: '/products/jay-1000p/in-the-box-single.jpg',
    tag: 'With Single Battery',
    icon: '🔋',
    highlight: 'Single Battery Included in the Box',
    highlightSub: 'Up to 5 hours backup',
    inBox: '1 rechargeable battery',
    benefitTitle: 'Up to 5 Hours of Battery Backup',
    benefitSub: 'Comes with 1 rechargeable lithium-ion battery.',
    tableNote: 'One battery is included in the box.',
  },
};

const BATTERY_ROWS = [
  ['1', '5 h 00 min', '10 h 00 min'],
  ['2', '3 h 50 min', '7 h 40 min'],
  ['3', '3 h 00 min', '6 h 00 min'],
  ['4', '2 h 00 min', '4 h 00 min'],
  ['5', '1 h 40 min', '3 h 20 min'],
];

/* Order per client (Dec 2026): hero → battery options → in the box (per variation)
   → warranty → life changer, then the older lifestyle images. */
/* Promo artwork below the buy box. The double set says "2 batteries / 10 hours" in the
   artwork itself, so the single option shows the client's single-battery set from Drive. */
type Promo = { src: string; w: number; h: number; alt: string };
const PROMOS_DOUBLE: Promo[] = [
  { src: '/products/jay-1000p/most-selling.jpeg', w: 1159, h: 1356, alt: 'Longfian JAY-1000P — Most selling portable oxygen concentrator in India' },
  { src: '/products/jay-1000p/portable-pulse.jpeg', w: 1254, h: 1254, alt: 'Longfian JAY-1000P — Portable pulse oxygen concentrator' },
  { src: '/products/jay-1000p/promo-1.jpeg', w: 1254, h: 1254, alt: 'Longfian JAY-1000P — More breath, more life' },
  { src: '/products/jay-1000p/promo-2.jpeg', w: 1448, h: 1086, alt: 'Longfian JAY-1000P — Flight approved, travel light' },
  { src: '/products/jay-1000p/promo-3.jpeg', w: 1122, h: 1402, alt: 'Longfian JAY-1000P — Makes life and travel easy' },
];
const PROMOS_SINGLE: Promo[] = [
  // Client's single-battery versions (Drive, Dec 25). The single-battery versions of
  // portable-pulse.jpeg and promo-3.jpeg are still pending from the client — add them here.
  { src: '/products/jay-1000p/most-selling-single.jpg', w: 1159, h: 1357, alt: 'Longfian JAY-1000P — Most selling portable oxygen concentrator in India (single battery)' },
  { src: '/products/jay-1000p/promo-1-single.jpg', w: 1254, h: 1254, alt: 'Longfian JAY-1000P — More breath, more life' },
  { src: '/products/jay-1000p/promo-2-single.jpg', w: 1448, h: 1086, alt: 'Longfian JAY-1000P — Flight approved, travel light' },
];

const galleryFor = (v: Variant) => [
  '/products/jay-1000p/hero.jpg',
  '/products/jay-1000p/battery-options.jpg',
  v.image3,
  '/products/jay-1000p/warranty.jpg',
  '/products/jay-1000p/life-changer.jpg',
  '/products/jay-1000p/lightweight.jpg',
  '/products/jay-1000p/flights-travel.jpg',
  '/products/jay-1000p/fly-with-confidence.jpg',
  '/products/jay-1000p/on-grass.jpg',
  '/products/jay-1000p/emergencies.jpg',
];


/* ─── primitives ─────────────────────────────────────────────── */

function StarRow({ r }: { r: number }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} style={{ width: 14, height: 14, fill: i <= Math.round(r) ? '#F59E0B' : '#E5E7EB', color: i <= Math.round(r) ? '#F59E0B' : '#E5E7EB' }} />
      ))}
    </div>
  );
}

/* Auto-advances every 6s. Hovering pauses it; once the visitor taps or clicks the
   gallery it stops for good and stays on the image they chose. */
function Gallery({ images }: { images: string[] }) {
  const [main, setMain] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stoppedRef = useRef(false);
  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };
  const startTimer = () => {
    stopTimer();
    if (stoppedRef.current) return;
    timerRef.current = setInterval(() => setMain(m => (m + 1) % images.length), 6000);
  };
  useEffect(() => {
    startTimer();
    return stopTimer;
  }, []);
  const hold = () => { stoppedRef.current = true; stopTimer(); };
  const pick = (i: number) => { hold(); setMain(i); };
  return (
    <div>
      {/* square frame — the gallery mixes landscape and portrait images */}
      <div onPointerDown={hold} onMouseEnter={stopTimer} onMouseLeave={startTimer} style={{ position: 'relative', width: '100%', paddingBottom: '100%', background: '#fff', borderRadius: 14, overflow: 'hidden', border: '2px solid #E5E7EB', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        {images.map((src, i) => (
          <div key={`${i}-${src}`} style={{ position: 'absolute', inset: 8, opacity: main === i ? 1 : 0, transition: 'opacity 0.15s ease', pointerEvents: 'none' }}>
            <Image src={src} alt={i === 0 ? PNAME : `${PNAME} — feature ${i}`} fill style={{ objectFit: 'contain' }} sizes="(max-width:768px) 100vw, 50vw" priority={i === 0} />
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginTop: 10 }}>
        {images.map((src, i) => (
          <button key={i} onClick={() => pick(i)} style={{ display: 'block', position: 'relative', width: '100%', paddingTop: '100%', border: `2px solid ${i === main ? ACC : '#E5E7EB'}`, borderRadius: 8, overflow: 'hidden', opacity: i === main ? 1 : 0.6, cursor: 'pointer', background: '#fff', transition: 'all 0.2s' }}>
            <div style={{ position: 'absolute', inset: 4 }}>
              <Image src={src} alt="" fill style={{ objectFit: 'contain' }} sizes="120px" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Label({ text }: { text: string }) {
  return <span style={{ fontSize: 11, letterSpacing: '0.22em', textTransform: 'uppercase', color: GREY, fontWeight: 700, display: 'block', marginBottom: 12 }}>◆ {text}</span>;
}

function H2({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <h2 style={{ fontSize: 'clamp(26px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', color: light ? '#fff' : DARK, lineHeight: 1.08, marginBottom: 24 }}>
      {children}
    </h2>
  );
}

function BenefitCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setLit(true); }, { threshold: 0.25 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ padding: 'clamp(14px,2vw,20px)', background: lit ? '#fff' : BG, borderRadius: 12, border: `1.5px solid ${lit ? '#CBD5E0' : '#E5E7EB'}`, boxShadow: lit ? '0 4px 20px rgba(0,0,0,0.07)' : 'none', transition: 'background 0.45s ease, box-shadow 0.45s ease, border-color 0.45s ease' }}>
      {children}
    </div>
  );
}


/* Scroll-driven playback for the product videos. Exactly one video plays at a time:
   whichever is most fully in view. Browsers block audio until the visitor
   has tapped the page, so a video can start muted; the first tap anywhere turns its
   sound on, and every video after that starts unmuted. */
const videoPlayer = (() => {
  const visiblePx = new Map<HTMLVideoElement, number>();
  const selfPaused = new WeakSet<HTMLVideoElement>();
  const userPaused = new WeakSet<HTMLVideoElement>();
  const autoMuted = new WeakSet<HTMLVideoElement>();
  let userWantsMute = false;
  let listening = false;

  const pauseQuietly = (v: HTMLVideoElement) => {
    if (v.paused) return;
    selfPaused.add(v);
    v.pause();
  };

  const start = (v: HTMLVideoElement) => {
    if (!v.paused) return;
    v.muted = userWantsMute;
    v.play().catch(() => {
      autoMuted.add(v);
      v.muted = true;
      v.play().catch(() => {});
    });
  };

  // Score is the share of the video on screen (capped at the viewport for tall videos),
  // so a short landscape video fully in view beats a tall one that is half visible.
  // Near-ties go to the video closest to the middle of the screen.
  const pick = () => {
    const vh = window.innerHeight;
    let best: HTMLVideoElement | null = null;
    let bestScore = 0;
    let bestOffset = Infinity;
    for (const [v, px] of visiblePx) {
      if (px === 0 || userPaused.has(v)) continue;
      const r = v.getBoundingClientRect();
      const score = Math.min(1, px / Math.min(r.height, vh));
      if (score < 0.5) continue;
      const offset = Math.abs(r.top + r.height / 2 - vh / 2);
      if (score > bestScore + 0.05 || (Math.abs(score - bestScore) <= 0.05 && offset < bestOffset)) {
        best = v;
        bestScore = score;
        bestOffset = offset;
      }
    }
    for (const v of visiblePx.keys()) if (v !== best) pauseQuietly(v);
    if (best) start(best);
  };

  // `click` / `keydown` carry user activation, so unmuting inside them is allowed.
  const onGesture = (e: Event) => {
    if ((e.target as Element | null)?.closest?.('video')) return;
    for (const v of visiblePx.keys()) {
      if (autoMuted.has(v) && !v.paused) {
        autoMuted.delete(v);
        v.muted = false;
      }
    }
  };

  return {
    isAutoMuted: (v: HTMLVideoElement) => autoMuted.has(v),
    register(v: HTMLVideoElement) {
      if (!listening) {
        listening = true;
        document.addEventListener('click', onGesture);
        document.addEventListener('keydown', onGesture);
      }
      const onPlay = () => {
        userPaused.delete(v);
        for (const o of visiblePx.keys()) if (o !== v) pauseQuietly(o);
      };
      const onPause = () => {
        if (selfPaused.has(v)) selfPaused.delete(v);
        else userPaused.add(v);
      };
      const onVolume = () => {
        if (!v.muted) {
          autoMuted.delete(v);
          userWantsMute = false;
        } else if (!autoMuted.has(v)) {
          userWantsMute = true;
        }
      };
      const io = new IntersectionObserver(
        ([entry]) => {
          const px = entry.isIntersecting ? entry.intersectionRect.height : 0;
          visiblePx.set(v, px);
          if (px === 0) userPaused.delete(v);
          pick();
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
      );
      v.addEventListener('play', onPlay);
      v.addEventListener('pause', onPause);
      v.addEventListener('volumechange', onVolume);
      visiblePx.set(v, 0);
      io.observe(v);
      return () => {
        io.disconnect();
        visiblePx.delete(v);
        v.removeEventListener('play', onPlay);
        v.removeEventListener('pause', onPause);
        v.removeEventListener('volumechange', onVolume);
      };
    },
  };
})();

function LocalVideo({ src, vertical }: { src: string; vertical?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [needsTap, setNeedsTap] = useState(false);
  const [buffering, setBuffering] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      setNeedsTap(!el.paused && el.muted && videoPlayer.isAutoMuted(el));
      setBuffering(!el.paused && el.readyState < 3);
    };
    const events = ['play', 'pause', 'volumechange', 'waiting', 'playing', 'canplay', 'stalled'];
    events.forEach((t) => el.addEventListener(t, sync));
    const unregister = videoPlayer.register(el);
    return () => {
      events.forEach((t) => el.removeEventListener(t, sync));
      unregister();
    };
  }, []);
  return (
    <div style={{ position: 'relative', width: '100%', paddingBottom: vertical ? '177.78%' : '65%', borderRadius: vertical ? 12 : 14, overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.5)', background: '#000' }}>
      <video
        ref={ref}
        src={src}
        poster={src.replace('.mp4', '.jpg')}
        loop
        playsInline
        controls
        preload="none"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {buffering && (
        <span aria-hidden style={{ position: 'absolute', top: '50%', left: '50%', width: 34, height: 34, marginTop: -17, marginLeft: -17, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.25)', borderTopColor: '#fff', animation: 'vid-spin 0.8s linear infinite', pointerEvents: 'none' }} />
      )}
      <style>{`@keyframes vid-spin { to { transform: rotate(360deg); } }`}</style>
      {needsTap && (
        <button
          onClick={() => { if (ref.current) ref.current.muted = false; }}
          style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 2, background: 'rgba(15,17,23,0.78)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 999, padding: '8px 16px', fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
        >
          🔊 Tap for sound
        </button>
      )}
    </div>
  );
}


const W    = 1280;
const PAD  = 'clamp(16px,4vw,32px)';
const VPAD = 'clamp(48px,8vw,80px)';

/* ─── page ──────────────────────────────────────────────────── */

export default function Jay1000PClient() {
  const { addToCart } = useCart();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const reviewStats = getReviewStats(PID);
  const [variantKey, setVariantKey] = useState<VariantKey>('double');
  const V = VARIANTS[variantKey];
  const PRICE = V.price;
  const MRP   = V.mrp;
  const DISC  = Math.round(((MRP - PRICE) / MRP) * 100);
  const gallery = galleryFor(V);
  const isSingle = variantKey === 'single';

  const cartItem = {
    id: V.cartId, wooProductId: PID, variation: { Battery: V.label },
    name: `${PNAME} (${V.label})`,
    price: PRICE.toString(), regular_price: MRP.toString(),
    images: gallery.map(src => ({ src })),
  };

  const doAdd = () => {
    setAdding(true);
    addToCart(cartItem);
    toast({ title: 'Added to Cart', description: `${cartItem.name} added to your cart.` });
    setTimeout(() => setAdding(false), 600);
  };
  const doBuy = () => { setBuying(true); addToCart(cartItem); router.push('/checkout'); };


  return (
    <div style={{ minHeight: '100vh', background: BG, overflowX: 'hidden', maxWidth: '100vw' }}>

      {/* ──── EXCLUSIVE IMPORTER BAR ──── */}
      <div style={{ background: ACC, padding: '9px 0', textAlign: 'center' }}>
        <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.06em' }}>
          Sachdeva Medline is the exclusive importer and partner for Longfian oxygen concentrators in India
        </p>
      </div>

      {/* ──── BREADCRUMB ──── */}
      <div style={{ borderBottom: '1px solid #E5E7EB', background: '#fff' }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `10px ${PAD}` }}>
          <nav style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(15,17,23,0.4)' }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
            <ChevronRight style={{ width: 12, height: 12 }} />
            <Link href="/shop" style={{ color: 'inherit', textDecoration: 'none' }}>Products</Link>
            <ChevronRight style={{ width: 12, height: 12 }} />
            <span style={{ color: DARK }}>Longfian JAY-1000P</span>
          </nav>
        </div>
      </div>

      {/* ──── HERO ──── */}
      <section style={{ background: '#fff', paddingBottom: 'clamp(32px,5vw,56px)' }}>
        <div className="hero-wrap" style={{ maxWidth: W, margin: '0 auto', padding: `clamp(24px,5vw,40px) ${PAD} 0`, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'clamp(24px,5vw,64px)', alignItems: 'start' }}>

          {/* sticky gallery */}
          <div className="hero-gallery" style={{ position: 'sticky', top: 88, alignSelf: 'start' }}>
            <Gallery images={gallery} />
          </div>

          {/* product info */}
          <div>
            {/* badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: 4, background: ACC, color: '#fff' }}>
                Flight Safe · FAA Approved
              </span>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '5px 12px', borderRadius: 4, background: '#EEF1F6', color: ACC, border: '1.5px solid #CBD5E0' }}>
                25+ Years of Experience
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(26px,3.5vw,48px)', fontWeight: 900, letterSpacing: '-0.02em', color: DARK, lineHeight: 1.05, marginBottom: 14 }}>
              Longfian JAY-1000P<br />
              <span style={{ fontSize: 'clamp(14px,1.8vw,20px)', fontWeight: 500, color: GREY, letterSpacing: 0 }}>
                Portable Oxygen Concentrator
              </span>
            </h1>

            {/* Rating reflects the real reviews on the page; hidden until there are some. */}
            {reviewStats.count > 0 && (
              <button onClick={() => reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <StarRow r={reviewStats.average} />
                <span style={{ fontSize: 12, color: 'rgba(15,17,23,0.5)', borderBottom: '1px solid rgba(15,17,23,0.2)' }}>
                  {reviewStats.average} · {reviewStats.count} Verified Review{reviewStats.count !== 1 ? 's' : ''}
                </span>
              </button>
            )}

            {/* ── KEY HIGHLIGHTS BOX ── */}
            <div style={{ marginBottom: 4, border: '2.5px solid #2D3748', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 16px rgba(15,17,23,0.10)' }}>
              <div style={{ background: '#EAECF0', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  { icon: '✈️', title: 'FAA Approved',                    sub: 'Can be taken on any flight' },
                  { icon: '⚖️', title: '1.98 kg',                        sub: 'Ultra-Lightweight' },
                  { icon: V.icon, title: V.highlight, sub: V.highlightSub },
                ].map((h, i, arr) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '11px 2px', borderBottom: i < arr.length - 1 ? '1px solid rgba(45,55,72,0.12)' : 'none' }}>
                    <span style={{ fontSize: 18, flexShrink: 0, minWidth: 26, whiteSpace: 'nowrap', textAlign: 'center', marginTop: 1 }}>{h.icon}</span>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: DARK, lineHeight: 1.25 }}>{h.title}</p>
                      {h.sub && <p style={{ fontSize: 12, color: GREY, lineHeight: 1.4, marginTop: 2 }}>{h.sub}</p>}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: '#D1D5DB', padding: '10px 14px', borderTop: '1.5px solid rgba(45,55,72,0.15)' }}>
                {[
                  '*CE, ISO, FDA, CDSCO and FAA approved — permitted on all commercial flights worldwide',
                  '*Pulse dose model with settings from 1 to 5 as per the patient\'s requirement',
                  '*93% ± 3% oxygen concentration at all flow settings',
                  '*Only 1.98 kg — lighter than most laptops, fits in the air-vented shoulder bag',
                  `*Comes with a car charger, 2 spare filters, all standard accessories and ${V.inBox}`,
                ].map((line, i) => (
                  <p key={i} style={{ fontSize: 11, color: '#374151', lineHeight: 1.65, marginBottom: i < 4 ? 2 : 0 }}>{line}</p>
                ))}
              </div>
            </div>

            {/* #5 — tagline below box */}
            <p style={{ fontSize: 13, fontWeight: 600, color: ACC, lineHeight: 1.6, marginBottom: 20, marginTop: 12 }}>
              The lightest and most affordable FAA (flight) approved portable oxygen concentrator available in India
            </p>

            {/* battery variation selector */}
            <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: GREY, marginBottom: 8 }}>
                  Choose Battery Option
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {(['single', 'double'] as VariantKey[]).map(k => {
                    const opt = VARIANTS[k];
                    const on = k === variantKey;
                    return (
                      <button key={k} onClick={() => setVariantKey(k)} aria-pressed={on}
                        style={{ padding: '12px 10px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', background: on ? SELECT_BLUE : '#fff', color: on ? '#fff' : DARK, border: `2px solid ${on ? SELECT_BLUE : '#CBD5E0'}`, boxShadow: on ? '0 4px 14px rgba(30,58,138,0.28)' : 'none', transition: 'all 0.15s' }}>
                        <span style={{ display: 'block', fontSize: 18, lineHeight: 1 }}>{opt.icon}</span>
                        <span style={{ display: 'block', fontSize: 13, fontWeight: 800, marginTop: 6 }}>{opt.label}</span>
                        <span style={{ display: 'block', fontSize: 12, fontWeight: 600, marginTop: 2, opacity: 0.75 }}>₹{opt.price.toLocaleString('en-IN')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            

            {/* price */}
            <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '2px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 6 }}>
                <span style={{ fontSize: 44, fontWeight: 900, color: DARK, letterSpacing: '-0.02em' }}>₹{PRICE.toLocaleString('en-IN')}</span>
                <span style={{ fontSize: 16, color: 'rgba(15,17,23,0.35)', textDecoration: 'line-through' }}>₹{MRP.toLocaleString('en-IN')}</span>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '4px 10px', borderRadius: 4, background: DARK, color: '#fff' }}>
                  {DISC}% OFF
                </span>
              </div>
              <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 700, color: ACC, background: 'rgba(45,55,72,0.08)', border: `1.5px solid ${ACC}`, borderRadius: 5, padding: '4px 10px', marginBottom: 6, letterSpacing: '0.04em' }}>
                {V.tag}
              </span>
              <p style={{ fontSize: 11, color: GREY, fontWeight: 500, letterSpacing: '0.04em' }}>
                Incl. of all taxes &nbsp;·&nbsp; MRP ₹{MRP.toLocaleString('en-IN')} &nbsp;·&nbsp; Save ₹{(MRP - PRICE).toLocaleString('en-IN')}
              </p>
            </div>

            {/* CTA buttons */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              <button onClick={doAdd} disabled={adding} style={{ flex: 1, padding: '14px 20px', background: '#fff', color: DARK, border: `2px solid ${ACC}`, borderRadius: 10, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
                {adding ? 'ADDED ✓' : 'ADD TO CART'}
              </button>
              <button onClick={doBuy} disabled={buying} style={{ flex: 1, padding: '14px 20px', background: DARK, color: '#fff', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(15,17,23,0.25)', transition: 'all 0.15s' }}>
                <Zap style={{ width: 14, height: 14 }} />
                {buying ? 'PROCESSING...' : 'BUY NOW'}
              </button>
            </div>

            {/* #6 — trust grid updated */}
            <div className="trust-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { icon: Truck,       title: 'Free Delivery',     sub: 'All over India' },
                { icon: Package,     title: 'Delivery Time',     sub: '3–5 business days' },
                { icon: RotateCcw,   title: 'Easy Returns',      sub: '7-Day Return Policy' },
                { icon: ShieldCheck, title: '2 Years Warranty',   sub: '(1 Year on Batteries and Sieve Beds)' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 8 }}>
                  <item.icon style={{ width: 14, height: 14, color: ACC, flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: DARK, marginBottom: 1 }}>{item.title}</p>
                    <p style={{ fontSize: 11, color: GREY }}>{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <a href={FAA_REPORT} download="Longfian JAY-1000P FAA Test Report.pdf" target="_blank" rel="noopener noreferrer" style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 20px', background: '#EEF1F6', color: ACC, border: `2px solid ${ACC}`, borderRadius: 10, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none' }}>
              <FileDown style={{ width: 16, height: 16, flexShrink: 0 }} />
              Download the FAA Test Report
            </a>

            {/* Promo artwork — the files have different aspect ratios and carry text to the
                edges, so they share a width and keep their own heights rather than being cropped. */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {(isSingle ? PROMOS_SINGLE : PROMOS_DOUBLE).map((p) => (
                <Image key={p.src} src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width:900px) 100vw, 50vw" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 12, border: '1.5px solid #E5E7EB' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──── STATS STRIP — #7 ──── */}
      <section style={{ background: DARK, padding: 'clamp(28px,5vw,40px) 0' }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          {/* row 1: experience + manufacturer — side by side */}
          <div className="stats-row1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 0 }}>
            {[
              { val: '25+',  lbl: 'Years of Experience',  sub: 'Longfian — established 1999' },
              { val: '#1',   lbl: 'Oxygen Concentrator Manufacturer in the World', sub: "Longfian is the world's biggest manufacturer of oxygen concentrators" },
            ].map((s, i) => (
              <div key={i} className="stat-cell" style={{ textAlign: 'center', padding: 'clamp(16px,3vw,28px) clamp(12px,2vw,24px)', borderRight: i === 0 ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
                <p style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 6 }}>{s.val}</p>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 }}>{s.lbl}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{s.sub}</p>
              </div>
            ))}
          </div>
          {/* row 2: oxygen purity + noise */}
          <div className="stats-row2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            {[
              { val: '93% ± 3%', lbl: 'Oxygen Concentration Purity',  sub: 'Medical-grade PSA technology' },
              { val: '≤45 dB',   lbl: 'Noise Level',     sub: 'Quieter than a conversation' },
            ].map((s, i) => (
              <div key={i} className="stat-cell" style={{ textAlign: 'center', padding: 'clamp(16px,3vw,28px) clamp(12px,2vw,24px)', borderRight: i === 0 ? '1px solid rgba(255,255,255,0.1)' : 'none', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <p style={{ fontSize: 'clamp(22px,3vw,40px)', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 6 }}>{s.val}</p>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 }}>{s.lbl}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{s.sub}</p>
              </div>
            ))}
          </div>
          {/* row 3: service centres */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center', padding: 'clamp(16px,3vw,24px)' }}>
            <p style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 6 }}>15+</p>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 }}>Service Centres All Over India</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Pan-India support by Sachdeva Medline</p>
          </div>
        </div>
      </section>

      {/* ──── BENEFITS — #8-13 ──── */}
      <section style={{ background: '#fff', padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Label text="Key Benefits" />
            {/* #8: Longfian added */}
            <H2>WHY CHOOSE THE LONGFIAN JAY-1000P?</H2>
          </div>
          <div className="benefits-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>

            <BenefitCard>
              <div style={{ marginBottom: 12 }}>
                <Image src="/longfian-logo-clear.png" alt="Longfian" width={150} height={24} style={{ height: 30, width: 'auto', objectFit: 'contain' }} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Over 25 Years of Experience</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>Longfian is the world&apos;s biggest manufacturer of oxygen concentrators with decades of experience.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>✈️</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Fly Anywhere</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>FAA (flight) approved for all commercial airlines worldwide.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>⚖️</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 4 }}>Only 1.98 kg</h3>
              <p style={{ fontSize: 12, fontWeight: 600, color: ACC, marginBottom: 6 }}>Ultra-Lightweight</p>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>Comes with a shoulder bag for easy carrying while travelling.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{V.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>{V.benefitTitle}</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>{V.benefitSub}</p>
              <p style={{ fontSize: 11, color: GREY, lineHeight: 1.5, marginTop: 6, fontStyle: 'italic' }}>(Battery backup time varies as per flow settings)</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>💧</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>93% ± 3% Oxygen Purity</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>Advanced PSA molecular sieve technology delivers above 93% oxygen concentration in every breath, every time.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🔇</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Whisper Quiet</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>At under 45 dB, it is quieter than a normal conversation and close to library-quiet.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>📊</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Smart LCD Display</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>Shows real-time battery level, flow setting and running hours. Large tactile buttons — no complicated menus.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🏅</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Globally Certified</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>CE, ISO, CDSCO, US FDA and FAA approvals — trusted by healthcare professionals worldwide.</p>
            </BenefitCard>

            <BenefitCard>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🔔</div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 6 }}>Safety Alarms</h3>
              <p style={{ fontSize: 13, color: GREY, lineHeight: 1.7 }}>Audio and visual alarms for low battery, low oxygen concentration, high/low pressure and other issues.</p>
            </BenefitCard>

          </div>
        </div>
      </section>

      {/* ──── BATTERY BACKUP TABLE ──── */}
      <section style={{ background: DARK, padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <H2 light>BATTERY BACKUP TIME</H2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', lineHeight: 1.8 }}>
              Backup time varies with the pulse flow setting.<br />{V.tableNote}
            </p>
          </div>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
            {/* header row */}
            <div style={{ display: 'grid', gridTemplateColumns: isSingle ? '1fr 1fr' : '1fr 1fr 1fr', background: ACC }}>
              {(isSingle ? ['Pulse Setting', 'Backup Time'] : ['Pulse Setting', 'Single Battery', 'Double Battery']).map((h, i) => (
                <div key={i} style={{ padding: '13px 18px', textAlign: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>{h}</span>
                </div>
              ))}
            </div>
            {BATTERY_ROWS.map(([setting, single, double_], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: isSingle ? '1fr 1fr' : '1fr 1fr 1fr', background: i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <div style={{ padding: '14px 18px', textAlign: 'center' }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>{setting}</span>
                </div>
                <div style={{ padding: '14px 18px', textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ fontSize: 14, fontWeight: isSingle ? 700 : 600, color: isSingle ? '#fff' : 'rgba(255,255,255,0.7)' }}>{single}</span>
                </div>
                {!isSingle && (
                  <div style={{ padding: '14px 18px', textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{double_}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 14, lineHeight: 1.6 }}>
            *Values are approximate and may vary based on usage pattern and battery age.
          </p>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 12 }}>
            Battery Full Charging Time — Approx. 2 hours
          </p>
        </div>
      </section>

      {/* ──── SPECIFICATIONS ──── */}
      <section style={{ background: DARK, padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <H2 light>TECHNICAL SPECIFICATIONS</H2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', maxWidth: 480, margin: '0 auto' }}>
              Every number that matters — tested, certified, and verified by international regulators.
            </p>
          </div>

          {/* categorised spec table */}
          <div className="spec-table-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ background: ACC, borderRadius: '10px 10px 0 0', padding: '10px 18px' }}>
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' }}>Performance</span>
              </div>
              {[
                ['Oxygen Concentration',   '93% ± 3%'],
                ['Flow Settings',   '1–5 Levels (Pulse Dose)'],
                ['Technology',      'PSA Molecular Sieve'],
                ['Noise Level',     '≤ 45 dB'],
              ].map(([lbl, val], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '13px 18px', background: i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)', borderLeft: '1px solid rgba(255,255,255,0.06)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.45)', flexShrink: 0 }}>{lbl}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', textAlign: 'right' }}>{val}</span>
                </div>
              ))}
              <div style={{ background: ACC, padding: '10px 18px', marginTop: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' }}>Physical</span>
              </div>
              {[
                ['Weight',      '1.98 kg'],
                ['Dimensions',  '18 × 8.5 × 20 cm'],
                ['Display',     'LCD — battery, flow, hours'],
                ['Carry Bag',   'Shoulder Bag'],
              ].map(([lbl, val], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '13px 18px', background: i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)', borderLeft: '1px solid rgba(255,255,255,0.06)', borderRight: '1px solid rgba(255,255,255,0.06)', borderBottom: i === 3 ? '1px solid rgba(255,255,255,0.06)' : 'none', borderRadius: i === 3 ? '0 0 10px 10px' : 0 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.45)', flexShrink: 0 }}>{lbl}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', textAlign: 'right' }}>{val}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ background: ACC, borderRadius: '10px 10px 0 0', padding: '10px 18px' }}>
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' }}>Compliance & Support</span>
              </div>
              {[
                ['Certifications',    'CE · ISO · FDA · CDSCO · FAA'],
                ['Warranty',          '2 Years (1 Year on Batteries and Sieve Beds)'],
                ['Manufacturer',      'LONGFIAN'],
                ['India Partner',     'SACHDEVA MEDLINE (9891521090)'],
              ].map(([lbl, val], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '13px 18px', background: i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)', borderLeft: '1px solid rgba(255,255,255,0.06)', borderRight: '1px solid rgba(255,255,255,0.06)', borderBottom: i === 3 ? '1px solid rgba(255,255,255,0.06)' : 'none', borderRadius: i === 3 ? '0 0 10px 10px' : 0 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.45)', flexShrink: 0 }}>{lbl}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', textAlign: 'right' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──── ALL VIDEOS ──── */}
      <section style={{ background: DARK, padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h2 style={{ fontSize: 'clamp(30px,4.5vw,52px)', fontWeight: 900, letterSpacing: '-0.01em', color: '#fff', lineHeight: 1.1 }}>VIDEOS</h2>
          </div>

          {/* Featured — big landscape (full-bleed on mobile) */}
          <div style={{ marginBottom: 32 }}>
            <div className="video-wide">
              <LocalVideo src="/videos/official.mp4" />
            </div>
          </div>

          {/* Shorts — vertical, kept smaller than the landscape videos */}
          <div style={{ marginBottom: 32 }}>
            <div className="shorts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 1040, margin: '0 auto' }}>
              {['/videos/short-1.mp4', '/videos/short-2.mp4', '/videos/short-3.mp4'].map((src) => (
                <LocalVideo key={src} src={src} vertical />
              ))}
            </div>
          </div>

          {/* Second — big landscape (full-bleed on mobile) */}
          <div>
            <div className="video-wide">
              <LocalVideo src="/videos/overview.mp4" />
            </div>
          </div>
        </div>
      </section>

      {/* ──── WHAT'S IN THE BOX ──── */}
      <section style={{ background: BG, padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <Label text="Complete Package" />
            <H2>WHAT&apos;S IN THE BOX</H2>
          </div>
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <div style={{ position: 'relative', width: '100%', paddingBottom: isSingle ? '96.5%' : '75%', borderRadius: 14, overflow: 'hidden', border: '1.5px solid #E5E7EB', background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
              <Image src={V.image3} alt={`What's in the box — ${PNAME} (${V.label})`} fill style={{ objectFit: 'contain' }} sizes="(max-width:768px) 100vw, 960px" />
            </div>
          </div>
        </div>
      </section>

      {/* ──── FAQ ──── */}
      <div style={{ background: '#fff', padding: `${VPAD} 0` }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <Label text="Got Questions?" />
            <H2>FREQUENTLY ASKED QUESTIONS</H2>
          </div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <ProductFAQ productSlug={PSLUG} productName={PNAME} />
          </div>
        </div>
      </div>

      {/* ──── REVIEWS ──── */}
      <div ref={reviewsRef} style={{ background: BG, padding: `${VPAD} 0`, scrollMarginTop: 96 }}>
        <div style={{ maxWidth: W, margin: '0 auto', padding: `0 ${PAD}` }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <Label text="Verified Reviews" />
            <H2>WHAT CUSTOMERS ARE SAYING</H2>
          </div>
          <ProductReviews productId={PID} productName={PNAME} />
        </div>
      </div>

      {/* ──── MOBILE STICKY CTA ──── */}
      <div className="mob-cta" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '2px solid #E5E7EB', padding: '10px 12px', zIndex: 500, boxShadow: '0 -4px 16px rgba(0,0,0,0.08)', display: 'none' }}>
        <div style={{ display: 'flex', gap: 8, maxWidth: 600, margin: '0 auto' }}>
          <button onClick={doBuy} disabled={buying} style={{ flex: 1, background: DARK, color: '#fff', padding: '13px 12px', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(15,17,23,0.25)', minWidth: 0 }}>
            <Zap style={{ width: 13, height: 13, flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {buying ? 'PROCESSING...' : `BUY NOW — ₹${PRICE.toLocaleString('en-IN')}`}
            </span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .hero-wrap        { grid-template-columns: 1fr !important; }
          .hero-gallery     { position: relative !important; top: auto !important; }
          .cert-grid        { grid-template-columns: repeat(3, 1fr) !important; }
          .video-pair       { grid-template-columns: 1fr !important; gap: 24px !important; }
          .more-grid        { grid-template-columns: 1fr 1fr !important; }
          .shorts-grid      { grid-template-columns: repeat(3, 1fr) !important; }
          .warranty-grid    { grid-template-columns: 1fr !important; }
          .spec-table-grid  { grid-template-columns: 1fr !important; }
          .stats-row1, .stats-row2 { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .mob-cta           { display: block !important; }
          .benefits-grid     { grid-template-columns: 1fr 1fr !important; }
          .box-grid          { grid-template-columns: repeat(2, 1fr) !important; }
          .trust-grid        { grid-template-columns: 1fr 1fr !important; }
          .more-grid         { grid-template-columns: 1fr 1fr !important; }
          .shorts-grid       { grid-template-columns: 1fr !important; gap: 20px !important; max-width: 92% !important; }
          .highlights-grid   { grid-template-columns: 1fr 1fr !important; }
          /* landscape videos go edge-to-edge on mobile so they look bigger */
          .video-wide        { margin-left: calc(50% - 50vw) !important; margin-right: calc(50% - 50vw) !important; }
          .video-wide > div  { border-radius: 0 !important; }
        }
        @media (max-width: 480px) {
          .benefits-grid  { grid-template-columns: 1fr !important; }
          .cert-grid      { grid-template-columns: repeat(2, 1fr) !important; }
          .box-grid       { grid-template-columns: 1fr !important; }
          .trust-grid     { grid-template-columns: 1fr !important; }
          .more-grid      { grid-template-columns: 1fr !important; }
          .shorts-grid    { grid-template-columns: 1fr !important; gap: 20px !important; max-width: 92% !important; }
          .stats-row1, .stats-row2 { grid-template-columns: 1fr !important; }
          .stat-cell { border-right: none !important; }
          .stats-row1 .stat-cell + .stat-cell { border-top: 1px solid rgba(255,255,255,0.1); }
        }
      `}</style>
    </div>
  );
}
