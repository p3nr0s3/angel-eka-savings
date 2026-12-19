import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-sm pointer-events-none">
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-soft border ${
          isError
            ? 'bg-saver1soft border-saver1 text-saver1deep'
            : 'bg-cream border-wedding text-ink'
        }`}
      >
        {isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0 text-weddingdeep" />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
