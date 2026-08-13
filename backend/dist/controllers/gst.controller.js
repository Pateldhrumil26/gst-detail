"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gstController = exports.GstController = void 0;
const gst_validator_1 = require("../validators/gst.validator");
const gst_service_1 = require("../services/gst/gst.service");
const response_1 = require("../utils/response");
class GstController {
    lookupGst = async (req, res) => {
        try {
            const { gstin } = req.body || {};
            // 1. Validate GSTIN format before initiating external API lookup
            const validation = (0, gst_validator_1.validateGstinFormat)(gstin);
            if (!validation.isValid) {
                return (0, response_1.sendError)(res, validation.error || 'Invalid GSTIN format.', 400);
            }
            // 2. Execute lookup via real GST Provider
            const result = await gst_service_1.gstService.lookupGst(validation.gstin);
            // 3. Return normalized response payload matching specification
            return res.status(200).json({
                success: true,
                source: result.source,
                mode: result.mode,
                timestamp: result.timestamp,
                data: result.data,
            });
        }
        catch (error) {
            const message = error.message;
            if (message === 'NOT_CONFIGURED') {
                return (0, response_1.sendError)(res, 'GST API credentials not configured on backend. Please configure GST_API_BASE_URL and authentication variables in backend/.env file.', 500);
            }
            if (message === 'NOT_FOUND') {
                return (0, response_1.sendError)(res, 'GSTIN not found in the configured GST data source.', 404);
            }
            if (message === 'UNAUTHORIZED') {
                return (0, response_1.sendError)(res, 'GST API authentication failed.', 502);
            }
            if (message === 'RATE_LIMIT') {
                return (0, response_1.sendError)(res, 'GST API request limit reached. Please try again later.', 429);
            }
            if (message === 'UNAVAILABLE') {
                return (0, response_1.sendError)(res, 'GST service is temporarily unavailable.', 503);
            }
            return (0, response_1.sendError)(res, 'Unable to retrieve GST details.', 502);
        }
    };
}
exports.GstController = GstController;
exports.gstController = new GstController();
