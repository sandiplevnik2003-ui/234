'use client';

import React from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export const CartDrawer: React.FC = () => {
  const {
    cartItems,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <div className={`drawer-backdrop ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="drawer-header">
          <h2 className="flex align-center gap-2" style={{ fontSize: '1.25rem' }}>
            <ShoppingBag size={20} style={{ color: 'var(--primary)' }} />
            Vaša košarica
          </h2>
          <button onClick={() => setIsCartOpen(false)} className="btn-icon" aria-label="Zapri">
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="flex flex-col align-center justify-center h-full text-center py-12 gap-4">
              <ShoppingBag size={48} style={{ color: 'var(--muted)', opacity: 0.5 }} />
              <div>
                <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Vaša košarica je prazna</p>
                <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                  Dodajte nekaj izdelkov, da začnete nakupovati.
                </p>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Nazaj v trgovino
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.product.id} className="cart-item">
                <div className="cart-item-img">
                  <img
                    src={item.product.images && item.product.images.length > 0 ? item.product.images[0] : 'https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=300'}
                    alt={item.product.name}
                  />
                </div>
                
                <div className="cart-item-info">
                  <h4 className="cart-item-title">{item.product.name}</h4>
                  <div className="cart-item-price">{item.product.price.toFixed(2)} €</div>
                  
                  <div className="cart-qty-ctrl">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="cart-qty-btn"
                      aria-label="Zmanjšaj količino"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="cart-qty-input">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="cart-qty-btn"
                      aria-label="Povečaj količino"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="btn-icon"
                  style={{ color: 'var(--error)', padding: '0.375rem' }}
                  aria-label="Odstrani iz košarice"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="flex justify-between align-center mb-4" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
              <span>Skupaj za plačilo:</span>
              <span>{cartTotal.toFixed(2)} €</span>
            </div>
            
            <Link
              href="/checkout"
              className="btn btn-primary btn-full"
              onClick={() => setIsCartOpen(false)}
            >
              Na blagajno
            </Link>
            
            <button
              onClick={() => setIsCartOpen(false)}
              className="btn btn-secondary btn-full"
              style={{ marginTop: '0.5rem' }}
            >
              Nadaljuj z nakupovanjem
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
