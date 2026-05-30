'use client';

import React, { useState, useEffect } from 'react';
import DropZone from '@/components/DropZone';
import OcrProgress from '@/components/OcrProgress';
import InvoicePreview from '@/components/InvoicePreview';
import FinalOutputGrid from '@/components/FinalOutputGrid';
import ExportBar from '@/components/ExportBar';
import { processFileForOcr } from '@/lib/ocrProcessor';
import { parseInvoiceText } from '@/lib/invoiceParser';
import { exportInvoiceData } from '@/lib/exportHelper';

const DEFAULT_HEADERS = [
  'Invoice Number',
  'Invoice Date',
  'Due Date',
  'Vendor Name',
  'Vendor Address',
  'Bill To Name',
  'Bill To Address',
  'Client GSTIN',
  'Subtotal',
  'CGST',
  'SGST',
  'Tax',
  'Grand Total',
  'Payment Terms',
  'Item Description',
  'HSN Code',
  'Quantity',
  'Unit Price',
  'Total'
];

function flattenInvoiceData(data: any): Array<Record<string, string>> {
  const base = {
    'Invoice Number': data.invoiceNumber || '',
    'Invoice Date': data.invoiceDate || '',
    'Due Date': data.dueDate || '',
    'Vendor Name': data.vendorName || '',
    'Vendor Address': data.vendorAddress || '',
    'Bill To Name': data.billToName || '',
    'Bill To Address': data.billToAddress || '',
    'Client GSTIN': data.billToGst || '',
    'Subtotal': data.subtotal || '',
    'CGST': data.cgst || '',
    'SGST': data.sgst || '',
    'Tax': data.tax || '',
    'Grand Total': data.grandTotal || '',
    'Payment Terms': data.paymentTerms || '',
  };

  if (!data.lineItems || data.lineItems.length === 0) {
    return [{
      ...base,
      'Item Description': '',
      'HSN Code': '',
      'Quantity': '',
      'Unit Price': '',
      'Total': '',
    }];
  }

  return data.lineItems.map((item: any) => ({
    ...base,
    'Item Description': item.description || '',
    'HSN Code': item.hsnCode || '',
    'Quantity': item.quantity || '',
    'Unit Price': item.unitPrice || '',
    'Total': item.total || '',
  }));
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');

  // Unified Grid states
  const [headers, setHeaders] = useState<string[]>([]);
  const [tableData, setTableData] = useState<Array<Record<string, string>>>([]);
  
  // Originals for resetting
  const [originalHeaders, setOriginalHeaders] = useState<string[]>([]);
  const [originalTableData, setOriginalTableData] = useState<Array<Record<string, string>>>([]);

  // Handle Ctrl+E shortcut for Excel export
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        if (tableData.length > 0) {
          handleExport('xlsx');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headers, tableData]);

  const handleFileSelect = async (selectedFile: File) => {
    setError(null);
    setFile(selectedFile);
    setIsProcessing(true);
    setProgress(0);
    setHeaders([]);
    setTableData([]);
    setOriginalHeaders([]);
    setOriginalTableData([]);

    try {
      const rawText = await processFileForOcr(selectedFile, (p) => setProgress(p));
      const parsedData = parseInvoiceText(rawText);
      
      const flatRows = flattenInvoiceData(parsedData);
      
      setHeaders([...DEFAULT_HEADERS]);
      setTableData(flatRows);
      setOriginalHeaders([...DEFAULT_HEADERS]);
      setOriginalTableData(JSON.parse(JSON.stringify(flatRows)));
      
      setActiveTab('edit'); // Automatically switch to edit/grid tab when finished
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'An error occurred during OCR processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    if (tableData.length === 0) return;
    try {
      await exportInvoiceData(headers, tableData, format);
    } catch (err) {
      console.error('Export failed', err);
      alert('Export failed. Check console for details.');
    }
  };

  const handleReset = () => {
    if (originalTableData.length > 0) {
      setHeaders([...originalHeaders]);
      setTableData(JSON.parse(JSON.stringify(originalTableData)));
    }
  };

  const clearAll = () => {
    setFile(null);
    setHeaders([]);
    setTableData([]);
    setOriginalHeaders([]);
    setOriginalTableData([]);
    setProgress(0);
    setError(null);
    setActiveTab('preview');
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8 bg-gray-50/50">
      <div className="w-full max-w-[95vw]">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoice Extractor</h1>
            <p className="text-gray-500 text-sm">Offline-first PDF/Image data extraction & spreadsheet editor</p>
          </div>
          {(file || isProcessing) && (
            <button 
              onClick={clearAll}
              className="text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-md transition-colors"
            >
              Clear / New Invoice
            </button>
          )}
        </div>

        {error && (
          <div className="w-full max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
            <span className="text-red-700 font-medium">{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-bold px-2">×</button>
          </div>
        )}

        {/* State: Initial Upload */}
        {!file && !isProcessing && (
          <div className="w-full mt-10">
            <DropZone onFileSelect={handleFileSelect} onError={setError} />
          </div>
        )}

        {/* State: Processing OCR */}
        {isProcessing && (
          <div className="w-full mt-20">
            <OcrProgress progress={progress} />
          </div>
        )}

        {/* State: Results & Editing */}
        {tableData.length > 0 && file && !isProcessing && (
          <div className="w-full flex flex-col pb-24 animate-fade-in">
            
            {/* Mobile/Tablet Tabs */}
            <div className="flex lg:hidden border-b border-gray-200 mb-4 w-full">
              <button 
                onClick={() => setActiveTab('preview')}
                className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${activeTab === 'preview' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Preview Document
              </button>
              <button 
                onClick={() => setActiveTab('edit')}
                className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${activeTab === 'edit' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Edit Data
              </button>
            </div>

            {/* Content Area */}
            <div className="flex flex-col lg:flex-row gap-6 w-full items-start">
              
              {/* Left Panel: Preview (Desktop: 35% width) */}
              <div className={`w-full lg:w-[35%] flex-col sticky top-4 ${activeTab === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 hidden lg:block">Original Document</h2>
                  <InvoicePreview file={file} />
                </div>
              </div>

              {/* Right Panel: Spreadsheet-Grid (Desktop: 65% width) */}
              <div className={`w-full lg:w-[65%] flex-col gap-6 ${activeTab === 'edit' ? 'flex' : 'hidden lg:flex'}`}>
                <FinalOutputGrid 
                  headers={headers}
                  tableData={tableData}
                  onHeadersChange={setHeaders}
                  onTableDataChange={setTableData}
                />
              </div>
              
            </div>
          </div>
        )}
      </div>

      {/* Sticky Export Bar */}
      {tableData.length > 0 && !isProcessing && (
        <ExportBar 
          onExportXlsx={() => handleExport('xlsx')} 
          onExportCsv={() => handleExport('csv')} 
          onReset={handleReset}
        />
      )}
    </main>
  );
}
