'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { Product } from '@/lib/db';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prepreči navigacijo na podrobnosti izdelka ob kliku na gumb
    addToCart(product);
  };

  const hasStock = product.stock > 0;

  return (
    <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-image-container">
        {/* Prikaz prve slike ali privzete slike če ni na voljo */}
        <img
          src={product.images && product.images.length > 0 ? product.images[0] : 'https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=300'}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        {!hasStock && (
          <span 
            className="badge badge-danger" 
            style={{ position: 'absolute', top: '10px', right: '10px', textTransform: 'uppercase' }}
          >
            Brez zaloge
          </span>
        )}
      </div>

      <div className="product-info">
        <span className="product-brand">{product.brand || 'Brez znamke'}</span>
        <h3 className="product-title">{product.name}</h3>
        
        <div className="product-footer">
          <div className="product-price">{product.price.toFixed(2)} €</div>
          
          <button
            onClick={handleAddToCart}
            className="btn btn-primary"
            style={{ padding: '0.5rem', borderRadius: 'var(--radius)' }}
            disabled={!hasStock}
            title={hasStock ? 'Dodaj v košarico' : 'Ni na zalogi'}
            aria-label="Dodaj v košarico"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
