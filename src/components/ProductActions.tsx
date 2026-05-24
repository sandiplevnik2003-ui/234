'use client';

import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { Product } from '@/lib/db';
import { useCart } from '@/context/CartContext';

interface ProductActionsProps {
  product: Product;
}

export const ProductActions: React.FC<ProductActionsProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncrease = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const hasStock = product.stock > 0;

  return (
    <div className="flex flex-col gap-4" style={{ marginTop: '1rem' }}>
      {hasStock && (
        <div className="flex align-center gap-4">
          <label className="form-label" style={{ marginBottom: 0 }}>Količina:</label>
          <div className="cart-qty-ctrl" style={{ height: '2.5rem' }}>
            <button
              onClick={handleDecrease}
              className="cart-qty-btn"
              style={{ width: '2.5rem', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              aria-label="Zmanjšaj količino"
            >
              <Minus size={14} />
            </button>
            <span className="cart-qty-input" style={{ width: '3rem', fontSize: '0.95rem' }}>
              {quantity}
            </span>
            <button
              onClick={handleIncrease}
              className="cart-qty-btn"
              style={{ width: '2.5rem', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              aria-label="Povečaj količino"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleAddToCart}
        className="btn btn-primary"
        style={{ padding: '0.75rem 1.5rem', fontSize: '1rem', width: '100%', maxWidth: '300px' }}
        disabled={!hasStock}
      >
        <ShoppingCart size={18} />
        {hasStock ? 'Dodaj v košarico' : 'Ni na zalogi'}
      </button>
    </div>
  );
};

export default ProductActions;
