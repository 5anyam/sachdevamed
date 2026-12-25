import type { Metadata } from 'next';
import Jay1000PClient from './client';
import { buildFAQJsonLd } from '../../../../lib/product-faqs';
import { getReviewStats } from '../../../../lib/product-reviews';

const TITLE = 'Longfian JAY-1000P Portable Oxygen Concentrator | FDA & FAA Approved | Sachdeva Medline';
const DESCRIPTION =
  'Buy Longfian JAY-1000P portable oxygen concentrator in India from ₹85,000 (single battery) or ₹95,000 (double battery). 1.98 kg, FDA cleared, FAA approved for flights, CDSCO registered. 93%±3% pure oxygen, single or double battery options (up to 10 hours backup). Exclusive importer — Sachdeva Medline. Free pan-India delivery. 2-year warranty.';
const CANONICAL = 'https://sachdevamedline.com/product/longfian-jay-1000p-portable-oxygen-concentrator';
const IMAGE = 'https://sachdevamedline.com/products/jay-1000p/main.jpg';
const PRICE = '85000'; // lowest option (single battery); double battery is ₹95,000

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Longfian JAY-1000P',
    'portable oxygen concentrator India',
    'FAA approved oxygen concentrator',
    'FDA cleared oxygen concentrator',
    'CDSCO oxygen concentrator',
    'oxygen concentrator for travel',
    'oxygen concentrator flight safe',
    'oxygen concentrator buy online India',
    'portable oxygen COPD',
    'Sachdeva Medline',
    'Longfian oxygen concentrator',
    'oxygen concentrator 1.98 kg',
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    siteName: 'Sachdeva Medline',
    images: [{ url: IMAGE, width: 1200, height: 630, alt: 'Longfian JAY-1000P Portable Oxygen Concentrator' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [IMAGE],
  },
  robots: { index: true, follow: true },
  metadataBase: new URL('https://sachdevamedline.com'),
};

const jsonLd = {
  '@context': 'https://schema.org/',
  '@type': 'Product',
  name: 'Longfian JAY-1000P Portable Oxygen Concentrator',
  description:
    'FDA cleared, FAA approved, CDSCO registered portable oxygen concentrator. 1.98 kg, 93%±3% oxygen purity, up to 10 hours battery. CE and ISO certified.',
  image: [
    'https://sachdevamedline.com/products/jay-1000p/hero.jpg',
    'https://sachdevamedline.com/products/jay-1000p/battery-options.jpg',
    'https://sachdevamedline.com/products/jay-1000p/in-the-box-double.jpg',
    'https://sachdevamedline.com/products/jay-1000p/warranty.jpg',
  ],
  url: CANONICAL,
  sku: 'SM-JAY1000P',
  mpn: 'JAY-1000P',
  brand: { '@type': 'Brand', name: 'Longfian' },
  manufacturer: {
    '@type': 'Organization',
    name: 'Longfian Scitech Co., Ltd',
    url: 'https://www.longfian.com',
  },
  seller: {
    '@type': 'Organization',
    name: 'Sachdeva Medline',
    url: 'https://sachdevamedline.com',
    telephone: '+91-XXXXXXXXXX',
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  },
  category: 'Portable Oxygen Concentrator',
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Weight', value: '1.98 kg' },
    { '@type': 'PropertyValue', name: 'Oxygen Purity', value: '93%±3%' },
    { '@type': 'PropertyValue', name: 'Flow Settings', value: '1-5 Pulse Dose' },
    { '@type': 'PropertyValue', name: 'Battery Life', value: 'Up to 10 hours' },
    { '@type': 'PropertyValue', name: 'FAA Approved', value: 'Yes' },
    { '@type': 'PropertyValue', name: 'FDA Cleared', value: 'Yes (K243833)' },
    { '@type': 'PropertyValue', name: 'Certifications', value: 'CE, ISO, FDA, CDSCO, FAA' },
  ],
  offers: {
    '@type': 'Offer',
    url: CANONICAL,
    priceCurrency: 'INR',
    price: PRICE,
    priceValidUntil: '2027-12-31',
    itemCondition: 'https://schema.org/NewCondition',
    availability: 'https://schema.org/InStock',
    seller: { '@type': 'Organization', name: 'Sachdeva Medline' },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'INR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 5, unitCode: 'DAY' },
      },
    },
  },
  award: 'CE Certified · ISO 9001 · FDA Cleared · CDSCO Registered · FAA Approved',
};

const SLUG = 'longfian-jay-1000p-portable-oxygen-concentrator';
const PID = 4;

/* aggregateRating is emitted only when real reviews back it — Google issues a
   manual action for rating markup that isn't visible on the page. */
const stats = getReviewStats(PID);
const productJsonLd = stats.count
  ? {
      ...jsonLd,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: stats.average.toString(),
        reviewCount: stats.count.toString(),
        bestRating: '5',
        worstRating: '1',
      },
    }
  : jsonLd;

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFAQJsonLd(SLUG)) }}
      />
      <Jay1000PClient />
    </>
  );
}
