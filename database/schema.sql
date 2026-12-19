-- ==============================================================================
-- PricePilot AI - PostgreSQL Database Schema
-- Production Schema for Dynamic Price Detection & Recommendation System
-- ==============================================================================

-- Drop tables if existing (in reverse dependency order)
DROP TABLE IF EXISTS predictions CASCADE;
DROP TABLE IF EXISTS model_versions CASCADE;
DROP TABLE IF EXISTS competitors CASCADE;
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS weather CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS products CASCADE;

-- 1. PRODUCTS TABLE
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    base_cost NUMERIC(10, 2) NOT NULL,
    current_price NUMERIC(10, 2) NOT NULL,
    minimum_price NUMERIC(10, 2) NOT NULL,
    maximum_price NUMERIC(10, 2) NOT NULL,
    inventory INT NOT NULL DEFAULT 0,
    initial_inventory INT NOT NULL DEFAULT 100,
    supplier_cost NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'unit',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_category ON products(category);

-- 2. SALES TABLE
CREATE TABLE sales (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    quantity_sold INT NOT NULL,
    selling_price NUMERIC(10, 2) NOT NULL,
    revenue NUMERIC(12, 2) NOT NULL,
    discount NUMERIC(5, 2) DEFAULT 0.0,
    customer_count INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sales_product_date ON sales(product_id, date);
CREATE INDEX idx_sales_date ON sales(date);

-- 3. COMPETITORS TABLE
CREATE TABLE competitors (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    competitor_name VARCHAR(255) NOT NULL,
    competitor_price NUMERIC(10, 2) NOT NULL,
    distance_meters INT DEFAULT 200,
    rating NUMERIC(3, 1) DEFAULT 4.5,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_competitors_product ON competitors(product_id);

-- 4. WEATHER TABLE
CREATE TABLE weather (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    temperature NUMERIC(5, 2) NOT NULL,
    rainfall NUMERIC(5, 2) NOT NULL DEFAULT 0.0,
    humidity NUMERIC(5, 2) NOT NULL DEFAULT 60.0,
    weather_condition VARCHAR(100) NOT NULL DEFAULT 'Clear'
);

CREATE INDEX idx_weather_date ON weather(date);

-- 5. EVENTS TABLE
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    event_name VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    demand_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_dates ON events(start_date, end_date);

-- 6. PREDICTIONS TABLE
CREATE TABLE predictions (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    current_price NUMERIC(10, 2) NOT NULL,
    recommended_price NUMERIC(10, 2) NOT NULL,
    predicted_demand NUMERIC(10, 2) NOT NULL,
    expected_revenue NUMERIC(12, 2) NOT NULL,
    expected_profit NUMERIC(12, 2) NOT NULL,
    confidence_score NUMERIC(5, 4) NOT NULL,
    price_change_percent NUMERIC(6, 2) NOT NULL,
    elasticity NUMERIC(6, 3),
    optimization_objective VARCHAR(50) DEFAULT 'Max Profit',
    explanation TEXT,
    top_factors JSONB,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_predictions_product ON predictions(product_id);
CREATE INDEX idx_predictions_created_at ON predictions(created_at);

-- 7. MODEL VERSIONS TABLE
CREATE TABLE model_versions (
    id SERIAL PRIMARY KEY,
    model_name VARCHAR(255) NOT NULL,
    model_version VARCHAR(50) NOT NULL,
    algorithm VARCHAR(100) NOT NULL,
    training_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    mae NUMERIC(8, 4) NOT NULL,
    rmse NUMERIC(8, 4) NOT NULL,
    r2_score NUMERIC(6, 4) NOT NULL,
    training_rows INT NOT NULL,
    model_path VARCHAR(500) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    hyperparameters JSONB
);

CREATE INDEX idx_model_versions_active ON model_versions(is_active);
