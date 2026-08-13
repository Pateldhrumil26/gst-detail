"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateGstinFormat = exports.GSTIN_REGEX = void 0;
/**
 * Standard Indian GSTIN Regex Pattern:
 * - 2 digits (State Code: 01-38, 97, 99)
 * - 10 chars (PAN: 5 Alpha, 4 Numeric, 1 Alpha)
 * - 1 char (Entity code number/letter)
 * - 1 char (Default 'Z')
 * - 1 char (Checksum digit/letter)
 */
exports.GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const validateGstinFormat = (rawGstin) => {
    if (!rawGstin || typeof rawGstin !== 'string') {
        return {
            isValid: false,
            gstin: '',
            error: 'GSTIN is required and must be a string.',
        };
    }
    const cleanedGstin = rawGstin.trim().toUpperCase();
    if (cleanedGstin.length === 0) {
        return {
            isValid: false,
            gstin: cleanedGstin,
            error: 'GSTIN is required.',
        };
    }
    if (cleanedGstin.length !== 15) {
        return {
            isValid: false,
            gstin: cleanedGstin,
            error: 'GSTIN must contain exactly 15 characters.',
        };
    }
    if (!exports.GSTIN_REGEX.test(cleanedGstin)) {
        return {
            isValid: false,
            gstin: cleanedGstin,
            error: 'Invalid GSTIN format. Example valid format: 24ABCDE1234F1Z5',
        };
    }
    return {
        isValid: true,
        gstin: cleanedGstin,
    };
};
exports.validateGstinFormat = validateGstinFormat;
