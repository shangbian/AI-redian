import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import hotspotRoutes from './routes/hotspots';
import scraperRoutes from './routes/scraper';
import topicRoutes from './routes/topics';
import { closeConnections } from './config/database';
import { startScrapingSchedule } from './services/SchedulerService';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3005;

// Middleware

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/api', (req, res) => {
  res.json({
    message: 'AI Hotspot Tracker API',
    version: '1.0.0',
    endpoints: {
      hotspots: '/api/hotspots',
      search: '/api/hotspots/search',
      export: '/api/hotspots/:id/export',
    },
  });
});

app.use('/api/hotspots', hotspotRoutes);
app.use('/api/search', hotspotRoutes);
app.use('/api/scraper', scraperRoutes);
app.use('/api/topics', topicRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 AI Hotspot Tracker Backend');
  console.log(`📡 Server running at http://localhost:${PORT}`);
  console.log(`🔍 API endpoint: http://localhost:${PORT}/api`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);

  // Start scraping scheduler
  if (process.env.NODE_ENV !== 'test') {
    startScrapingSchedule();
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    console.log('HTTP server closed');
    await closeConnections();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(async () => {
    console.log('HTTP server closed');
    await closeConnections();
    process.exit(0);
  });
});

export default app;
