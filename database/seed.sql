-- ==============================================================================
-- PricePilot AI - Seed Data
-- 25+ realistic products across 7 categories with initial competitors and events
-- ==============================================================================

-- Products Seed
INSERT INTO products (id, product_name, category, base_cost, current_price, minimum_price, maximum_price, inventory, initial_inventory, supplier_cost, unit, description) VALUES
(101, 'Coca-Cola 750ml Bottle', 'Beverages', 25.00, 40.00, 32.00, 48.00, 120, 200, 24.00, 'bottle', 'Chilled refreshing sparkling beverage'),
(102, 'Amul Butterscotch Ice Cream 700ml', 'Beverages', 85.00, 130.00, 110.00, 155.00, 24, 80, 82.00, 'tub', 'Creamy dairy dessert with crunchy praline'),
(103, 'Kinley Mineral Water 1L', 'Beverages', 12.00, 20.00, 16.00, 25.00, 190, 300, 11.50, 'bottle', 'Purified drinking water with minerals'),
(104, 'Tropicana Orange Juice 1L', 'Beverages', 70.00, 110.00, 95.00, 130.00, 45, 100, 68.00, 'tetra', '100% real fruit juice, no added sugar'),
(105, 'Red Bull Energy Drink 250ml', 'Beverages', 85.00, 125.00, 115.00, 140.00, 60, 120, 83.00, 'can', 'Caffeinated taurine energy drink'),
(106, 'Aashirvaad Superior MP Sharbati Atta 5kg', 'Groceries', 210.00, 280.00, 250.00, 310.00, 75, 150, 205.00, 'bag', '100% whole wheat flour stone ground'),
(107, 'Tata Salt Vacuum Evaporated 1kg', 'Groceries', 18.00, 28.00, 24.00, 32.00, 220, 300, 17.50, 'pack', 'Iodized edible common salt'),
(108, 'Fortune Sunlite Refined Sunflower Oil 1L', 'Groceries', 105.00, 145.00, 130.00, 165.00, 85, 150, 102.00, 'pouch', 'Light healthy refined cooking oil'),
(109, 'India Gate Basmati Rice Feast 5kg', 'Groceries', 380.00, 520.00, 460.00, 580.00, 40, 90, 370.00, 'bag', 'Aged extra-long grain aromatic rice'),
(110, 'Tata Tea Premium 500g', 'Groceries', 160.00, 230.00, 205.00, 255.00, 90, 140, 155.00, 'pack', 'Desh ki chai blend of CTC & leaves'),
(111, 'boAt BassHeads 100 Wired Earphones', 'Electronics', 240.00, 399.00, 320.00, 499.00, 35, 70, 230.00, 'piece', 'In-ear wired earphones with dynamic bass'),
(112, 'Mi 10000mAh Power Bank 3i', 'Electronics', 650.00, 999.00, 850.00, 1199.00, 22, 50, 630.00, 'piece', 'Fast charging 18W dual output power bank'),
(113, 'SanDisk Ultra 64GB MicroSD Card', 'Electronics', 320.00, 549.00, 450.00, 649.00, 48, 80, 310.00, 'piece', 'Class 10 high speed memory card'),
(114, 'Zebronics Wireless Optical Mouse', 'Electronics', 140.00, 249.00, 199.00, 299.00, 50, 100, 135.00, 'piece', '2.4GHz USB nano receiver ergonomic mouse'),
(115, 'Monsoon Windproof Automatic Umbrella', 'Household', 175.00, 299.00, 249.00, 399.00, 18, 100, 170.00, 'piece', '3-fold heavy duty steel rib umbrella'),
(116, 'Vim Lemon Dishwash Gel 750ml', 'Household', 110.00, 165.00, 145.00, 185.00, 65, 120, 105.00, 'bottle', 'Concentrated degreaser dishwashing liquid'),
(117, 'Surf Excel Easy Wash Detergent 1kg', 'Household', 95.00, 140.00, 125.00, 155.00, 110, 180, 92.00, 'pack', 'Stain removal laundry powder'),
(118, 'Good Knight Gold Flash Liquid Vaporizer Refill', 'Household', 55.00, 85.00, 75.00, 95.00, 130, 200, 52.00, 'pack', 'Mosquito repellent dual mode liquid refill'),
(119, 'Kurkure Masala Munch 90g', 'Snacks', 14.00, 20.00, 18.00, 22.00, 220, 300, 13.50, 'pack', 'Spicy crunchy puff corn snack'),
(120, 'Lays India Magic Masala 50g', 'Snacks', 14.00, 20.00, 18.00, 22.00, 180, 250, 13.50, 'pack', 'Ridged potato chips with spicy Indian herbs'),
(121, 'Haldiram Aloo Bhujia 400g', 'Snacks', 85.00, 125.00, 110.00, 140.00, 95, 160, 82.00, 'pack', 'Crispy spiced potato gram flour sev'),
(122, 'Cadbury Dairy Milk Silk 150g', 'Snacks', 115.00, 175.00, 155.00, 190.00, 42, 100, 110.00, 'bar', 'Smooth melting chocolate confection'),
(123, 'Dettol Original Germ Protection Soap 125g (Pack of 3)', 'Personal Care', 110.00, 160.00, 140.00, 175.00, 70, 120, 105.00, 'pack', 'Antibacterial hygienic bathing bar'),
(124, 'Colgate Total Advanced Toothpaste 150g', 'Personal Care', 90.00, 135.00, 120.00, 150.00, 85, 140, 86.00, 'tube', '12-hour antibacterial whole mouth protection'),
(125, 'Head & Shoulders Cool Menthol Shampoo 340ml', 'Personal Care', 210.00, 320.00, 280.00, 350.00, 38, 70, 205.00, 'bottle', 'Anti-dandruff refreshing scalp formula');

-- Competitors Seed
INSERT INTO competitors (product_id, competitor_name, competitor_price, distance_meters, rating) VALUES
(101, 'Shop A (QuickMart)', 42.00, 150, 4.5),
(101, 'Shop B (SuperBazaar)', 39.00, 380, 4.2),
(101, 'Shop C (Corner Kirana)', 41.00, 520, 4.6),
(102, 'Shop A (QuickMart)', 135.00, 150, 4.5),
(102, 'Shop B (SuperBazaar)', 125.00, 380, 4.2),
(102, 'Shop C (Corner Kirana)', 132.00, 520, 4.6),
(103, 'Shop A (QuickMart)', 20.00, 150, 4.5),
(103, 'Shop B (SuperBazaar)', 19.00, 380, 4.2),
(103, 'Shop C (Corner Kirana)', 20.00, 520, 4.6),
(115, 'Shop A (QuickMart)', 320.00, 150, 4.5),
(115, 'Shop B (SuperBazaar)', 285.00, 380, 4.2),
(115, 'Shop C (Corner Kirana)', 310.00, 520, 4.6),
(119, 'Shop A (QuickMart)', 20.00, 150, 4.5),
(119, 'Shop B (SuperBazaar)', 19.00, 380, 4.2),
(119, 'Shop C (Corner Kirana)', 20.00, 520, 4.6),
(111, 'Electronics Hub', 420.00, 600, 4.4),
(111, 'Digital Express', 380.00, 800, 4.1);

-- Events / Festivals Seed
INSERT INTO events (event_name, event_type, start_date, end_date, demand_multiplier) VALUES
('Ganesh Chaturthi Festive Rush', 'Festival', '2026-09-05', '2026-09-15', 1.35),
('Diwali Mega Shopping Festival', 'Festival', '2026-10-25', '2026-11-04', 1.55),
('Christmas & New Year Fiesta', 'Holiday', '2026-12-24', '2027-01-02', 1.40),
('Republic Day Big Sale', 'National', '2026-01-24', '2026-01-27', 1.25),
('Holi Celebration Rush', 'Festival', '2026-03-20', '2026-03-26', 1.30),
('Monsoon Early Storm Season', 'Weather Event', '2026-06-15', '2026-07-15', 1.20);

-- Initial Weather Seed
INSERT INTO weather (date, temperature, rainfall, humidity, weather_condition) VALUES
('2026-10-10', 34.0, 0.0, 55.0, 'Hot & Sunny'),
('2026-10-11', 33.5, 0.0, 58.0, 'Sunny'),
('2026-10-12', 29.0, 15.5, 82.0, 'Moderate Rain'),
('2026-10-13', 27.5, 45.0, 90.0, 'Heavy Monsoon Downpour');

-- Initial Predictions Baseline
INSERT INTO predictions (product_id, current_price, recommended_price, predicted_demand, expected_revenue, expected_profit, confidence_score, price_change_percent, elasticity, explanation, top_factors) VALUES
(101, 40.00, 43.00, 78.00, 3354.00, 1404.00, 0.8850, 7.50, -1.350,
 'High ambient temperature (34°C) coupled with ongoing festive footfall creates strong willingness to pay. Competitors average ₹40.67, giving headroom to capture ₹43 while maintaining volume.',
 '[{"feature": "temperature", "importance": 0.28}, {"feature": "festival", "importance": 0.24}, {"feature": "competitor_price", "importance": 0.20}, {"feature": "inventory", "importance": 0.16}, {"feature": "current_price", "importance": 0.12}]'::jsonb);

-- Initial Model Version
INSERT INTO model_versions (model_name, model_version, algorithm, mae, rmse, r2_score, training_rows, model_path, is_active, hyperparameters) VALUES
('DemandForecast-Prod', 'v1.0.0', 'GradientBoostingRegressor', 6.84, 9.42, 0.9120, 25000, 'models/best_model.joblib', TRUE,
 '{"n_estimators": 150, "learning_rate": 0.08, "max_depth": 5, "subsample": 0.85}'::jsonb);
