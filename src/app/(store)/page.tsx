import React from 'react';
import Link from 'next/link';
import { Hammer, Zap, ToggleLeft, Lightbulb, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { db } from '@/lib/db';
import ProductCard from '@/components/ProductCard';

// Dinamično osveževanje podatkov
export const revalidate = 0;

export default async function HomePage() {
  // Pridobi podatke iz baze
  const categories = await db.getCategories();
  const products = await db.getProducts();

  // Preslikava ikon za kategorije
  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'elektricno-orodje':
        return <Hammer size={28} />;
      case 'elektromaterial':
        return <Zap size={28} />;
      case 'stikala-in-vticnice':
        return <ToggleLeft size={28} />;
      case 'svetila':
        return <Lightbulb size={28} />;
      default:
        return <Hammer size={28} />;
    }
  };

  return (
    <div className="container py-4">
      {/* HERO SECTION */}
      <section className="hero mb-12">
        <div className="hero-content">
          <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>
            Novi DeWalt brezkrtačni modeli 2026
          </span>
          <h1 className="hero-title">
            Vrhunsko orodje za <span>prave mojstre</span>
          </h1>
          <p className="hero-desc">
            Poiščite profesionalno akumulatorsko orodje, kabelske sisteme, stikala priznanih blagovnih znamk in visoko učinkovita LED svetila na enem mestu.
          </p>
          <div className="flex gap-4">
            <Link href="/products" className="btn btn-primary" style={{ fontSize: '1rem', padding: '0.75rem 1.5rem' }}>
              Prebrskaj ponudbo <ArrowRight size={18} />
            </Link>
            <Link href="/products?category=elektricno-orodje" className="btn btn-secondary" style={{ fontSize: '1rem', padding: '0.75rem 1.5rem' }}>
              Električno orodje
            </Link>
          </div>
        </div>
      </section>

      {/* PREDNOSTI (USP) */}
      <section className="grid grid-3 gap-6 mb-12" style={{ marginTop: '-2rem', position: 'relative', zIndex: 10 }}>
        <div className="admin-card flex align-center gap-4" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ flexShrink: 0 }}><Truck size={24} /></div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Hitra dostava</h4>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Dostava v 24/48 urah za izdelke na zalogi.</p>
          </div>
        </div>
        <div className="admin-card flex align-center gap-4" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ flexShrink: 0 }}><ShieldCheck size={24} /></div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>3 leta garancije</h4>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Podaljšana garancija na vsa električna orodja.</p>
          </div>
        </div>
        <div className="admin-card flex align-center gap-4" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ flexShrink: 0 }}><RotateCcw size={24} /></div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Brezplačna vračila</h4>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Enostavno in brezplačno vračilo v 14 dneh.</p>
          </div>
        </div>
      </section>

      {/* KATEGORIJE */}
      <section className="mb-12">
        <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>
          Nakupujte po kategorijah
        </h2>
        <div className="grid grid-4 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/products?category=${cat.slug}`} className="category-card">
              <div className="category-icon-wrapper">
                {getCategoryIcon(cat.slug)}
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{cat.name}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Preveri izdelke</p>
            </Link>
          ))}
        </div>
      </section>

      {/* IZPOSTAVLJENI IZDELKI */}
      <section className="mb-8">
        <div className="flex justify-between align-center mb-6">
          <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-heading)' }}>
            Izpostavljeni izdelki
          </h2>
          <Link href="/products" className="flex align-center gap-1" style={{ color: 'var(--warning)', fontWeight: 600, fontSize: '0.9rem' }}>
            Vsi izdelki <ArrowRight size={16} />
          </Link>
        </div>
        
        <div className="grid grid-4 gap-6">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
