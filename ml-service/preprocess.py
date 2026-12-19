"""
PricePilot AI - Data Preprocessing & Pipeline Utilities
Handles feature selection, train-test splits, categorical encoding, and feature transformers.
"""

import os
import sys
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

CATEGORICAL_FEATURES = ["category", "festival", "is_weekend", "is_holiday", "promotion"]
NUMERICAL_FEATURES = [
    "price",
    "cost_price",
    "competitor_price",
    "inventory",
    "discount",
    "temperature",
    "rainfall",
    "humidity",
    "day_of_week",
    "month",
    "previous_day_sales",
    "previous_week_sales",
    "moving_average_sales",
    "price_to_cost_ratio",
    "price_to_comp_ratio",
    "price_diff_comp",
    "stock_to_prev_sales"
]

TARGET_COL = "demand"

def get_dataset_path(filepath=None):
    if filepath and os.path.exists(filepath):
        return os.path.abspath(filepath)
    
    candidates = [
        filepath,
        os.path.join(PROJECT_ROOT, "dataset", "processed", "training_data.csv"),
        os.path.join(BASE_DIR, "..", "dataset", "processed", "training_data.csv"),
        os.path.join(BASE_DIR, "dataset", "processed", "training_data.csv"),
        os.path.abspath("dataset/processed/training_data.csv"),
        os.path.abspath("../dataset/processed/training_data.csv"),
        os.path.join(PROJECT_ROOT, "dataset", "raw", "retail_demand_dataset.csv"),
    ]
    for c in candidates:
        if c and os.path.exists(c):
            return os.path.abspath(c)
    
    return os.path.join(PROJECT_ROOT, "dataset", "processed", "training_data.csv")

def load_data(filepath=None):
    actual_path = get_dataset_path(filepath)
    if not os.path.exists(actual_path):
        raise FileNotFoundError(f"Training dataset not found at {actual_path}. Looked in candidate directories relative to {BASE_DIR}.")
    df = pd.read_csv(actual_path)
    return df

def get_preprocessor():
    categorical_transformer = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
    numerical_transformer = StandardScaler()

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numerical_transformer, NUMERICAL_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ],
        remainder="drop"
    )
    return preprocessor

def prepare_train_test_split(df, test_size=0.2, random_state=42):
    X = df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET_COL]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state
    )
    return X_train, X_test, y_train, y_test
