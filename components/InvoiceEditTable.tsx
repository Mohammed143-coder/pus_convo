'use client';
import React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { InvoiceData } from '@/lib/invoiceParser';

interface InvoiceEditTableProps {
  data: InvoiceData;
  onChange: (newData: InvoiceData) => void;
}

type FlatField = {
  key: keyof Omit<InvoiceData, 'lineItems' | 'confidence'>;
  label: string;
  value: string;
  confidence: number;
};

const columnHelper = createColumnHelper<FlatField>();

export default function InvoiceEditTable({ data, onChange }: InvoiceEditTableProps) {
  const fields: { key: keyof Omit<InvoiceData, 'lineItems' | 'confidence'>; label: string }[] = [
    { key: 'invoiceNumber', label: 'Invoice No.' },
    { key: 'invoiceDate', label: 'Date' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'vendorName', label: 'Vendor' },
    { key: 'vendorAddress', label: 'Vendor Address' },
    { key: 'billToName', label: 'Bill To' },
    { key: 'billToAddress', label: 'Bill To Address' },
    { key: 'billToGst', label: 'Client GSTIN' },
    { key: 'subtotal', label: 'Subtotal' },
    { key: 'cgst', label: 'CGST' },
    { key: 'sgst', label: 'SGST' },
    { key: 'tax', label: 'Tax' },
    { key: 'grandTotal', label: 'Grand Total' },
    { key: 'paymentTerms', label: 'Payment Terms' },
  ];

  const tableData: FlatField[] = fields.map(f => ({
    key: f.key,
    label: f.label,
    value: data[f.key] as string,
    confidence: data.confidence[f.key] || 0
  }));

  const updateField = (rowIndex: number, columnId: string, value: string) => {
    const row = tableData[rowIndex];
    onChange({
      ...data,
      [row.key]: value
    });
  };

  const columns = React.useMemo(() => [
    columnHelper.accessor('label', {
      header: 'Field Name',
      cell: info => <span className="font-medium text-gray-700">{info.getValue()}</span>,
    }),
    columnHelper.accessor('value', {
      header: 'Extracted Value',
      cell: info => {
        const row = info.row.original;
        const isLowConfidence = row.confidence > 0 && row.confidence < 0.7;
        const isEmpty = row.confidence === 0;
        
        const baseClass = "w-full p-2 border rounded-md outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500";
        const stateClass = isLowConfidence 
          ? "bg-amber-50 border-amber-300" 
          : isEmpty 
            ? "border-gray-200 bg-white" 
            : "border-gray-200 bg-white";

        const val = info.getValue();
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateField) {
                meta.updateField(info.row.index, info.column.id, e.target.value);
              }
            }}
            className={`${baseClass} ${stateClass}`}
          />
        );
      },
    }),
    columnHelper.accessor('confidence', {
      header: 'Match',
      cell: info => {
        const val = info.getValue();
        if (val === 0) return <span className="text-gray-400 text-sm">Not found</span>;
        const percentage = Math.round(val * 100);
        return (
          <span className={`text-sm ${val < 0.7 ? 'text-amber-600 font-medium' : 'text-green-600'}`}>
            {percentage}%
          </span>
        );
      },
    }),
  ], []);

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      updateField
    }
  });

  return (
    <div className="w-full overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <th key={header.id} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {table.getRowModel().rows.map(row => (
            <tr key={row.id} className="hover:bg-gray-50 transition-colors">
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="px-4 py-3 whitespace-nowrap text-sm">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
