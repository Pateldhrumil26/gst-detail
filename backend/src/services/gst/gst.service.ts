import { env } from '../../config/env';
import { GstProvider } from './gst.provider.interface';
import { realGstProvider } from './realGstProvider';
import { GstMapper, NormalizedGstBusinessData } from './gst.mapper';

export interface GstLookupResponsePayload {
  source: string;
  mode: 'production' | 'sandbox';
  timestamp: string;
  data: NormalizedGstBusinessData;
}

export class GstService {
  constructor(private provider: GstProvider = realGstProvider) {}

  /**
   * Core lookup service.
   * Calls the configured GstProvider and maps returned real data into the standard response format.
   * Fails honestly if credentials are not configured or if the external API returns an error.
   */
  public async lookupGst(gstin: string): Promise<GstLookupResponsePayload> {
    const cleanGstin = gstin.trim().toUpperCase();

    // Call external provider (No fake data fallback!)
    const providerResult = await this.provider.lookupGstin(cleanGstin);

    // Map provider response to application schema
    const mappedData = GstMapper.mapToStandardFormat(cleanGstin, providerResult.raw);

    return {
      source: providerResult.source || 'GST API Provider',
      mode: env.gstDataMode,
      timestamp: providerResult.timestamp || new Date().toISOString(),
      data: mappedData,
    };
  }
}

export const gstService = new GstService();
