'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { db, Product, Category } from '@/lib/db';
import { Plus, Edit2, Trash2, Search, X, Loader2, PackageOpen } from 'lucide-react';

function AdminProductManagerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Seznami
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Nalaganje
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [attributesJson, setAttributesJson] = useState('{}');

  // Naloži podatke ob zagonu
  useEffect(() => {
    async function loadData() {
      try {
        const prodData = await db.getAllProductsAdmin();
        const catData = await db.getCategories();
        setProducts(prodData);
        setCategories(catData);
      } catch (error) {
        console.error('Napaka pri nalaganju podatkov', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Preveri, če je url parameter zahteval dodajanje novega izdelka
  useEffect(() => {
    if (searchParams.get('new') === 'true' && categories.length > 0) {
      handleOpenAddModal();
      // Počisti parameter iz URL-ja brez osveževanja strani
      router.replace('/admin/products');
    }
  }, [searchParams, categories]);

  // Filtriranje izdelkov ob spremembi iskanja
  useEffect(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      setFilteredProducts(
        products.filter(p => 
          p.name.toLowerCase().includes(q) || 
          (p.brand && p.brand.toLowerCase().includes(q))
        )
      );
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  const handleOpenAddModal = () => {
    setEditingProduct({
      name: '',
      slug: '',
      brand: '',
      price: 0,
      stock: 0,
      category_id: categories[0]?.id || '',
      description: '',
      images: [''],
      attributes: {},
      active: true,
      supplier_id: '',
      supplier_sku: '',
      supplier_api_url: ''
    });
    setAttributesJson('{}');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct({ ...product });
    setAttributesJson(JSON.stringify(product.attributes || {}, null, 2));
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Ali ste prepričani, da želite izbrisati ta izdelek?')) {
      try {
        await db.deleteProduct(id);
        setProducts(products.filter(p => p.id !== id));
      } catch (error) {
        console.error('Napaka pri brisanju izdelka', error);
        alert('Napaka pri brisanju izdelka.');
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSaving(true);
    try {
      // Razčleni JSON specifikacij
      let attributes = {};
      if (attributesJson.trim()) {
        try {
          attributes = JSON.parse(attributesJson);
        } catch (e) {
          alert('Napaka v JSON formatu specifikacij! Prosim popravite zapis.');
          setIsSaving(false);
          return;
        }
      }

      // Ustvari slug če ne obstaja
      const slug = editingProduct.slug || editingProduct.name?.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') || '';

      // Očistimo prazne slike v polju
      const images = (editingProduct.images || []).filter(img => img.trim() !== '');
      if (images.length === 0) {
        images.push('https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=300'); // Privzeta slika
      }

      const productToSave = {
        ...editingProduct,
        slug,
        images,
        attributes,
        price: Number(editingProduct.price),
        stock: Number(editingProduct.stock),
      } as Omit<Product, 'id' | 'created_at'> & { id?: string };

      const saved = await db.saveProduct(productToSave);

      if (editingProduct.id) {
        // Posodobi seznam
        setProducts(products.map(p => p.id === saved.id ? saved : p));
      } else {
        // Dodaj na seznam
        setProducts([saved, ...products]);
      }

      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('Napaka pri shranjevanju izdelka', error);
      alert('Napaka pri shranjevanju izdelka. Preverite, da je slug edinstven.');
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryName = (catId?: string) => {
    const cat = categories.find(c => c.id === catId);
    return cat ? cat.name : 'Neznano';
  };

  if (isLoading) {
    return (
      <div className="flex align-center justify-center" style={{ height: '300px' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} className="text-primary" />
        <span style={{ marginLeft: '0.75rem', fontWeight: 500 }}>Nalaganje podatkov...</span>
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
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Upravljanje izdelkov</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
            Dodajajte nove artikle, spreminjajte cene, posodabljajte zaloge in opise.
          </p>
        </div>
        
        <button onClick={handleOpenAddModal} className="btn btn-primary">
          <Plus size={18} />
          Dodaj nov izdelek
        </button>
      </div>

      {/* FILTER & SEARCH */}
      <div className="admin-card mb-6" style={{ padding: '1rem' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Išči po nazivu ali znamki..."
            className="search-input"
            style={{ paddingLeft: '2.5rem' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={18} className="search-icon" />
        </div>
      </div>

      {/* PRODUCTS TABLE */}
      {filteredProducts.length === 0 ? (
        <div className="admin-card text-center py-16 flex flex-col align-center justify-center gap-4">
          <PackageOpen size={48} style={{ color: 'var(--muted)', opacity: 0.5 }} />
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>Izdelki niso najdeni</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
              V bazi ni ustreznih izdelkov. Dodajte nov izdelek za začetek.
            </p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Slika</th>
                <th>Naziv izdelka</th>
                <th>Znamka</th>
                <th>Kategorija</th>
                <th>Cena</th>
                <th>Zaloga</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Dejanja</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ width: '40px', height: '40px', backgroundColor: '#F1F5F9', borderRadius: 'var(--radius-sm)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
                      <img
                        src={p.images && p.images.length > 0 ? p.images[0] : 'https://images.unsplash.com/photo-1530124560072-aab9a50d068e?auto=format&fit=crop&q=80&w=100'}
                        alt=""
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>{p.brand || '/'}</td>
                  <td>{getCategoryName(p.category_id)}</td>
                  <td style={{ fontWeight: 700 }}>{p.price.toFixed(2)} €</td>
                  <td>
                    <span className={`badge ${p.stock <= 0 ? 'badge-danger' : 'badge-success'}`} style={{ textTransform: 'none' }}>
                      {p.stock} kos
                    </span>
                  </td>
                  <td>
                    {p.active ? (
                      <span className="badge badge-success">Aktiven</span>
                    ) : (
                      <span className="badge badge-danger">Skrit</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => handleOpenEditModal(p)} className="btn-icon" style={{ color: 'var(--warning)' }} title="Uredi">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="btn-icon" style={{ color: 'var(--error)' }} title="Izbriši">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* EDIT/ADD PRODUCT MODAL */}
      {isModalOpen && editingProduct && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>
                {editingProduct.id ? 'Uredi izdelek' : 'Dodaj nov izdelek'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Naziv izdelka*</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Znamka</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingProduct.brand || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Kategorija*</label>
                    <select
                      required
                      className="form-control"
                      value={editingProduct.category_id || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category_id: e.target.value })}
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Cena (€)*</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0.01"
                      className="form-control"
                      value={editingProduct.price || 0}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Zaloga (kos)*</label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="form-control"
                      value={editingProduct.stock || 0}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">URL slike izdelka</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    className="form-control"
                    value={editingProduct.images?.[0] || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, images: [e.target.value] })}
                  />
                </div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Šifra dobavitelja (Dropship SKU)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="npr. DW-791P2"
                      value={editingProduct.supplier_sku || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, supplier_sku: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dobaviteljev API za naročanje</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://api.supplier.com/..."
                      value={editingProduct.supplier_api_url || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, supplier_api_url: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tehnične specifikacije (JSON format)</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    placeholder='{"Napetost": "18V", "Navor": "70 Nm"}'
                    style={{ fontFamily: 'monospace', resize: 'vertical' }}
                    value={attributesJson}
                    onChange={(e) => setAttributesJson(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Opis izdelka</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    style={{ resize: 'vertical' }}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="active-checkbox"
                    checked={editingProduct.active !== false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, active: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="active-checkbox" style={{ fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
                    Izdelek je aktiven in viden v trgovini
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Prekliči
                </button>
                <button type="submit" disabled={isSaving} className="btn btn-primary">
                  {isSaving ? 'Shranjevanje...' : 'Shrani izdelek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProductManager() {
  return (
    <Suspense fallback={
      <div className="flex align-center justify-center" style={{ height: '300px' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} className="text-primary" />
        <span style={{ marginLeft: '0.75rem', fontWeight: 500 }}>Nalaganje...</span>
      </div>
    }>
      <AdminProductManagerContent />
    </Suspense>
  );
}
