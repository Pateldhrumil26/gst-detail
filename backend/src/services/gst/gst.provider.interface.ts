export interface GstProviderResult {
  raw: any;
  source: string;
  timestamp?: string;
}

export interface GstProvider {
  lookupGstin(gstin: string): Promise<GstProviderResult>;
}
