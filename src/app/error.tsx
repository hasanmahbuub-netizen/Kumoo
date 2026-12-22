'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error.digest ?? '', error);
  }, [error]);
  return (
    <div className="min-h-[100svh] flex flex-col items-center justify-center bg-[#F6F4F9] p-4 text-center selection:bg-[#E8E2F0] selection:text-white">
      <div className="bg-white p-8 sm:p-12 shadow-[0_15px_30px_rgba(0,0,0,0.08)] border border-[#DCD5E6] rounded-[2px] max-w-lg w-full">
        <h2 className="font-display text-[40px] font-extrabold text-[#1A1826] mb-4">
          Oops, something went wrong!
        </h2>
        <p className="font-body text-[#4a4363] text-lg mb-8 leading-relaxed">
          It looks like we encountered an unexpected error. Please try again or head back to the gallery.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={reset}
            className="px-8 py-4 bg-[#1A1826] text-white rounded-full font-display font-bold tracking-widest text-[13px] uppercase hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(26,24,38,0.2)] transition-all"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-8 py-4 bg-transparent text-[#1A1826] border border-[#1A1826] rounded-full font-display font-bold tracking-widest text-[13px] uppercase hover:bg-[#1A1826] hover:text-white transition-all"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
