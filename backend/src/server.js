import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import apiRouter from './routes/api.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' }
});
app.use('/api', limiter);

// Mount API routes
app.use('/api', apiRouter);

// Root Health Ping
app.get('/', (req, res) => {
  res.json({
    name: 'PricePilot AI Backend Service',
    status: 'online',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

// Centralized Error Handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[+] PricePilot AI Backend running on http://localhost:${PORT}`);
  console.log(`[+] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[+] ML Service Target: ${process.env.ML_SERVICE_URL || 'http://localhost:8000'}`);
});

export default app;
