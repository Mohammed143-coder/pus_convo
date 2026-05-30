'use client';
import React from 'react';

interface OcrProgressProps {
  progress: number; // 0 to 1
}

export default function OcrProgress({ progress }: OcrProgressProps) {
  const percentage = Math.round(progress * 100);
  
  return (
    <div className="w-full max-w-md mx-auto my-8">
      <div className="flex justify-between items-end mb-2">
        <span className="text-sm font-medium text-gray-700">Processing Invoice...</span>
        <span className="text-sm font-semibold text-blue-600">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
        <div 
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="text-xs text-gray-500 mt-2 text-center animate-pulse">
        Extracting text and identifying fields. This might take a moment.
      </p>
    </div>
  );
}
