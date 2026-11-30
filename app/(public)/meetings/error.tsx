
'use client';

import { useEffect } from 'react';

export default function MeetingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Meetings route error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-md p-8 max-w-lg w-full text-center space-y-4">

        <h1 className="text-2xl font-bold text-red-700">
          Something Went Wrong
        </h1>

        <p className="text-slate-600">
          We encountered an unexpected problem while loading the
          meetings page. Please try again.
        </p>

        {error.digest && (
          <p className="text-xs text-slate-400">
            Error Reference: {error.digest}
          </p>
        )}

        <button
          onClick={() => reset()}
          className="bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800"
        >
          Try Again
        </button>

      </div>
    </div>
  );
}
