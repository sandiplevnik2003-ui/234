'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { db } from '@/lib/db';
import { CreditCard, CheckCircle, Truck, ArrowLeft, Loader2 } from 'lucide-react';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  
  // Obrazec podatki
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Statusi
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  // Dostava
  const shippingThreshold = 80;
  const shippingFee = cartTotal >= shippingThreshold || cartTotal === 0 ? 0 : 4.90;
  const grandTotal = cartTotal + shippingFee;

  // Če je košarica prazna in nismo uspešno zaključili nakupa, preusmeri
  useEffect(() => {
    if (cartItems.length === 0 && !isSuccess) {
      // Lahko bi preusmerili, vendar pustimo uporabniku možnost ogleda prazne blagajne
    }
  }, [cartItems, isSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);

    try {
      // Združimo naslov
      const fullAddress = `${address}, ${zip} ${city}, Slovenija`;

      // Pripravimo postavke
      const items = cartItems.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));

      // Ustvarimo naročilo v DB
      const order = await db.createOrder({
        email,
        shipping_address: fullAddress,
        total_amount: grandTotal,
        phone,
        stripe_payment_intent_id: `ch_${Math.random().toString(36).substr(2, 14)}`
      }, items);

      setCreatedOrder(order);
      setIsSuccess(true);
      clearCart(); // Počistimo košarico
    } catch (error) {
      console.error('Napaka pri oddaji naročila', error);
      alert('Prišlo je do napake pri oddaji naročila. Prosimo, poskusite ponovno.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // USPEŠEN ZAKLJUČEK NAKUPA (HVALA STRAN)
  if (isSuccess && createdOrder) {
    return (
      <div className="container py-12" style={{ maxWidth: '650px', textAlign: 'center' }}>
        <div className="admin-card" style={{ padding: '3rem 2rem' }}>
          <CheckCircle size={64} style={{ color: 'var(--success)', margin: '0 auto 1.5rem auto' }} />
          <h1 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem' }}>
            Hvala za vaše naročilo!
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1rem', marginBottom: '2rem' }}>
            Naročilo je bilo uspešno oddano in plačano. Na elektronski naslov <strong>{createdOrder.email}</strong> smo vam poslali potrdilo.
          </p>

          <div style={{ 
            backgroundColor: 'var(--muted-background)', 
            borderRadius: 'var(--radius)', 
            padding: '1.5rem', 
            textAlign: 'left', 
            marginBottom: '2rem',
            border: '1px solid var(--border)'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Podrobnosti naročila
            </h3>
            <div className="flex justify-between mb-2" style={{ fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--muted)' }}>Številka naročila:</span>
              <span style={{ fontWeight: 600 }}>#{createdOrder.id.split('-')[0].toUpperCase()}</span>
            </div>
            <div className="flex justify-between mb-2" style={{ fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--muted)' }}>Naslov za dostavo:</span>
              <span style={{ fontWeight: 600, textAlign: 'right', maxWidth: '280px' }}>{createdOrder.shipping_address}</span>
            </div>
            <div className="flex justify-between mb-2" style={{ fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--muted)' }}>Plačilna metoda:</span>
              <span style={{ fontWeight: 600 }}>Stripe Kreditna Kartica</span>
            </div>
            <div className="flex justify-between" style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dotted var(--border)' }}>
              <span>Skupaj plačano:</span>
              <span>{createdOrder.total_amount.toFixed(2)} €</span>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <Link href="/products" className="btn btn-primary">
              Nadaljuj z nakupovanjem
            </Link>
            <Link href="/admin" className="btn btn-secondary">
              Nadzorna plošča (Admin)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Link href="/products" className="flex align-center gap-1 mb-8" style={{ color: 'var(--muted)', fontSize: '0.9rem', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Nazaj na nakupovanje
      </Link>

      <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '2rem' }}>Blagajna</h1>

      {cartItems.length === 0 ? (
        <div className="admin-card text-center py-12 flex flex-col align-center justify-center gap-4">
          <p style={{ fontWeight: 600 }}>Košarica je prazna. Za nakup dodajte izdelke.</p>
          <Link href="/products" className="btn btn-primary">
            Brskaj po izdelkih
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem' }}>
          
          {/* OBRAZEC ZA DOSTAVO IN PLAČILO (Left) */}
          <form onSubmit={handleSubmit}>
            <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                1. Podatki za dostavo
              </h2>
              
              <div className="form-group">
                <label className="form-label">E-pošta</label>
                <input
                  type="email"
                  required
                  placeholder="ime.priimek@gmail.com"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Ime in priimek</label>
                  <input
                    type="text"
                    required
                    placeholder="Janez Novak"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Telefon</label>
                  <input
                    type="tel"
                    required
                    placeholder="041 123 456"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Ulica in hišna številka</label>
                <input
                  type="text"
                  required
                  placeholder="Dunajska cesta 150"
                  className="form-control"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Poštna številka</label>
                  <input
                    type="text"
                    required
                    placeholder="1000"
                    className="form-control"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Kraj</label>
                  <input
                    type="text"
                    required
                    placeholder="Ljubljana"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 className="flex align-center gap-2" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <CreditCard size={20} style={{ color: 'var(--primary)' }} />
                2. Podatki o plačilu (Simulacija Stripe)
              </h2>
              
              <div className="form-group">
                <label className="form-label">Številka kreditne kartice</label>
                <input
                  type="text"
                  required
                  pattern="[0-9 ]{12,19}"
                  placeholder="4242 4242 4242 4242 (Testna kartica)"
                  className="form-control"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
              </div>

              <div className="grid grid-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Rok veljavnosti</label>
                  <input
                    type="text"
                    required
                    placeholder="MM / LL"
                    className="form-control"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">CVC koda</label>
                  <input
                    type="text"
                    required
                    pattern="[0-9]{3}"
                    placeholder="123"
                    className="form-control"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                  />
                </div>
              </div>

              <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                * Aplikacija uporablja Stripe simuliran način. Vse vnose procesiramo lokalno in ne prenašamo občutljivih podatkov. Lahko uporabite katerokoli testno kartico.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-full"
              style={{ marginTop: '1.5rem', padding: '0.85rem', fontSize: '1.1rem' }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  Procesiranje plačila...
                </>
              ) : (
                `Plačaj ${grandTotal.toFixed(2)} €`
              )}
            </button>
          </form>

          {/* POVZETEK NAROČILA (Right) */}
          <div style={{ position: 'sticky', top: '5.5rem', height: 'fit-content' }}>
            <div className="admin-card">
              <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                Povzetek nakupa
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                {cartItems.map((item) => (
                  <div key={item.product.id} className="flex justify-between align-center" style={{ fontSize: '0.875rem' }}>
                    <div style={{ maxWidth: '70%' }}>
                      <span style={{ fontWeight: 600 }}>{item.product.name}</span>
                      <p style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Količina: {item.quantity}</p>
                    </div>
                    <span style={{ fontWeight: 700 }}>{(item.product.price * item.quantity).toFixed(2)} €</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--muted)' }}>Skupaj artikli:</span>
                  <span>{cartTotal.toFixed(2)} €</span>
                </div>
                
                <div className="flex justify-between align-center">
                  <span className="flex align-center gap-1" style={{ color: 'var(--muted)' }}>
                    <Truck size={14} /> Dostava:
                  </span>
                  <span>{shippingFee === 0 ? 'Brezplačna' : `${shippingFee.toFixed(2)} €`}</span>
                </div>
                
                {shippingFee > 0 && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: '-0.25rem' }}>
                    * Brezplačna dostava ob nakupu nad {shippingThreshold} € (potrebujete še {(shippingThreshold - cartTotal).toFixed(2)} €).
                  </p>
                )}

                <div className="flex justify-between" style={{ fontSize: '1.125rem', fontWeight: 800, borderTop: '1px solid var(--border)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                  <span>Za plačilo:</span>
                  <span>{grandTotal.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* CSS animacije za vrtenje nalagalnika */}
      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
