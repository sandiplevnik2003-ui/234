'use client';

import React, { useState, useEffect } from 'react';
import { db, Order } from '@/lib/db';
import { Eye, Check, Truck, X, Loader2, ClipboardCheck, Mail, Phone, MapPin, Settings } from 'lucide-react';

export default function AdminOrderManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingDropship, setIsProcessingDropship] = useState(false);
  
  // Detajli naročila (Modal)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Naloži naročila ob zagonu
  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await db.getOrders();
        setOrders(data);
      } catch (error) {
        console.error('Napaka pri nalaganju naročil', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      const success = await db.updateOrderStatus(orderId, status);
      if (success) {
        // Ponovno naloži naročila, da se osvežijo tudi dropshipping statusi, ki se sprožijo ob paid
        const data = await db.getOrders();
        setOrders(data);
        
        if (selectedOrder && selectedOrder.id === orderId) {
          const updated = data.find(o => o.id === orderId);
          if (updated) {
            setSelectedOrder(updated);
          }
        }
      }
    } catch (error) {
      console.error('Napaka pri spreminjanju statusa', error);
      alert('Napaka pri posodobitvi statusa naročila.');
    }
  };

  const handleManualDropship = async (orderId: string) => {
    setIsProcessingDropship(true);
    try {
      const { dropshippingService } = await import('@/lib/dropshipping');
      const result = await dropshippingService.processOrder(orderId);
      if (result.success) {
        alert(`Dropshipping uspešno sprožen!\nŠtevilka dobavitelja: ${result.supplierOrderId}\nSledilna številka: ${result.trackingNumber}`);
      } else {
        alert(`Napaka pri dropshippingu: ${result.error}`);
      }
      
      // Osveži podatke na strani
      const data = await db.getOrders();
      setOrders(data);
      const updated = data.find(o => o.id === orderId);
      if (updated) {
        setSelectedOrder(updated);
      }
    } catch (e) {
      console.error('Dropship execution error', e);
      alert('Prišlo je do napake pri proženju dropshippinga.');
    } finally {
      setIsProcessingDropship(false);
    }
  };

  const handleOpenDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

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

  const getDropshipBadge = (dropshipStatus?: string) => {
    if (!dropshipStatus || dropshipStatus === 'none') {
      return <span className="badge" style={{ backgroundColor: 'var(--muted-background)', color: 'var(--muted)', textTransform: 'none' }}>Ni dropship</span>;
    }
    switch (dropshipStatus) {
      case 'ordered':
        return <span className="badge badge-success" style={{ textTransform: 'none' }}>Naročeno</span>;
      case 'failed':
        return <span className="badge badge-danger" style={{ textTransform: 'none' }}>Napaka</span>;
      case 'pending':
        return <span className="badge badge-primary" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#D97706', textTransform: 'none' }}>Čaka plačilo</span>;
      default:
        return <span className="badge badge-primary" style={{ textTransform: 'none' }}>{dropshipStatus}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex align-center justify-center" style={{ height: '300px' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} className="text-primary" />
        <span style={{ marginLeft: '0.75rem', fontWeight: 500 }}>Nalaganje naročil...</span>
        <style jsx>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="admin-header">
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Upravljanje naročil</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
            Pregled prejetih naročil, spreminjanje statusov pošiljanja in dropshipping avtomatizacija.
          </p>
        </div>
      </div>

      {/* ORDERS LIST */}
      {orders.length === 0 ? (
        <div className="admin-card text-center py-16 flex flex-col align-center justify-center gap-4">
          <ClipboardCheck size={48} style={{ color: 'var(--muted)', opacity: 0.5 }} />
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>Ni prejetih naročil</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
              Ko bodo stranke zaključile nakup, se bodo naročila prikazala vakuumsko tukaj.
            </p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID naročila</th>
                <th>Kupec / E-pošta</th>
                <th>Datum</th>
                <th>Naslov za dostavo</th>
                <th>Znesek</th>
                <th>Status</th>
                <th>Dropship</th>
                <th style={{ textAlign: 'right' }}>Dejanja</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>#{o.id.split('-')[0].toUpperCase()}</td>
                  <td>{o.email}</td>
                  <td>{new Date(o.created_at).toLocaleDateString('sl-SI')} {new Date(o.created_at).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={o.shipping_address}>
                    {o.shipping_address}
                  </td>
                  <td style={{ fontWeight: 700 }}>{o.total_amount.toFixed(2)} €</td>
                  <td>{getStatusBadge(o.status)}</td>
                  <td>{getDropshipBadge(o.dropship_status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => handleOpenDetails(o)} className="btn-icon" style={{ color: 'var(--primary)' }} title="Prikaži podrobnosti">
                        <Eye size={16} />
                      </button>
                      
                      {o.status === 'pending' && (
                        <button onClick={() => handleUpdateStatus(o.id, 'paid')} className="btn-icon" style={{ color: 'var(--success)' }} title="Onači kot plačano">
                          <Check size={16} />
                        </button>
                      )}

                      {o.status === 'paid' && (
                        <button onClick={() => handleUpdateStatus(o.id, 'shipped')} className="btn-icon" style={{ color: '#3B82F6' }} title="Onači kot poslano">
                          <Truck size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {isModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>
                Podrobnosti naročila #{selectedOrder.id.split('-')[0].toUpperCase()}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* STATUS ACTION BAR */}
              <div className="flex justify-between align-center" style={{ backgroundColor: 'var(--muted-background)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Trenutni status:</span>
                  <div style={{ marginTop: '0.25rem' }}>{getStatusBadge(selectedOrder.status)}</div>
                </div>

                <div className="flex gap-2">
                  {selectedOrder.status !== 'shipped' && selectedOrder.status !== 'cancelled' && (
                    <>
                      {selectedOrder.status === 'pending' && (
                        <button onClick={() => handleUpdateStatus(selectedOrder.id, 'paid')} className="btn btn-primary" style={{ padding: '0.5rem 0.85rem', fontSize: '0.8rem' }}>
                          Onači kot plačano
                        </button>
                      )}
                      
                      {selectedOrder.status === 'paid' && (
                        <button onClick={() => handleUpdateStatus(selectedOrder.id, 'shipped')} className="btn btn-primary" style={{ padding: '0.5rem 0.85rem', fontSize: '0.8rem', backgroundColor: '#3B82F6', color: 'white' }}>
                          <Truck size={14} /> Pošlji paket
                        </button>
                      )}

                      <button onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled')} className="btn btn-danger" style={{ padding: '0.5rem 0.85rem', fontSize: '0.8rem' }}>
                        Prekliči naročilo
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* DROPSHIP INFO SECTION */}
              {selectedOrder.dropship_status && selectedOrder.dropship_status !== 'none' && (
                <div style={{ 
                  backgroundColor: 'rgba(255, 199, 44, 0.04)', 
                  padding: '1.25rem', 
                  borderRadius: 'var(--radius)', 
                  border: '1px solid rgba(255, 199, 44, 0.15)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem'
                }}>
                  <div className="flex justify-between align-center">
                    <span className="flex align-center gap-1" style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}>
                      <Settings size={16} style={{ color: 'var(--primary)' }} />
                      Dropshipping Status dobavitelja
                    </span>
                    {getDropshipBadge(selectedOrder.dropship_status)}
                  </div>

                  <div style={{ fontSize: '0.875rem', color: 'var(--foreground)', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    {selectedOrder.supplier_order_id && (
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--muted)' }}>Naročilo pri dobavitelju:</span>
                        <span style={{ fontWeight: 600 }}>{selectedOrder.supplier_order_id}</span>
                      </div>
                    )}
                    {selectedOrder.tracking_number && (
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--muted)' }}>Številka za sledenje paketa:</span>
                        <span style={{ fontWeight: 600, color: 'var(--warning)' }}>
                          {selectedOrder.tracking_number} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--muted)' }}>(YunExpress)</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Sproži ročno, če je status 'failed' ali 'pending' */}
                  {(selectedOrder.dropship_status === 'pending' || selectedOrder.dropship_status === 'failed') && (selectedOrder.status === 'paid' || selectedOrder.status === 'shipped') && (
                    <button 
                      onClick={() => handleManualDropship(selectedOrder.id)}
                      disabled={isProcessingDropship}
                      className="btn btn-primary"
                      style={{ padding: '0.4rem 0.85rem', fontSize: '0.75rem', width: 'fit-content', marginTop: '0.25rem' }}
                    >
                      {isProcessingDropship ? 'Sprožam...' : 'Sproži dropship naročilo ročno'}
                    </button>
                  )}
                </div>
              )}

              {/* CUSTOMER INFO */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', fontFamily: 'var(--font-heading)' }}>
                  Podatki o dostavi
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <div className="flex align-center gap-2">
                    <Mail size={15} style={{ color: 'var(--muted)' }} />
                    <span>E-pošta: <strong>{selectedOrder.email}</strong></span>
                  </div>
                  
                  {selectedOrder.phone && (
                    <div className="flex align-center gap-2">
                      <Phone size={15} style={{ color: 'var(--muted)' }} />
                      <span>Telefon: <strong>{selectedOrder.phone}</strong></span>
                    </div>
                  )}
                  
                  <div className="flex align-center gap-2">
                    <MapPin size={15} style={{ color: 'var(--muted)' }} />
                    <span>Naslov: <strong>{selectedOrder.shipping_address}</strong></span>
                  </div>
                </div>
              </div>

              {/* PRODUCTS LIST */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', fontFamily: 'var(--font-heading)' }}>
                  Naročeni artikli
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedOrder.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between align-center" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                      <div className="flex align-center gap-3" style={{ maxWidth: '75%' }}>
                        <div style={{ width: '40px', height: '40px', backgroundColor: '#F1F5F9', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', flexShrink: 0 }}>
                          <img
                            src={item.products?.images?.[0] || 'https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=100'}
                            alt=""
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.products?.name || 'Neznan izdelek'}</span>
                          <p style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Cena: {item.price.toFixed(2)} € | Količina: {item.quantity}</p>
                          {item.products?.supplier_sku && (
                            <span className="badge" style={{ backgroundColor: 'var(--muted-background)', color: 'var(--muted)', fontSize: '0.65rem', padding: '1px 4px', marginTop: '2px', textTransform: 'none' }}>
                              SKU Dobavitelja: {item.products.supplier_sku}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {(item.price * item.quantity).toFixed(2)} €
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end align-center" style={{ marginTop: '1rem', fontWeight: 700, fontSize: '1.1rem' }}>
                  <span style={{ marginRight: '1rem', color: 'var(--muted)' }}>Skupaj prejeto:</span>
                  <span>{selectedOrder.total_amount.toFixed(2)} €</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                Zapri
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
