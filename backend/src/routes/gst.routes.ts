import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { gstController } from '../controllers/gst.controller';
import { env } from '../config/env';

const router = Router();

// Configure rate limiting for /api/gst endpoints
const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many GST lookup requests from this IP address. Please try again after 15 minutes.',
  },
});

// POST /api/gst/lookup
router.post('/lookup', lookupLimiter, gstController.lookupGst);

export default router;
