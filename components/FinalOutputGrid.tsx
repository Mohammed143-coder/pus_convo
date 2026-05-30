'use client';
import React, { useState } from 'react';
import { Plus, Trash2, X, HelpCircle } from 'lucide-react';

interface FinalOutputGridProps {
  headers: string[];
  tableData: Array<Record<string, string>>;
  onHeadersChange: (headers: string[]) => void;
  onTableDataChange: (data: Array<Record<string, string>>) => void;
}

const INVOICE_LEVEL_FIELDS = [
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
  'Payment Terms'
];

export default function FinalOutputGrid({
  headers,
  tableData,
  onHeadersChange,
  onTableDataChange
}: FinalOutputGridProps) {
  const [newColName, setNewColName] = useState('');
  const [showAddColDialog, setShowAddColDialog] = useState(false);

  const handleCellChange = (rowIndex: number, header: string, value: string) => {
    const isInvoiceLevel = INVOICE_LEVEL_FIELDS.includes(header);
    const updated = tableData.map((row, idx) => {
      if (isInvoiceLevel) {
        // Sync invoice-level fields across all rows
        return { ...row, [header]: value };
      } else if (idx === rowIndex) {
        // Only update this specific row for item-level fields
        return { ...row, [header]: value };
      }
      return row;
    });
    onTableDataChange(updated);
  };

  const addRow = () => {
    const firstRow = tableData[0] || {};
    const newRow: Record<string, string> = {};
    headers.forEach(h => {
      if (INVOICE_LEVEL_FIELDS.includes(h)) {
        newRow[h] = firstRow[h] || '';
      } else {
        newRow[h] = '';
      }
    });
    onTableDataChange([...tableData, newRow]);
  };

  const deleteRow = (rowIndex: number) => {
    if (tableData.length <= 1) {
      // Keep at least one row, just clear it
      const clearedRow: Record<string, string> = {};
      headers.forEach(h => {
        clearedRow[h] = '';
      });
      onTableDataChange([clearedRow]);
      return;
    }
    const updated = tableData.filter((_, idx) => idx !== rowIndex);
    onTableDataChange(updated);
  };

  const addColumn = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newColName.trim();
    if (!cleanName) return;
    if (headers.includes(cleanName)) {
      alert('Column already exists!');
      return;
    }
    const updatedHeaders = [...headers, cleanName];
    const updatedData = tableData.map(row => ({
      ...row,
      [cleanName]: ''
    }));
    onHeadersChange(updatedHeaders);
    onTableDataChange(updatedData);
    setNewColName('');
    setShowAddColDialog(false);
  };

  const deleteColumn = (headerToDelete: string) => {
    if (headers.length <= 1) {
      alert('Must have at least one column!');
      return;
    }
    if (confirm(`Are you sure you want to delete the column "${headerToDelete}"?`)) {
      const updatedHeaders = headers.filter(h => h !== headerToDelete);
      const updatedData = tableData.map(row => {
        const copy = { ...row };
        delete copy[headerToDelete];
        return copy;
      });
      onHeadersChange(updatedHeaders);
      onTableDataChange(updatedData);
    }
  };

  return (
    <div className="w-full flex flex-col bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
      
      {/* Grid Toolbar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-b border-gray-100 bg-gray-50/70">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-gray-800">Final Output Grid</h3>
          <div className="group relative">
            <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
            <div className="absolute left-0 bottom-6 hidden group-hover:block w-72 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-xl z-20 leading-relaxed">
              <strong>Invoice details</strong> (Invoice Number, Date, etc.) are synchronized across all rows. 
              <strong>Item details</strong> are unique to each row. Editing or deleting columns will reflect in the exported Excel sheets.
            </div>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => setShowAddColDialog(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-lg shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Column
          </button>
          <button
            onClick={addRow}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 hover:scale-110 transition-transform" />
            Add Row
          </button>
        </div>
      </div>

      {/* Add Column Dialog Popover */}
      {showAddColDialog && (
        <div className="p-4 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between">
          <form onSubmit={addColumn} className="flex items-center gap-2.5 w-full max-w-md">
            <input
              type="text"
              placeholder="Enter new column name..."
              value={newColName}
              onChange={e => setNewColName(e.target.value)}
              className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              autoFocus
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddColDialog(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Scrollable Spreadsheet Table */}
      <div className="w-full overflow-x-auto select-none max-h-[500px] overflow-y-auto">
        <table className="min-w-full divide-y divide-gray-200 border-collapse table-auto">
          <thead className="bg-gray-50/90 sticky top-0 z-10 backdrop-blur-sm shadow-[0_1px_0_0_rgba(229,231,235,1)]">
            <tr>
              <th className="px-3 py-3 w-12 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                Actions
              </th>
              {headers.map(header => {
                const isInvoiceLevel = INVOICE_LEVEL_FIELDS.includes(header);
                return (
                  <th
                    key={header}
                    className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider min-w-[150px] border-r border-gray-200"
                  >
                    <div className="flex items-center justify-between group">
                      <span className="truncate flex items-center gap-1">
                        {header}
                        {isInvoiceLevel && (
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500" title="Invoice level field (Syncs across rows)"></span>
                        )}
                      </span>
                      <button
                        onClick={() => deleteColumn(header)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 ml-2 text-gray-400 hover:text-red-600 rounded hover:bg-gray-200 transition-all"
                        title="Delete column"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tableData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-blue-50/30 transition-colors group">
                {/* Row action: Delete Row */}
                <td className="px-2 py-1.5 text-center align-middle whitespace-nowrap">
                  <button
                    onClick={() => deleteRow(rowIndex)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-md hover:bg-gray-100 transition-colors"
                    title="Delete row"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
                
                {/* Row inputs */}
                {headers.map(header => {
                  const val = row[header] || '';
                  const isInvoiceLevel = INVOICE_LEVEL_FIELDS.includes(header);
                  
                  return (
                    <td
                      key={header}
                      className="px-1.5 py-1 whitespace-nowrap border-r border-gray-150 align-middle"
                    >
                      <input
                        type="text"
                        value={val}
                        onChange={e => handleCellChange(rowIndex, header, e.target.value)}
                        className={`w-full px-2 py-1.5 text-sm border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white text-gray-800 ${
                          isInvoiceLevel && rowIndex > 0 
                            ? 'text-gray-400 font-normal italic bg-gray-50/50' 
                            : 'font-medium'
                        }`}
                        placeholder="..."
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Grid Footer Summary */}
      <div className="flex items-center justify-between p-3 border-t border-gray-150 bg-gray-50 text-xs text-gray-500">
        <span>Rows: {tableData.length} | Columns: {headers.length}</span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Invoice level (Syncs across rows)
        </span>
      </div>

    </div>
  );
}
