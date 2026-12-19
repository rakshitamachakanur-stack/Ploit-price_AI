"""
PricePilot AI - Feature Engineering Module
Transforms raw request inputs into ML-ready feature vectors for inference and simulation.
"""

import pandas as pd
import numpy as np

def build_features_from_dict(data: dict) -> pd.DataFrame:
    """
    Takes an input dictionary representing current product/market state
    and computes all derived economic ratios and features required by the preprocessor.
    """
    price = float(data.get("price", data.get("current_price", 40.0)))
    cost_price = float(data.get("cost_price", data.get("base_cost", 25.0)))
    competitor_price = float(data.get("competitor_price", price))
    inventory = int(data.get("inventory", 100))
    previous_day_sales = float(data.get("previous_day_sales", 50.0))
    previous_week_sales = float(data.get("previous_week_sales", previous_day_sales))
    moving_avg_sales = float(data.get("moving_average_sales", previous_day_sales))

    discount = float(data.get("discount", 0.0))
    temperature = float(data.get("temperature", 30.0))
    rainfall = float(data.get("rainfall", 0.0))
    humidity = float(data.get("humidity", 60.0))

    day_of_week = int(data.get("day_of_week", 2)) # Default Wednesday
    month = int(data.get("month", 10))            # Default October
    is_weekend = int(data.get("is_weekend", 1 if day_of_week in [5, 6] else 0))
    festival = str(data.get("festival", "None"))
    is_holiday = int(data.get("is_holiday", 1 if (is_weekend or festival != "None") else 0))
    promotion = int(data.get("promotion", 1 if discount > 0 else 0))
    category = str(data.get("category", "Beverages"))

    # Engineered Ratios
    price_to_cost_ratio = price / max(1.0, cost_price)
    price_to_comp_ratio = price / max(1.0, competitor_price)
    price_diff_comp = competitor_price - price
    stock_to_prev_sales = inventory / max(1.0, previous_day_sales)

    row = {
        "category": category,
        "festival": festival,
        "is_weekend": is_weekend,
        "is_holiday": is_holiday,
        "promotion": promotion,
        "price": price,
        "cost_price": cost_price,
        "competitor_price": competitor_price,
        "inventory": inventory,
        "discount": discount,
        "temperature": temperature,
        "rainfall": rainfall,
        "humidity": humidity,
        "day_of_week": day_of_week,
        "month": month,
        "previous_day_sales": previous_day_sales,
        "previous_week_sales": previous_week_sales,
        "moving_average_sales": moving_avg_sales,
        "price_to_cost_ratio": price_to_cost_ratio,
        "price_to_comp_ratio": price_to_comp_ratio,
        "price_diff_comp": price_diff_comp,
        "stock_to_prev_sales": stock_to_prev_sales
    }

    return pd.DataFrame([row])
