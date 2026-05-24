import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ProductActions from '@/components/ProductActions';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

export const revalidate = 0;

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Pridobi kategorijo za drobtinice (breadcrumbs)
  const categories = await db.getCategories();
  const category = categories.find(c => c.id === product.category_id);

  const hasStock = product.stock > 0;

  return (
    <div className="container py-8">
      {/* BREADCRUMBS & BACK LINK */}
      <div className="flex align-center justify-between mb-8">
        <Link href="/products" className="flex align-center gap-1" style={{ color: 'var(--muted)', fontSize: '0.9rem', fontWeight: 500 }}>
          <ArrowLeft size={16} /> Nazaj na vse izdelke
        </Link>
        
        <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          <Link href="/" style={{ color: 'var(--muted)' }}>Domov</Link> &gt;{' '}
          {category && (
            <>
              <Link href={`/products?category=${category.slug}`} style={{ color: 'var(--muted)' }}>{category.name}</Link> &gt;{' '}
            </>
          )}
          <span style={{ color: 'var(--foreground)', fontWeight: 600 }}>{product.name}</span>
        </div>
      </div>

      {/* DETAIL LAYOUT */}
      <div className="product-detail-layout">
        {/* GALLERY (Left) */}
        <div className="detail-gallery">
          <div className="main-image-wrapper">
            <img
              src={product.images && product.images.length > 0 ? product.images[0] : 'https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=600'}
              alt={product.name}
              className="main-image"
            />
          </div>
        </div>

        {/* INFO (Right) */}
        <div className="detail-info">
          <div>
            <span className="product-brand" style={{ fontSize: '0.875rem' }}>{product.brand || 'Brez znamke'}</span>
            <h1 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-heading)', marginTop: '0.25rem', marginBottom: '0.5rem', lineHeight: '1.2' }}>
              {product.name}
            </h1>
            
            {/* Stock indicator badge */}
            <div className="flex align-center gap-2 mb-4" style={{ marginTop: '0.5rem' }}>
              {hasStock ? (
                <span className="badge badge-success flex align-center gap-1" style={{ fontSize: '0.8rem', padding: '0.375rem 0.625rem' }}>
                  <CheckCircle size={14} /> Na zalogi ({product.stock} kos)
                </span>
              ) : (
                <span className="badge badge-danger flex align-center gap-1" style={{ fontSize: '0.8rem', padding: '0.375rem 0.625rem' }}>
                  <XCircle size={14} /> Brez zaloge
                </span>
              )}
            </div>

            {/* Price */}
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--foreground)', margin: '1rem 0' }}>
              {product.price.toFixed(2)} €
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>Opis izdelka</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
              {product.description || 'Za ta izdelek še ni vpisanega opisa.'}
            </p>
          </div>

          {/* ADD TO CART ACTIONS */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
            <ProductActions product={product} />
          </div>

          {/* ATTRIBUTES / SPECIFICATIONS */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="detail-specs">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>Specifikacije</h3>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                {Object.entries(product.attributes).map(([key, value], idx) => (
                  <div 
                    key={key} 
                    className="spec-row"
                    style={{ 
                      padding: '0.75rem 1rem', 
                      backgroundColor: idx % 2 === 0 ? 'var(--card)' : 'var(--muted-background)',
                      borderBottom: idx === Object.keys(product.attributes).length - 1 ? 'none' : '1px solid var(--border)',
                      marginBottom: 0
                    }}
                  >
                    <span className="spec-name">{key}</span>
                    <span className="spec-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
