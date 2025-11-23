'use client';

import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { EyeIcon, PaintBrushIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

export default function ThemeCustomizer() {
  const { theme, setTheme } = useTheme();
  const [localTheme, setLocalTheme] = useState(theme);
  const [isPreview, setIsPreview] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocalTheme(prev => ({ ...prev, [name]: value }));
  };

  const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalTheme(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    const defaultTheme = {
      logo: '/logo.png',
      primaryColor: '#1E40AF',
      secondaryColor: '#D97706',
      headerFont: "'Inter', sans-serif",
      bodyFont: "'Inter', sans-serif",
      favicon: '/favicon.ico',
    };
    setLocalTheme(defaultTheme);
    if (isPreview) {
      setTheme(defaultTheme);
    }
  };

  const handlePreview = () => {
    setTheme(localTheme);
    setIsPreview(true);
  };

  const handleApply = () => {
    setTheme(localTheme);
    setIsPreview(false);
    // Here you would typically save the theme to a backend
    alert('Theme applied successfully!');
  };

  const googleFonts = [
    'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Oswald', 'Raleway', 'Poppins'
  ];

  return (
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
        <PaintBrushIcon className="h-6 w-6 mr-2 text-green-600" />
        Theme Customization
      </h2>

      <div className="space-y-6">
        {/* Logo URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
          <input
            type="text"
            name="logo"
            value={localTheme.logo}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            placeholder="/logo.png"
          />
        </div>

        {/* Colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
            <div className="flex items-center">
              <input
                type="color"
                name="primaryColor"
                value={localTheme.primaryColor}
                onChange={handleInputChange}
                className="h-10 w-10 p-1 border border-gray-300 rounded-md"
              />
              <input
                type="text"
                name="primaryColor"
                value={localTheme.primaryColor}
                onChange={handleInputChange}
                className="ml-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Color</label>
            <div className="flex items-center">
              <input
                type="color"
                name="secondaryColor"
                value={localTheme.secondaryColor}
                onChange={handleInputChange}
                className="h-10 w-10 p-1 border border-gray-300 rounded-md"
              />
              <input
                type="text"
                name="secondaryColor"
                value={localTheme.secondaryColor}
                onChange={handleInputChange}
                className="ml-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>
        </div>

        {/* Fonts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Header Font</label>
            <select
              name="headerFont"
              value={localTheme.headerFont}
              onChange={handleFontChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="'Inter', sans-serif">Inter (Default)</option>
              {googleFonts.map(font => (
                <option key={font} value={`'${font}', sans-serif`}>{font}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Body Font</label>
            <select
              name="bodyFont"
              value={localTheme.bodyFont}
              onChange={handleFontChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="'Inter', sans-serif">Inter (Default)</option>
              {googleFonts.map(font => (
                <option key={font} value={`'${font}', sans-serif`}>{font}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Favicon */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Favicon URL</label>
          <input
            type="text"
            name="favicon"
            value={localTheme.favicon}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            placeholder="/favicon.ico"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        <button
          onClick={handleReset}
          className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <ArrowPathIcon className="h-5 w-5 mr-2" />
          Reset to Default
        </button>
        <div className="w-full sm:w-auto flex space-x-4">
          <button
            onClick={handlePreview}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-green-600 bg-green-100 hover:bg-blue-200"
          >
            <EyeIcon className="h-5 w-5 mr-2" />
            Preview
          </button>
          <button
            onClick={handleApply}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:opacity-90"
          >
            Apply Changes
          </button>
        </div>
      </div>
      {isPreview && (
        <div className="mt-4 p-3 bg-green-50 border border-blue-200 rounded-md text-sm text-green-700">
          You are in preview mode. Changes are not saved yet. Click 'Apply Changes' to make them permanent.
        </div>
      )}
    </div>
  );
}

