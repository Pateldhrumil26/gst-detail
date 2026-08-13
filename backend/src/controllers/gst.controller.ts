import { Request, Response } from 'express';
import { validateGstinFormat } from '../validators/gst.validator';
import { gstService } from '../services/gst/gst.service';
import { sendError } from '../utils/response';

export class GstController {
  public lookupGst = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { gstin } = req.body || {};

      // 1. Validate GSTIN format before initiating external API lookup
      const validation = validateGstinFormat(gstin);
      if (!validation.isValid) {
        return sendError(res, validation.error || 'Invalid GSTIN format.', 400);
      }

      // 2. Execute lookup via real GST Provider
      const result = await gstService.lookupGst(validation.gstin);

      // 3. Return normalized response payload matching specification
      return res.status(200).json({
        success: true,
        source: result.source,
        mode: result.mode,
        timestamp: result.timestamp,
        data: result.data,
      });
    } catch (error: any) {
      const message = error.message;

      if (message === 'NOT_CONFIGURED') {
        return sendError(
          res,
          'GST API credentials not configured on backend. Please configure GST_API_BASE_URL and authentication variables in backend/.env file.',
          500
        );
      }
      if (message === 'NOT_FOUND') {
        return sendError(res, 'GSTIN not found in the configured GST data source.', 404);
      }
      if (message === 'INVALID_GSTIN') {
        return sendError(res, 'The GST provider rejected this GSTIN as invalid.', 400);
      }
      if (message === 'UNAUTHORIZED') {
        return sendError(res, 'GST API authentication failed.', 502);
      }
      if (message === 'RATE_LIMIT') {
        return sendError(res, 'GST API request limit reached. Please try again later.', 429);
      }
      if (message === 'UNAVAILABLE') {
        return sendError(res, 'GST service is temporarily unavailable.', 503);
      }

      return sendError(res, 'Unable to retrieve GST details.', 502);
    }
  };
}

export const gstController = new GstController();
