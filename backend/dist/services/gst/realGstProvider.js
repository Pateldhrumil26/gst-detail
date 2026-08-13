"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.realGstProvider = exports.RealGstProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const env_1 = require("../../config/env");
class RealGstProvider {
    cachedAccessToken = null;
    tokenExpiry = 0;
    async lookupGstin(gstin) {
        if (!env_1.env.gstApiBaseUrl) {
            throw new Error('NOT_CONFIGURED');
        }
        const cleanGstin = gstin.trim().toUpperCase();
        const isSandboxCoIn = env_1.env.gstApiBaseUrl.includes('sandbox.co.in');
        if (isSandboxCoIn) {
            return this.executeSandboxCoInLookup(cleanGstin);
        }
        else {
            return this.executeStandardApiLookup(cleanGstin);
        }
    }
    /**
     * Provider Integration for Sandbox.co.in API
     */
    async executeSandboxCoInLookup(gstin) {
        // 1. Obtain valid access token via /authenticate if not provided directly
        const token = await this.getSandboxAccessToken();
        const baseUrl = env_1.env.gstApiBaseUrl.replace(/\/+$/, '');
        const searchUrl = baseUrl.includes('/gsp/public/gstin')
            ? `${baseUrl}/${gstin}`
            : `${baseUrl}/gsp/public/gstin/${gstin}`;
        try {
            // 2. Perform GET request to Sandbox.co.in GST lookup endpoint
            const response = await axios_1.default.get(searchUrl, {
                headers: {
                    Authorization: token,
                    'x-api-key': env_1.env.gstApiKey,
                    'x-api-version': '1.0',
                },
                timeout: 12000,
            });
            if (env_1.env.nodeEnv === 'development') {
                const sanitized = JSON.parse(JSON.stringify(response.data || {}));
                console.log(`[Sandbox.co.in API Response for ${gstin}]:`, sanitized);
            }
            return {
                raw: response.data,
                source: 'Sandbox.co.in GST API',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            // If token expired (401), clear token cache and retry once
            if (axios_1.default.isAxiosError(error) && error.response?.status === 401 && this.cachedAccessToken) {
                this.cachedAccessToken = null;
                const freshToken = await this.getSandboxAccessToken();
                const retryResponse = await axios_1.default.get(searchUrl, {
                    headers: {
                        Authorization: freshToken,
                        'x-api-key': env_1.env.gstApiKey,
                        'x-api-version': '1.0',
                    },
                    timeout: 12000,
                });
                return {
                    raw: retryResponse.data,
                    source: 'Sandbox.co.in GST API',
                    timestamp: new Date().toISOString(),
                };
            }
            this.handleAxiosError(error);
        }
    }
    /**
     * Obtains Sandbox.co.in access token via /authenticate endpoint
     */
    async getSandboxAccessToken() {
        if (env_1.env.gstAccessToken) {
            return env_1.env.gstAccessToken;
        }
        if (this.cachedAccessToken && Date.now() < this.tokenExpiry) {
            return this.cachedAccessToken;
        }
        const apiKey = env_1.env.gstApiKey;
        const apiSecret = env_1.env.gstApiSecret || env_1.env.gstClientSecret;
        if (!apiKey || !apiSecret) {
            throw new Error('NOT_CONFIGURED');
        }
        try {
            const authUrl = 'https://api.sandbox.co.in/authenticate';
            const response = await axios_1.default.post(authUrl, {}, {
                headers: {
                    'x-api-key': apiKey,
                    'x-api-secret': apiSecret,
                    'x-api-version': '1.0',
                },
                timeout: 10000,
            });
            const token = response.data?.access_token ||
                response.data?.data?.access_token ||
                response.data?.token ||
                response.data?.data?.token;
            if (!token) {
                console.error('[Sandbox.co.in Auth Error Payload]:', response.data);
                throw new Error('UNAUTHORIZED');
            }
            this.cachedAccessToken = token;
            // Cache token for 23 hours
            this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000;
            return token;
        }
        catch (error) {
            console.error('[Sandbox.co.in Auth Exception]:', error.response?.data || error.message);
            throw new Error('UNAUTHORIZED');
        }
    }
    /**
     * Standard Generic REST Provider Flow
     */
    async executeStandardApiLookup(gstin) {
        const headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'GSTIN-Lookup-Service/1.0',
        };
        if (env_1.env.gstApiKey) {
            headers['x-api-key'] = env_1.env.gstApiKey;
        }
        if (env_1.env.gstAccessToken) {
            headers['Authorization'] = `Bearer ${env_1.env.gstAccessToken}`;
        }
        if (env_1.env.gstClientId) {
            headers['x-client-id'] = env_1.env.gstClientId;
        }
        if (env_1.env.gstClientSecret || env_1.env.gstApiSecret) {
            headers['x-client-secret'] = env_1.env.gstClientSecret || env_1.env.gstApiSecret;
            headers['x-api-secret'] = env_1.env.gstApiSecret || env_1.env.gstClientSecret;
        }
        try {
            const response = await axios_1.default.post(env_1.env.gstApiBaseUrl, { gstin }, { headers, timeout: 10000 });
            return {
                raw: response.data,
                source: 'GST API Provider',
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            this.handleAxiosError(error);
        }
    }
    handleAxiosError(error) {
        if (axios_1.default.isAxiosError(error)) {
            const status = error.response?.status;
            if (status === 404)
                throw new Error('NOT_FOUND');
            if (status === 401 || status === 403)
                throw new Error('UNAUTHORIZED');
            if (status === 429)
                throw new Error('RATE_LIMIT');
            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
                throw new Error('UNAVAILABLE');
        }
        throw new Error('UNAVAILABLE');
    }
}
exports.RealGstProvider = RealGstProvider;
exports.realGstProvider = new RealGstProvider();
