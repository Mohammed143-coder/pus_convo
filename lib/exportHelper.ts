import * as XLSX from 'xlsx';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

export async function exportInvoiceData(
  headers: string[],
  rows: Array<Record<string, string>>,
  format: 'xlsx' | 'csv'
): Promise<void> {
  // Convert standard dynamic grid to AOA (Array of Arrays) format
  const aoa = [
    headers,
    ...rows.map(row => headers.map(h => row[h] || ''))
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  
  // Apply a standard width of 20 to all columns to handle long names or values cleanly
  ws['!cols'] = headers.map(() => ({ wch: 22 }));
  
  XLSX.utils.book_append_sheet(wb, ws, "Invoice Data");

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `invoice_extract_${timestamp}.${format}`;

  if (Capacitor.isNativePlatform()) {
    let b64 = '';
    if (format === 'xlsx') {
      b64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    } else {
      const csvString = XLSX.utils.sheet_to_csv(ws);
      b64 = btoa(unescape(encodeURIComponent(csvString))); 
    }

    try {
      const result = await Filesystem.writeFile({
        path: filename,
        data: b64,
        directory: Directory.Documents,
      });
      console.log('Saved to ', result.uri);
    } catch (e) {
      console.error('Filesystem write error', e);
      throw e;
    }
  } else {
    if (format === 'xlsx') {
      XLSX.writeFile(wb, filename);
    } else {
      const csvString = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
