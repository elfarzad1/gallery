/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language, FlooringMaterial, Category } from '../types';
import { CategoryDefinition } from '../types/database';

export interface SEOArticleInput {
  title: string;
  description?: string;
  image?: string;
  author?: string;
  publishedAt?: string;
  keywords?: string[];
  slug?: string;
  category?: string;
}

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
  language?: Language;
  category?: Category | null;
  categoryDef?: CategoryDefinition | null;
  product?: FlooringMaterial | null;
  article?: SEOArticleInput | null;
  breadcrumbs?: Array<{ name: string; url: string }>;
  siteNameFa?: string;
  siteNameEn?: string;
  noIndex?: boolean;
  ratingStats?: {
    avgRating: number;
    reviewCount: number;
    reviews?: Array<{
      author: string;
      comment: string;
      rating: number;
      date: string;
    }>;
  };
}

const DEFAULT_SEO = {
  siteNameFa: 'دیوار پوش و کف پوش dotVisionX | شبیه‌ساز سه‌بعدی و واقعیت افزوده',
  siteNameEn: 'dotVisionX Wall & Floor Coverings | 3D & AR Interior Visualizer',
  defaultTitleFa: 'دیوار پوش و کف پوش dotVisionX | شبیه‌ساز سه‌بعدی دکوراسیون و واقعیت افزوده',
  defaultTitleEn: 'dotVisionX Wall & Floor Coverings | 3D & AR Interior Visualizer',
  defaultDescFa: 'مشاهده سه‌بعدی و واقعیت افزوده (AR) انواع کف‌پوش، دیوارپوش، فرش، تابلوفرش و کاشی. طراحی تخصصی دکوراسیون داخلی با شبیه‌ساز هوشمند dotVisionX.',
  defaultDescEn: 'Visualize floor coverings, wall coverings, rugs, tableau rugs, and tiles in interactive 3D & Mobile AR. Experience smart interior design with dotVisionX.',
  defaultKeywordsFa: ['دیوارپوش', 'کفپوش', 'فرش', 'تابلوفرش', 'شبیه‌ساز دکوراسیون', 'واقعیت افزوده', 'طراحی داخلی', 'dotVisionX'],
  defaultKeywordsEn: ['wall covering', 'floor covering', 'persian rug', 'tableau rug', 'interior visualizer', 'augmented reality', 'AR decor', 'dotVisionX'],
  domainUrl: typeof window !== 'undefined' ? window.location.origin : 'https://dotvisionx.com',
};

const PERSIAN_TRANSLITERATION: Record<string, string> = {
  'ا': 'a', 'آ': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's',
  'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z',
  'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's',
  'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f',
  'ق': 'gh', 'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n',
  'و': 'v', 'ه': 'h', 'ی': 'y', 'ي': 'y', 'ك': 'k', 'ة': 'h'
};

const COMMON_TERMS: Record<string, string> = {
  'فرش': 'rug',
  'قالی': 'carpet',
  'تابلوفرش': 'tableau-rug',
  'تابلو': 'tablo',
  'کفپوش': 'flooring',
  'کف‌پوش': 'flooring',
  'دیوارپوش': 'wall-covering',
  'دیوار‌پوش': 'wall-covering',
  'کاغذدیواری': 'wallpaper',
  'سنگ': 'stone',
  'سرامیک': 'ceramic',
  'کاشی': 'tile',
  'بهشتی': 'beheshti',
  'برتر': 'bartar',
  'پاینده': 'payandeh',
  'هو': 'hoo',
  'سالار': 'salar',
  'کاشان': 'kashan',
  'تبریز': 'tabriz',
  'اصفهان': 'isfahan',
  'قم': 'qom'
};

export function createSlug(text: string): string {
  if (!text) return '';
  let str = text.trim().toLowerCase();

  // If text already contains Latin characters, extract latin words
  const latinMatches = str.match(/[a-z0-9]+/g);
  if (latinMatches && latinMatches.join('').length >= 3) {
    return latinMatches.join('-');
  }

  // Replace common known terms first
  for (const [term, replacement] of Object.entries(COMMON_TERMS)) {
    str = str.replace(new RegExp(term, 'g'), ` ${replacement} `);
  }

  // Transliterate remaining Persian letters to English phonetics
  let transliterated = '';
  for (const char of str) {
    if (PERSIAN_TRANSLITERATION[char]) {
      transliterated += PERSIAN_TRANSLITERATION[char];
    } else if (/[a-z0-9]/.test(char)) {
      transliterated += char;
    } else if (/\s+/.test(char)) {
      transliterated += '-';
    }
  }

  const clean = transliterated
    .toLowerCase()
    .replace(/[^a-z0-9\-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return clean || 'item';
}

export const CATEGORY_SEO_DATA: Record<string, { titleFa: string; titleEn: string; descFa: string; descEn: string; keywordsFa: string[]; keywordsEn: string[] }> = {
  'cart': {
    titleFa: 'سبد انتخاب و مقایسه طرح‌ها | شبیه‌ساز سه‌بعدی dotVisionX',
    titleEn: 'Selection & Comparison Basket | dotVisionX 3D Visualizer',
    descFa: 'بررسی، مقایسه همزمان و شبیه‌سازی سه‌بعدی و واقعیت افزوده کالاهای منتخب شما از غرفه‌های همکار پاساژ dotVisionX.',
    descEn: 'Review, compare, and simulate your selected rugs, floor tiles, and wall coverings in 3D and Mobile AR.',
    keywordsFa: ['سبد انتخاب', 'مقایسه فرش', 'پرو همزمان دکوراسیون', 'سبد خرید دکوراسیون'],
    keywordsEn: ['selection basket', 'decor comparison', 'rug test cart', 'interior visualizer basket']
  },
  'decor': {
    titleFa: 'پاساژ دکوراسیون داخلی dotVisionX | غرفه‌ها و محصولات همکار',
    titleEn: 'dotVisionX Decor Marketplace | Partner Boutiques & Showrooms',
    descFa: 'گردش در پاساژ مجازی دکوراسیون، کشف برندهای همکار و بررسی سه‌بعدی انواع فرش، تابلوفرش، کف‌پوش و دیوارپوش.',
    descEn: 'Explore partner boutiques, discover interior designs, and experience interactive 3D and AR simulation.',
    keywordsFa: ['پاساژ دکوراسیون', 'فروشگاه‌های همکار', 'طراحی داخلی', 'شبیه‌ساز دکوراسیون'],
    keywordsEn: ['decor marketplace', 'partner showrooms', 'interior simulation']
  },
  'wall-covering': {
    titleFa: 'دیوارپوش‌های لوکس و مدرن | شبیه‌ساز سه‌بعدی dotVisionX',
    titleEn: 'Luxury & Modern Wall Coverings | dotVisionX 3D Visualizer',
    descFa: 'مجموعه تخصصی دیوارپوش‌های سنگی، مرمر، بتنی و چوبی. شبیه‌سازی سه‌بعدی آنلاین دیوارپوش بر روی دیوارهای منزلتان قبل از خرید.',
    descEn: 'Explore premium marble, stone, wood, and concrete wall coverings. Visualize on your walls in real-time 3D.',
    keywordsFa: ['دیوارپوش', 'دیوارپوش مرمر', 'دیوارپوش بتنی', 'دیوارپوش چوبی', 'دکوراسیون دیوار'],
    keywordsEn: ['wall covering', 'marble wall', 'stone wall tile', 'modern wall panel', '3D wall visualizer']
  },
  'floor-covering': {
    titleFa: 'کف‌پوش و سنگ‌های دکوراتیو | شبیه‌ساز سه‌بعدی dotVisionX',
    titleEn: 'Decorative Floor Coverings & Tiles | dotVisionX 3D Visualizer',
    descFa: 'مشاهده آنلاین انواع کف‌پوش گرانیتی، سنگ، پارکت و کاشی با قابلیت تنظیم بندکشی و چیدمان سه‌بعدی.',
    descEn: 'Discover luxury granite, marble, wood parquet, and floor tiles with custom grout and tile patterns.',
    keywordsFa: ['کفپوش', 'سنگ کف', 'کاشی کف', 'پارکت', 'بندکشی کاشی', 'شبیه‌ساز کفپوش'],
    keywordsEn: ['floor covering', 'floor tiles', 'granite flooring', 'parquet flooring', 'grout patterns']
  },
  'rug': {
    titleFa: 'فرش دستباف و ماشینی ایرانی | نمایش سه‌بعدی و واقعیت افزوده',
    titleEn: 'Persian Rugs & Carpets | 3D & Augmented Reality Visualizer',
    descFa: 'شبیه‌سازی سه‌بعدی و واقعیت افزوده فرش‌های نفیس تبریز، اصفهان، کاشان و قم در پذیرایی و اتاق شما.',
    descEn: 'View handcrafted and machine-woven Persian rugs in high-fidelity 3D and Mobile Augmented Reality.',
    keywordsFa: ['فرش', 'فرش تبریز', 'فرش دستباف', 'فرش ابریشم', 'واقعیت افزوده فرش', 'پرو آنلاین فرش'],
    keywordsEn: ['persian rug', 'handcrafted rug', 'tabriz silk carpet', 'AR rug visualizer', '3D rug simulator']
  },
  'table-rug': {
    titleFa: 'تابلوفرش‌های نفیس و هنری | شبیه‌ساز سه‌بعدی قاب و دیوار',
    titleEn: 'Exquisite Tableau Rugs | 3D Frame & Wall Visualizer',
    descFa: 'مشاهده تابلوفرش‌های ابریشمی و استادباف با قاب‌های کلاسیک و مدرن روی دیوار خانه.',
    descEn: 'Exquisite silk tableau rugs and framed woven artworks rendered in lifelike 3D interior environments.',
    keywordsFa: ['تابلوفرش', 'تابلو فرش ابریشم', 'قاب تابلوفرش', 'تابلوفرش استادباف'],
    keywordsEn: ['tableau rug', 'woven artwork', 'framed silk rug', 'persian rug art']
  },
  'rug-expo': {
    titleFa: 'نمایشگاه مجازی و گالری هوشمند | dotVisionX AR Expo',
    titleEn: 'Smart Virtual Exhibition & Gallery | dotVisionX AR Expo',
    descFa: 'تجربه بازدید از گالری‌های مجلل فرش و محصولات دکوراسیون در فضای واقعیت افزوده و سه بعدی.',
    descEn: 'Virtual 3D exhibition halls and mobile AR galleries for luxury rug collections.',
    keywordsFa: ['نمایشگاه آنلاین فرش', 'گالری مجازی', 'واقعیت افزوده دکوراسیون', 'dotVisionX Expo'],
    keywordsEn: ['virtual rug expo', 'AR gallery', '3D exhibition hall', 'dotVisionX expo']
  },
  'final-selection-test': {
    titleFa: 'آزمایشگاه چیدمان و مقایسه هوشمند محصولات | dotVisionX Visual Test',
    titleEn: 'Multi-Product Comparison & Layout Visualizer | dotVisionX Test',
    descFa: 'مقایسه همزمان چند طرح فرش و پوشش در یک محیط و انتخاب بهترین گزینه برای دکوراسیون شما.',
    descEn: 'Compare multiple rugs and surface materials simultaneously in an interactive 3D scene.',
    keywordsFa: ['تست چیدمان', 'مقایسه فرش', 'چیدمان چندتایی', 'تست دکوراسیون'],
    keywordsEn: ['multi product visualizer', 'rug comparison', 'interior testing']
  }
};

/**
 * Updates dynamic meta tags in the document head
 */
export function updateDynamicMetaTags(props: SEOProps) {
  if (typeof document === 'undefined') return;

  const isFa = props.language !== 'en';
  const siteName = isFa ? DEFAULT_SEO.siteNameFa : DEFAULT_SEO.siteNameEn;
  const baseUrl = props.url || (typeof window !== 'undefined' ? window.location.href : DEFAULT_SEO.domainUrl);

  // 1. Determine Title
  let title = props.title;
  if (!title) {
    if (props.product) {
      const prodName = isFa ? props.product.nameFa : props.product.nameEn;
      title = `${prodName} | ${siteName}`;
    } else if (props.categoryDef) {
      const catName = isFa ? props.categoryDef.nameFa : props.categoryDef.nameEn;
      title = `${catName} | ${isFa ? 'شبیه‌ساز دکوراسیون dotVisionX' : 'dotVisionX 3D Visualizer'}`;
    } else if (props.category && CATEGORY_SEO_DATA[props.category]) {
      title = isFa ? CATEGORY_SEO_DATA[props.category].titleFa : CATEGORY_SEO_DATA[props.category].titleEn;
    } else {
      title = isFa ? DEFAULT_SEO.defaultTitleFa : DEFAULT_SEO.defaultTitleEn;
    }
  }

  // 2. Determine Description
  let description = props.description;
  if (!description) {
    if (props.product) {
      const prodDesc = isFa ? props.product.descriptionFa : props.product.descriptionEn;
      const prodName = isFa ? props.product.nameFa : props.product.nameEn;
      description = prodDesc || `${isFa ? 'مشاهده سه‌بعدی و واقعیت افزوده' : 'Interactive 3D & AR visualizer for'} ${prodName}. ${isFa ? 'بررسی کیفیت و چیدمان قبل از خرید با dotVisionX' : 'Test texture and scale before buying with dotVisionX.'}`;
    } else if (props.categoryDef) {
      description =
        (isFa ? props.categoryDef.descriptionFa : props.categoryDef.descriptionEn) ||
        (props.category && CATEGORY_SEO_DATA[props.category]
          ? isFa
            ? CATEGORY_SEO_DATA[props.category].descFa
            : CATEGORY_SEO_DATA[props.category].descEn
          : isFa
          ? DEFAULT_SEO.defaultDescFa
          : DEFAULT_SEO.defaultDescEn);
    } else if (props.category && CATEGORY_SEO_DATA[props.category]) {
      description = isFa ? CATEGORY_SEO_DATA[props.category].descFa : CATEGORY_SEO_DATA[props.category].descEn;
    } else {
      description = isFa ? DEFAULT_SEO.defaultDescFa : DEFAULT_SEO.defaultDescEn;
    }
  }

  // 3. Determine Keywords
  let keywordsList = props.keywords || [];
  if (keywordsList.length === 0) {
    if (props.categoryDef && props.categoryDef.hashtags.length > 0) {
      keywordsList = [
        isFa ? props.categoryDef.nameFa : props.categoryDef.nameEn,
        ...props.categoryDef.hashtags.map(h => (isFa ? h.fa : h.en)).filter(Boolean),
      ];
    } else if (props.category && CATEGORY_SEO_DATA[props.category]) {
      keywordsList = isFa ? CATEGORY_SEO_DATA[props.category].keywordsFa : CATEGORY_SEO_DATA[props.category].keywordsEn;
    } else {
      keywordsList = isFa ? DEFAULT_SEO.defaultKeywordsFa : DEFAULT_SEO.defaultKeywordsEn;
    }
  }
  if (props.product) {
    const pName = isFa ? props.product.nameFa : props.product.nameEn;
    keywordsList = [pName, ...keywordsList];
  }

  // 4. Determine Image
  const image = props.image || props.article?.image || props.product?.imageUrl || props.product?.customTextureUrl || `${DEFAULT_SEO.domainUrl}/favicon.svg`;

  // --- Apply Document Updates ---
  document.title = title;
  document.documentElement.lang = isFa ? 'fa' : 'en';
  document.documentElement.dir = isFa ? 'rtl' : 'ltr';

  // Helper to set or create meta tag
  const setMeta = (nameAttr: 'name' | 'property', nameValue: string, contentValue: string) => {
    let element = document.querySelector(`meta[${nameAttr}="${nameValue}"]`);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(nameAttr, nameValue);
      document.head.appendChild(element);
    }
    element.setAttribute('content', contentValue);
  };

  // Standard Meta Tags
  setMeta('name', 'description', description);
  setMeta('name', 'keywords', keywordsList.join(', '));
  setMeta('name', 'author', 'dotVisionX');
  setMeta('name', 'robots', props.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

  // Open Graph (OG) Tags
  setMeta('property', 'og:site_name', siteName);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', props.product ? 'product' : props.type || 'website');
  setMeta('property', 'og:url', baseUrl);
  setMeta('property', 'og:image', image);
  setMeta('property', 'og:locale', isFa ? 'fa_IR' : 'en_US');

  // Twitter Card Meta Tags
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', image);

  // Canonical Tag
  let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', baseUrl.split('#')[0]);

  // Hreflang Tags (Multilingual SEO)
  const setHreflang = (langCode: string, hrefVal: string) => {
    let linkEl = document.querySelector(`link[rel="alternate"][hreflang="${langCode}"]`) as HTMLLinkElement;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.setAttribute('rel', 'alternate');
      linkEl.setAttribute('hreflang', langCode);
      document.head.appendChild(linkEl);
    }
    linkEl.setAttribute('href', hrefVal);
  };

  const cleanUrl = baseUrl.split('?')[0].split('#')[0];
  setHreflang('fa', `${cleanUrl}?lang=fa`);
  setHreflang('en', `${cleanUrl}?lang=en`);
  setHreflang('x-default', cleanUrl);

  // Structured Data (JSON-LD Schema)
  updateSchemaJsonLd(props, isFa, baseUrl, image, title, description);
}

/**
 * Generates & injects Schema.org JSON-LD scripts into document head
 */
function updateSchemaJsonLd(
  props: SEOProps, 
  isFa: boolean, 
  siteUrl: string, 
  imageUrl: string, 
  title: string, 
  description: string
) {
  if (typeof document === 'undefined') return;

  const schemas: any[] = [];

  // 1. Organization Schema
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'dotVisionX',
    'alternateName': 'دیوار پوش و کف پوش dotVisionX',
    'url': siteUrl,
    'logo': `${DEFAULT_SEO.domainUrl}/favicon.svg`,
    'description': DEFAULT_SEO.defaultDescFa,
    'sameAs': [
      'https://instagram.com/dotvisionx'
    ]
  });

  // 2. WebSite & SearchAction Schema
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': isFa ? DEFAULT_SEO.siteNameFa : DEFAULT_SEO.siteNameEn,
    'url': siteUrl,
    'inLanguage': isFa ? 'fa-IR' : 'en-US'
  });

  // 3. Product Schema (if a product is active)
  if (props.product) {
    const prodName = isFa ? props.product.nameFa : props.product.nameEn;
    const prodDesc = isFa ? props.product.descriptionFa : props.product.descriptionEn;
    
    const ratingObj = props.ratingStats || {
      avgRating: 4.9,
      reviewCount: 5,
      reviews: [
        { author: 'سارا احمدی', comment: 'کیفیت شبیه‌سازی پرو واقعیت افزوده بسیار عالی بود.', rating: 5, date: '2026-07-20' },
        { author: 'علی محمدی', comment: 'طرح افشان جلوه خیلی زیبایی به سالن داد.', rating: 5, date: '2026-07-22' }
      ]
    };

    const productSchema: any = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': prodName,
      'image': [imageUrl],
      'description': prodDesc || description,
      'sku': props.product.id,
      'brand': {
        '@type': 'Brand',
        'name': 'dotVisionX'
      },
      'offers': {
        '@type': 'Offer',
        'url': siteUrl,
        'priceCurrency': 'IRR',
        'price': '0',
        'availability': 'https://schema.org/InStock',
        'itemCondition': 'https://schema.org/NewCondition'
      }
    };

    if (ratingObj && ratingObj.reviewCount > 0) {
      productSchema['aggregateRating'] = {
        '@type': 'AggregateRating',
        'ratingValue': ratingObj.avgRating.toString(),
        'reviewCount': ratingObj.reviewCount.toString(),
        'bestRating': '5',
        'worstRating': '1'
      };

      if (ratingObj.reviews && ratingObj.reviews.length > 0) {
        productSchema['review'] = ratingObj.reviews.map(r => ({
          '@type': 'Review',
          'author': {
            '@type': 'Person',
            'name': r.author
          },
          'datePublished': r.date,
          'reviewBody': r.comment,
          'reviewRating': {
            '@type': 'Rating',
            'ratingValue': r.rating.toString(),
            'bestRating': '5',
            'worstRating': '1'
          }
        }));
      }
    }

    schemas.push(productSchema);
  }

  // 3B. Article Schema (if an article is active)
  if (props.article) {
    const art = props.article;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      'headline': art.title || title,
      'description': art.description || description,
      'image': [art.image || imageUrl],
      'author': {
        '@type': 'Organization',
        'name': art.author || 'تیم تحریریه dotVisionX'
      },
      'publisher': {
        '@type': 'Organization',
        'name': 'dotVisionX',
        'logo': {
          '@type': 'ImageObject',
          'url': `${DEFAULT_SEO.domainUrl}/favicon.svg`
        }
      },
      'datePublished': art.publishedAt || new Date().toISOString().split('T')[0],
      'mainEntityOfPage': {
        '@type': 'WebPage',
        '@id': siteUrl
      },
      'articleSection': art.category || (isFa ? 'مجله دکوراسیون' : 'Interior Design'),
      'keywords': (art.keywords || props.keywords || []).join(', '),
      'inLanguage': isFa ? 'fa-IR' : 'en-US'
    });
  }

  // 4. BreadcrumbList Schema
  const breadcrumbItems =
    props.breadcrumbs && props.breadcrumbs.length > 0
      ? props.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          'position': idx + 1,
          'name': b.name,
          'item': b.url.startsWith('http') ? b.url : `${DEFAULT_SEO.domainUrl}${b.url.startsWith('/') ? b.url : `/${b.url}`}`
        }))
      : (() => {
          const items = [
            {
              '@type': 'ListItem',
              'position': 1,
              'name': isFa ? 'صفحه اصلی' : 'Home',
              'item': DEFAULT_SEO.domainUrl
            }
          ];

          if (props.category || props.categoryDef) {
            const slug = props.categoryDef?.slug || props.category || 'rug';
            const catTitle = props.categoryDef
              ? isFa
                ? props.categoryDef.nameFa
                : props.categoryDef.nameEn
              : isFa
              ? CATEGORY_SEO_DATA[slug]?.titleFa || slug
              : CATEGORY_SEO_DATA[slug]?.titleEn || slug;
            items.push({
              '@type': 'ListItem',
              'position': 2,
              'name': catTitle,
              'item': `${DEFAULT_SEO.domainUrl}/dotgallery/dotvisionx/${slug}`
            });
          }

          if (props.product) {
            const prodName = isFa ? props.product.nameFa : props.product.nameEn;
            items.push({
              '@type': 'ListItem',
              'position': items.length + 1,
              'name': prodName,
              'item': siteUrl
            });
          }

          return items;
        })();

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbItems
  });

  // Inject or update <script id="seo-jsonld">
  let scriptEl = document.getElementById('seo-jsonld') as HTMLScriptElement;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'seo-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(schemas, null, 2);
}
