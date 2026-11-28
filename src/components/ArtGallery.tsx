import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ImageOff, Search, ShoppingBag, UserRound } from 'lucide-react';
import type { ProductItem, UserProfile } from '../types/database';
import { isGalleryArtwork } from '../utils/productCategories';
import { useAuth } from '../contexts/AuthContext';
import type { Category } from '../types';
import DecorHero from './DecorHero';
import { getScrollHeaderClass, useScrollHeaderVisible } from '../utils/useScrollHeaderVisible';

interface ArtGalleryProps {
  products: ProductItem[];
  loading: boolean;
  artistsPage: boolean;
  onHome: () => void;
  onArtists: () => void;
  onArtist: (artistId: string) => void;
  onPreview: (product: ProductItem) => void;
  onProduct: (product: ProductItem) => void;
  onAccount: () => void;
  onCart: () => void;
  onSelectCategory: (category: Category) => void;
  onOpenStudio: () => void;
}

const PAGE_SIZE = 12;
const HOME_ARTIST_LIMIT = 6;

function ArtistCard({ artist, count, onOpen }: { artist: UserProfile; count: number; onOpen: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <button type="button" onClick={onOpen} className="group flex w-full min-w-0 flex-col items-center gap-3 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#90775e]">
      <span className="relative flex aspect-square w-full max-w-36 items-center justify-center overflow-hidden rounded-full bg-[#e8e1d8] ring-1 ring-[#ded4c8] ring-offset-4 ring-offset-[#f8f6f2] transition group-hover:ring-[#9d8065]">
        {artist.companyLogo && !imageFailed ? <img src={artist.companyLogo} alt="" loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <UserRound size={38} strokeWidth={1} className="text-[#aa9c8e]" aria-hidden="true" />}
      </span>
      <span className="w-full truncate text-sm font-bold text-[#252522]">{artist.displayName}</span>
      <span className="text-xs text-[#918679]">{count.toLocaleString('fa-IR')} اثر</span>
    </button>
  );
}

function ArtworkCard({ product, onProduct, onPreview }: { product: ProductItem; onProduct: () => void; onPreview: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="group min-w-0">
      <button type="button" onClick={onProduct} aria-label={`جزئیات ${product.titleFa}`} className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-[#ece6de] p-6 sm:p-8">
        {product.imageUrl && !imageFailed ? <img src={product.imageUrl} alt={product.titleFa} loading="lazy" onError={() => setImageFailed(true)} className="max-h-full max-w-full object-contain shadow-[0_12px_30px_rgba(40,32,25,.16)] transition-transform duration-500 group-hover:scale-105" /> : <ImageOff className="text-[#b3a596]" size={36} strokeWidth={1} aria-hidden="true" />}
      </button>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0"><button type="button" onClick={onProduct} className="text-right text-sm font-bold leading-6 hover:text-[#977453]">{product.titleFa}</button><p className="mt-1 text-xs text-[#8c8176]">{product.sellerName}</p>{product.price != null && <p className="mt-3 text-sm font-medium">{product.price.toLocaleString('fa-IR')} تومان</p>}</div>
        <button type="button" onClick={onPreview} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-bold text-[#896a4e] hover:text-[#4b3727]">نمایش در فضا <ArrowLeft size={15} /></button>
      </div>
    </article>
  );
}

export function ArtistProfile({ artist, products, onHome, onArtists, onProduct, onPreview, onAccount, onCart }: {
  artist: UserProfile;
  products: ProductItem[];
  onHome: () => void;
  onArtists: () => void;
  onProduct: (product: ProductItem) => void;
  onPreview: (product: ProductItem) => void;
  onAccount: () => void;
  onCart: () => void;
}) {
  const { categories, storeCollections } = useAuth();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [query, setQuery] = useState('');
  const [selectedCollection, setSelectedCollection] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const isHeaderVisible = useScrollHeaderVisible(artist.uid);
  const artworks = useMemo(() => products.filter(product => isGalleryArtwork(product, categories)), [products, categories]);
  const collections = useMemo(() => {
    const artistCollections = storeCollections.filter(collection => collection.sellerId === artist.uid).sort((first, second) => first.sortOrder - second.sortOrder);
    const result = artistCollections.map(collection => ({
      id: collection.id,
      name: collection.nameFa,
      description: collection.description,
      products: artworks.filter(product => product.collectionId === collection.id || (product.tags || []).some(tag => [collection.nameFa, collection.nameEn].some(name => name && tag.toLocaleLowerCase() === `collection:${name.toLocaleLowerCase()}`))),
    }));
    const names = new Set(artistCollections.flatMap(collection => [collection.nameFa, collection.nameEn].filter(Boolean).map(name => name!.toLocaleLowerCase())));
    for (const product of artworks) {
      for (const tag of product.tags || []) {
        if (!tag.toLocaleLowerCase().startsWith('collection:')) continue;
        const name = tag.slice('collection:'.length).trim();
        if (!name || names.has(name.toLocaleLowerCase())) continue;
        let collection = result.find(item => item.id === `tag:${name.toLocaleLowerCase()}`);
        if (!collection) {
          collection = { id: `tag:${name.toLocaleLowerCase()}`, name, description: undefined, products: [] };
          result.push(collection);
        }
        if (!collection.products.some(item => item.id === product.id)) collection.products.push(product);
      }
    }
    if (result.length === 0) {
      for (const product of artworks) {
        const name = product.material || product.tags?.[0] || 'آثار هنرمند';
        const id = `material:${name}`;
        let collection = result.find(item => item.id === id);
        if (!collection) {
          collection = { id, name: name === 'آثار هنرمند' ? name : `کالکشن آثار ${name}`, description: undefined, products: [] };
          result.push(collection);
        }
        collection.products.push(product);
      }
    }
    return result;
  }, [artist.uid, artworks, storeCollections]);
  const filteredArtworks = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const selected = collections.find(collection => collection.id === selectedCollection);
    const items = selected ? selected.products : artworks;
    return term ? items.filter(product => [product.titleFa, product.titleEn, ...(product.tags || [])].some(value => value?.toLocaleLowerCase().includes(term))) : items;
  }, [artworks, collections, query, selectedCollection]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f6f2] pb-20 text-[#252522] selection:bg-[#d8c4ae]">
      <header className={`sticky top-0 z-30 border-b border-[#e8e1d8] bg-[#f8f6f2]/95 backdrop-blur-md ${getScrollHeaderClass(isHeaderVisible)}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <button type="button" onClick={onHome} className="text-right"><span dir="ltr" className="block text-sm font-bold tracking-[.24em]">DOTVISIONX <span className="text-[#a48363]">ART</span></span><span className="mt-1 block text-[10px] tracking-wide text-[#9b8e80]">خانه هنر و هنرمندان</span></button>
          <nav aria-label="منوی اصلی گالری" className="hidden items-center gap-8 text-xs font-bold text-[#70675d] sm:flex"><button type="button" onClick={onHome} className="hover:text-[#a48363]">خانه</button><button type="button" onClick={onArtists} className="hover:text-[#a48363]">هنرمندان</button><a href="#artist-artworks" className="hover:text-[#a48363]">آثار هنرمند</a></nav>
          <div className="flex items-center gap-2 sm:gap-3"><button type="button" onClick={onAccount} aria-label="حساب کاربری" className="rounded-full p-2.5 hover:bg-[#eee8df]"><UserRound size={19} /></button><button type="button" onClick={onCart} aria-label="سبد خرید" className="rounded-full p-2.5 hover:bg-[#eee8df]"><ShoppingBag size={19} /></button></div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        <button type="button" onClick={onArtists} className="mt-10 inline-flex items-center gap-2 text-xs font-bold text-[#8f7b68] hover:text-[#3e332a]"><ArrowRight size={16} /> بازگشت به هنرمندان</button>
        <section className="grid items-center gap-8 border-b border-[#e2dbd2] py-12 sm:grid-cols-[200px_1fr] sm:gap-14 sm:py-16">
          <div className="flex aspect-square w-40 items-center justify-center overflow-hidden rounded-full bg-[#e8e1d8] ring-1 ring-[#ded4c8] ring-offset-8 ring-offset-[#f8f6f2] sm:w-full">
            {artist.companyLogo && !imageFailed ? <img src={artist.companyLogo} alt={artist.displayName} onError={() => setImageFailed(true)} className="h-full w-full object-cover" /> : <UserRound size={54} strokeWidth={1} className="text-[#aa9c8e]" aria-hidden="true" />}
          </div>
          <div className="max-w-2xl"><p dir="ltr" className="mb-4 text-right text-[10px] font-bold tracking-[.2em] text-[#ad8b6a]">THE ARTIST</p><h1 className="text-3xl font-black sm:text-4xl">{artist.displayName}</h1>{artist.displayNameEn && <p dir="ltr" className="mt-2 text-right text-sm tracking-wide text-[#a39484]">{artist.displayNameEn}</p>}{artist.companySlogan && <p className="mt-4 text-sm font-bold leading-7 text-[#806c5a]">{artist.companySlogan}</p>}{artist.companyDescription && <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[#80776e]">{artist.companyDescription}</p>}<p className="mt-5 text-xs text-[#a09386]">{artworks.length.toLocaleString('fa-IR')} اثر در گالری</p></div>
        </section>

        {collections.length > 0 && <section className="border-b border-[#e2dbd2] py-14" aria-label="کالکشن‌های هنرمند"><div className="mb-7"><p dir="ltr" className="mb-3 text-right text-[10px] font-bold tracking-[.2em] text-[#ad8b6a]">CURATED COLLECTIONS</p><h2 className="text-2xl font-black">کالکشن‌های {artist.displayName}</h2><p className="mt-3 text-xs leading-6 text-[#918579]">مجموعه آثار هنرمند را کشف کنید.</p></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{collections.map(collection => <button key={collection.id} type="button" aria-pressed={selectedCollection === collection.id} onClick={() => { setSelectedCollection(collection.id); setVisibleCount(PAGE_SIZE); document.getElementById('artist-artworks')?.scrollIntoView({ behavior: 'smooth' }); }} className={`group overflow-hidden border text-right transition hover:border-[#a48363] ${selectedCollection === collection.id ? 'border-[#8f7359]' : 'border-[#e2dbd2]'}`}><span className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#ece6de]">{collection.products[0]?.imageUrl ? <img src={collection.products[0].imageUrl} alt="" loading="lazy" className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105" /> : <ImageOff size={28} className="text-[#b3a596]" aria-hidden="true" />}</span><span className="block p-4"><span className="block text-sm font-bold">{collection.name}</span>{collection.description && <span className="mt-2 block line-clamp-2 text-xs leading-6 text-[#918579]">{collection.description}</span>}<span className="mt-2 block text-xs text-[#918579]">{collection.products.length.toLocaleString('fa-IR')} اثر</span></span></button>)}</div></section>}
        <section id="artist-artworks" className="scroll-mt-24 pb-24 pt-14 sm:pt-20">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6"><div><p dir="ltr" className="mb-3 text-right text-[10px] font-bold tracking-[.2em] text-[#ad8b6a]">THE COLLECTION</p><h2 className="text-2xl font-black sm:text-3xl">آثار {artist.displayName}</h2><p className="mt-3 text-xs text-[#918579]">{filteredArtworks.length.toLocaleString('fa-IR')} اثر</p></div><label className="flex w-full max-w-xs items-center gap-2 border-b border-[#b7aa9c] py-3"><Search size={17} aria-hidden="true" /><span className="sr-only">جست‌وجوی آثار هنرمند</span><input value={query} onChange={event => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }} placeholder="جست‌وجو در آثار" className="w-full bg-transparent text-sm outline-none" /></label></div>
          {selectedCollection && <button type="button" onClick={() => { setSelectedCollection(''); setVisibleCount(PAGE_SIZE); }} className="mb-6 border-b border-[#b9a38d] pb-2 text-xs font-bold text-[#826b56]">نمایش همه آثار</button>}
          {filteredArtworks.length ? <><div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">{filteredArtworks.slice(0, visibleCount).map(product => <div key={product.id}><ArtworkCard product={product} onProduct={() => onProduct(product)} onPreview={() => onPreview(product)} /></div>)}</div>{visibleCount < filteredArtworks.length && <div className="mt-14 text-center"><button type="button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)} className="inline-flex min-h-12 items-center justify-center gap-3 border border-[#9f8b77] px-8 py-3 text-sm font-bold text-[#6d5947] transition hover:bg-[#493d32] hover:text-white">دیدن آثار بیشتر <ArrowDown size={16} /></button></div>}</> : <p role="status" className="py-20 text-center text-sm text-[#918579]">{query ? 'اثری با این عبارت پیدا نشد.' : selectedCollection ? 'هنوز اثری در این کالکشن منتشر نشده است.' : 'هنوز اثری از این هنرمند در گالری منتشر نشده است.'}</p>}
        </section>
      </div>
      <footer className="border-t border-[#e8e1d8] px-5 py-8 text-center text-xs text-[#a09386]">گالری هنر دات‌ویژن · فضایی برای کشف هنر</footer>
    </main>
  );
}

export default function ArtGallery({ products, loading, artistsPage, onHome, onArtists, onArtist, onPreview, onProduct, onAccount, onCart, onSelectCategory, onOpenStudio }: ArtGalleryProps) {
  const { categories, allUserProfiles } = useAuth();
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [artistQuery, setArtistQuery] = useState('');
  const isHeaderVisible = useScrollHeaderVisible(artistsPage);

  const artworks = useMemo(() => products.filter(product => isGalleryArtwork(product, categories)), [products, categories]);
  const artists = useMemo(() => allUserProfiles.filter(profile => profile.role === 'seller' && !profile.isSuspended && profile.displayName?.trim()).sort((first, second) => first.displayName.localeCompare(second.displayName, 'fa', { sensitivity: 'base' })), [allUserProfiles]);
  const artworkCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const artwork of artworks) counts.set(artwork.sellerId, (counts.get(artwork.sellerId) || 0) + 1);
    return counts;
  }, [artworks]);
  const filteredArtworks = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return term ? artworks.filter(product => [product.titleFa, product.titleEn, product.sellerName, ...(product.tags || [])].some(value => value?.toLocaleLowerCase().includes(term))) : artworks;
  }, [artworks, query]);
  const filteredArtists = useMemo(() => {
    const term = artistQuery.trim().toLocaleLowerCase();
    return term ? artists.filter(artist => [artist.displayName, artist.displayNameEn].some(value => value?.toLocaleLowerCase().includes(term))) : artists;
  }, [artists, artistQuery]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#f8f6f2] pb-20 text-[#252522] selection:bg-[#d8c4ae]">
      <header className={`sticky top-0 z-30 border-b border-[#e8e1d8] bg-[#f8f6f2]/95 backdrop-blur-md ${getScrollHeaderClass(isHeaderVisible)}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <button type="button" onClick={onHome} className="text-right"><span dir="ltr" className="block text-sm font-bold tracking-[.24em]">DOTVISIONX <span className="text-[#a48363]">ART</span></span><span className="mt-1 block text-[10px] tracking-wide text-[#9b8e80]">خانه هنر و هنرمندان</span></button>
          <nav aria-label="منوی اصلی گالری" className="hidden items-center gap-8 text-xs font-bold text-[#70675d] sm:flex"><button type="button" onClick={onHome} className="hover:text-[#a48363]">خانه</button><button type="button" onClick={onArtists} className="hover:text-[#a48363]">هنرمندان</button><a href={artistsPage ? '/#artworks' : '#artworks'} className="hover:text-[#a48363]">آثار هنری</a></nav>
          <div className="flex items-center gap-2 sm:gap-3"><button type="button" onClick={onAccount} aria-label="حساب کاربری" className="rounded-full p-2.5 hover:bg-[#eee8df]"><UserRound size={19} /></button><button type="button" onClick={onCart} aria-label="سبد خرید" className="rounded-full p-2.5 hover:bg-[#eee8df]"><ShoppingBag size={19} /></button></div>
        </div>
      </header>

      {artistsPage ? (
        <section className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-10 sm:pt-20">
          <button type="button" onClick={onHome} className="mb-10 inline-flex items-center gap-2 text-xs font-bold text-[#8f7b68] hover:text-[#3e332a]"><ArrowRight size={16} /> بازگشت به گالری</button>
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#e2dbd2] pb-7"><div><p className="mb-3 text-xs font-bold tracking-[.18em] text-[#ac8b6a]" dir="ltr">MEET THE ARTISTS</p><h1 className="text-3xl font-black sm:text-4xl">هنرمندان گالری</h1><p className="mt-3 text-sm leading-7 text-[#8b8074]">با هنرمندان و آثارشان آشنا شوید؛ به ترتیب حروف الفبا.</p></div><label className="flex w-full max-w-xs items-center gap-2 border-b border-[#b7aa9c] py-3"><Search size={17} aria-hidden="true" /><span className="sr-only">جست‌وجوی هنرمندان</span><input value={artistQuery} onChange={event => setArtistQuery(event.target.value)} placeholder="جست‌وجوی هنرمند" className="w-full bg-transparent text-sm outline-none" /></label></div>
          {filteredArtists.length ? <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 min-[480px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">{filteredArtists.map(artist => <div key={artist.uid}><ArtistCard artist={artist} count={artworkCounts.get(artist.uid) || 0} onOpen={() => onArtist(artist.uid)} /></div>)}</div> : <p role="status" className="py-20 text-center text-sm text-[#8b8074]">{loading ? 'در حال دریافت هنرمندان...' : artistQuery ? 'هنرمندی با این نام پیدا نشد.' : 'هنوز هنرمندی ثبت نشده است.'}</p>}
        </section>
      ) : <>
        <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-10 sm:pt-8">
          <DecorHero onSelectCategory={onSelectCategory} onOpenStudio={onOpenStudio} categoriesSectionId="artworks" />
        </div>

        <section id="artists" className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
          <div className="mb-9 flex items-end justify-between gap-4"><div><p dir="ltr" className="mb-3 text-right text-[10px] font-bold tracking-[.2em] text-[#ad8b6a]">THE ARTISTS</p><h2 className="text-2xl font-black sm:text-3xl">هنرمندان گالری</h2><p className="mt-3 text-xs leading-6 text-[#918579]">هنرمندان پشت هر اثر را بشناسید.</p></div><button type="button" onClick={onArtists} className="inline-flex shrink-0 items-center gap-2 border-b border-[#b9a38d] pb-2 text-xs font-bold text-[#826b56] hover:text-[#3e332a]">دیدن صفحه هنرمندان <ArrowLeft size={15} /></button></div>
          {artists.length ? <div className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-8 lg:grid-cols-6">{artists.slice(0, HOME_ARTIST_LIMIT).map(artist => <div key={artist.uid}><ArtistCard artist={artist} count={artworkCounts.get(artist.uid) || 0} onOpen={() => onArtist(artist.uid)} /></div>)}</div> : <p role="status" className="py-10 text-sm text-[#918579]">{loading ? 'در حال دریافت هنرمندان...' : 'هنوز هنرمندی ثبت نشده است.'}</p>}
        </section>

        <section id="artworks" className="mx-auto max-w-7xl border-t border-[#e8e1d8] px-5 pb-24 pt-14 sm:px-10 sm:pt-20">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6"><div><p dir="ltr" className="mb-3 text-right text-[10px] font-bold tracking-[.2em] text-[#ad8b6a]">THE COLLECTION</p><h2 className="text-2xl font-black sm:text-3xl">آثار گالری</h2><p className="mt-3 text-xs text-[#918579]">{loading ? 'در حال دریافت آثار...' : `${filteredArtworks.length.toLocaleString('fa-IR')} اثر برای کشف`}</p></div><label className="flex w-full max-w-xs items-center gap-2 border-b border-[#b7aa9c] py-3"><Search size={17} aria-hidden="true" /><span className="sr-only">جست‌وجوی آثار</span><input value={query} onChange={event => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }} placeholder="جست‌وجوی اثر یا هنرمند" className="w-full bg-transparent text-sm outline-none" /></label></div>
          {filteredArtworks.length ? <><div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">{filteredArtworks.slice(0, visibleCount).map(product => <div key={product.id}><ArtworkCard product={product} onProduct={() => onProduct(product)} onPreview={() => onPreview(product)} /></div>)}</div>{visibleCount < filteredArtworks.length && <div className="mt-14 text-center"><button type="button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)} className="inline-flex min-h-12 items-center justify-center gap-3 border border-[#9f8b77] px-8 py-3 text-sm font-bold text-[#6d5947] transition hover:bg-[#493d32] hover:text-white">دیدن محصولات بیشتر <ArrowDown size={16} /></button></div>}</> : <p role="status" className="py-20 text-center text-sm text-[#918579]">{loading ? 'در حال بارگذاری آثار...' : query ? 'اثری با این عبارت پیدا نشد.' : 'هنوز اثری در گالری منتشر نشده است.'}</p>}
        </section>
      </>}
      <footer className="border-t border-[#e8e1d8] px-5 py-8 text-center text-xs text-[#a09386]">گالری هنر دات‌ویژن · فضایی برای کشف هنر</footer>
    </main>
  );
}
