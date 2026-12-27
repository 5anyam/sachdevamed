import { PRODUCTS, type StaticProduct } from './products-data';

/** A model we sell that has no product page yet — shown as an enquiry card. */
export interface UpcomingModel {
  name: string;
  badge: string;
  category: string;
}

export type CategoryItem = { product: StaticProduct } | { upcoming: UpcomingModel };

/** A sub-group inside a category, e.g. oxygen concentrators by flow rate. */
export interface CategoryGroup {
  id: string;        // anchor id on the category page
  label: string;     // tile + section heading
  sub: string;       // one-line description
  image: string;     // tile image
  items: string[];   // product slugs, in display order
}

export interface Category {
  slug: string;
  name: string;
  intro: string;
  /** Product slugs and upcoming models, in display order. */
  items: (string | UpcomingModel)[];
  /** When set, the page shows group tiles and one section per group. */
  groups?: CategoryGroup[];
}

const JAY_1000P = 'longfian-jay-1000p-portable-oxygen-concentrator';
const B_1 = 'longfian-b-1-oxygen-concentrator';
const JAY_3EW = 'longfian-jay-3ew-oxygen-concentrator';
const JAY_5 = 'longfian-jay-5-5-litres-medical-grade-oxygen-concentrator';
const JAY_5AW = 'longfian-jay-5aw-5-litres-medical-grade-oxygen-concentrator';
const JAY_5CW = 'longfian-jay-5cw-oxygen-concentrator';
const JAY_5HW = 'longfian-jay-5hw-oxygen-concentrator';
const JAY_10 = 'longfian-jay-10-oxygen-concentrator';

export const CATEGORIES: Category[] = [
  {
    slug: 'oxygen-concentrators',
    name: 'Oxygen Concentrators',
    intro: 'Longfian oxygen concentrators for home, car and travel — from the exclusive importer partner in India.',
    items: [JAY_1000P, B_1, JAY_3EW, JAY_5, JAY_5AW, JAY_5CW, JAY_5HW, JAY_10],
    /* Client's order (Dec 2026): categories by flow rate (litres / min). */
    groups: [
      { id: 'portable', label: 'Portable', sub: 'Battery operated · FAA approved for flights', image: '/categories/portable.jpg', items: [JAY_1000P] },
      { id: '2-litres', label: '2 Litres / min', sub: 'Compact 6 kg model for home, office and car', image: '/categories/2l.jpg', items: [B_1] },
      { id: '3-litres', label: '3 Litres / min', sub: 'Light weight 12 kg model with nebuliser', image: '/categories/3l.jpg', items: [JAY_3EW] },
      { id: '5-litres', label: '5 Litres / min', sub: '4 models · above 93% oxygen from 1 to 5 litres', image: '/categories/5l.jpg', items: [JAY_5, JAY_5AW, JAY_5CW, JAY_5HW] },
      { id: '10-litres', label: '10 Litres / min', sub: 'Dual flow — 2 patients at the same time', image: '/categories/10l.jpg', items: [JAY_10] },
    ],
  },
  {
    slug: 'bipap-cpap',
    name: 'BiPAP / CPAP Machines',
    intro: 'BMC BiPAP and CPAP machines for sleep apnea and respiratory support at home.',
    items: ['bmc-g2s-b30vt-bipap-machine', 'bmc-g2s-b25vt-bipap-machine', 'bmc-g2s-a20-auto-cpap-machine'],
  },
  {
    slug: 'patient-recliner-mattress',
    name: 'Patient Recliner Mattress',
    intro: 'Motorised recliner mattress for comfortable home patient care.',
    items: ['patient-recliner-bed'],
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryItems(cat: Category, items: (string | UpcomingModel)[] = cat.items): CategoryItem[] {
  return items.flatMap((item): CategoryItem[] => {
    if (typeof item !== 'string') return [{ upcoming: item }];
    const product = PRODUCTS.find((p) => p.slug === item);
    return product ? [{ product }] : [];
  });
}
