'use client';
import React, { useEffect, useState } from 'react';

interface InvoicePreviewProps {
  file: File;
}

export default function InvoicePreview({ file }: InvoicePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  useEffect(() => {
    // Create an object URL for the uploaded file
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!previewUrl) return <div className="h-full bg-gray-100 animate-pulse rounded-lg flex items-center justify-center text-gray-500">Loading preview...</div>;

  const isPdf = file.type === 'application/pdf';

  return (
    <div className="w-full h-full min-h-[500px] border border-gray-200 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center p-2">
      {isPdf ? (
        <iframe 
          src={`${previewUrl}#toolbar=0`} 
          className="w-full h-full rounded-md" 
          title="PDF Preview"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img 
          src={previewUrl} 
          alt="Invoice Preview" 
          className="max-w-full max-h-full object-contain rounded-md"
        />
      )}
    </div>
  );
}
