export interface GstBusinessDetails {
  gstin: string;
  legalName: string;
  tradeName: string;
  registrationDate: string;
  status: string;
  taxpayerType: string;
  constitution: string;
  state: string;
  principalAddress: string;
  natureOfBusiness: string[];
}

export interface GstLookupResponse {
  success: boolean;
  source?: string;
  mode?: 'production' | 'sandbox';
  timestamp?: string;
  data?: GstBusinessDetails;
  error?: string;
}

export interface GstSearchResult {
  data: GstBusinessDetails;
  source: string;
  mode: 'production' | 'sandbox';
  timestamp: string;
}
