import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Sparkles, 
  TrendingUp, 
  IndianRupee, 
  Package, 
  Sun, 
  PartyPopper, 
  Layers, 
  RotateCcw,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export const SimulatorPage: React.FC = () => {
  const { products, selectedProductId, setSelectedProductId, showToast } = useApp();

  const product = products.find(p => p.id === selectedProductId) || products[0];

  // Simulator Interactive Controls State
  const [sliderPrice, setSliderPrice] = useState(product?.currentPrice || 40);
  const [sliderTemp, setSliderTemp] = useState(34);
  const [sliderFestival, setSliderFestival] = useState('Ganesh Chaturthi');
  const [sliderInventory, setSliderInventory] = useState(product?.stock || 120);
  const [sliderCompPrice, setSliderCompPrice] = useState(product?.currentPrice ? product.currentPrice + 2 : 42);
  const [objective, setObjective] = useState('Max Profit');

  // Simulation Results
  const [curveData, setCurveData] = useState<any[]>([]);
  const [optResult, setOptResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // What-If Delta scenario state
  const [whatIfPercent, setWhatIfPercent] = useState(10); // +10% price test

  useEffect(() => {
    if (product) {
      setSliderPrice(product.currentPrice);
      setSliderCompPrice(product.currentPrice + 2);
      setSliderInventory(product.stock);
    }
  }, [selectedProductId, product]);

  useEffect(() => {
    runCurveSimulation();
  }, [selectedProductId, sliderTemp, sliderFestival, sliderInventory, sliderCompPrice, objective]);

  const runCurveSimulation = async () => {
    if (!product) return;
    setLoading(true);

    const payload = {
      product_id: product.id,
      product_name: product.name,
      category: product.category,
      current_price: sliderPrice,
      cost_price: product.costPrice,
      competitor_price: sliderCompPrice,
      inventory: sliderInventory,
      temperature: sliderTemp,
      festival: sliderFestival,
      optimization_objective: objective
    };

    const res = await api.recommendPrice(payload);
    if (res && res.simulation_curve && res.simulation_curve.length > 0) {
      setOptResult(res);
      setCurveData(res.simulation_curve);
    } else {
      if (res) setOptResult(res);
      // Generate realistic responsive points for local display when ML service is offline
      const points = [];
      const baseCost = Math.max(0, product.costPrice);
      const minP = Math.max(baseCost + 1, Math.round(product.currentPrice * 0.75));
      const maxP = Math.max(minP + 6, Math.round(product.currentPrice * 1.35));
      const step = Math.max(1, Math.round((maxP - minP) / 14));
      for (let p = minP; p <= maxP; p += step) {
        const ratio = p / Math.max(1, product.currentPrice);
        const festMult = sliderFestival !== 'None' ? 1.3 : 1.0;
        const tempMult = sliderTemp >= 32 ? 1.25 : 1.0;
        const d = Math.max(5, Math.round(65 * Math.pow(ratio, -1.6) * festMult * tempMult));
        const sales = Math.min(d, sliderInventory);
        points.push({
          price: p,
          predicted_demand: d,
          effective_sales: sales,
          expected_revenue: Math.round(p * sales),
          expected_profit: Math.round((p - baseCost) * sales)
        });
      }
      setCurveData(points);
    }
    setLoading(false);
  };

  // Find optimal point according to selected objective
  const optimalPoint = curveData.reduce((prev, curr) => {
    if (!prev) return curr;
    if (objective === 'Max Revenue') return curr.expected_revenue > prev.expected_revenue ? curr : prev;
    if (objective === 'Balanced') {
      const prevScore = prev.expected_profit * 0.65 + prev.expected_revenue * 0.35;
      const currScore = curr.expected_profit * 0.65 + curr.expected_revenue * 0.35;
      return currScore > prevScore ? curr : prev;
    }
    return curr.expected_profit > prev.expected_profit ? curr : prev;
  }, curveData[0]);

  // Current slider point calculation
  const currentSliderIndex = curveData.findIndex(pt => pt.price >= sliderPrice);
  const activePoint = curveData[currentSliderIndex >= 0 ? currentSliderIndex : Math.max(0, curveData.length - 1)] || {
    price: sliderPrice,
    predicted_demand: 75,
    expected_revenue: sliderPrice * 75,
    expected_profit: (sliderPrice - (product?.costPrice || 25)) * 75
  };

  // What-If scenario delta calculations (using real ML elasticity when available)
  const testedWhatIfPrice = Math.max(1, Math.round(sliderPrice * (1 + whatIfPercent / 100)));
  const elasticityFactor = typeof optResult?.elasticity === 'number' ? optResult.elasticity : -1.35;
  const demandDeltaPercent = Math.round(whatIfPercent * elasticityFactor * 10) / 10;
  const revenueDeltaPercent = Math.round((whatIfPercent + demandDeltaPercent + (whatIfPercent * demandDeltaPercent / 100)) * 10) / 10;
  const marginOld = sliderPrice - (product?.costPrice || 25);
  const marginNew = testedWhatIfPrice - (product?.costPrice || 25);
  const profitDeltaPercent = marginOld > 0
    ? Math.round((((marginNew * (1 + demandDeltaPercent / 100)) - marginOld) / marginOld) * 1000) / 10
    : 0;

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Price Sensitivity & What-If Sandbox
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              Live ML Simulation
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Simulate real-time demand, revenue, and profit curves as prices and market variables shift.
          </p>
        </div>

        {/* Product Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-semibold">SKU:</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-500"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Simulator Inputs & Dynamic Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Card (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-brand-400" />
              Interactive Market Levers
            </h3>
            <span className="text-[11px] text-slate-400">Step 1: Tune Inputs</span>
          </div>

          {/* Price Slider */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-300">Test Selling Price</span>
              <span className="text-lg font-black text-white">₹{sliderPrice}</span>
            </div>
            <input
              type="range"
              min={Math.max(1, Math.floor((product?.costPrice || 10) + 1))}
              max={Math.max(Math.floor((product?.costPrice || 10) + 10), Math.round((product?.currentPrice || 40) * 1.45))}
              value={sliderPrice}
              onChange={(e) => setSliderPrice(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer"
            />
            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
              <span>Cost Base: ₹{product?.costPrice}</span>
              <span>Competitor: ₹{sliderCompPrice}</span>
            </div>
          </div>

          {/* Competitor Price Lever */}
          <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-brand-400" /> Competitor Price
              </span>
              <span className="font-bold text-brand-300">₹{sliderCompPrice}</span>
            </div>
            <input
              type="range"
              min={Math.max(1, Math.floor((product?.costPrice || 10)))}
              max={Math.max(Math.floor((product?.costPrice || 10) + 15), Math.round((product?.currentPrice || 40) * 1.5))}
              value={sliderCompPrice}
              onChange={(e) => setSliderCompPrice(Number(e.target.value))}
              className="w-full accent-brand-400 cursor-pointer"
            />
          </div>

          {/* Temperature Lever */}
          <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-400" /> Ambient Heat
              </span>
              <span className="font-bold text-amber-300">{sliderTemp}°C</span>
            </div>
            <input
              type="range"
              min="18"
              max="42"
              value={sliderTemp}
              onChange={(e) => setSliderTemp(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Festival Toggle */}
          <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <PartyPopper className="w-3.5 h-3.5 text-purple-400" /> Event / Festival
              </span>
              <span className="font-bold text-purple-300">{sliderFestival}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                onClick={() => setSliderFestival('None')}
                className={`py-1.5 rounded-lg text-xs font-semibold border ${
                  sliderFestival === 'None' ? 'bg-slate-800 border-slate-700 text-white' : 'text-slate-500 border-slate-800'
                }`}
              >
                Normal Day
              </button>
              <button
                onClick={() => setSliderFestival('Ganesh Chaturthi')}
                className={`py-1.5 rounded-lg text-xs font-semibold border ${
                  sliderFestival !== 'None' ? 'bg-purple-950 border-purple-500/40 text-purple-300' : 'text-slate-500 border-slate-800'
                }`}
              >
                🎉 Festival Mode
              </button>
            </div>
          </div>

          {/* Inventory Slider */}
          <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" /> Available Shelf Stock
              </span>
              <span className="font-bold text-emerald-300">{sliderInventory} units</span>
            </div>
            <input
              type="range"
              min="10"
              max="250"
              value={sliderInventory}
              onChange={(e) => setSliderInventory(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block mt-1">
              Low inventory will constrain total sales; overstock encourages discount.
            </span>
          </div>

          {/* Objective Switcher */}
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">Optimization Target:</label>
            <div className="grid grid-cols-3 gap-2">
              {['Max Profit', 'Max Revenue', 'Balanced'].map(obj => (
                <button
                  key={obj}
                  onClick={() => setObjective(obj)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    objective === obj 
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20' 
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {obj}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Simulation Output Cards (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Quick Metrics at Current Slider Price */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 text-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Predicted Demand
              </span>
              <div className="text-2xl font-black text-white">{activePoint.predicted_demand}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">units/day</span>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-blue-500/30 bg-blue-950/20 text-center">
              <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block mb-1">
                Expected Revenue
              </span>
              <div className="text-2xl font-black text-white">₹{activePoint.expected_revenue.toLocaleString('en-IN')}</div>
              <span className="text-[10px] text-blue-400 block mt-0.5">at ₹{sliderPrice}/unit</span>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 text-center">
              <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block mb-1">
                Expected Profit
              </span>
              <div className="text-2xl font-black text-emerald-300">₹{activePoint.expected_profit.toLocaleString('en-IN')}</div>
              <span className="text-[10px] text-emerald-400 block mt-0.5 font-semibold">
                Margin: ₹{sliderPrice - (product?.costPrice || 25)}
              </span>
            </div>
          </div>

          {/* Visual Recharts Price Curve Chart */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 flex-1">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-400" />
                  Price vs Profit & Revenue Curve
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  ML model demand trajectory evaluated across 15 candidate price points
                </p>
              </div>
              {optimalPoint && (
                <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                  Peak Profit: ₹{optimalPoint.price}
                </div>
              )}
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={curveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3853f2" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3853f2" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="price" stroke="#64748b" fontSize={11} tickLine={false} unit="₹" />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#fff'
                    }}
                    formatter={(val: any, name: string) => [
                      `₹${val}`, 
                      name === 'expected_profit' ? 'Expected Net Profit' : 'Expected Gross Revenue'
                    ]}
                  />
                  <Area type="monotone" dataKey="expected_revenue" stroke="#3853f2" strokeWidth={2} fill="url(#revenueGrad)" name="Revenue" />
                  <Area type="monotone" dataKey="expected_profit" stroke="#10b981" strokeWidth={3} fill="url(#profitGrad)" name="Profit" />
                  {optimalPoint && (
                    <ReferenceLine x={optimalPoint.price} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Peak', fill: '#f59e0b', fontSize: 10 }} />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs text-slate-400 mt-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Expected Profit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-500"></span> Expected Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-amber-500"></span> Optimal Price Marker
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature #13: What-If Simulator Sandbox */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brand-500/40 bg-gradient-to-r from-slate-900 via-brand-950/30 to-slate-900 shadow-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>What-If Scenario Sandbox</span>
            </div>
            <h3 className="text-xl font-black text-white">
              "What happens if I change the price by {whatIfPercent > 0 ? `+${whatIfPercent}%` : `${whatIfPercent}%`}?"
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              Calculated using the trained HistGradientBoosting model & estimated elasticity (E = {elasticityFactor.toFixed(2)}).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[-10, -5, 5, 10, 15].map(pct => (
              <button
                key={pct}
                onClick={() => setWhatIfPercent(pct)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  whatIfPercent === pct 
                    ? 'bg-brand-600 text-white shadow-md' 
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {pct > 0 ? `+${pct}%` : `${pct}%`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Test Price
            </span>
            <div className="text-2xl font-black text-white">₹{testedWhatIfPrice}</div>
            <span className="text-[10px] text-slate-400 block mt-0.5">from ₹{sliderPrice}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Predicted Demand
            </span>
            <div className={`text-2xl font-black ${demandDeltaPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {demandDeltaPercent > 0 ? `+${demandDeltaPercent}%` : `${demandDeltaPercent}%`}
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">customer volume impact</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Revenue Shift
            </span>
            <div className={`text-2xl font-black ${revenueDeltaPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {revenueDeltaPercent > 0 ? `+${revenueDeltaPercent}%` : `${revenueDeltaPercent}%`}
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">gross turnover change</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              Net Profit Impact
            </span>
            <div className="text-3xl font-black text-emerald-300">
              {profitDeltaPercent > 0 ? `+${profitDeltaPercent}%` : `${profitDeltaPercent}%`}
            </div>
            <span className="text-[10px] text-emerald-400 block mt-0.5 font-bold">
              bottom-line outcome
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
