import { Order, Product, db } from './db';

export interface DropshipResult {
  success: boolean;
  supplierOrderId?: string;
  trackingNumber?: string;
  error?: string;
  log: string[];
}

/**
 * Storitev za dropshipping avtomatizacijo
 */
export const dropshippingService = {
  /**
   * Izvede avtomatsko naročilo pri dobavitelju za plačano naročilo.
   */
  async processOrder(orderId: string): Promise<DropshipResult> {
    const logs: string[] = [];
    logs.push(`[${new Date().toISOString()}] Začenjam dropshipping proces za naročilo #${orderId.split('-')[0].toUpperCase()}`);

    try {
      // 1. Pridobi naročilo
      const orders = await db.getOrders();
      const order = orders.find(o => o.id === orderId);
      
      if (!order) {
        throw new Error('Naročilo ne obstaja.');
      }

      if (!order.order_items || order.order_items.length === 0) {
        throw new Error('Naročilo nima artiklov.');
      }

      // 2. Preveri kateri artikli so namenjeni za dropshipping (imajo supplier_sku)
      const dropshipItems = order.order_items.filter(
        item => item.products && item.products.supplier_sku
      );

      if (dropshipItems.length === 0) {
        logs.push(`Naročilo ne vsebuje izdelkov za dropshipping. Proces zaključen.`);
        return {
          success: true,
          log: logs
        };
      }

      logs.push(`Najdenih ${dropshipItems.length} artiklov za dropshipping.`);

      // 3. Združi artikle po dobavitelju (če jih je več)
      // V simulaciji bomo izvedli naročilo za vse artikle skupaj
      for (const item of dropshipItems) {
        const prod = item.products;
        logs.push(`Artikel: ${prod.name} (Količina: ${item.quantity}) -> Dobavitelj: ${prod.brand || 'Neznan'}, Šifra dobavitelja: ${prod.supplier_sku}`);
        
        if (prod.supplier_api_url) {
          logs.push(`Sprožam API klic dobavitelja na: ${prod.supplier_api_url}`);
          // Simuliramo API klic
          await new Promise(resolve => setTimeout(resolve, 800));
          logs.push(`API dobavitelja uspešno prejel naročilo za SKU: ${prod.supplier_sku}`);
        } else {
          const supplierEmail = 'narocila-b2b@dobavitelj-orodja.si';
          logs.push(`Sestavljam in pošiljam avtomatsko e-pošto dobavitelju na: ${supplierEmail}`);
          // Simuliramo pošiljanje e-pošte
          await new Promise(resolve => setTimeout(resolve, 600));
          logs.push(`E-poštno naročilo za SKU: ${prod.supplier_sku} uspešno poslano.`);
        }
      }

      // 4. Generiramo testne podatke dobavitelja
      const supplierOrderId = `SUPP-${Math.floor(100000 + Math.random() * 900000)}`;
      const trackingNumber = `YT${Math.floor(1000000000000 + Math.random() * 9000000000000)}`;

      logs.push(`Dobavitelj je potrdil naročilo. Številka naročila pri dobavitelju: ${supplierOrderId}`);
      logs.push(`Ustvarjena številka za sledenje paketa: ${trackingNumber} (YunExpress)`);

      // 5. Posodobimo naročilo v bazi podatkov (lokalno ali Supabase)
      // Ker lahko db.ts uporablja Supabase, bomo posodobili preko db
      // Za lokalno shrambo posodobimo neposredno v localData
      if (typeof window !== 'undefined') {
        const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const idx = localOrders.findIndex((o: any) => o.id === orderId);
        if (idx !== -1) {
          localOrders[idx].dropship_status = 'ordered';
          localOrders[idx].supplier_order_id = supplierOrderId;
          localOrders[idx].tracking_number = trackingNumber;
          localStorage.setItem('orders', JSON.stringify(localOrders));
        }
      }
      
      // Če imamo pravi Supabase, bi posodobili preko Supabase
      // Ta del bi se izvedel preko db.ts, ki ga bomo prilagodili

      logs.push(`Dropshipping status posodobljen na 'ordered' (naročeno).`);

      return {
        success: true,
        supplierOrderId,
        trackingNumber,
        log: logs
      };

    } catch (err: any) {
      const errMsg = err.message || 'Neznana napaka';
      logs.push(`[NAPAKA]: ${errMsg}`);
      
      if (typeof window !== 'undefined') {
        const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const idx = localOrders.findIndex((o: any) => o.id === orderId);
        if (idx !== -1) {
          localOrders[idx].dropship_status = 'failed';
          localStorage.setItem('orders', JSON.stringify(localOrders));
        }
      }

      return {
        success: false,
        error: errMsg,
        log: logs
      };
    }
  }
};
