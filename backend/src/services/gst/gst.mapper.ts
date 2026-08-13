export interface NormalizedGstBusinessData {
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

export class GstMapper {
  /**
   * Normalizes raw response payload from any legitimate third-party GST provider (such as Sandbox.co.in, Cashfree, Setu, etc.) into standard application schema.
   * If a field is missing, returns 'Not available'.
   * NEVER invents or hard-codes company details.
   */
  public static mapToStandardFormat(gstin: string, rawResponse: any): NormalizedGstBusinessData {
    // Handle standard response wrappers
    // Sandbox.co.in nests data as: { data: { data: { lgnm, gstin, ... } } }
    // Other providers may use: rawResponse.data, rawResponse.result, or rawResponse.taxpayer
    const innerData = rawResponse?.data?.data || rawResponse?.data || rawResponse?.result || rawResponse?.taxpayer || rawResponse || {};
    const payload = typeof innerData === 'object' ? innerData : {};

    const legalName = payload.legalName || payload.lgnm || payload.legal_name || payload.company_name || 'Not available';
    const tradeName = payload.tradeName || payload.trade_name || payload.tradeNam || legalName || 'Not available';
    const regDate = payload.registrationDate || payload.rgdt || payload.reg_date || payload.registration_date || 'Not available';
    const status = this.normalizeStatus(payload.status || payload.sts || payload.dztin || payload.taxpayer_status);
    const taxpayerType = payload.taxpayerType || payload.dty || payload.taxpayer_type || 'Not available';
    const constitution = payload.constitution || payload.ctb || payload.constitution_of_business || 'Not available';
    const state = payload.state || payload.stj || payload.state_name || payload.stcd || 'Not available';
    const address = this.normalizeAddress(payload.principalAddress || payload.pradr || payload.address || payload.principal_place_of_business);
    const activities = this.normalizeBusinessActivities(payload.natureOfBusiness || payload.nba || payload.business_activities);

    return {
      gstin: payload.gstin || payload.gstNumber || gstin,
      legalName: typeof legalName === 'string' ? legalName : 'Not available',
      tradeName: typeof tradeName === 'string' ? tradeName : 'Not available',
      registrationDate: typeof regDate === 'string' ? regDate : 'Not available',
      status,
      taxpayerType: typeof taxpayerType === 'string' ? taxpayerType : 'Not available',
      constitution: typeof constitution === 'string' ? constitution : 'Not available',
      state: typeof state === 'string' ? state : 'Not available',
      principalAddress: address,
      natureOfBusiness: activities,
    };
  }

  private static normalizeStatus(rawStatus: any): string {
    if (!rawStatus || typeof rawStatus !== 'string') return 'Not available';
    const s = rawStatus.trim().toLowerCase();
    if (s.includes('active') || s === 'act') return 'Active';
    if (s.includes('cancel') || s === 'cnl') return 'Cancelled';
    if (s.includes('suspend') || s === 'sup') return 'Suspended';
    return rawStatus.trim();
  }

  private static normalizeAddress(rawAddress: any): string {
    if (!rawAddress) return 'Not available';
    if (typeof rawAddress === 'string') return rawAddress.trim() || 'Not available';

    // Handle nested address objects (e.g. pradr.addr or pradr)
    const addrObj = rawAddress.addr || rawAddress;
    if (typeof addrObj === 'object' && addrObj !== null) {
      const parts = [
        addrObj.flno,
        addrObj.bno || addrObj.bnm,
        addrObj.st,
        addrObj.loc,
        addrObj.dst || addrObj.city,
        addrObj.stcd || addrObj.state,
        addrObj.pncd ? `Pincode: ${addrObj.pncd}` : '',
      ]
        .map((p) => (p ? p.toString().trim() : ''))
        .filter(Boolean);

      if (parts.length > 0) {
        return parts.join(', ');
      }
    }

    return 'Not available';
  }

  private static normalizeBusinessActivities(rawActivities: any): string[] {
    if (Array.isArray(rawActivities) && rawActivities.length > 0) {
      const items = rawActivities.map((item) => item?.toString().trim() || '').filter(Boolean);
      return items.length > 0 ? items : ['Not available'];
    }
    if (typeof rawActivities === 'string' && rawActivities.trim()) {
      return [rawActivities.trim()];
    }
    return ['Not available'];
  }
}
