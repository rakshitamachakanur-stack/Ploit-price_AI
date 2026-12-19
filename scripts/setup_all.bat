@echo off
echo ==============================================================================
echo PricePilot AI - Full System Setup & Model Training
echo ==============================================================================

echo [1/4] Installing Python ML dependencies...
pip install -r ml-service\requirements.txt

echo [2/4] Generating 25,000-row realistic training dataset...
python dataset\generate_dataset.py

echo [3/4] Training and comparing candidate ML models (Linear, RF, GBDT, HistGBDT)...
python ml-service\train.py

echo [4/4] Installing Node.js backend & frontend packages...
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

echo ==============================================================================
echo [SUCCESS] PricePilot AI setup completed!
echo To run the full system, execute: scripts\start_all.bat
echo ==============================================================================
pause
