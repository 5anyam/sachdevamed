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
  id: string;        // URL segment: /category/<slug>/<id>
  label: string;     // full category name, shown on the tile and its page
  image: string;     // tile image
  items: string[];   // product slugs, in display order
}

export interface Category {
  slug: string;
  name: string;
  intro: string;
  /** Product slugs and upcoming models, in display order. */
  items: (string | UpcomingModel)[];
  /** When set, the category page shows only these tiles; each opens its own page. */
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
    name: 'Oxygen Concentrator',
    intro: 'Longfian oxygen concentrators for home, car and travel — from the exclusive importer partner in India.',
    items: [JAY_1000P, B_1, JAY_3EW, JAY_5, JAY_5AW, JAY_5CW, JAY_5HW, JAY_10],
    /* Client's order (Dec 2026): categories by flow rate (LPM), singular "Concentrator". */
    groups: [
      { id: 'portable', label: 'Portable Battery Operated Oxygen Concentrator', image: '/categories/portable.jpg', items: [JAY_1000P] },
      { id: '2-lpm', label: '2 LPM Oxygen Concentrator', image: '/categories/2l.jpg', items: [B_1] },
      { id: '3-lpm', label: '3 LPM Oxygen Concentrator', image: '/categories/3l.jpg', items: [JAY_3EW] },
      { id: '5-lpm', label: '5 LPM Oxygen Concentrator', image: '/categories/5l.jpg', items: [JAY_5, JAY_5AW, JAY_5CW, JAY_5HW] },
      { id: '10-lpm', label: '10 LPM Oxygen Concentrator', image: '/categories/10l.jpg', items: [JAY_10] },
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

export function getCategoryGroup(cat: Category, id: string): CategoryGroup | undefined {
  return cat.groups?.find((g) => g.id === id);
}

export function getCategoryItems(cat: Category, items: (string | UpcomingModel)[] = cat.items): CategoryItem[] {
  return items.flatMap((item): CategoryItem[] => {
    if (typeof item !== 'string') return [{ upcoming: item }];
    const product = PRODUCTS.find((p) => p.slug === item);
    return product ? [{ product }] : [];
  });
}
