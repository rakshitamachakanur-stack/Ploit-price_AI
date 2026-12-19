#!/usr/bin/env python3
"""
PricePilot AI - Realistic Synthetic Dataset Generator
Generates 25,000+ historical product-day records with genuine economic correlations:
- Price elasticity of demand by category
- Competitor cross-price sensitivity
- Weather impact (heatwaves on beverages, rain on umbrellas & footfall)
- Festival and seasonal demand surges (Diwali, Holi, New Year, etc.)
- Inventory scarcity and stockout constraints
- Moving averages and lag features
"""

import os
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

def generate_retail_dataset(num_days=1000, output_raw_path=None, output_processed_path=None):
    if output_raw_path is None:
        output_raw_path = os.path.join(PROJECT_ROOT, "dataset", "raw", "retail_demand_dataset.csv")
    if output_processed_path is None:
        output_processed_path = os.path.join(PROJECT_ROOT, "dataset", "processed", "training_data.csv")

    np.random.seed(42)
    random.seed(42)

    # 25 Realistic Products across 7 Categories
    products = [
        {"id": 101, "name": "Coca-Cola 750ml Bottle", "category": "Beverages", "cost": 25.0, "base_price": 40.0, "base_demand": 65, "elasticity": -1.8, "temp_sens": 1.2, "rain_sens": -0.2},
        {"id": 102, "name": "Amul Butterscotch Ice Cream 700ml", "category": "Beverages", "cost": 85.0, "base_price": 130.0, "base_demand": 30, "elasticity": -2.0, "temp_sens": 1.5, "rain_sens": -0.3},
        {"id": 103, "name": "Kinley Mineral Water 1L", "category": "Beverages", "cost": 12.0, "base_price": 20.0, "base_demand": 95, "elasticity": -1.2, "temp_sens": 1.1, "rain_sens": -0.1},
        {"id": 104, "name": "Tropicana Orange Juice 1L", "category": "Beverages", "cost": 70.0, "base_price": 110.0, "base_demand": 38, "elasticity": -1.6, "temp_sens": 1.0, "rain_sens": -0.1},
        {"id": 105, "name": "Red Bull Energy Drink 250ml", "category": "Beverages", "cost": 85.0, "base_price": 125.0, "base_demand": 28, "elasticity": -1.4, "temp_sens": 0.5, "rain_sens": 0.0},
        
        {"id": 106, "name": "Aashirvaad Superior Atta 5kg", "category": "Groceries", "cost": 210.0, "base_price": 280.0, "base_demand": 45, "elasticity": -0.8, "temp_sens": 0.0, "rain_sens": 0.1},
        {"id": 107, "name": "Tata Salt Vacuum Evaporated 1kg", "category": "Groceries", "cost": 18.0, "base_price": 28.0, "base_demand": 70, "elasticity": -0.4, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 108, "name": "Fortune Sunflower Oil 1L", "category": "Groceries", "cost": 105.0, "base_price": 145.0, "base_demand": 50, "elasticity": -0.9, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 109, "name": "India Gate Basmati Rice 5kg", "category": "Groceries", "cost": 380.0, "base_price": 520.0, "base_demand": 25, "elasticity": -1.0, "temp_sens": 0.0, "rain_sens": 0.1},
        {"id": 110, "name": "Tata Tea Premium 500g", "category": "Groceries", "cost": 160.0, "base_price": 230.0, "base_demand": 42, "elasticity": -0.7, "temp_sens": -0.4, "rain_sens": 0.4},
        
        {"id": 111, "name": "boAt BassHeads 100 Earphones", "category": "Electronics", "cost": 240.0, "base_price": 399.0, "base_demand": 22, "elasticity": -1.7, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 112, "name": "Mi 10000mAh Power Bank 3i", "category": "Electronics", "cost": 650.0, "base_price": 999.0, "base_demand": 14, "elasticity": -1.9, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 113, "name": "SanDisk 64GB MicroSD Card", "category": "Electronics", "cost": 320.0, "base_price": 549.0, "base_demand": 18, "elasticity": -1.6, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 114, "name": "Zebronics Wireless Optical Mouse", "category": "Electronics", "cost": 140.0, "base_price": 249.0, "base_demand": 20, "elasticity": -1.5, "temp_sens": 0.0, "rain_sens": 0.0},
        
        {"id": 115, "name": "Monsoon Windproof Automatic Umbrella", "category": "Household", "cost": 175.0, "base_price": 299.0, "base_demand": 15, "elasticity": -1.1, "temp_sens": -0.2, "rain_sens": 3.5},
        {"id": 116, "name": "Vim Dishwash Gel 750ml", "category": "Household", "cost": 110.0, "base_price": 165.0, "base_demand": 35, "elasticity": -0.9, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 117, "name": "Surf Excel Easy Wash Detergent 1kg", "category": "Household", "cost": 95.0, "base_price": 140.0, "base_demand": 48, "elasticity": -0.8, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 118, "name": "Good Knight Liquid Vaporizer Refill", "category": "Household", "cost": 55.0, "base_price": 85.0, "base_demand": 55, "elasticity": -0.7, "temp_sens": 0.2, "rain_sens": 0.8},
        
        {"id": 119, "name": "Kurkure Masala Munch 90g", "category": "Snacks", "cost": 14.0, "base_price": 20.0, "base_demand": 110, "elasticity": -1.5, "temp_sens": 0.1, "rain_sens": 0.3},
        {"id": 120, "name": "Lays Magic Masala 50g", "category": "Snacks", "cost": 14.0, "base_price": 20.0, "base_demand": 95, "elasticity": -1.6, "temp_sens": 0.0, "rain_sens": 0.2},
        {"id": 121, "name": "Haldiram Aloo Bhujia 400g", "category": "Snacks", "cost": 85.0, "base_price": 125.0, "base_demand": 40, "elasticity": -1.3, "temp_sens": 0.0, "rain_sens": 0.2},
        {"id": 122, "name": "Cadbury Dairy Milk Silk 150g", "category": "Snacks", "cost": 115.0, "base_price": 175.0, "base_demand": 32, "elasticity": -1.8, "temp_sens": -0.3, "rain_sens": 0.0},
        
        {"id": 123, "name": "Dettol Soap 125g Pack of 3", "category": "Personal Care", "cost": 110.0, "base_price": 160.0, "base_demand": 42, "elasticity": -0.8, "temp_sens": 0.3, "rain_sens": 0.0},
        {"id": 124, "name": "Colgate Total Toothpaste 150g", "category": "Personal Care", "cost": 90.0, "base_price": 135.0, "base_demand": 46, "elasticity": -0.6, "temp_sens": 0.0, "rain_sens": 0.0},
        {"id": 125, "name": "Head & Shoulders Menthol Shampoo 340ml", "category": "Personal Care", "cost": 210.0, "base_price": 320.0, "base_demand": 24, "elasticity": -1.2, "temp_sens": 0.4, "rain_sens": 0.0}
    ]

    start_date = datetime(2025, 5, 1)
    dates = [start_date + timedelta(days=i) for i in range(num_days)]

    # Major Indian festivals and dates (month, day)
    festival_calendar = {
        (8, 15): ("Independence Day", 1.25),
        (9, 7): ("Ganesh Chaturthi", 1.35),
        (10, 2): ("Gandhi Jayanti", 1.15),
        (10, 12): ("Dussehra", 1.40),
        (11, 1): ("Diwali", 1.60),
        (11, 2): ("Bhai Dooj", 1.30),
        (12, 25): ("Christmas", 1.35),
        (1, 1): ("New Year", 1.45),
        (1, 26): ("Republic Day", 1.20),
        (3, 14): ("Holi", 1.35),
        (3, 31): ("Eid", 1.30),
    }

    records = []

    print(f"Generating realistic dataset for {len(products)} products across {num_days} days ({len(products) * num_days} rows)...")

    # Track product rolling state
    product_history = {p["id"]: [] for p in products}

    for current_date in dates:
        day_of_week = current_date.weekday()
        month = current_date.month
        is_weekend = 1 if day_of_week in [5, 6] else 0

        # Seasonal weather baseline (Bangalore/Mumbai simulation)
        # Hot in Mar-May (32-38°C), Monsoon in Jun-Sep (24-29°C + heavy rain), Cool in Dec-Jan (20-27°C)
        if month in [3, 4, 5]:
            base_temp = 34.0 + np.random.normal(0, 2.5)
            rainfall = max(0.0, np.random.exponential(1.5) - 3.0)
            humidity = np.clip(50 + np.random.normal(0, 8), 30, 80)
        elif month in [6, 7, 8, 9]:
            base_temp = 27.0 + np.random.normal(0, 2.0)
            rainfall = max(0.0, np.random.exponential(18.0) - 4.0)
            humidity = np.clip(82 + np.random.normal(0, 7), 65, 98)
        else:
            base_temp = 26.0 + np.random.normal(0, 2.0)
            rainfall = max(0.0, np.random.exponential(0.8) - 2.5)
            humidity = np.clip(60 + np.random.normal(0, 8), 40, 85)

        temperature = round(float(base_temp), 1)
        rainfall = round(float(rainfall), 1)
        humidity = round(float(humidity), 1)

        # Check Festival
        fest_tuple = (month, current_date.day)
        is_holiday = 0
        festival_name = "None"
        fest_mult = 1.0

        if fest_tuple in festival_calendar:
            festival_name, fest_mult = festival_calendar[fest_tuple]
            is_holiday = 1
        elif is_weekend:
            is_holiday = 1

        for p in products:
            # 1. Price Variation (+- 15% range around base price)
            price_variation_factor = np.random.choice([0.90, 0.95, 1.0, 1.05, 1.10, 1.15], p=[0.1, 0.2, 0.4, 0.15, 0.1, 0.05])
            price = round(p["base_price"] * price_variation_factor, 1)

            # Competitor price variation
            comp_offset = np.random.normal(0, 0.05)
            competitor_price = round(max(p["cost"] * 1.05, p["base_price"] * (1.0 + comp_offset)), 1)

            # Discount
            has_promo = 1 if np.random.rand() < 0.15 else 0
            discount_pct = float(np.random.choice([5.0, 10.0, 15.0])) if has_promo else 0.0

            # 2. Demand Modeling (Log-linear elasticity + weather + cross-competitor + festival + weekend)
            price_ratio = price / p["base_price"]
            elasticity_effect = price_ratio ** p["elasticity"]

            # Competitor Cross-Price Effect
            # If competitor is more expensive, our demand rises
            comp_ratio = competitor_price / price
            comp_cross_effect = (comp_ratio) ** 0.65

            # Weather effect
            # Standardized temperature anomaly from 28°C
            temp_anomaly = (temperature - 28.0) / 10.0
            weather_temp_effect = 1.0 + (p["temp_sens"] * temp_anomaly)

            # Rain effect
            rain_norm = rainfall / 25.0
            weather_rain_effect = 1.0 + (p["rain_sens"] * min(3.0, rain_norm))

            # Weekend & Festival
            weekend_boost = 1.22 if is_weekend else 1.0
            fest_boost = fest_mult if festival_name != "None" else 1.0

            # Discount boost
            discount_boost = 1.0 + (discount_pct / 100.0) * 1.4

            # Baseline calculated demand
            raw_demand = (
                p["base_demand"]
                * elasticity_effect
                * comp_cross_effect
                * weather_temp_effect
                * weather_rain_effect
                * weekend_boost
                * fest_boost
                * discount_boost
            )

            # Add natural noise
            noise = np.random.normal(1.0, 0.08)
            demand = max(3, int(round(raw_demand * noise)))

            # Inventory dynamics
            inventory = int(np.random.choice([15, 35, 70, 120, 200, 300], p=[0.05, 0.15, 0.35, 0.25, 0.15, 0.05]))
            
            # Stockout constraint on actual sales
            quantity_sold = min(demand, inventory)
            revenue = round(quantity_sold * price * (1.0 - discount_pct / 100.0), 2)

            # Lags & moving average from history
            hist = product_history[p["id"]]
            prev_day_sales = hist[-1] if len(hist) >= 1 else p["base_demand"]
            prev_week_sales = hist[-7] if len(hist) >= 7 else p["base_demand"]
            moving_avg_sales = round(float(np.mean(hist[-7:])), 1) if len(hist) >= 1 else float(p["base_demand"])

            hist.append(quantity_sold)
            if len(hist) > 30:
                hist.pop(0)

            records.append({
                "date": current_date.strftime("%Y-%m-%d"),
                "product_id": p["id"],
                "product_name": p["name"],
                "category": p["category"],
                "price": price,
                "cost_price": p["cost"],
                "competitor_price": competitor_price,
                "inventory": inventory,
                "quantity_sold": quantity_sold,
                "revenue": revenue,
                "discount": discount_pct,
                "temperature": temperature,
                "rainfall": rainfall,
                "humidity": humidity,
                "day_of_week": day_of_week,
                "month": month,
                "is_weekend": is_weekend,
                "is_holiday": is_holiday,
                "festival": festival_name,
                "promotion": has_promo,
                "previous_day_sales": prev_day_sales,
                "previous_week_sales": prev_week_sales,
                "moving_average_sales": moving_avg_sales,
                "demand": demand
            })

    df = pd.DataFrame(records)
    
    os.makedirs(os.path.dirname(output_raw_path), exist_ok=True)
    os.makedirs(os.path.dirname(output_processed_path), exist_ok=True)

    df.to_csv(output_raw_path, index=False)
    print(f"[OK] Saved raw dataset with {len(df)} rows to {output_raw_path}")

    # Feature Engineered Processed Dataset for ML
    df_processed = df.copy()
    df_processed["price_to_cost_ratio"] = df_processed["price"] / df_processed["cost_price"]
    df_processed["price_to_comp_ratio"] = df_processed["price"] / df_processed["competitor_price"]
    df_processed["price_diff_comp"] = df_processed["competitor_price"] - df_processed["price"]
    df_processed["stock_to_prev_sales"] = df_processed["inventory"] / (df_processed["previous_day_sales"] + 1e-3)
    df_processed["is_festive"] = (df_processed["festival"] != "None").astype(int)

    df_processed.to_csv(output_processed_path, index=False)
    print(f"[OK] Saved processed feature-engineered dataset with {len(df_processed)} rows to {output_processed_path}")

    return df

if __name__ == "__main__":
    generate_retail_dataset()
