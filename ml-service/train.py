#!/usr/bin/env python3
"""
PricePilot AI - Model Training Pipeline
Compares Linear Regression, Random Forest, Gradient Boosting, and HistGradientBoosting.
Evaluates using MAE, RMSE, and R2 score.
Automatically selects and persists the best performing model.
"""

import os
import sys
import json
from datetime import datetime
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, HistGradientBoostingRegressor

from preprocess import load_data, get_preprocessor, prepare_train_test_split, get_dataset_path
from evaluate import evaluate_model
from model_utils import save_model, get_model_dir

def train_and_select_best_model(data_path=None, models_dir=None):
    actual_data_path = get_dataset_path(data_path)
    actual_models_dir = get_model_dir(models_dir)

    print("[*] Starting PricePilot AI Model Training Pipeline...")
    print(f"[*] Loading training dataset from {actual_data_path}...")

    df = load_data(actual_data_path)
    print(f"[*] Loaded {len(df)} historical transaction records across {df['product_name'].nunique()} SKUs.")

    X_train, X_test, y_train, y_test = prepare_train_test_split(df)
    preprocessor = get_preprocessor()

    # Candidate Models
    candidate_algorithms = {
        "LinearRegression": LinearRegression(),
        "RidgeRegression": Ridge(alpha=1.0),
        "RandomForestRegressor": RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1),
        "GradientBoostingRegressor": GradientBoostingRegressor(n_estimators=120, learning_rate=0.08, max_depth=5, random_state=42),
        "HistGradientBoostingRegressor": HistGradientBoostingRegressor(max_iter=150, learning_rate=0.08, max_depth=6, random_state=42)
    }

    results = {}
    fitted_pipelines = {}

    print("\n" + "="*70)
    print(f"{'ALGORITHM':<30} | {'MAE':<10} | {'RMSE':<10} | {'R2 SCORE':<10}")
    print("="*70)

    best_algo_name = None
    best_r2 = -float("inf")

    for name, regressor in candidate_algorithms.items():
        pipe = Pipeline([
            ("preprocessor", preprocessor),
            ("regressor", regressor)
        ])

        pipe.fit(X_train, y_train)
        metrics = evaluate_model(pipe, X_test, y_test)
        results[name] = metrics
        fitted_pipelines[name] = pipe

        print(f"{name:<30} | {metrics['mae']:<10.4f} | {metrics['rmse']:<10.4f} | {metrics['r2_score']:<10.4f}")

        if metrics["r2_score"] > best_r2:
            best_r2 = metrics["r2_score"]
            best_algo_name = name

    print("="*70)
    print(f"[+] BEST PERFORMING MODEL: {best_algo_name} (R2 = {best_r2:.4f})")

    best_pipeline = fitted_pipelines[best_algo_name]
    best_metrics = results[best_algo_name]

    metadata = {
        "model_name": f"PricePilot-{best_algo_name}",
        "algorithm": best_algo_name,
        "model_version": "v1.0.0",
        "training_date": datetime.now().isoformat(),
        "training_rows": len(df),
        "r2_score": best_metrics["r2_score"],
        "mae": best_metrics["mae"],
        "rmse": best_metrics["rmse"],
        "all_model_evaluations": results,
        "features": list(X_train.columns),
        "num_products": int(df["product_id"].nunique()),
        "categories": list(df["category"].unique())
    }

    model_path, meta_path = save_model(best_pipeline, metadata, model_dir=actual_models_dir)
    print(f"[OK] Model successfully saved to {model_path}")
    print(f"[OK] Metadata saved to {meta_path}\n")

    return metadata

if __name__ == "__main__":
    train_and_select_best_model()
