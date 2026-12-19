import { Router } from 'express';
import { productController } from '../controllers/productController.js';
import { predictionController } from '../controllers/predictionController.js';
import { dashboardController } from '../controllers/dashboardController.js';
import { modelController } from '../controllers/modelController.js';
import { authController } from '../controllers/authController.js';
import mlClient from '../services/mlClient.js';

const router = Router();

// Auth Routes
router.post('/auth/login', authController.login);
router.post('/auth/register', authController.register);
router.get('/auth/me', authController.getProfile);

// Health
router.get('/health', async (req, res) => {
  const mlHealth = await mlClient.checkHealth();
  res.json({
    status: 'healthy',
    backend: 'PricePilot Node.js API',
    ml_service: mlHealth,
    timestamp: new Date().toISOString()
  });
});

// Products
router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProductById);
router.post('/products', productController.createProduct);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);
router.get('/products/:id/competitors', productController.getProductCompetitors);

// Predictions & Optimizations
router.post('/recommend-price', predictionController.recommendPrice);
router.post('/predict-demand', predictionController.predictDemand);
router.post('/simulate-price', predictionController.simulatePrice);
router.post('/what-if', predictionController.whatIfSimulator);
router.get('/predictions', predictionController.getPredictions);

// Dashboard
router.get('/dashboard', dashboardController.getDashboardData);

// ML Model Management
router.get('/model/metrics', modelController.getMetrics);
router.post('/model/retrain', modelController.triggerRetrain);
router.get('/model/retrain/status', modelController.getRetrainStatus);

export default router;
