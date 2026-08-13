"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gstService = exports.GstService = void 0;
const env_1 = require("../../config/env");
const realGstProvider_1 = require("./realGstProvider");
const gst_mapper_1 = require("./gst.mapper");
class GstService {
    provider;
    constructor(provider = realGstProvider_1.realGstProvider) {
        this.provider = provider;
    }
    /**
     * Core lookup service.
     * Calls the configured GstProvider and maps returned real data into the standard response format.
     * Fails honestly if credentials are not configured or if the external API returns an error.
     */
    async lookupGst(gstin) {
        const cleanGstin = gstin.trim().toUpperCase();
        // Call external provider (No fake data fallback!)
        const providerResult = await this.provider.lookupGstin(cleanGstin);
        // Map provider response to application schema
        const mappedData = gst_mapper_1.GstMapper.mapToStandardFormat(cleanGstin, providerResult.raw);
        return {
            source: providerResult.source || 'GST API Provider',
            mode: env_1.env.gstDataMode,
            timestamp: providerResult.timestamp || new Date().toISOString(),
            data: mappedData,
        };
    }
}
exports.GstService = GstService;
exports.gstService = new GstService();
