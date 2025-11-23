'use client';

import React, { useState, useMemo } from 'react';
import { 
  ArrowDownTrayIcon, 
  FunnelIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/lib/currency';

interface ProductData {
  id: string;
  sku: string;
  name: string;
  category: string;
  region: string;
  unitsSold: number;
  revenue: number;
  averageOrderQuantity: number;
  profitMargin: number;
  lastOrderDate: string;
}

export default function ProductAnalyticsReport() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [viewType, setViewType] = useState<'top' | 'bottom'>('top');
  const [sortField, setSortField] = useState<keyof ProductData>('revenue');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Mock data - in a real app, this would come from an API
  const productData: ProductData[] = [
    {
      id: '1',
      sku: 'WF-001',
      name: 'Premium Wheat Flour 50kg',
      category: 'Flour & Grains',
      region: 'Nairobi',
      unitsSold: 2450,
      revenue: 1225000,
      averageOrderQuantity: 25,
      profitMargin: 18.5,
      lastOrderDate: '2024-12-15'
    },
    {
      id: '2',
      sku: 'RS-002',
      name: 'Basmati Rice 25kg',
      category: 'Rice & Cereals',
      region: 'Coast',
      unitsSold: 1890,
      revenue: 945000,
      averageOrderQuantity: 20,
      profitMargin: 22.3,
      lastOrderDate: '2024-12-14'
    },
    {
      id: '3',
      sku: 'OL-003',
      name: 'Cooking Oil 20L Jerry Can',
      category: 'Oils & Fats',
      region: 'Rift Valley',
      unitsSold: 1650,
      revenue: 825000,
      averageOrderQuantity: 15,
      profitMargin: 15.8,
      lastOrderDate: '2024-12-13'
    },
    {
      id: '4',
      sku: 'SG-004',
      name: 'White Sugar 50kg',
      category: 'Sugar & Sweeteners',
      region: 'Nairobi',
      unitsSold: 1420,
      revenue: 710000,
      averageOrderQuantity: 18,
      profitMargin: 12.4,
      lastOrderDate: '2024-12-12'
    },
    {
      id: '5',
      sku: 'ML-005',
      name: 'Long Life Milk 1L (24 pack)',
      category: 'Dairy Products',
      region: 'Central',
      unitsSold: 980,
      revenue: 490000,
      averageOrderQuantity: 12,
      profitMargin: 28.7,
      lastOrderDate: '2024-12-11'
    },
    {
      id: '6',
      sku: 'PS-006',
      name: 'Pasta Spaghetti 500g (20 pack)',
      category: 'Pasta & Noodles',
      region: 'Nyanza',
      unitsSold: 450,
      revenue: 135000,
      averageOrderQuantity: 8,
      profitMargin: 19.2,
      lastOrderDate: '2024-11-28'
    },
    {
      id: '7',
      sku: 'SP-007',
      name: 'Mixed Spices Combo Pack',
      category: 'Spices & Seasonings',
      region: 'Eastern',
      unitsSold: 320,
      revenue: 96000,
      averageOrderQuantity: 6,
      profitMargin: 35.5,
      lastOrderDate: '2024-11-25'
    },
    {
      id: '8',
      sku: 'CN-008',
      name: 'Canned Tomatoes 400g (24 pack)',
      category: 'Canned Goods',
      region: 'Coast',
      unitsSold: 280,
      revenue: 84000,
      averageOrderQuantity: 5,
      profitMargin: 16.8,
      lastOrderDate: '2024-11-20'
    }
  ];

  const categories = ['all', ...Array.from(new Set(productData.map(p => p.category)))];
  const regions = ['all', ...Array.from(new Set(productData.map(p => p.region)))];

  const filteredAndSortedData = useMemo(() => {
    let filtered = productData;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    if (selectedRegion !== 'all') {
      filtered = filtered.filter(p => p.region === selectedRegion);
    }

    const sorted = filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      }
    });

    // Return top 10 or bottom 10 based on viewType
    return viewType === 'top' ? sorted.slice(0, 10) : sorted.slice(-10).reverse();
  }, [selectedCategory, selectedRegion, viewType, sortField, sortDirection]);

  const handleSort = (field: keyof ProductData) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const exportToCSV = () => {
    const headers = ['SKU', 'Product Name', 'Category', 'Region', 'Units Sold', 'Revenue', 'Avg Order Qty', 'Profit Margin %', 'Last Order Date'];
    const csvData = filteredAndSortedData.map(product => [
      product.sku,
      product.name,
      product.category,
      product.region,
      product.unitsSold,
      product.revenue,
      product.averageOrderQuantity,
      product.profitMargin,
      product.lastOrderDate
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-analytics-${viewType}-performers.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalRevenue = filteredAndSortedData.reduce((sum, p) => sum + p.revenue, 0);
  const totalUnits = filteredAndSortedData.reduce((sum, p) => sum + p.unitsSold, 0);
  const averageMargin = filteredAndSortedData.reduce((sum, p) => sum + p.profitMargin, 0) / filteredAndSortedData.length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Analytics Report</h2>
          <p className="text-gray-600">Top and bottom-selling products with performance metrics</p>
        </div>
        <button
          onClick={exportToCSV}
          className="mt-4 lg:mt-0 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Performance View</label>
          <select
            value={viewType}
            onChange={(e) => setViewType(e.target.value as 'top' | 'bottom')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            <option value="top">Top Performers</option>
            <option value="bottom">Bottom Performers</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Region</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            {regions.map(region => (
              <option key={region} value={region}>
                {region === 'all' ? 'All Regions' : region}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Revenue</h3>
          <p className="text-2xl font-bold text-green-900">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Units Sold</h3>
          <p className="text-2xl font-bold text-blue-900">{totalUnits.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-purple-600 mb-1">Average Margin</h3>
          <p className="text-2xl font-bold text-purple-900">{averageMargin.toFixed(1)}%</p>
        </div>
      </div>

      {/* Performance Indicator */}
      <div className="mb-6 p-4 rounded-lg border-l-4 border-green-500 bg-green-50">
        <div className="flex items-center">
          <ChartBarIcon className="h-6 w-6 text-green-600 mr-2" />
          <span className="text-green-800 font-medium">
            Showing {viewType === 'top' ? 'Top' : 'Bottom'} {filteredAndSortedData.length} Products
            {selectedCategory !== 'all' && ` in ${selectedCategory}`}
            {selectedRegion !== 'all' && ` for ${selectedRegion} Region`}
          </span>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              {[
                { key: 'sku', label: 'SKU' },
                { key: 'name', label: 'Product Name' },
                { key: 'category', label: 'Category' },
                { key: 'region', label: 'Region' },
                { key: 'unitsSold', label: 'Units Sold' },
                { key: 'revenue', label: 'Revenue' },
                { key: 'averageOrderQuantity', label: 'Avg Order Qty' },
                { key: 'profitMargin', label: 'Profit Margin %' }
              ].map(column => (
                <th
                  key={column.key}
                  onClick={() => handleSort(column.key as keyof ProductData)}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <span>{column.label}</span>
                    {sortField === column.key && (
                      sortDirection === 'asc' ? 
                      <ArrowUpIcon className="h-4 w-4" /> : 
                      <ArrowDownIcon className="h-4 w-4" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAndSortedData.map((product, index) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <div className="flex items-center">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mr-2 ${
                      viewType === 'top' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {index + 1}
                    </span>
                    {product.sku}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{product.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {product.category}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {product.region}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {product.unitsSold.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatCurrency(product.revenue)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {product.averageOrderQuantity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    product.profitMargin >= 20 ? 'bg-green-100 text-green-800' :
                    product.profitMargin >= 15 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {product.profitMargin.toFixed(1)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

