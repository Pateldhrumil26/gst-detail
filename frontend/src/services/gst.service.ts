import axios from 'axios';
import { GstLookupResponse, GstSearchResult } from '../types/gst';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const lookupGst = async (gstin: string): Promise<GstSearchResult> => {
  try {
    const response = await axios.post<GstLookupResponse>(
      `${API_BASE_URL}/gst/lookup`,
      { gstin },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 12000,
      }
    );

    if (response.data.success && response.data.data) {
      return {
        data: response.data.data,
        source: response.data.source || 'GST API Provider',
        mode: response.data.mode || 'production',
        timestamp: response.data.timestamp || new Date().toISOString(),
      };
    } else {
      throw new Error(response.data.error || 'Unable to retrieve GST details.');
    }
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        throw new Error('GST verification service is temporarily unavailable.');
      }
      if (error.code === 'ERR_NETWORK') {
        throw new Error('Network error. Unable to connect to backend service.');
      }
    }
    throw new Error(error.message || 'Unable to retrieve GST details.');
  }
};
