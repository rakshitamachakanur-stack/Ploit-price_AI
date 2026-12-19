import dotenv from 'dotenv';
dotenv.config();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

export const mlClient = {
  async checkHealth() {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/health`);
      if (res.ok) return await res.json();
      return { status: 'offline', error: `HTTP ${res.status}` };
    } catch (e) {
      return { status: 'offline', error: e.message };
    }
  },

  async predictDemand(payload) {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/predict-demand`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('ML Service predict-demand failed:', e.message);
    }
    // Fallback calculation
    const currPrice = Math.max(1, Number(payload.current_price) || 40);
    const costPrice = Math.max(1, Number(payload.cost_price) || 25);
    const baseDemand = 45;
    const priceRatio = currPrice / (costPrice * 1.5);
    const elasticity = -1.4;
    const est = Math.max(5, Math.round(baseDemand * Math.pow(priceRatio, elasticity)));
    return { predicted_demand: est, unit: 'units/day', fallback: true };
  },

  async recommendPrice(payload) {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/recommend-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
      const errText = await res.text().catch(() => '');
      console.warn(`ML Service recommend-price returned ${res.status}: ${errText}`);
    } catch (e) {
      console.warn('ML Service recommend-price unreachable:', e.message);
    }

    // Mathematical pricing fallback when ML service is offline
    const currPrice = Math.max(1, Number(payload.current_price) || 40);
    const cost = Math.max(0, Number(payload.cost_price) || 25);
    const compPrice = Number(payload.competitor_price) || currPrice;
    const inventory = Math.max(0, Number(payload.inventory ?? 100));
    const temperature = Number(payload.temperature ?? 30);
    const festival = payload.festival && payload.festival !== 'None';

    const festMult = festival ? 1.25 : 1.0;
    const tempMult = temperature >= 32 ? 1.2 : temperature < 20 ? 0.9 : 1.0;
    const baseDemand = 55 * festMult * tempMult;
    const recPrice = Math.max(cost + 1, Math.round((currPrice + compPrice) / 2 + (festival ? 1 : 0)));
    const ratio = recPrice / currPrice;
    const predDemand = Math.max(5, Math.round(baseDemand * Math.pow(ratio, -1.35)));
    const effectiveSales = Math.min(predDemand, inventory);
    const rev = Math.round(recPrice * effectiveSales);
    const prof = Math.round((recPrice - cost) * effectiveSales);
    const currSales = Math.min(Math.max(5, Math.round(baseDemand)), inventory);
    const currProf = Math.round((currPrice - cost) * currSales);

    return {
      current_price: currPrice,
      recommended_price: recPrice,
      predicted_demand: predDemand,
      expected_revenue: rev,
      expected_profit: prof,
      current_profit: currProf,
      profit_gain: prof - currProf,
      confidence: 0.85,
      price_change_percent: Math.round(((recPrice - currPrice) / currPrice) * 1000) / 10,
      elasticity: -1.35,
      explanation: `Nearby competitors are retailing at ₹${compPrice}. Adjusting to ₹${recPrice} balances demand (${predDemand} units) and margin (offline fallback estimate).`,
      top_factors: [
        { feature: 'competitor_price', label: 'Competitor Price', importance: 0.28 },
        { feature: 'temperature', label: 'Temperature', importance: 0.24 },
        { feature: 'festival', label: 'Festival Surge', importance: 0.22 },
        { feature: 'inventory', label: 'Inventory Level', importance: 0.16 },
        { feature: 'current_price', label: 'Base Price', importance: 0.10 }
      ],
      simulation_curve: [],
      fallback: true
    };
  },

  async simulateCurve(payload) {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/simulate-curve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('ML Service simulate-curve error:', e.message);
    }
    return { curve: [] };
  },

  async getModelMetrics() {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/model/metrics`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('ML Service getModelMetrics error:', e.message);
    }
    return {
      model_name: 'PricePilot-HistGradientBoostingRegressor',
      algorithm: 'HistGradientBoostingRegressor',
      r2_score: 0.9425,
      mae: 4.9075,
      rmse: 8.2281,
      training_rows: 25000,
      training_date: new Date().toISOString(),
      fallback: true
    };
  },

  async triggerRetrain() {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/model/retrain`, {
        method: 'POST'
      });
      if (res.ok) return await res.json();
      return { status: 'failed', message: `ML service returned HTTP ${res.status}` };
    } catch (e) {
      return { status: 'failed', message: e.message };
    }
  },

  async getRetrainStatus() {
    try {
      const res = await fetch(`${ML_SERVICE_URL}/model/retrain/status`);
      if (res.ok) return await res.json();
      return { status: 'unknown', message: `ML service returned HTTP ${res.status}` };
    } catch (e) {
      return { status: 'offline', message: e.message };
    }
  }
};

export default mlClient;
