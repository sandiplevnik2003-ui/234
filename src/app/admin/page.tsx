import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Euro, ShoppingCart, Package, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const products = await db.getAllProductsAdmin();
  const orders = await db.getOrders();

  // Izračuni statistike
  const totalSales = orders
    .filter(o => o.status === 'paid' || o.status === 'shipped')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const totalOrdersCount = orders.length;
  const totalProductsCount = products.length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;

  const recentOrders = orders.slice(0, 5);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <span className="badge badge-success">Plačano</span>;
      case 'shipped':
        return <span className="badge badge-success" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6' }}>Poslano</span>;
      case 'cancelled':
        return <span className="badge badge-danger">Preklicano</span>;
      default:
        return <span className="badge badge-primary">Čaka</span>;
    }
  };

  return (
    <div>
      {/* HEADER */}
      <div className="admin-header">
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Nadzorna plošča</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
            Pregled prodajne statistike in zadnjih aktivnostih v trgovini.
          </p>
        </div>
        
        <div className="flex align-center gap-2" style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.875rem' }}>
          <ShieldCheck size={18} />
          <span>Varno admin okolje</span>
        </div>
      </div>

      {/* STAT CARDS GRID */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon"><Euro size={22} /></div>
          <div>
            <div className="stat-value">{totalSales.toFixed(2)} €</div>
            <div className="stat-label">Skupni promet</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><ShoppingCart size={22} /></div>
          <div>
            <div className="stat-value">{totalOrdersCount}</div>
            <div className="stat-label">Vsa naročila</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Package size={22} /></div>
          <div>
            <div className="stat-value">{totalProductsCount}</div>
            <div className="stat-label">Vsi izdelki</div>
          </div>
        </div>

        <div className="stat-card" style={{ borderColor: outOfStockCount > 0 ? 'var(--error)' : 'var(--card-border)' }}>
          <div className="stat-icon" style={{ 
            backgroundColor: outOfStockCount > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 199, 44, 0.1)',
            color: outOfStockCount > 0 ? 'var(--error)' : 'var(--warning)'
          }}>
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="stat-value" style={{ color: outOfStockCount > 0 ? 'var(--error)' : 'inherit' }}>
              {outOfStockCount}
            </div>
            <div className="stat-label">Brez zaloge</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* RECENT ORDERS TABLE */}
        <div className="admin-card">
          <div className="flex justify-between align-center mb-6">
            <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-heading)' }}>Zadnja naročila</h3>
            <Link href="/admin/orders" className="flex align-center gap-1" style={{ color: 'var(--warning)', fontWeight: 600, fontSize: '0.85rem' }}>
              Vsa naročila <ArrowRight size={14} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
              Ni prejetih naročil.
            </div>
          ) : (
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID naročila</th>
                    <th>Kupec / E-pošta</th>
                    <th>Datum</th>
                    <th>Znesek</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>#{order.id.split('-')[0].toUpperCase()}</td>
                      <td>{order.email}</td>
                      <td>{new Date(order.created_at).toLocaleDateString('sl-SI')}</td>
                      <td style={{ fontWeight: 700 }}>{order.total_amount.toFixed(2)} €</td>
                      <td>{getStatusBadge(order.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* QUICK ACTIONS */}
        <div className="admin-card">
          <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-heading)', marginBottom: '1.25rem' }}>Hitra opravila</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link href="/admin/products?new=true" className="btn btn-primary btn-full">
              Dodaj nov izdelek
            </Link>
            
            <Link href="/admin/products" className="btn btn-secondary btn-full">
              Uredi izdelke
            </Link>
            
            <Link href="/" className="btn btn-secondary btn-full">
              Odpri spletno trgovino
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
