'use client';
import React, { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Check initial state
    setIsOffline(!navigator.onLine);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-amber-100 text-amber-800 px-4 py-2 text-center text-sm font-medium sticky top-0 z-50 shadow-sm border-b border-amber-200 flex justify-center items-center gap-2">
      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
      You are currently offline. The app is working in offline mode.
    </div>
  );
}
