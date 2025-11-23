'use client';

import React, { useState } from 'react';
import { 
  ArrowDownTrayIcon, 
  MapIcon,
  ChartBarIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/lib/currency';

interface RegionData {
  id: string;
  region: string;
  county: string;
  revenue: number;
  orders: number;
  distributors: number;
  topProduct: string;
  growth: number;
  marketShare: number;
}

export default function GeographicDemandReport() {
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [sortField, setSortField] = useState<keyof RegionData>('revenue');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Mock data representing Kenya's regions and counties
  const regionData: RegionData[] = [
    {
      id: '1',
      region: 'Nairobi',
      county: 'Nairobi',
      revenue: 4250000,
      orders: 285,
      distributors: 12,
      topProduct: 'Premium Wheat Flour 50kg',
      growth: 18.5,
      marketShare: 28.2
    },
    {
      id: '2',
      region: 'Central',
      county: 'Kiambu',
      revenue: 2850000,
      orders: 198,
      distributors: 8,
      topProduct: 'Basmati Rice 25kg',
      growth: 15.3,
      marketShare: 18.9
    },
    {
      id: '3',
      region: 'Coast',
      county: 'Mombasa',
      revenue: 2650000,
      orders: 176,
      distributors: 7,
      topProduct: 'Cooking Oil 20L Jerry Can',
      growth: 12.8,
      marketShare: 17.6
    },
    {
      id: '4',
      region: 'Rift Valley',
      county: 'Nakuru',
      revenue: 2180000,
      orders: 154,
      distributors: 9,
      topProduct: 'White Sugar 50kg',
      growth: 22.1,
      marketShare: 14.5
    },
    {
      id: '5',
      region: 'Rift Valley',
      county: 'Uasin Gishu',
      revenue: 1950000,
      orders: 142,
      distributors: 6,
      topProduct: 'Premium Wheat Flour 50kg',
      growth: 19.7,
      marketShare: 12.9
    },
    {
      id: '6',
      region: 'Western',
      county: 'Kakamega',
      revenue: 1420000,
      orders: 98,
      distributors: 5,
      topProduct: 'Long Life Milk 1L (24 pack)',
      growth: 8.4,
      marketShare: 9.4
    },
    {
      id: '7',
      region: 'Nyanza',
      county: 'Kisumu',
      revenue: 1380000,
      orders: 95,
      distributors: 4,
      topProduct: 'Basmati Rice 25kg',
      growth: -3.2,
      marketShare: 9.2
    },
    {
      id: '8',
      region: 'Eastern',
      county: 'Machakos',
      revenue: 980000,
      orders: 67,
      distributors: 3,
      topProduct: 'Cooking Oil 20L Jerry Can',
      growth: 14.6,
      marketShare: 6.5
    },
    {
      id: '9',
      region: 'North Eastern',
      county: 'Garissa',
      revenue: 420000,
      orders: 28,
      distributors: 2,
      topProduct: 'White Sugar 50kg',
      growth: 25.8,
      marketShare: 2.8
    }
  ];

  const regions = ['all', ...Array.from(new Set(regionData.map(d => d.region)))];

  const filteredAndSortedData = React.useMemo(() => {
    let filtered = regionData;
    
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

  const handleSort = (field: keyof RegionData) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const exportToCSV = () => {
    const headers = ['Region', 'County', 'Revenue', 'Orders', 'Distributors', 'Top Product', 'Growth %', 'Market Share %'];
    const csvData = filteredAndSortedData.map(region => [
      region.region,
      region.county,
      region.revenue,
      region.orders,
      region.distributors,
      region.topProduct,
      region.growth.toFixed(1),
      region.marketShare.toFixed(1)
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geographic-demand-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalRevenue = filteredAndSortedData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = filteredAndSortedData.reduce((sum, d) => sum + d.orders, 0);
  const totalDistributors = filteredAndSortedData.reduce((sum, d) => sum + d.distributors, 0);
  const averageGrowth = filteredAndSortedData.reduce((sum, d) => sum + d.growth, 0) / filteredAndSortedData.length;

  // Get top and bottom performing regions
  const topRegion = filteredAndSortedData[0];
  const bottomRegion = filteredAndSortedData[filteredAndSortedData.length - 1];

  const getHeatmapColor = (marketShare: number) => {
    if (marketShare >= 20) return 'bg-red-600';
    if (marketShare >= 15) return 'bg-red-400';
    if (marketShare >= 10) return 'bg-orange-400';
    if (marketShare >= 5) return 'bg-yellow-400';
    return 'bg-green-200';
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Geographic Demand Report</h2>
          <p className="text-gray-600">Sales heatmap by state/region for marketing and inventory planning</p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Region Filter</label>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Revenue</h3>
          <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-600 mb-1">Total Orders</h3>
          <p className="text-2xl font-bold text-green-900">{totalOrders.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-purple-600 mb-1">Active Distributors</h3>
          <p className="text-2xl font-bold text-purple-900">{totalDistributors}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-orange-600 mb-1">Average Growth</h3>
          <p className={`text-2xl font-bold ${averageGrowth >= 0 ? 'text-green-900' : 'text-red-900'}`}>
            {averageGrowth >= 0 ? '+' : ''}{averageGrowth.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Market Performance Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-green-800 mb-2 flex items-center">
            <ArrowUpIcon className="h-5 w-5 mr-2" />
            Top Performing Region
          </h3>
          <div className="text-green-700">
            <p className="font-medium">{topRegion?.county}, {topRegion?.region}</p>
            <p className="text-sm">Revenue: {formatCurrency(topRegion?.revenue || 0)}</p>
            <p className="text-sm">Market Share: {topRegion?.marketShare.toFixed(1)}%</p>
            <p className="text-sm">Growth: +{topRegion?.growth.toFixed(1)}%</p>
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-orange-800 mb-2 flex items-center">
            <ArrowDownIcon className="h-5 w-5 mr-2" />
            Opportunity Region
          </h3>
          <div className="text-orange-700">
            <p className="font-medium">{bottomRegion?.county}, {bottomRegion?.region}</p>
            <p className="text-sm">Revenue: {formatCurrency(bottomRegion?.revenue || 0)}</p>
            <p className="text-sm">Market Share: {bottomRegion?.marketShare.toFixed(1)}%</p>
            <p className="text-sm">Potential for expansion and marketing focus</p>
          </div>
        </div>
      </div>

      {/* Visual Heatmap */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <MapIcon className="h-6 w-6 mr-2 text-green-600" />
          Market Share Heatmap
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAndSortedData.map((region) => (
            <div
              key={region.id}
              className={`p-4 rounded-lg border-2 ${getHeatmapColor(region.marketShare)} bg-opacity-80 text-white`}
            >
              <h4 className="font-semibold text-sm">{region.county}</h4>
              <p className="text-xs opacity-90">{region.region}</p>
              <p className="text-lg font-bold mt-2">{region.marketShare.toFixed(1)}%</p>
              <p className="text-xs mt-1">{formatCurrency(region.revenue)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center space-x-4">
          <span className="text-sm text-gray-600">Market Share:</span>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-200 rounded"></div>
            <span className="text-xs">0-5%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span className="text-xs">5-10%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span className="text-xs">10-15%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-400 rounded"></div>
            <span className="text-xs">15-20%</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-600 rounded"></div>
            <span className="text-xs">20%+</span>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              {[
                { key: 'region', label: 'Region' },
                { key: 'county', label: 'County' },
                { key: 'revenue', label: 'Revenue' },
                { key: 'orders', label: 'Orders' },
                { key: 'distributors', label: 'Distributors' },
                { key: 'topProduct', label: 'Top Product' },
                { key: 'growth', label: 'Growth %' },
                { key: 'marketShare', label: 'Market Share %' }
              ].map(column => (
                <th
                  key={column.key}
                  onClick={() => handleSort(column.key as keyof RegionData)}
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
            {filteredAndSortedData.map((region) => (
              <tr key={region.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {region.region}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {region.county}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatCurrency(region.revenue)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {region.orders}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {region.distributors}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {region.topProduct}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className={`flex items-center ${region.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {region.growth >= 0 ? (
                      <ArrowUpIcon className="h-4 w-4 mr-1" />
                    ) : (
                      <ArrowDownIcon className="h-4 w-4 mr-1" />
                    )}
                    {Math.abs(region.growth).toFixed(1)}%
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${Math.min(region.marketShare * 2, 100)}%` }}
                      ></div>
                    </div>
                    <span className="font-medium">{region.marketShare.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

