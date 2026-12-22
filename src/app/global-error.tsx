'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Root layout error:', error);
  }, [error]);
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F6F4F9',
          color: '#1A1826',
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          textAlign: 'center',
          padding: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DCD5E6',
            borderRadius: '2px',
            boxShadow: '0 15px 30px rgba(0,0,0,0.08)',
            maxWidth: '32rem',
            width: '100%',
            padding: '48px 32px',
          }}
        >
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 800,
              margin: '0 0 16px',
            }}
          >
            Oops, something went wrong!
          </h1>
          <p
            style={{
              color: '#4a4363',
              fontSize: '17px',
              lineHeight: 1.6,
              margin: '0 0 32px',
            }}
          >
            The shop hit an unexpected snag. Please try again in a moment.
          </p>
          <button
            onClick={reset}
            style={{
              padding: '16px 32px',
              backgroundColor: '#1A1826',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '9999px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              fontSize: '13px',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
