import axios from 'axios';
import { env } from '../../config/env';
import { GstProvider, GstProviderResult } from './gst.provider.interface';

export class RealGstProvider implements GstProvider {
  private cachedAccessToken: string | null = null;
  private tokenExpiry: number = 0;

  public async lookupGstin(gstin: string): Promise<GstProviderResult> {
    if (!env.gstApiBaseUrl) {
      throw new Error('NOT_CONFIGURED');
    }

    const cleanGstin = gstin.trim().toUpperCase();
    const isSandboxCoIn = env.gstApiBaseUrl.includes('sandbox.co.in');

    if (isSandboxCoIn) {
      return this.executeSandboxCoInLookup(cleanGstin);
    } else {
      return this.executeStandardApiLookup(cleanGstin);
    }
  }

  /**
   * Provider Integration for Sandbox.co.in API
   * Uses POST /gst/compliance/public/gstin/search endpoint
   */
  private async executeSandboxCoInLookup(gstin: string): Promise<GstProviderResult> {
    // 1. Obtain valid access token via /authenticate
    const token = await this.getSandboxAccessToken();

    const baseUrl = env.gstApiBaseUrl.replace(/\/+$/, '');
    const searchUrl = `${baseUrl}/gst/compliance/public/gstin/search`;

    try {
      // 2. Perform POST request to Sandbox.co.in GST search endpoint
      const response = await axios.post(
        searchUrl,
        { gstin },
        {
          headers: {
            Authorization: token,
            'x-api-key': env.gstApiKey,
            'x-api-version': '1.0',
            'Content-Type': 'application/json',
          },
          timeout: 12000,
        }
      );

      if (env.nodeEnv === 'development') {
        console.log(`[Sandbox.co.in API Response for ${gstin}]:`, JSON.stringify(response.data, null, 2));
      }

      return {
        raw: response.data,
        source: 'Sandbox.co.in GST API',
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      // If token expired (401), clear token cache and retry once
      if (axios.isAxiosError(error) && error.response?.status === 401 && this.cachedAccessToken) {
        this.cachedAccessToken = null;
        const freshToken = await this.getSandboxAccessToken();
        const retryResponse = await axios.post(
          searchUrl,
          { gstin },
          {
            headers: {
              Authorization: freshToken,
              'x-api-key': env.gstApiKey,
              'x-api-version': '1.0',
              'Content-Type': 'application/json',
            },
            timeout: 12000,
          }
        );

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
  private async getSandboxAccessToken(): Promise<string> {
    if (env.gstAccessToken) {
      return env.gstAccessToken;
    }

    if (this.cachedAccessToken && Date.now() < this.tokenExpiry) {
      return this.cachedAccessToken;
    }

    const apiKey = env.gstApiKey;
    const apiSecret = env.gstApiSecret || env.gstClientSecret;

    if (!apiKey || !apiSecret) {
      throw new Error('NOT_CONFIGURED');
    }

    try {
      const authUrl = 'https://api.sandbox.co.in/authenticate';
      const response = await axios.post(
        authUrl,
        {},
        {
          headers: {
            'x-api-key': apiKey,
            'x-api-secret': apiSecret,
            'x-api-version': '1.0',
          },
          timeout: 10000,
        }
      );

      const token =
        response.data?.access_token ||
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
      console.log('[Sandbox.co.in] Access token obtained successfully.');
      return token;
    } catch (error: any) {
      console.error('[Sandbox.co.in Auth Exception]:', error.response?.data || error.message);
      throw new Error('UNAUTHORIZED');
    }
  }

  /**
   * Standard Generic REST Provider Flow
   */
  private async executeStandardApiLookup(gstin: string): Promise<GstProviderResult> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'GSTIN-Lookup-Service/1.0',
    };

    if (env.gstApiKey) {
      headers['x-api-key'] = env.gstApiKey;
    }
    if (env.gstAccessToken) {
      headers['Authorization'] = `Bearer ${env.gstAccessToken}`;
    }
    if (env.gstClientId) {
      headers['x-client-id'] = env.gstClientId;
    }
    if (env.gstClientSecret || env.gstApiSecret) {
      headers['x-client-secret'] = env.gstClientSecret || env.gstApiSecret;
      headers['x-api-secret'] = env.gstApiSecret || env.gstClientSecret;
    }

    try {
      const response = await axios.post(
        env.gstApiBaseUrl,
        { gstin },
        { headers, timeout: 10000 }
      );

      return {
        raw: response.data,
        source: 'GST API Provider',
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.handleAxiosError(error);
    }
  }

  private handleAxiosError(error: any): never {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.message || '';

      if (env.nodeEnv === 'development') {
        console.error(`[GST API Error] Status: ${status}, Message: ${message}`);
      }

      if (status === 400 && message.includes('Invalid GSTIN')) throw new Error('INVALID_GSTIN');
      if (status === 404) throw new Error('NOT_FOUND');
      if (status === 401 || status === 403) throw new Error('UNAUTHORIZED');
      if (status === 429) throw new Error('RATE_LIMIT');
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') throw new Error('UNAVAILABLE');
    }
    throw new Error('UNAVAILABLE');
  }
}

export const realGstProvider = new RealGstProvider();
