import db from '../config/db.js';
import mlClient from '../services/mlClient.js';

function safeNumber(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function safePctDelta(nextVal, baseVal) {
  if (!Number.isFinite(baseVal) || baseVal === 0) return 0;
  return round2(((nextVal - baseVal) / Math.abs(baseVal)) * 100);
}

export const predictionController = {
  async recommendPrice(req, res) {
    try {
      const {
        product_id,
        product_name,
        category,
        current_price,
        cost_price,
        competitor_price,
        inventory,
        minimum_price,
        maximum_price,
        temperature,
        rainfall,
        humidity,
        festival,
        discount,
        optimization_objective
      } = req.body || {};

      let product = null;
      if (product_id !== undefined && product_id !== null) {
        product = db.getProductById(product_id);
      }

      const resolvedCurrentPrice = safeNumber(
        current_price,
        product ? safeNumber(product.current_price, 40) : 40
      );
      const resolvedCostPrice = safeNumber(
        cost_price,
        product ? safeNumber(product.base_cost, 25) : 25
      );
      const resolvedCompPrice = safeNumber(competitor_price, resolvedCurrentPrice);
      const resolvedInventory = Math.max(
        0,
        Math.round(safeNumber(inventory, product ? safeNumber(product.inventory, 100) : 100))
      );

      const payload = {
        product_id: product_id ?? (product ? product.id : 101),
        product_name: product_name || (product ? product.product_name : 'Custom Item'),
        category: category || (product ? product.category : 'Beverages'),
        current_price: resolvedCurrentPrice,
        cost_price: resolvedCostPrice,
        competitor_price: resolvedCompPrice,
        inventory: resolvedInventory,
        minimum_price: minimum_price !== undefined ? safeNumber(minimum_price, undefined) : undefined,
        maximum_price: maximum_price !== undefined ? safeNumber(maximum_price, undefined) : undefined,
        temperature: safeNumber(temperature, 34),
        rainfall: safeNumber(rainfall, 0),
        humidity: safeNumber(humidity, 55),
        festival: festival || 'None',
        discount: safeNumber(discount, 0),
        optimization_objective: optimization_objective || 'Max Profit'
      };

      // Call Python FastAPI ML Service
      const result = await mlClient.recommendPrice(payload);

      // Persist prediction to database
      const saved = db.savePrediction({
        product_id: payload.product_id,
        product_name: payload.product_name,
        current_price: result.current_price,
        recommended_price: result.recommended_price,
        predicted_demand: result.predicted_demand,
        expected_revenue: result.expected_revenue,
        expected_profit: result.expected_profit,
        confidence_score: result.confidence,
        price_change_percent: result.price_change_percent,
        elasticity: result.elasticity,
        explanation: result.explanation,
        top_factors: result.top_factors,
        status: 'pending'
      });

      res.json({
        success: true,
        data: {
          ...result,
          prediction_id: saved.id
        }
      });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  async predictDemand(req, res) {
    try {
      const result = await mlClient.predictDemand(req.body || {});
      res.json({ success: true, data: result });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  async simulatePrice(req, res) {
    try {
      const result = await mlClient.simulateCurve(req.body || {});
      res.json({ success: true, data: result });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  async whatIfSimulator(req, res) {
    try {
      const { base_scenario, test_scenario } = req.body || {};
      if (!base_scenario || !test_scenario) {
        return res.status(400).json({
          success: false,
          error: 'Both base_scenario and test_scenario are required.'
        });
      }

      const [baseRes, testRes] = await Promise.all([
        mlClient.recommendPrice(base_scenario),
        mlClient.recommendPrice(test_scenario)
      ]);

      const demandDeltaPct = safePctDelta(testRes.predicted_demand, baseRes.predicted_demand);
      const revenueDeltaPct = safePctDelta(testRes.expected_revenue, baseRes.expected_revenue);
      const profitDeltaPct = safePctDelta(testRes.expected_profit, baseRes.expected_profit);

      res.json({
        success: true,
        data: {
          base: baseRes,
          test: testRes,
          impact: {
            demand_change_percent: demandDeltaPct,
            revenue_change_percent: revenueDeltaPct,
            profit_change_percent: profitDeltaPct
          }
        }
      });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  },

  getPredictions(req, res) {
    try {
      const predictions = db.getPredictions();
      res.json({ success: true, count: predictions.length, data: predictions });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }
};

function round2(val) {
  return Math.round(val * 100) / 100;
}
