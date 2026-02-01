'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { filesApi } from '../api/api';

const Header = () => {
  const pathname = usePathname();
  
  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState('costco');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Main tabs configuration
  const mainTabs = [
    { name: 'Dashboard', path: '/' },
    { name: 'Expenses', path: '/expenses' },
    { name: 'Incomes', path: '/incomes' },
    { name: 'Invest', path: '/investments' },
    { name: 'Cash', path: '/cash' },
    { name: 'Loans', path: '/loans' }
  ];

  // Get currently active tab
  const getActiveTab = () => {
    return mainTabs.find(tab => pathname === tab.path) || mainTabs[0];
  };

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = [
        'text/csv',
        'application/json',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];

      if (allowedTypes.includes(file.type) || file.name.endsWith('.csv') || file.name.endsWith('.json') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setSelectedFile(file);
        setUploadError(null);
      } else {
        setUploadError('Please select a CSV, JSON, or Excel file');
        setSelectedFile(null);
      }
    }
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select a file');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const result = await filesApi.upload(selectedFile, selectedAccount);
      console.log('Upload successful:', result);

      setShowUploadModal(false);
      setSelectedFile(null);
      setSelectedAccount('costco');
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    if (!uploading) {
      setShowUploadModal(false);
      setSelectedFile(null);
      setSelectedAccount('costco');
      setUploadError(null);
    }
  };

  // Check if upload button should be shown
  const shouldShowUploadButton = () => {
    const activeTab = getActiveTab();
    return ['/', '/expenses', '/incomes'].includes(activeTab.path);
  };

  // Check if add account button should be shown
  const shouldShowAddAccountButton = () => {
    const activeTab = getActiveTab();
    return activeTab.path === '/investments';
  };

  return (
    <>
      {/* 主头部 - 包含选项卡 */}
      <header className="bg-white shadow">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* 应用标题 */}
            <div className="flex-shrink-0">
              <span className="text-xl font-bold text-gray-800">Finances App</span>
            </div>
            
            {/* 主选项卡 */}
            <nav className="hidden md:flex space-x-8">
              {mainTabs.map((tab) => (
                <Link
                  key={tab.name}
                  href={tab.path}
                  className={`${pathname === tab.path
                      ? 'border-blue-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                >
                  {tab.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* 子标题操作栏 */}
        <div className="bg-gray-50 border-t">
          <div className="container mx-auto px-4 py-3">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  {getActiveTab().name}
                </h2>
                <p className="text-sm text-gray-600">
                  {getActiveTab().name === 'Dashboard' ? 'Financial Overview' : 
                   getActiveTab().name === 'Expenses' ? 'Expense Management' :
                   getActiveTab().name === 'Incomes' ? 'Income Management' :
                   getActiveTab().name === 'Invest' ? 'Investment Accounts' :
                   getActiveTab().name === 'Cash' ? 'Cash Management' : 'Loan Management'}
                </p>
              </div>
              
              <div className="flex space-x-3">
                {/* 上传按钮 - 仅在仪表板、支出、收入页面显示 */}
                {shouldShowUploadButton() && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm"
                  >
                    Upload Data
                  </button>
                )}
                
                {/* 添加账户按钮 - 仅在投资页面显示 */}
                {shouldShowAddAccountButton() && (
                  <button
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm"
                  >
                    Add Account
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 上传模态框 */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold mb-4">Upload Financial Data</h2>

            <div className="space-y-4">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <input
                  type="file"
                  accept=".csv,.json,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="w-full border border-gray-300 rounded-md p-2 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: CSV, JSON, Excel (.xlsx, .xls)
                </p>
              </div>

              {/* Account Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account
                </label>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                  disabled={uploading}
                >
                  <option value="costco">Costco</option>
                  <option value="deposit">Deposit</option>
                  <option value="savings">Savings</option>
                  <option value="credit">Credit</option>
                </select>
              </div>

              {/* Selected File Display */}
              {selectedFile && (
                <div className="bg-gray-50 p-3 rounded-md">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Selected file:</span> {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Size: {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              )}

              {/* Error Display */}
              {uploadError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-800 text-sm">{uploadError}</p>
                </div>
              )}
            </div>

            {/* Modal Buttons */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={handleCloseModal}
                disabled={uploading}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;