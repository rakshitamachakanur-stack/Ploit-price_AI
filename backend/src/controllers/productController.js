import db from '../config/db.js';

export const productController = {
  getProducts(req, res) {
    try {
      const products = db.getProducts();
      res.json({ success: true, count: products.length, data: products });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  getProductById(req, res) {
    try {
      const product = db.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      const competitors = db.getCompetitors(product.id);
      res.json({ success: true, data: { ...product, competitors } });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  createProduct(req, res) {
    try {
      const { product_name, current_price, base_cost, inventory } = req.body || {};
      const parsedPrice = Number(current_price);
      const parsedCost = Number(base_cost);
      const parsedInventory = inventory !== undefined ? Number(inventory) : 0;

      if (!product_name || !String(product_name).trim()) {
        return res.status(400).json({ success: false, error: 'Product name is required' });
      }
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, error: 'A valid non-negative price is required' });
      }
      if (!Number.isFinite(parsedCost) || parsedCost < 0) {
        return res.status(400).json({ success: false, error: 'A valid non-negative base cost is required' });
      }
      if (!Number.isFinite(parsedInventory) || parsedInventory < 0) {
        return res.status(400).json({ success: false, error: 'Inventory must be a non-negative number' });
      }

      const created = db.createProduct({
        ...req.body,
        product_name: String(product_name).trim(),
        current_price: parsedPrice,
        base_cost: parsedCost,
        inventory: parsedInventory
      });
      res.status(201).json({ success: true, data: created });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  updateProduct(req, res) {
    try {
      const updated = db.updateProduct(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      res.json({ success: true, data: updated });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  deleteProduct(req, res) {
    try {
      const deleted = db.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      res.json({ success: true, message: 'Product deleted', data: deleted });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  getProductCompetitors(req, res) {
    try {
      const comps = db.getCompetitors(req.params.id);
      res.json({ success: true, data: comps });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }
};
