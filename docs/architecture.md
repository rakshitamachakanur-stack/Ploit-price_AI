# PricePilot AI — System Architecture & Data Flow

PricePilot AI is an enterprise-grade AI decision support system designed to automate dynamic pricing for retail merchants.

```
+-----------------------------------------------------------------------+
|                           CLIENT TIER                                 |
|                                                                       |
|   React 18 + TypeScript + Tailwind CSS Frontend (Vite)                |
|   - Real-time Price vs Demand / Profit Simulation Curve               |
|   - Interactive What-If Scenario Sandbox                              |
|   - Live Model Performance & Retraining Command Deck                  |
|   - Seller Approval Workflow (Human-in-the-loop Guardrail)            |
+-----------------------------------^-----------------------------------+
                                    | REST (HTTP/JSON)
                                    v
+-----------------------------------------------------------------------+
|                           BACKEND TIER                                |
|                                                                       |
|   Node.js + Express.js API Gateway (Port 5000)                        |
|   - Helmet Security, CORS, Morgan Logging, Rate Limiting              |
|   - Input Validation & Business Constraint Verification               |
|   - Hybrid PostgreSQL Adapter (Production Pool + Resilient Fallback)  |
+-------------------^-----------------------------------^---------------+
                    |                                   | Internal REST
                    | SQL / Pool                        | (Port 8000)
                    v                                   v
+-----------------------------+     +-----------------------------------+
|        DATABASE TIER        |     |              ML TIER              |
|                             |     |                                   |
|   PostgreSQL 15             |     |   Python 3.14 + FastAPI + Uvicorn |
|   - products                |     |   - Scikit-Learn Pipeline         |
|   - sales                   |     |   - HistGradientBoostingRegressor |
|   - competitors             |     |   - Candidate Price Grid Search   |
|   - weather                 |     |   - Price Elasticity Estimation   |
|   - events                  |     |   - Feature Importance Attribution|
|   - predictions             |     |   - Asynchronous Model Retraining |
|   - model_versions          |     |                                   |
+-----------------------------+     +-----------------------------------+
```

---

## Data Flow: Smart Price Recommendation Request

1. **User Action**: The seller clicks *"Analyze AI Price"* or adjusts environmental sliders in the React frontend.
2. **Frontend Dispatch**: React dispatches `POST /api/recommend-price` to the Node.js backend.
3. **Backend Augmentation**:
   - Backend queries PostgreSQL for the product's base cost, supplier price, and minimum/maximum allowable price boundaries.
   - It fetches current competitor prices for nearby shops (Shop A, Shop B, Shop C).
4. **ML Inference Call**:
   - Backend sends feature payload to the FastAPI ML service (`POST /recommend-price`).
5. **Candidate Grid Evaluation**:
   - FastAPI generates 15 candidate price points in the range \([P_{\text{curr}} \times 0.80, P_{\text{curr}} \times 1.25]\).
   - The trained **HistGradientBoostingRegressor** predicts expected demand \(\hat{D}(P)\) at each candidate price.
   - Revenue and profit curves are evaluated under the seller's active shelf inventory constraints.
   - Optimal price is chosen based on the business objective (*Max Profit*, *Max Revenue*, or *Balanced*).
   - Point elasticity \(\epsilon = \frac{\Delta Q / Q}{\Delta P / P}\) is calculated.
   - Feature attribution weights are extracted and synthesized into a plain-language explanation.
6. **Persistence**:
   - The backend records the recommendation into the `predictions` table in PostgreSQL.
7. **Client Rendering**:
   - The frontend renders the hero recommendation card, factor weights, and interactive simulation curve.
8. **Human Approval**:
   - The system **never changes the price automatically**. The merchant reviews the rationale and clicks *"Approve Price"*, committing the updated price to the catalog.
