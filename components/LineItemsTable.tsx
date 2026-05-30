'use client';
import React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { LineItem } from '@/lib/invoiceParser';
import { Trash2, Plus } from 'lucide-react';

interface LineItemsTableProps {
  items: LineItem[];
  onChange: (newItems: LineItem[]) => void;
}

const columnHelper = createColumnHelper<LineItem>();

export default function LineItemsTable({ items, onChange }: LineItemsTableProps) {
  const updateData = (rowIndex: number, columnId: string, value: string) => {
    const updated = items.map((row, index) => {
      if (index === rowIndex) {
        return { ...items[rowIndex]!, [columnId]: value };
      }
      return row;
    });
    onChange(updated);
  };

  const addRow = () => {
    const newRow = { description: '', hsnCode: '', quantity: '', unitPrice: '', total: '', id: Date.now().toString() };
    const updated = [...items, newRow];
    onChange(updated);
  };

  const deleteRow = (rowIndex: number) => {
    const updated = items.filter((_, idx) => idx !== rowIndex);
    onChange(updated);
  };

  const columns = React.useMemo(() => [
    columnHelper.accessor('description', {
      header: 'Description',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateData) {
                meta.updateData(info.row.index, info.column.id, e.target.value);
              }
            }}
            className="w-full p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white"
            placeholder="Item desc..."
          />
        );
      },
    }),
    columnHelper.accessor('hsnCode', {
      header: 'HSN Code',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateData) {
                meta.updateData(info.row.index, info.column.id, e.target.value);
              }
            }}
            className="w-24 p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white text-left"
            placeholder="HSN..."
          />
        );
      },
    }),
    columnHelper.accessor('quantity', {
      header: 'Qty',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateData) {
                meta.updateData(info.row.index, info.column.id, e.target.value);
              }
            }}
            className="w-20 p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white text-right"
          />
        );
      },
    }),
    columnHelper.accessor('unitPrice', {
      header: 'Unit Price',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateData) {
                meta.updateData(info.row.index, info.column.id, e.target.value);
              }
            }}
            className="w-24 p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white text-right"
          />
        );
      },
    }),
    columnHelper.accessor('total', {
      header: 'Total',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <input
            value={val}
            onChange={e => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const meta = info.table.options.meta as any;
              if (meta && meta.updateData) {
                meta.updateData(info.row.index, info.column.id, e.target.value);
              }
            }}
            className="w-24 p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md outline-none transition-all bg-transparent focus:bg-white text-right font-medium"
          />
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: '',
      cell: info => (
        <button 
          onClick={() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const meta = info.table.options.meta as any;
            if (meta && meta.deleteRow) {
              meta.deleteRow(info.row.index);
            }
          }}
          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          title="Delete row"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )
    })
  ], []);

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      updateData,
      deleteRow
    }
  });

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-800">Line Items</h3>
        <button 
          onClick={addRow}
          className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Row
        </button>
      </div>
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
                  <td key={cell.id} className="px-2 py-1 whitespace-nowrap text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No line items found or added.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
