import { useState } from 'react';
import { Header } from './components/Header';
import { GstSearchForm } from './components/GstSearchForm';
import { GstResultCard } from './components/GstResultCard';
import { LoadingState } from './components/LoadingState';
import { lookupGst } from './services/gst.service';
import { GstSearchResult } from './types/gst';
import { AlertCircle, ShieldCheck } from 'lucide-react';

export function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GstSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (gstin: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const searchResult = await lookupGst(gstin);
      setResult(searchResult);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve GST details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="space-y-6">
        <Header />

        <main>
          <GstSearchForm onSearch={handleSearch} onClear={handleClear} isLoading={isLoading} />

          {/* Loading Skeleton */}
          {isLoading && <LoadingState />}

          {/* Error Message Box */}
          {error && !isLoading && (
            <div className="w-full max-w-2xl mx-auto mb-8 animate-fade-in">
              <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-200 flex items-start gap-3 shadow-lg">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-rose-300">GST Verification Notice</h4>
                  <p className="text-xs sm:text-sm mt-1 text-rose-200 leading-relaxed">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Business Result Card */}
          {result && !isLoading && <GstResultCard result={result} />}
        </main>
      </div>

      <footer className="mt-12 text-center text-xs text-slate-500 border-t border-slate-900 pt-6 space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-4 h-4 text-sky-400" />
          <span>GSTIN Business Lookup & Verification System</span>
        </div>
        <p>
          API credentials secured on Node.js backend. Real taxpayer details retrieved directly from configured GST data provider.
        </p>
      </footer>
    </div>
  );
}

export default App;
