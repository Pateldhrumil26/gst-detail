"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const gst_controller_1 = require("../controllers/gst.controller");
const env_1 = require("../config/env");
const router = (0, express_1.Router)();
// Configure rate limiting for /api/gst endpoints
const lookupLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: env_1.env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many GST lookup requests from this IP address. Please try again after 15 minutes.',
    },
});
// POST /api/gst/lookup
router.post('/lookup', lookupLimiter, gst_controller_1.gstController.lookupGst);
exports.default = router;
