import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock: number;
  images: string[];
  category_id?: string;
  brand?: string;
  attributes: Record<string, string>;
  active: boolean;
  created_at?: string;
  supplier_id?: string;
  supplier_sku?: string;
  supplier_api_url?: string;
}

export interface Order {
  id: string;
  user_id?: string;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';
  total_amount: number;
  shipping_address: string;
  email: string;
  phone?: string;
  stripe_payment_intent_id?: string;
  created_at: string;
  order_items?: OrderItemWithProduct[];
  dropship_status?: 'pending' | 'ordered' | 'failed' | 'none';
  supplier_order_id?: string;
  tracking_number?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

export interface OrderItemWithProduct extends OrderItem {
  products: Product;
}

// ----------------------------------------------------
// ZAČETNI LOKALNI PODATKI (MOCK DATA)
// ----------------------------------------------------
const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Električno orodje',
    slug: 'elektricno-orodje',
    description: 'Vrtalniki, brusilniki, žage in druga orodja vrhunskih proizvajalcev.',
    image_url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'cat-2',
    name: 'Elektromaterial',
    slug: 'elektromaterial',
    description: 'Kabli, vodniki, razdelilne doze in instalacijski material.',
    image_url: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'cat-3',
    name: 'Stikala in vtičnice',
    slug: 'stikala-in-vticnice',
    description: 'Modularna in klasična stikala ter vtičnice za vsak dom.',
    image_url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'cat-4',
    name: 'Svetila',
    slug: 'svetila',
    description: 'Varčne LED sijalke, paneli in zunanji reflektorji.',
    image_url: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&q=80&w=400'
  }
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Akumulatorski vrtalni vijačnik DeWalt DCD791P2',
    slug: 'dewalt-dcd791p2',
    description: 'Izjemno močan 18V akumulatorski vrtalnik z dvema 5.0Ah baterijama in kovčkom. Brezkrtačni motor zagotavlja daljšo življenjsko dobo.',
    price: 249.99,
    stock: 15,
    images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=600'],
    category_id: 'cat-1',
    brand: 'DeWalt',
    attributes: { 'Napetost': '18V', 'Baterija': '2x 5.0Ah Li-Ion', 'Navor': '70 Nm' },
    active: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    supplier_id: 'supp-dewalt',
    supplier_sku: 'DW-791P2',
    supplier_api_url: 'https://api.dewalt-dropship.com/v1/orders'
  },
  {
    id: 'prod-2',
    name: 'Kotni brusilnik Makita GA5030R',
    slug: 'makita-ga5030r',
    description: 'Kompakten in lahek kotni brusilnik z močjo 720W. Ergonomsko oblikovano ohišje za lažje delo.',
    price: 69.90,
    stock: 24,
    images: ['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=600'],
    category_id: 'cat-1',
    brand: 'Makita',
    attributes: { 'Moč': '720W', 'Premer plošče': '125 mm', 'Teža': '1.8 kg' },
    active: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    supplier_id: 'supp-makita',
    supplier_sku: 'MAK-GA5030'
  },
  {
    id: 'prod-3',
    name: 'Kabel NYM-J 3G1.5 mm² - 100m',
    slug: 'kabel-nym-j-3g1-5-100m',
    description: 'Instalacijski baker kabel za nadometno ali podometno polaganje v suhih in vlažnih prostorih. Dolžina koluta: 100m.',
    price: 55.00,
    stock: 50,
    images: ['https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=600'],
    category_id: 'cat-2',
    brand: 'Eurocable',
    attributes: { 'Presek': '3x1.5 mm²', 'Dolžina': '100m', 'Material': 'Baker (Cu)' },
    active: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
  },
  {
    id: 'prod-4',
    name: 'Modularno stikalo TEM Modul 1M',
    slug: 'tem-modul-stikalo-1m',
    description: 'Enopolno stikalo širine 1 modul. Elegantna bela barva, enostavna klik montaža na nosilec.',
    price: 2.10,
    stock: 150,
    images: ['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600'],
    category_id: 'cat-3',
    brand: 'TEM Čatež',
    attributes: { 'Tip': 'Enopolno', 'Velikost': '1M', 'Tok': '16A' },
    active: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString()
  },
  {
    id: 'prod-5',
    name: 'LED panel 24W nevtralno bela',
    slug: 'led-panel-24w-nadometni',
    description: 'Okrogel nadometni LED panel moči 24W z nevtralno belo svetlobo (4000K). Idealen za dnevne sobe, hodnike in pisarne.',
    price: 18.50,
    stock: 40,
    images: ['https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&q=80&w=600'],
    category_id: 'cat-4',
    brand: 'Optonica',
    attributes: { 'Moč': '24W', 'Barva svetlobe': '4000K (Nevtralna)', 'Svetilnost': '2100 lm' },
    active: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
  }
];

// Pomožne funkcije za LocalStorage (Mock Baza)
const getLocalData = <T>(key: string, initialData: T[]): T[] => {
  if (typeof window === 'undefined') return initialData;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

const setLocalData = <T>(key: string, data: T[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
};

// ----------------------------------------------------
// PODATKOVNE OPERACIJE (DB API)
// ----------------------------------------------------

export const db = {
  // --- KATEGORIJE ---
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      if (error) throw error;
      return data;
    } else {
      return getLocalData('categories', MOCK_CATEGORIES);
    }
  },

  // --- IZDELKI ---
  async getProducts(categoryId?: string, searchQuery?: string): Promise<Product[]> {
    if (isSupabaseConfigured) {
      let query = supabase.from('products').select('*').eq('active', true);
      
      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }
      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      let products = getLocalData('products', MOCK_PRODUCTS).filter(p => p.active);
      if (categoryId) {
        products = products.filter(p => p.category_id === categoryId);
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        products = products.filter(p => 
          p.name.toLowerCase().includes(query) || 
          (p.brand && p.brand.toLowerCase().includes(query)) ||
          (p.description && p.description.toLowerCase().includes(query))
        );
      }
      return products.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
    }
  },

  async getAllProductsAdmin(): Promise<Product[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      return getLocalData('products', MOCK_PRODUCTS);
    }
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single();
      if (error) {
        if (error.code === 'PGRST116') return null; // Ni najden
        throw error;
      }
      return data;
    } else {
      const products = getLocalData('products', MOCK_PRODUCTS);
      return products.find(p => p.slug === slug) || null;
    }
  },

  async saveProduct(productData: Omit<Product, 'id' | 'created_at'> & { id?: string }): Promise<Product> {
    if (isSupabaseConfigured) {
      if (productData.id) {
        const { data, error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', productData.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert([productData])
          .select()
          .single();
        if (error) throw error;
        return data;
      }
    } else {
      const products = getLocalData('products', MOCK_PRODUCTS);
      if (productData.id) {
        const index = products.findIndex(p => p.id === productData.id);
        if (index === -1) throw new Error('Izdelek ne obstaja');
        const updated = {
          ...products[index],
          ...productData,
        } as Product;
        products[index] = updated;
        setLocalData('products', products);
        return updated;
      } else {
        const newProduct: Product = {
          ...productData,
          id: `prod-${Math.random().toString(36).substr(2, 9)}`,
          created_at: new Date().toISOString()
        };
        products.push(newProduct);
        setLocalData('products', products);
        return newProduct;
      }
    }
  },

  async deleteProduct(productId: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);
      if (error) throw error;
      return true;
    } else {
      const products = getLocalData('products', MOCK_PRODUCTS);
      const filtered = products.filter(p => p.id !== productId);
      setLocalData('products', filtered);
      return true;
    }
  },

  // --- NAROČILA ---
  async getOrders(): Promise<Order[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, products(*))')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      const orders = getLocalData<Order>('orders', []);
      const products = getLocalData('products', MOCK_PRODUCTS);
      
      // Mapiramo produkte k postavkam za mock prikaz
      return orders.map(order => ({
        ...order,
        order_items: (order.order_items || []).map(item => ({
          ...item,
          products: products.find(p => p.id === item.product_id) || ({} as Product)
        }))
      })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  },

  async createOrder(orderData: Omit<Order, 'id' | 'created_at' | 'status'>, items: Array<{ product_id: string; quantity: number; price: number }>): Promise<Order> {
    if (isSupabaseConfigured) {
      // 1. Ustvari naročilo
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          ...orderData,
          status: 'pending'
        }])
        .select()
        .single();
      
      if (orderError) throw orderError;

      // 2. Dodaj postavke
      const orderItemsToInsert = items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      return order;
    } else {
      const orders = getLocalData<Order>('orders', []);
      const newOrderId = `order-${Math.random().toString(36).substr(2, 9)}`;
      
      const orderItems = items.map(item => {
        const product = getLocalData('products', MOCK_PRODUCTS).find(p => p.id === item.product_id) || ({} as Product);
        return {
          id: `item-${Math.random().toString(36).substr(2, 9)}`,
          order_id: newOrderId,
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
          products: product
        };
      });
      const hasDropship = orderItems.some(item => item.products.supplier_sku);

      const newOrder: Order = {
        ...orderData,
        id: newOrderId,
        status: 'pending',
        dropship_status: hasDropship ? 'pending' : 'none',
        created_at: new Date().toISOString(),
        order_items: orderItems
      };

      orders.push(newOrder);
      setLocalData('orders', orders);

      // Posodobi zaloge lokalnih produktov
      const products = getLocalData('products', MOCK_PRODUCTS);
      items.forEach(item => {
        const prod = products.find(p => p.id === item.product_id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      });
      setLocalData('products', products);

      return newOrder;
    }
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);
      if (error) throw error;

      if (status === 'paid') {
        try {
          const { dropshippingService } = await import('./dropshipping');
          await dropshippingService.processOrder(orderId);
        } catch (e) {
          console.error('Dropshipping trigger error', e);
        }
      }

      return true;
    } else {
      const orders = getLocalData<Order>('orders', []);
      const index = orders.findIndex(o => o.id === orderId);
      if (index !== -1) {
        orders[index].status = status;
        setLocalData('orders', orders);

        if (status === 'paid') {
          try {
            const { dropshippingService } = await import('./dropshipping');
            await dropshippingService.processOrder(orderId);
          } catch (e) {
            console.error('Dropshipping trigger error', e);
          }
        }

        return true;
      }
      return false;
    }
  },

  async updateOrderDropship(
    orderId: string, 
    dropshipStatus: Order['dropship_status'], 
    supplierOrderId?: string, 
    trackingNumber?: string
  ): Promise<boolean> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('orders')
        .update({ 
          dropship_status: dropshipStatus,
          supplier_order_id: supplierOrderId,
          tracking_number: trackingNumber
        })
        .eq('id', orderId);
      if (error) throw error;
      return true;
    } else {
      const orders = getLocalData<Order>('orders', []);
      const index = orders.findIndex(o => o.id === orderId);
      if (index !== -1) {
        orders[index].dropship_status = dropshipStatus;
        if (supplierOrderId) orders[index].supplier_order_id = supplierOrderId;
        if (trackingNumber) orders[index].tracking_number = trackingNumber;
        setLocalData('orders', orders);
        return true;
      }
      return false;
    }
  }
};

