'use client';

import React, { useState, useMemo } from 'react';
import { 
  CalendarIcon, 
  ArrowDownTrayIcon, 
  FunnelIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/lib/currency';

interface DistributorData {
  id: string;
  name: string;
  region: string;
  currentYearSales: number;
  previousYearSales: number;
  ordersCount: number;
  averageOrderValue: number;
  lastOrderDate: string;
}

export default function DistributorPerformanceReport() {
  const [dateRange, setDateRange] = useState({
    startDate: '2024-01-01',
    endDate: '2024-12-31'
  });
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [sortField, setSortField] = useState<keyof DistributorData>('currentYearSales');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Mock data - in a real app, this would come from an API
  const distributorData: DistributorData[] = [
    {
      id: '1',
      name: 'Nairobi Central Distributors',
      region: 'Nairobi',
      currentYearSales: 2850000,
      previousYearSales: 2450000,
      ordersCount: 156,
      averageOrderValue: 18269,
      lastOrderDate: '2024-12-15'
    },
    {
      id: '2',
      name: 'Mombasa Coast Wholesale',
      region: 'Coast',
      currentYearSales: 1950000,
      previousYearSales: 1750000,
      ordersCount: 134,
      averageOrderValue: 14552,
      lastOrderDate: '2024-12-12'
    },
    {
      id: '3',
      name: 'Kisumu Lake Suppliers',
      region: 'Nyanza',
      currentYearSales: 1420000,
      previousYearSales: 1680000,
      ordersCount: 98,
      averageOrderValue: 14490,
      lastOrderDate: '2024-12-10'
    },
    {
      id: '4',
      name: 'Eldoret Rift Valley Trading',
      region: 'Rift Valley',
      currentYearSales: 1850000,
      previousYearSales: 1550000,
      ordersCount: 142,
      averageOrderValue: 13028,
      lastOrderDate: '2024-12-14'
    },
    {
      id: '5',
      name: 'Nakuru Highland Distributors',
      region: 'Rift Valley',
      currentYearSales: 1380000,
      previousYearSales: 1290000,
      ordersCount: 89,
      averageOrderValue: 15506,
      lastOrderDate: '2024-12-13'
    }
  ];

  const regions = ['all', ...Array.from(new Set(distributorData.map(d => d.region)))];

  const filteredAndSortedData = useMemo(() => {
    let filtered = distributorData;
    
    if (selectedRegion !== 'all') {
      filtered = filtered.filter(d => d.region === selectedRegion);
    }

    return filtered.sort((a, b) => {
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
  }, [selectedRegion, sortField, sortDirection]);

  const calculateGrowth = (current: number, previous: number) => {
    const growth = ((current - previous) / previous) * 100;
    return growth;
  };

  const handleSort = (field: keyof DistributorData) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const exportToCSV = () => {
    const headers = ['Distributor Name', 'Region', 'Current Year Sales', 'Previous Year Sales', 'YoY Growth %', 'Orders Count', 'Average Order Value', 'Last Order Date'];
    const csvData = filteredAndSortedData.map(distributor => [
      distributor.name,
      distributor.region,
      distributor.currentYearSales,
      distributor.previousYearSales,
      calculateGrowth(distributor.currentYearSales, distributor.previousYearSales).toFixed(2),
      distributor.ordersCount,
      distributor.averageOrderValue,
      distributor.lastOrderDate
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `distributor-performance-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalSales = filteredAndSortedData.reduce((sum, d) => sum + d.currentYearSales, 0);
  const totalOrders = filteredAndSortedData.reduce((sum, d) => sum + d.ordersCount, 0);
  const averageGrowth = filteredAndSortedData.reduce((sum, d) => 
    sum + calculateGrowth(d.currentYearSales, d.previousYearSales), 0
  ) / filteredAndSortedData.length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Distributor Performance Report</h2>
          <p className="text-gray-600">Sales by distributor with year-over-year growth analysis</p>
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
          </div>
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
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Sales</h3>
          <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalSales)}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Orders</h3>
          <p className="text-2xl font-bold text-green-900">{totalOrders.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-purple-600 mb-1">Average Growth</h3>
          <p className={`text-2xl font-bold ${averageGrowth >= 0 ? 'text-green-900' : 'text-red-900'}`}>
            {averageGrowth >= 0 ? '+' : ''}{averageGrowth.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              {[
                { key: 'name', label: 'Distributor Name' },
                { key: 'region', label: 'Region' },
                { key: 'currentYearSales', label: 'Current Year Sales' },
                { key: 'previousYearSales', label: 'Previous Year Sales' },
                { key: 'ordersCount', label: 'Orders' },
                { key: 'averageOrderValue', label: 'Avg Order Value' }
              ].map(column => (
                <th
                  key={column.key}
                  onClick={() => handleSort(column.key as keyof DistributorData)}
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                YoY Growth
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAndSortedData.map((distributor) => {
              const growth = calculateGrowth(distributor.currentYearSales, distributor.previousYearSales);
              return (
                <tr key={distributor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{distributor.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {distributor.region}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(distributor.currentYearSales)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(distributor.previousYearSales)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {distributor.ordersCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(distributor.averageOrderValue)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className={`flex items-center ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {growth >= 0 ? (
                        <ArrowUpIcon className="h-4 w-4 mr-1" />
                      ) : (
                        <ArrowDownIcon className="h-4 w-4 mr-1" />
                      )}
                      {Math.abs(growth).toFixed(1)}%
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

