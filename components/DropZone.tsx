'use client';
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Camera, FileUp } from 'lucide-react';
import { Camera as CapCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  onError: (msg: string) => void;
}

export default function DropZone({ onFileSelect, onError }: DropZoneProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 20 * 1024 * 1024) {
        onError('File size exceeds 20MB limit.');
        return;
      }
      onFileSelect(file);
    }
  }, [onFileSelect, onError]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({ 
    onDrop, 
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/webp': ['.webp']
    },
    maxFiles: 1,
    noClick: true, // We have a custom browse button
  });

  const handleCameraScan = async () => {
    try {
      const image = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });

      if (image.webPath) {
        // Convert to File object
        const response = await fetch(image.webPath);
        const blob = await response.blob();
        const file = new File([blob], `scan_${Date.now()}.jpeg`, { type: 'image/jpeg' });
        onFileSelect(file);
      }
    } catch (e) {
      console.error('Camera error', e);
      // User might have cancelled
    }
  };

  const isNative = Capacitor.isNativePlatform();

  return (
    <div className="w-full flex flex-col items-center">
      <div 
        {...getRootProps()} 
        className={`w-full max-w-2xl p-10 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer bg-white
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
        onClick={open}
      >
        <input {...getInputProps()} />
        <UploadCloud className="w-12 h-12 text-gray-400 mb-4" />
        <p className="text-gray-600 text-center mb-2 font-medium">
          {isDragActive ? 'Drop the file here' : 'Drop your invoice PDF or image here'}
        </p>
        <p className="text-sm text-gray-400 text-center mb-6">
          Supports PDF, PNG, JPG up to 20MB
        </p>
        
        <div className="flex flex-wrap gap-4 justify-center">
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); open(); }}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
          >
            <FileUp className="w-5 h-5" />
            Browse files
          </button>
          
          {isNative && (
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); handleCameraScan(); }}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors shadow-sm border border-gray-200 font-medium"
            >
              <Camera className="w-5 h-5" />
              Scan with Camera
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
