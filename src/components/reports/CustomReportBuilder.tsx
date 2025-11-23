'use client';

import React, { useState, useMemo } from 'react';
import { 
  ArrowDownTrayIcon, 
  ChartBarIcon,
  TableCellsIcon,
  PlusIcon,
  XMarkIcon,
  ArrowsUpDownIcon
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/lib/currency';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const ItemTypes = {
  FIELD: 'field',
};

interface Field {
  id: string;
  name: string;
  type: 'dimension' | 'measure';
}

interface DraggableFieldProps {
  field: Field;
}

const DraggableField: React.FC<DraggableFieldProps> = ({ field }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.FIELD,
    item: { id: field.id, name: field.name, type: field.type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag as any}
      className={`px-3 py-2 mb-2 rounded-md cursor-grab flex items-center text-sm
        ${field.type === 'dimension' ? 'bg-green-100 text-green-800' : 'bg-green-100 text-green-800'}
        ${isDragging ? 'opacity-50' : 'opacity-100'}`}
    >
      <ArrowsUpDownIcon className="h-4 w-4 mr-2" />
      {field.name}
    </div>
  );
};

interface DropZoneProps {
  title: string;
  fields: Field[];
  onDrop: (field: Field) => void;
  onRemove: (fieldId: string) => void;
}

const DropZone: React.FC<DropZoneProps> = ({ title, fields, onDrop, onRemove }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.FIELD,
    drop: (item: Field) => onDrop(item),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  return (
    <div ref={drop as any} className={`p-4 rounded-lg border-2 border-dashed ${isOver ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}>
      <h4 className="text-sm font-semibold text-gray-700 mb-3">{title}</h4>
      <div className="min-h-[50px]">
        {fields.map((field) => (
          <div key={field.id} className="flex items-center justify-between px-3 py-2 mb-2 rounded-md bg-white border border-gray-300 text-sm">
            <span>{field.name}</span>
            <button onClick={() => onRemove(field.id)} className="text-gray-500 hover:text-red-600">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
        {fields.length === 0 && (
          <div className="text-center text-gray-400 text-sm py-4">
            Drop fields here
          </div>
        )}
      </div>
    </div>
  );
};

export default function CustomReportBuilder() {
  const [rows, setRows] = useState<Field[]>([]);
  const [columns, setColumns] = useState<Field[]>([]);
  const [filters, setFilters] = useState<Field[]>([]);
  const [values, setValues] = useState<Field[]>([]);
  const [chartType, setChartType] = useState<'table' | 'bar' | 'line' | 'pie'>('table');

  const availableFields: Field[] = [
    { id: 'orderDate', name: 'Order Date', type: 'dimension' },
    { id: 'sku', name: 'SKU', type: 'dimension' },
    { id: 'productName', name: 'Product Name', type: 'dimension' },
    { id: 'category', name: 'Category', type: 'dimension' },
    { id: 'distributorName', name: 'Distributor Name', type: 'dimension' },
    { id: 'region', name: 'Region', type: 'dimension' },
    { id: 'quantity', name: 'Quantity', type: 'measure' },
    { id: 'revenue', name: 'Revenue', type: 'measure' },
    { id: 'profit', name: 'Profit', type: 'measure' },
  ];

  const handleDrop = (zone: 'rows' | 'columns' | 'filters' | 'values') => (field: Field) => {
    const setters = {
      rows: setRows,
      columns: setColumns,
      filters: setFilters,
      values: setValues,
    };
    setters[zone]((prev) => [...prev, field]);
  };

  const handleRemove = (zone: 'rows' | 'columns' | 'filters' | 'values') => (fieldId: string) => {
    const setters = {
      rows: setRows,
      columns: setColumns,
      filters: setFilters,
      values: setValues,
    };
    setters[zone]((prev) => prev.filter(f => f.id !== fieldId));
  };

  const renderPreview = () => {
    if (rows.length === 0 || values.length === 0) {
      return (
        <div className="text-center py-16 text-gray-500">
          <p>Add at least one field to 'Rows' and one to 'Values' to generate a report.</p>
        </div>
      );
    }

    // This is a mock preview. A real implementation would query and process data.
    return (
      <div>
        <h4 className="text-lg font-semibold mb-4">Report Preview</h4>
        {chartType === 'table' ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead className="bg-gray-50">
                <tr>
                  {rows.map(f => <th key={f.id} className="px-4 py-2 text-left">{f.name}</th>)}
                  {values.map(f => <th key={f.id} className="px-4 py-2 text-left">{f.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => (
                  <tr key={i} className="border-t">
                    {rows.map(f => <td key={f.id} className="px-4 py-2">Sample {f.name} {i + 1}</td>)}
                    {values.map(f => <td key={f.id} className="px-4 py-2">{formatCurrency(Math.random() * 10000)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg font-medium">
                {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart Preview
              </p>
              <p className="text-gray-400 text-sm">
                Visualizing {values.map(f => f.name).join(', ')} by {rows.map(f => f.name).join(', ')}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Custom Report Builder</h2>
            <p className="text-gray-600">Drag and drop fields to create your own report.</p>
          </div>
          <button
            className="mt-4 lg:mt-0 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
            Export Report
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Available Fields */}
          <div className="lg:col-span-1 bg-white p-4 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">Available Fields</h3>
            <h4 className="text-sm font-semibold text-green-600 mb-2">Dimensions</h4>
            {availableFields.filter(f => f.type === 'dimension').map(field => (
              <DraggableField key={field.id} field={field} />
            ))}
            <h4 className="text-sm font-semibold text-green-600 mt-4 mb-2">Measures</h4>
            {availableFields.filter(f => f.type === 'measure').map(field => (
              <DraggableField key={field.id} field={field} />
            ))}
          </div>

          {/* Drop Zones & Preview */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <DropZone title="Rows" fields={rows} onDrop={handleDrop('rows')} onRemove={handleRemove('rows')} />
              <DropZone title="Columns" fields={columns} onDrop={handleDrop('columns')} onRemove={handleRemove('columns')} />
              <DropZone title="Filters" fields={filters} onDrop={handleDrop('filters')} onRemove={handleRemove('filters')} />
              <DropZone title="Values" fields={values} onDrop={handleDrop('values')} onRemove={handleRemove('values')} />
            </div>

            {/* Chart Type Selector */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Visualization Type</h3>
              <div className="flex space-x-2">
                {['table', 'bar', 'line', 'pie'].map(type => (
                  <button
                    key={type}
                    onClick={() => setChartType(type as any)}
                    className={`px-4 py-2 rounded-md text-sm font-medium ${
                      chartType === type ? 'bg-green-600 text-white' : 'bg-white border hover:bg-gray-50'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="bg-white p-6 rounded-lg border">
              {renderPreview()}
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

