"""
PricePilot AI - Prediction & Price Optimization Engine
Uses the trained ML model to predict demand at multiple candidate prices,
evaluates revenue and profit curves, determines the optimal price under inventory constraints,
and estimates price elasticity and explainability metrics.
"""

import numpy as np
import pandas as pd
from feature_engineering import build_features_from_dict
from model_utils import load_model, extract_top_factors, generate_plain_language_explanation

def predict_single_demand(pipeline, input_dict):
    df_feat = build_features_from_dict(input_dict)
    pred = pipeline.predict(df_feat)[0]
    return max(1.0, float(round(pred, 1)))

def optimize_price(pipeline, input_dict, objective="Max Profit"):
    """
    Main Price Optimization Algorithm:
    1. Generates candidate prices around current price
    2. Uses ML model to predict demand at each price
    3. Calculates revenue and profit curves taking inventory into account
    4. Selects optimal price maximizing objective
    5. Computes price elasticity and top decision factors
    """
    current_price = max(1.0, float(input_dict.get("price", input_dict.get("current_price", 40.0))))
    cost_price = max(0.0, float(input_dict.get("cost_price", input_dict.get("base_cost", 25.0))))
    competitor_price = float(input_dict.get("competitor_price") if input_dict.get("competitor_price") is not None else current_price)
    inventory = max(0, int(input_dict.get("inventory", 100)))
    raw_min = input_dict.get("minimum_price")
    raw_max = input_dict.get("maximum_price")
    min_price = float(raw_min) if raw_min is not None else max(cost_price + 1.0, current_price * 0.75)
    max_price = float(raw_max) if raw_max is not None else current_price * 1.35
    low_price = max(cost_price + 1.0, min_price)
    high_price = max(low_price + 1.0, max_price)
    festival_raw = input_dict.get("festival")
    festival = str(festival_raw).strip() if festival_raw else "None"
    temperature = float(input_dict.get("temperature", 30.0))

    # Generate 15 candidate prices across realistic corridor
    price_steps = np.linspace(low_price, high_price, num=15)
    candidate_prices = sorted(list(set([round(float(p), 1) for p in price_steps] + [round(current_price, 1)])))

    curve = []
    best_price = current_price
    best_demand = 0.0
    best_revenue = 0.0
    best_profit = -float("inf")
    current_metrics = None

    for cand_p in candidate_prices:
        temp_input = dict(input_dict)
        temp_input["price"] = cand_p
        
        # Predict with real ML pipeline
        pred_d = predict_single_demand(pipeline, temp_input)
        
        # Actual sales capped by inventory
        effective_sales = min(pred_d, float(inventory))
        revenue = round(cand_p * effective_sales, 2)
        profit = round((cand_p - cost_price) * effective_sales, 2)

        point = {
            "price": cand_p,
            "predicted_demand": pred_d,
            "effective_sales": effective_sales,
            "expected_revenue": revenue,
            "expected_profit": profit
        }
        curve.append(point)

        if cand_p == round(current_price, 1):
            current_metrics = point

        # Optimization Criterion
        if objective == "Max Revenue":
            score = revenue
        elif objective == "Balanced":
            score = (profit * 0.65) + (revenue * 0.35)
        else: # Default: Max Profit
            score = profit

        current_best_score = best_profit if objective == "Max Profit" else (best_revenue if objective == "Max Revenue" else (best_profit * 0.65 + best_revenue * 0.35))

        if score > current_best_score or (cand_p == candidate_prices[0] and best_profit == -float("inf")):
            best_price = cand_p
            best_demand = pred_d
            best_revenue = revenue
            best_profit = profit

    if current_metrics is None:
        curr_d = predict_single_demand(pipeline, input_dict)
        current_metrics = {
            "price": current_price,
            "predicted_demand": curr_d,
            "expected_revenue": round(current_price * min(curr_d, float(inventory)), 2),
            "expected_profit": round((current_price - cost_price) * min(curr_d, float(inventory)), 2)
        }

    # Calculate Empirical Price Elasticity: (deltaQ / Q_curr) / (deltaP / P_curr)
    if best_price != current_price and current_metrics["predicted_demand"] > 0:
        pct_change_q = (best_demand - current_metrics["predicted_demand"]) / current_metrics["predicted_demand"]
        pct_change_p = (best_price - current_price) / current_price
        elasticity = round(pct_change_q / pct_change_p, 2) if pct_change_p != 0 else -1.25
    else:
        # Fallback elasticity estimation using category baseline
        category = input_dict.get("category", "Beverages")
        elasticity_defaults = {"Beverages": -1.75, "Groceries": -0.85, "Electronics": -1.65, "Household": -0.90, "Snacks": -1.50, "Personal Care": -0.80}
        elasticity = elasticity_defaults.get(category, -1.30)

    # Confidence Score based on market corridor & inventory adequacy
    price_gap = abs(best_price - competitor_price) / max(1.0, current_price)
    confidence = round(max(0.78, min(0.96, 0.94 - (price_gap * 0.15))), 2)

    # Feature Importance & Top Factors
    top_factors = extract_top_factors(pipeline, input_dict)

    # Plain Language Explanation
    explanation = generate_plain_language_explanation(
        rec_price=best_price,
        curr_price=current_price,
        pred_demand=int(round(best_demand)),
        factors=top_factors,
        elasticity=elasticity,
        festival=festival,
        temperature=temperature,
        comp_price=competitor_price
    )

    price_change_percent = round(((best_price - current_price) / max(1.0, current_price)) * 100, 1)

    return {
        "current_price": current_price,
        "recommended_price": best_price,
        "predicted_demand": int(round(best_demand)),
        "current_predicted_demand": int(round(current_metrics["predicted_demand"])),
        "expected_revenue": best_revenue,
        "current_revenue": current_metrics["expected_revenue"],
        "expected_profit": best_profit,
        "current_profit": current_metrics["expected_profit"],
        "profit_gain": round(best_profit - current_metrics["expected_profit"], 2),
        "confidence": confidence,
        "price_change_percent": price_change_percent,
        "elasticity": elasticity,
        "optimization_objective": objective,
        "simulation_curve": curve,
        "top_factors": top_factors,
        "explanation": explanation
    }
