import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import { Filter, SlidersHorizontal } from 'lucide-react';

export const revalidate = 0;

interface PageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const categorySlug = params.category;
  const searchQuery = params.search;

  // Pridobi vse kategorije za filter
  const categories = await db.getCategories();
  
  // Poišči izbrano kategorijo
  const activeCategory = categorySlug 
    ? categories.find(c => c.slug === categorySlug) 
    : null;

  // Pridobi filtrirane izdelke
  const products = await db.getProducts(activeCategory?.id, searchQuery);

  return (
    <div className="container py-8">
      {/* HEADER */}
      <div className="flex justify-between align-center mb-8" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
            {activeCategory ? activeCategory.name : 'Vsi izdelki'}
          </h1>
          {searchQuery && (
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Rezultati iskanja za: <strong>"{searchQuery}"</strong>
            </p>
          )}
        </div>
        
        <div style={{ color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 500 }}>
          Najdeno: {products.length} {products.length === 1 ? 'izdelek' : products.length === 2 ? 'izdelka' : products.length >= 3 && products.length <= 4 ? 'izdelki' : 'izdelkov'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2.5rem' }}>
        {/* SIDEBAR FILTERS */}
        <aside className="flex flex-col gap-6" style={{ width: '100%' }}>
          <div>
            <h3 className="flex align-center gap-2 mb-4" style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              <Filter size={18} style={{ color: 'var(--primary)' }} />
              Kategorije
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <Link 
                  href="/products" 
                  style={{
                    display: 'block',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.9rem',
                    fontWeight: !categorySlug ? '600' : '400',
                    backgroundColor: !categorySlug ? 'var(--muted-background)' : 'transparent',
                    color: !categorySlug ? 'var(--foreground)' : 'var(--muted)'
                  }}
                >
                  Vsi izdelki
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link 
                    href={`/products?category=${cat.slug}`}
                    style={{
                      display: 'block',
                      padding: '0.5rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.9rem',
                      fontWeight: categorySlug === cat.slug ? '600' : '400',
                      backgroundColor: categorySlug === cat.slug ? 'var(--muted-background)' : 'transparent',
                      color: categorySlug === cat.slug ? 'var(--foreground)' : 'var(--muted)'
                    }}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <h3 className="flex align-center gap-2 mb-4" style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              <SlidersHorizontal size={18} style={{ color: 'var(--primary)' }} />
              Znamke
            </h3>
            {/* Tukaj bi lahko dodali dinamičen filter za znamke, zaenkrat le informativno */}
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              Filter znamk se samodejno prilagaja kategoriji.
            </p>
          </div>
        </aside>

        {/* PRODUCTS GRID */}
        <div>
          {products.length === 0 ? (
            <div className="admin-card text-center py-16 flex flex-col align-center justify-center gap-4">
              <SlidersHorizontal size={48} style={{ color: 'var(--muted)', opacity: 0.5 }} />
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>Izdelkov ni mogoče najti</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                  Poskusite spremeniti filtre ali iskalni niz.
                </p>
              </div>
              <Link href="/products" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                Počisti vse filtre
              </Link>
            </div>
          ) : (
            <div className="grid grid-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
