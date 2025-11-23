'use client';

import React, { useState } from 'react';
import { 
  ChartBarIcon, 
  DocumentArrowDownIcon, 
  FunnelIcon,
  CalendarIcon,
  MapIcon,
  ArrowTrendingUpIcon,
  BuildingOfficeIcon,
  CubeIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline';
import DistributorPerformanceReport from '@/components/reports/DistributorPerformanceReport';
import ProductAnalyticsReport from '@/components/reports/ProductAnalyticsReport';
import SalesTrendsReport from '@/components/reports/SalesTrendsReport';
import GeographicDemandReport from '@/components/reports/GeographicDemandReport';
import CustomReportBuilder from '@/components/reports/CustomReportBuilder';

type ReportType = 'distributor' | 'product' | 'sales-trends' | 'geographic' | 'custom';

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportType>('distributor');

  const reportTypes = [
    {
      id: 'distributor' as ReportType,
      name: 'Distributor Performance',
      description: 'Sales by distributor with YoY growth analysis',
      icon: BuildingOfficeIcon,
      color: 'bg-blue-500'
    },
    {
      id: 'product' as ReportType,
      name: 'Product Analytics',
      description: 'Top and bottom-selling products by category',
      icon: CubeIcon,
      color: 'bg-green-500'
    },
    {
      id: 'sales-trends' as ReportType,
      name: 'Sales Trends',
      description: 'Revenue and unit sales trends over time',
      icon: ArrowTrendingUpIcon,
      color: 'bg-purple-500'
    },
    {
      id: 'geographic' as ReportType,
      name: 'Geographic Demand',
      description: 'Sales heatmap by state/region',
      icon: MapIcon,
      color: 'bg-orange-500'
    },
    {
      id: 'custom' as ReportType,
      name: 'Custom Report Builder',
      description: 'Create custom reports with drag & drop',
      icon: WrenchScrewdriverIcon,
      color: 'bg-indigo-500'
    }
  ];

  const renderActiveReport = () => {
    switch (activeReport) {
      case 'distributor':
        return <DistributorPerformanceReport />;
      case 'product':
        return <ProductAnalyticsReport />;
      case 'sales-trends':
        return <SalesTrendsReport />;
      case 'geographic':
        return <GeographicDemandReport />;
      case 'custom':
        return <CustomReportBuilder />;
      default:
        return <DistributorPerformanceReport />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <ChartBarIcon className="h-8 w-8 mr-3 text-blue-600" />
            Advanced Reporting & Analytics
          </h1>
          <p className="mt-2 text-gray-600">
            Transform raw data into actionable business intelligence with our comprehensive reporting suite.
          </p>
        </div>

        {/* Report Type Selector */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {reportTypes.map((report) => {
              const IconComponent = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveReport(report.id)}
                  className={`
                    p-4 rounded-lg border-2 transition-all duration-200 text-left
                    ${activeReport === report.id 
                      ? 'border-blue-500 bg-blue-50 shadow-md' 
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }
                  `}
                >
                  <div className="flex items-center mb-2">
                    <div className={`p-2 rounded-lg ${report.color} bg-opacity-10 mr-3`}>
                      <IconComponent className={`h-6 w-6 ${report.color.replace('bg-', 'text-')}`} />
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">
                    {report.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {report.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Report Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {renderActiveReport()}
        </div>
      </div>
    </div>
  );
}