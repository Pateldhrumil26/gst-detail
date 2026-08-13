import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: Record<string, any>;
}

export const sendSuccess = <T>(res: Response, data: T, statusCode = 200, meta?: Record<string, any>): Response => {
  const payload: ApiResponse<T> = {
    success: true,
    data,
    ...(meta && { meta }),
  };
  return res.status(statusCode).json(payload);
};

export const sendError = (res: Response, message: string, statusCode = 400): Response => {
  const payload: ApiResponse = {
    success: false,
    error: message,
  };
  return res.status(statusCode).json(payload);
};
