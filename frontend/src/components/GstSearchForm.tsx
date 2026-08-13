import React, { useState } from 'react';
import { Search, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface GstSearchFormProps {
  onSearch: (gstin: string) => void;
  onClear: () => void;
  isLoading: boolean;
}

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const GstSearchForm: React.FC<GstSearchFormProps> = ({ onSearch, onClear, isLoading }) => {
  const [gstin, setGstin] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateInput = (value: string): string | null => {
    const trimmed = value.trim().toUpperCase();
    if (!trimmed) {
      return 'GSTIN is required.';
    }
    if (trimmed.length !== 15) {
      return 'GSTIN must contain exactly 15 characters.';
    }
    if (!GSTIN_REGEX.test(trimmed)) {
      return 'Invalid GSTIN format. Standard structure: 2-digit State Code + 10-char PAN + 1 Entity No + Z + Checksum.';
    }
    return null;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setGstin(val);
    if (validationError) {
      setValidationError(validateInput(val));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateInput(gstin);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    onSearch(gstin.trim().toUpperCase());
  };

  const handleClear = () => {
    setGstin('');
    setValidationError(null);
    onClear();
  };

  const trimmedGstin = gstin.trim();
  const isFormatValid = trimmedGstin.length === 15 && GSTIN_REGEX.test(trimmedGstin);

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="gstin-input" className="block text-sm font-semibold text-slate-200">
                GST Identification Number (GSTIN)
              </label>
              <span
                className={`text-xs font-mono transition-colors ${
                  trimmedGstin.length === 15
                    ? 'text-sky-400 font-semibold'
                    : trimmedGstin.length > 15
                    ? 'text-rose-400 font-semibold'
                    : 'text-slate-500'
                }`}
              >
                {trimmedGstin.length} / 15
              </span>
            </div>

            <div className="relative">
              <input
                id="gstin-input"
                type="text"
                value={gstin}
                onChange={handleInputChange}
                maxLength={15}
                placeholder="Enter 15-digit GSTIN (e.g. 24XXXXXXXXXXX)"
                disabled={isLoading}
                className={`w-full px-4 py-3.5 pr-10 text-base font-mono tracking-wider rounded-2xl glass-input ${
                  validationError
                    ? 'border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/20'
                    : isFormatValid
                    ? 'border-emerald-500/80 focus:border-emerald-500 focus:ring-emerald-500/20'
                    : ''
                }`}
                autoComplete="off"
                spellCheck="false"
              />

              {isFormatValid && (
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              )}
            </div>

            {/* Validation Feedback Messages */}
            {validationError ? (
              <div className="flex items-center gap-2 mt-2 text-rose-400 text-xs font-medium bg-rose-950/40 border border-rose-900/50 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            ) : isFormatValid ? (
              <div className="flex items-center gap-2 mt-2 text-emerald-400 text-xs font-medium bg-emerald-950/30 border border-emerald-900/40 p-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>GSTIN format is valid. (Retrieving registration details from API...)</span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading || !trimmedGstin}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 active:scale-[0.99] text-white text-sm font-semibold rounded-2xl shadow-lg shadow-sky-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-sky-500 disabled:hover:to-blue-600 transition-all duration-200"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Searching GSTIN...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Search GST</span>
                </>
              )}
            </button>

            {trimmedGstin && (
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-800 hover:bg-slate-700 active:scale-[0.99] text-slate-300 hover:text-white text-sm font-medium rounded-2xl border border-slate-700/80 transition-all duration-200 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
