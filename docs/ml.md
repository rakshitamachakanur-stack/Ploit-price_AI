# PricePilot AI — Machine Learning Methodology & Economic Formulation

PricePilot AI does not predict price blindly; instead, it uses a supervised learning model to predict **demand as a function of price and context**, and then performs constrained mathematical optimization to find the revenue- or profit-maximizing price.

---

## 1. Mathematical Formulation

### A. Demand Function Estimation
Let \(\mathbf{x}\) represent the context vector (category, ambient temperature, rainfall, festival, day of week, inventory, competitor prices).
Our machine learning model estimates the demand function:
$$\hat{D} = f(P, \mathbf{x})$$

Where \(P\) is the candidate selling price.

### B. Price Elasticity of Demand (\(E_d\))
Price elasticity measures the sensitivity of quantity demanded to a change in price:
$$E_d = \frac{\% \Delta Q}{\% \Delta P} = \frac{\hat{D}(P_{\text{rec}}) - \hat{D}(P_{\text{curr}})}{\hat{D}(P_{\text{curr}})} \times \frac{P_{\text{curr}}}{P_{\text{rec}} - P_{\text{curr}}}$$

- **\(|E_d| > 1\)**: Elastic demand (a 1% price increase reduces demand by more than 1%).
- **\(|E_d| < 1\)**: Inelastic demand (demand is resilient to price increases, e.g., essential staples or emergency goods like umbrellas during downpours).

### C. Constrained Profit Optimization
Given base purchase cost \(C\) and on-hand inventory \(I\), the effective quantity sold is:
$$Q_{\text{sold}}(P) = \min(\hat{D}(P, \mathbf{x}), I)$$

The optimization objective maximizes expected daily profit \(\Pi(P)\):
$$\max_{P} \Pi(P) = (P - C) \times Q_{\text{sold}}(P)$$
Subject to:
$$P_{\min} \le P \le P_{\max}$$

---

## 2. Model Training & Comparison Results

Evaluated on 25,000 historical records with an 80/20 train/test split:

| Algorithm | Mean Absolute Error (MAE) | Root Mean Squared Error (RMSE) | \(R^2\) Score |
| :--- | :---: | :---: | :---: |
| **Linear Regression** | 10.17 | 16.64 | 0.7647 |
| **Ridge Regression** | 10.17 | 16.64 | 0.7647 |
| **Random Forest Regressor** | 5.96 | 10.50 | 0.9063 |
| **Gradient Boosting Regressor** | 5.29 | 8.77 | 0.9347 |
| **HistGradientBoostingRegressor** *(Selected)* | **4.91** | **8.23** | **0.9425** |

The **HistGradientBoostingRegressor** achieved the highest \(R^2\) score of **0.9425**, accurately capturing non-linear interactions between weather spikes, competitor price differentials, and category demand elasticity.
