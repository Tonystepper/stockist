'use client';

import React, { useState, useMemo } from 'react';
import { 
  ArrowDownTrayIcon, 
  CalendarIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  CubeIcon
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/lib/currency';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface SalesData {
  period: string;
  revenue: number;
  unitsSold: number;
  ordersCount: number;
  averageOrderValue: number;
}

export default function SalesTrendsReport() {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [viewBy, setViewBy] = useState<'overall' | 'product' | 'category' | 'distributor'>('overall');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');

  // Mock data - in a real app, this would come from an API
  const generateSalesData = (): SalesData[] => {
    const data: SalesData[] = [];
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    if (timeframe === 'monthly') {
      months.forEach((month, index) => {
        const baseRevenue = 1500000 + (index * 120000) + (Math.random() * 300000);
        const baseUnits = Math.floor(baseRevenue / 450);
        data.push({
          period: month,
          revenue: Math.floor(baseRevenue),
          unitsSold: baseUnits,
          ordersCount: Math.floor(baseUnits / 15),
          averageOrderValue: Math.floor(baseRevenue / (baseUnits / 15))
        });
      });
    } else if (timeframe === 'weekly') {
      for (let i = 1; i <= 12; i++) {
        const baseRevenue = 350000 + (Math.random() * 150000);
        const baseUnits = Math.floor(baseRevenue / 450);
        data.push({
          period: `Week ${i}`,
          revenue: Math.floor(baseRevenue),
          unitsSold: baseUnits,
          ordersCount: Math.floor(baseUnits / 15),
          averageOrderValue: Math.floor(baseRevenue / (baseUnits / 15))
        });
      }
    } else {
      for (let i = 1; i <= 30; i++) {
        const baseRevenue = 80000 + (Math.random() * 40000);
        const baseUnits = Math.floor(baseRevenue / 450);
        data.push({
          period: `Day ${i}`,
          revenue: Math.floor(baseRevenue),
          unitsSold: baseUnits,
          ordersCount: Math.floor(baseUnits / 15),
          averageOrderValue: Math.floor(baseRevenue / (baseUnits / 15))
        });
      }
    }

    return data;
  };

  const salesData = useMemo(() => generateSalesData(), [timeframe]);

  const chartData = {
    labels: salesData.map(d => d.period),
    datasets: [
      {
        label: 'Revenue (KES)',
        data: salesData.map(d => d.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Units Sold',
        data: salesData.map(d => d.unitsSold),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        yAxisID: 'y1',
        tension: 0.4,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: `Sales Trends - ${timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} View`,
      },
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time Period'
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Revenue (KES)'
        },
        ticks: {
          callback: function(value: any) {
            return 'KES ' + value.toLocaleString();
          }
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Units Sold'
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const exportToCSV = () => {
    const headers = ['Period', 'Revenue', 'Units Sold', 'Orders Count', 'Average Order Value'];
    const csvData = salesData.map(data => [
      data.period,
      data.revenue,
      data.unitsSold,
      data.ordersCount,
      data.averageOrderValue
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-trends-${timeframe}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalRevenue = salesData.reduce((sum, d) => sum + d.revenue, 0);
  const totalUnits = salesData.reduce((sum, d) => sum + d.unitsSold, 0);
  const totalOrders = salesData.reduce((sum, d) => sum + d.ordersCount, 0);
  const averageOrderValue = totalRevenue / totalOrders;

  // Calculate growth trend
  const firstPeriod = salesData[0];
  const lastPeriod = salesData[salesData.length - 1];
  const revenueGrowth = ((lastPeriod.revenue - firstPeriod.revenue) / firstPeriod.revenue) * 100;

  const filterOptions = {
    overall: ['all'],
    product: ['all', 'Premium Wheat Flour 50kg', 'Basmati Rice 25kg', 'Cooking Oil 20L', 'White Sugar 50kg'],
    category: ['all', 'Flour & Grains', 'Rice & Cereals', 'Oils & Fats', 'Sugar & Sweeteners'],
    distributor: ['all', 'Nairobi Central Distributors', 'Mombasa Coast Wholesale', 'Kisumu Lake Suppliers']
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sales Trends Report</h2>
          <p className="text-gray-600">Revenue and unit sales trends with comprehensive analytics</p>
        </div>
        <button
          onClick={exportToCSV}
          className="mt-4 lg:mt-0 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Timeframe</label>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">View By</label>
          <select
            value={viewBy}
            onChange={(e) => setViewBy(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            <option value="overall">Overall</option>
            <option value="product">Product</option>
            <option value="category">Category</option>
            <option value="distributor">Distributor Group</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter</label>
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            {filterOptions[viewBy].map(option => (
              <option key={option} value={option}>
                {option === 'all' ? 'All' : option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Chart Type</label>
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
          >
            <option value="line">Line Chart</option>
            <option value="bar">Bar Chart</option>
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center">
            <CurrencyDollarIcon className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-green-600 mb-1">Total Revenue</h3>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center">
            <CubeIcon className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-green-600 mb-1">Total Units</h3>
              <p className="text-2xl font-bold text-green-900">{totalUnits.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center">
            <ChartBarIcon className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-purple-600 mb-1">Total Orders</h3>
              <p className="text-2xl font-bold text-purple-900">{totalOrders.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center">
            <CalendarIcon className="h-8 w-8 text-orange-600 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-orange-600 mb-1">Growth Trend</h3>
              <p className={`text-2xl font-bold ${revenueGrowth >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                {revenueGrowth >= 0 ? '+' : ''}{revenueGrowth.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <div className="h-96">
          {chartType === 'line' ? (
            <Line data={chartData} options={chartOptions} />
          ) : (
            <Bar data={chartData} options={chartOptions} />
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Period
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Revenue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Units Sold
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Orders
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Avg Order Value
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {salesData.map((data, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {data.period}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(data.revenue)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {data.unitsSold.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {data.ordersCount.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(data.averageOrderValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

