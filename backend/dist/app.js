"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const gst_routes_1 = __importDefault(require("./routes/gst.routes"));
const env_1 = require("./config/env");
const response_1 = require("./utils/response");
const app = (0, express_1.default)();
// Security Middleware
app.use((0, helmet_1.default)());
// CORS Configuration
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl) or matching configured CORS origin
        if (!origin || origin === env_1.env.corsOrigin || env_1.env.nodeEnv === 'development') {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
}));
// Body Parser Middleware
app.use(express_1.default.json({ limit: '10kb' }));
// Health Check Endpoint
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        mode: env_1.env.gstDataMode,
    });
});
// API Routes
app.use('/api/gst', gst_routes_1.default);
// 404 Handler
app.use((_req, res) => {
    (0, response_1.sendError)(res, 'Requested endpoint not found.', 404);
});
// Global Error Handler
app.use((err, _req, res, _next) => {
    console.error('Unhandled Server Error:', err.message || err);
    (0, response_1.sendError)(res, 'Internal Server Error. Please try again later.', 500);
});
exports.default = app;
