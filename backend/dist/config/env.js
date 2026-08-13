"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables from .env file
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
exports.env = {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    // GST Provider Mode & Credentials
    gstDataMode: (process.env.GST_DATA_MODE || 'production').toLowerCase(),
    gstApiBaseUrl: process.env.GST_API_BASE_URL || process.env.GST_API_URL || '',
    gstApiKey: process.env.GST_API_KEY || '',
    gstClientId: process.env.GST_CLIENT_ID || '',
    gstClientSecret: process.env.GST_CLIENT_SECRET || process.env.GST_API_SECRET || '',
    gstApiSecret: process.env.GST_API_SECRET || process.env.GST_CLIENT_SECRET || '',
    gstAccessToken: process.env.GST_ACCESS_TOKEN || '',
    // Security Rate Limiting
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
};
