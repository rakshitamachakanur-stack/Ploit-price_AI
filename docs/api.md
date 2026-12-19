# PricePilot AI — REST API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. System Health
* **`GET /health`**
  - Returns backend and ML service status.
  - **Sample Response**:
    ```json
    {
      "status": "healthy",
      "backend": "PricePilot Node.js API",
      "ml_service": {
        "status": "healthy",
        "algorithm": "HistGradientBoostingRegressor",
        "r2_score": 0.9425,
        "version": "v1.0.0"
      }
    }
    ```

---

## 2. Products
* **`GET /products`**
  - Returns list of catalog items with cost, price, and inventory.
* **`GET /products/:id`**
  - Returns product details along with competitor pricing.
* **`POST /products`**
  - Create new product (`product_name`, `category`, `current_price`, `base_cost`, `inventory`).
* **`PUT /products/:id`**
  - Update product details.
* **`DELETE /products/:id`**
  - Delete product from catalog.

---

## 3. Dynamic Price Recommendation
* **`POST /recommend-price`**
  - Evaluates candidate price grid using the ML model to maximize profit or revenue.
  - **Request Body**:
    ```json
    {
      "product_id": 101,
      "current_price": 40.0,
      "competitor_price": 42.0,
      "inventory": 120,
      "temperature": 34.0,
      "festival": "Ganesh Chaturthi",
      "discount": 0.0,
      "optimization_objective": "Max Profit"
    }
    ```
  - **Sample Response**:
    ```json
    {
      "success": true,
      "data": {
        "product_id": 101,
        "current_price": 40.0,
        "recommended_price": 43.0,
        "predicted_demand": 78,
        "expected_revenue": 3354.0,
        "expected_profit": 1404.0,
        "confidence": 0.91,
        "price_change_percent": 7.5,
        "elasticity": -1.35,
        "top_factors": [
          { "feature": "temperature", "label": "Ambient Temperature", "importance": 0.28 },
          { "feature": "festival", "label": "Festival Surge", "importance": 0.24 },
          { "feature": "competitor_price", "label": "Competitor Price Gap", "importance": 0.20 },
          { "feature": "inventory", "label": "Inventory Availability", "importance": 0.16 },
          { "feature": "current_price", "label": "Base Price Elasticity", "importance": 0.12 }
        ],
        "explanation": "Demand is projected to remain strong at 78 units due to elevated daytime heat (34°C) and the active Ganesh Chaturthi festive rush...",
        "prediction_id": 1
      }
    }
    ```

---

## 4. What-If Simulator
* **`POST /what-if`**
  - Compares base scenario against a modified scenario (e.g. Price +10%, festival active, rainy weather).
  - **Sample Response**:
    ```json
    {
      "success": true,
      "data": {
        "impact": {
          "demand_change_percent": -7.4,
          "revenue_change_percent": 2.1,
          "profit_change_percent": 9.8
        }
      }
    }
    ```

---

## 5. Model Metrics & Retraining
* **`GET /model/metrics`**
  - Returns MAE, RMSE, R² score, algorithm, and training rows of the active production model.
* **`POST /model/retrain`**
  - Initiates asynchronous retraining job across candidate models on the latest dataset.
