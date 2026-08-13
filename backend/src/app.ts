import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import gstRoutes from './routes/gst.routes';
import { env } from './config/env';
import { sendError } from './utils/response';

const app = express();

// Security Middleware
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl) or matching configured CORS origin
      if (!origin || origin === env.corsOrigin || env.nodeEnv === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Body Parser Middleware
app.use(express.json({ limit: '10kb' }));

// Development Request Logger
if (env.nodeEnv === 'development') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Health Check Endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    mode: env.gstDataMode,
  });
});


// API Routes
app.use('/api/gst', gstRoutes);

// 404 Handler
app.use((_req: Request, res: Response) => {
  sendError(res, 'Requested endpoint not found.', 404);
});

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled Server Error:', err.message || err);
  sendError(res, 'Internal Server Error. Please try again later.', 500);
});

export default app;
