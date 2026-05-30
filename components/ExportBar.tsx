'use client';
import React from 'react';
import { Download, FileSpreadsheet, RotateCcw } from 'lucide-react';

interface ExportBarProps {
  onExportXlsx: () => void;
  onExportCsv: () => void;
  onReset: () => void;
}

export default function ExportBar({ onExportXlsx, onExportCsv, onReset }: ExportBarProps) {
  return (
    <div className="sticky bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to OCR Result
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={onExportCsv}
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-6 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
          >
            <Download className="w-4 h-4" />
            Export .CSV
          </button>
          
          <button 
            onClick={onExportXlsx}
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export .XLSX
          </button>
        </div>

      </div>
    </div>
  );
}
