"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, data, statusCode = 200, meta) => {
    const payload = {
        success: true,
        data,
        ...(meta && { meta }),
    };
    return res.status(statusCode).json(payload);
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message, statusCode = 400) => {
    const payload = {
        success: false,
        error: message,
    };
    return res.status(statusCode).json(payload);
};
exports.sendError = sendError;
