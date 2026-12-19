import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

let pool = null;
let isPostgresConnected = false;

// Seed fallback data matching schema.sql / seed.sql
let inMemoryStore = {
  products: [
    { id: 101, product_name: 'Coca-Cola 750ml Bottle', category: 'Beverages', base_cost: 25.00, current_price: 40.00, minimum_price: 32.00, maximum_price: 48.00, inventory: 120, initial_inventory: 200, supplier_cost: 24.00, unit: 'bottle', description: 'Chilled refreshing sparkling beverage' },
    { id: 102, product_name: 'Amul Butterscotch Ice Cream 700ml', category: 'Beverages', base_cost: 85.00, current_price: 130.00, minimum_price: 110.00, maximum_price: 155.00, inventory: 24, initial_inventory: 80, supplier_cost: 82.00, unit: 'tub', description: 'Creamy dairy dessert with crunchy praline' },
    { id: 103, product_name: 'Kinley Mineral Water 1L', category: 'Beverages', base_cost: 12.00, current_price: 20.00, minimum_price: 16.00, maximum_price: 25.00, inventory: 190, initial_inventory: 300, supplier_cost: 11.50, unit: 'bottle', description: 'Purified drinking water with minerals' },
    { id: 104, product_name: 'Tropicana Orange Juice 1L', category: 'Beverages', base_cost: 70.00, current_price: 110.00, minimum_price: 95.00, maximum_price: 130.00, inventory: 45, initial_inventory: 100, supplier_cost: 68.00, unit: 'tetra', description: '100% real fruit juice, no added sugar' },
    { id: 105, product_name: 'Red Bull Energy Drink 250ml', category: 'Beverages', base_cost: 85.00, current_price: 125.00, minimum_price: 115.00, maximum_price: 140.00, inventory: 60, initial_inventory: 120, supplier_cost: 83.00, unit: 'can', description: 'Caffeinated taurine energy drink' },
    { id: 106, product_name: 'Aashirvaad Superior Atta 5kg', category: 'Groceries', base_cost: 210.00, current_price: 280.00, minimum_price: 250.00, maximum_price: 310.00, inventory: 75, initial_inventory: 150, supplier_cost: 205.00, unit: 'bag', description: '100% whole wheat flour stone ground' },
    { id: 107, product_name: 'Tata Salt Vacuum Evaporated 1kg', category: 'Groceries', base_cost: 18.00, current_price: 28.00, minimum_price: 24.00, maximum_price: 32.00, inventory: 220, initial_inventory: 300, supplier_cost: 17.50, unit: 'pack', description: 'Iodized edible common salt' },
    { id: 108, product_name: 'Fortune Sunflower Oil 1L', category: 'Groceries', base_cost: 105.00, current_price: 145.00, minimum_price: 130.00, maximum_price: 165.00, inventory: 85, initial_inventory: 150, supplier_cost: 102.00, unit: 'pouch', description: 'Light healthy refined cooking oil' },
    { id: 109, product_name: 'India Gate Basmati Rice 5kg', category: 'Groceries', base_cost: 380.00, current_price: 520.00, minimum_price: 460.00, maximum_price: 580.00, inventory: 40, initial_inventory: 90, supplier_cost: 370.00, unit: 'bag', description: 'Aged extra-long grain aromatic rice' },
    { id: 110, product_name: 'Tata Tea Premium 500g', category: 'Groceries', base_cost: 160.00, current_price: 230.00, minimum_price: 205.00, maximum_price: 255.00, inventory: 90, initial_inventory: 140, supplier_cost: 155.00, unit: 'pack', description: 'Desh ki chai blend of CTC & leaves' },
    { id: 111, product_name: 'boAt BassHeads 100 Earphones', category: 'Electronics', base_cost: 240.00, current_price: 399.00, minimum_price: 320.00, maximum_price: 499.00, inventory: 35, initial_inventory: 70, supplier_cost: 230.00, unit: 'piece', description: 'In-ear wired earphones with dynamic bass' },
    { id: 112, product_name: 'Mi 10000mAh Power Bank 3i', category: 'Electronics', base_cost: 650.00, current_price: 999.00, minimum_price: 850.00, maximum_price: 1199.00, inventory: 22, initial_inventory: 50, supplier_cost: 630.00, unit: 'piece', description: 'Fast charging 18W dual output power bank' },
    { id: 115, product_name: 'Monsoon Windproof Automatic Umbrella', category: 'Household', base_cost: 175.00, current_price: 299.00, minimum_price: 249.00, maximum_price: 399.00, inventory: 18, initial_inventory: 100, supplier_cost: 170.00, unit: 'piece', description: '3-fold heavy duty steel rib umbrella' },
    { id: 119, product_name: 'Kurkure Masala Munch 90g', category: 'Snacks', base_cost: 14.00, current_price: 20.00, minimum_price: 18.00, maximum_price: 22.00, inventory: 220, initial_inventory: 300, supplier_cost: 13.50, unit: 'pack', description: 'Spicy crunchy puff corn snack' },
    { id: 120, product_name: 'Lays Magic Masala 50g', category: 'Snacks', base_cost: 14.00, current_price: 20.00, minimum_price: 18.00, maximum_price: 22.00, inventory: 180, initial_inventory: 250, supplier_cost: 13.50, unit: 'pack', description: 'Ridged potato chips with spicy herbs' },
    { id: 121, product_name: 'Haldiram Aloo Bhujia 400g', category: 'Snacks', base_cost: 85.00, current_price: 125.00, minimum_price: 110.00, maximum_price: 140.00, inventory: 95, initial_inventory: 160, supplier_cost: 82.00, unit: 'pack', description: 'Crispy spiced potato gram flour sev' }
  ],
  competitors: [
    { id: 1, product_id: 101, competitor_name: 'Shop A (QuickMart)', competitor_price: 42.00, distance_meters: 150, rating: 4.5 },
    { id: 2, product_id: 101, competitor_name: 'Shop B (SuperBazaar)', competitor_price: 39.00, distance_meters: 380, rating: 4.2 },
    { id: 3, product_id: 101, competitor_name: 'Shop C (Corner Kirana)', competitor_price: 41.00, distance_meters: 520, rating: 4.6 },
    { id: 4, product_id: 102, competitor_name: 'Shop A (QuickMart)', competitor_price: 135.00, distance_meters: 150, rating: 4.5 },
    { id: 5, product_id: 102, competitor_name: 'Shop B (SuperBazaar)', competitor_price: 125.00, distance_meters: 380, rating: 4.2 },
    { id: 6, product_id: 102, competitor_name: 'Shop C (Corner Kirana)', competitor_price: 132.00, distance_meters: 520, rating: 4.6 },
    { id: 7, product_id: 115, competitor_name: 'Shop A (QuickMart)', competitor_price: 320.00, distance_meters: 150, rating: 4.5 },
    { id: 8, product_id: 115, competitor_name: 'Shop B (SuperBazaar)', competitor_price: 285.00, distance_meters: 380, rating: 4.2 }
  ],
  predictions: [],
  sales: []
};

try {
  const connectionString = process.env.DATABASE_URL || `postgresql://${process.env.PGUSER || 'postgres'}:${process.env.PGPASSWORD || 'postgres'}@${process.env.PGHOST || 'localhost'}:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'pricepilot_db'}`;
  pool = new Pool({
    connectionString,
    connectionTimeoutMillis: 2000
  });

  pool.query('SELECT NOW()', (err) => {
    if (err) {
      console.log('[!] PostgreSQL not reachable on localhost:5432. Operating in resilient hybrid mode.');
      isPostgresConnected = false;
    } else {
      console.log('[+] Connected to PostgreSQL database successfully.');
      isPostgresConnected = true;
    }
  });
} catch {
  isPostgresConnected = false;
}

function idsMatch(a, b) {
  return String(a) === String(b);
}

export const db = {
  isPostgres: () => isPostgresConnected,

  async query(text, params = []) {
    if (isPostgresConnected && pool) {
      try {
        return await pool.query(text, params);
      } catch (e) {
        console.warn('Postgres query failed, falling back to local store:', e.message);
      }
    }

    // Fallback in-memory query handler
    const lower = text.toLowerCase().trim();
    if (lower.startsWith('select * from products') || lower.includes('from products')) {
      return { rows: inMemoryStore.products };
    }
    return { rows: [] };
  },

  // Helper methods (support both numeric and string IDs safely)
  getProducts() {
    return inMemoryStore.products;
  },

  getProductById(id) {
    if (id === undefined || id === null) return undefined;
    return inMemoryStore.products.find(p => idsMatch(p.id, id));
  },

  createProduct(productData) {
    const newProduct = {
      ...productData,
      id: productData.id || `prod-${Date.now()}`,
      current_price: Number(productData.current_price),
      base_cost: Number(productData.base_cost),
      inventory: Number(productData.inventory ?? 0),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    inMemoryStore.products.unshift(newProduct);
    return newProduct;
  },

  updateProduct(id, updates) {
    const idx = inMemoryStore.products.findIndex(p => idsMatch(p.id, id));
    if (idx !== -1) {
      inMemoryStore.products[idx] = {
        ...inMemoryStore.products[idx],
        ...updates,
        id: inMemoryStore.products[idx].id,
        updated_at: new Date().toISOString()
      };
      return inMemoryStore.products[idx];
    }
    return null;
  },

  deleteProduct(id) {
    const idx = inMemoryStore.products.findIndex(p => idsMatch(p.id, id));
    if (idx !== -1) {
      return inMemoryStore.products.splice(idx, 1)[0];
    }
    return null;
  },

  getCompetitors(productId) {
    return inMemoryStore.competitors.filter(c => idsMatch(c.product_id, productId));
  },

  savePrediction(prediction) {
    const record = {
      id: `pred-${Date.now()}`,
      ...prediction,
      created_at: new Date().toISOString()
    };
    inMemoryStore.predictions.unshift(record);
    if (inMemoryStore.predictions.length > 50) inMemoryStore.predictions.pop();
    return record;
  },

  getPredictions() {
    return inMemoryStore.predictions;
  }
};

export default db;
