'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Search, Wrench, ShieldAlert } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export const Navbar: React.FC = () => {
  const { cartCount, setIsCartOpen } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* LOGO */}
        <Link href="/" className="logo">
          <Wrench size={24} className="text-primary" style={{ color: 'var(--primary)' }} />
          <span>Volt</span>Trgovina
        </Link>

        {/* SEARCH BAR */}
        <form onSubmit={handleSearch} className="search-container">
          <input
            type="text"
            placeholder="Išči elektro orodje, kabli, stikala..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={18} className="search-icon" />
        </form>

        {/* ACTIONS */}
        <div className="nav-actions">
          <Link href="/products" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
            Vsi izdelki
          </Link>
          
          <Link href="/admin" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.375rem' }}>
            <ShieldAlert size={16} />
            Admin
          </Link>

          <button onClick={() => setIsCartOpen(true)} className="btn-icon cart-button" aria-label="Košarica">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount}</span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
