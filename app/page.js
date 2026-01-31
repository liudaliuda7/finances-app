// app/page.js
'use client';

import { useState, useEffect } from 'react';
import {
  BarChart, Bar, Brush, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { expensesApi, incomeApi } from '../api/api';

// Consistent color palette for all charts
const COLORS = {
  fun: [136, 132, 216],
  bills: [130, 202, 157],
  home: [255, 198, 88],
  food: [255, 128, 66],
  car: [0, 136, 254],
  mortgage: [0, 196, 159],
  child: [255, 187, 40],
  other: [255, 128, 66],
  uncategorized: [128, 128, 128],

  salary: [136, 132, 216],
  government: [130, 202, 157],
  interest: [255, 198, 88],
  rebate: [255, 128, 66],
  other_income: [0, 136, 254],
};

// Helper function to prepare stacked bar data from API data
const prepareStackedDataFromAPI = (transactions, type) => {
  const categoryData = {};
  
  transactions
    .filter(t => t.type === type)
    .forEach(transaction => {
      const category = transaction.category || 'uncategorized';
      const subcategory = transaction.subcategory || 'other';
      
      if (!categoryData[category]) {
        categoryData[category] = {};
      }
      
      if (!categoryData[category][subcategory]) {
        categoryData[category][subcategory] = 0;
      }
      
      categoryData[category][subcategory] += Math.abs(transaction.amount);
    });

  return Object.entries(categoryData).map(([category, subcategories]) => {
    return {
      name: category,
      ...subcategories,
      total: Object.values(subcategories).reduce((sum, value) => sum + value, 0)
    };
  });
};

// Helper function to prepare monthly trend data from API data
const prepareMonthlyTrendData = (transactions, type) => {
  const monthlyData = {};
  
  transactions
    .filter(t => t.type === type)
    .forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const category = transaction.category || 'uncategorized';
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey };
      }
      
      if (!monthlyData[monthKey][category]) {
        monthlyData[monthKey][category] = 0;
      }
      
      monthlyData[monthKey][category] += Math.abs(transaction.amount);
    });

  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
};

export default function Dashboard() {
  const [selectedYear, setSelectedYear] = useState(2023);
  const [selectedMonth, setSelectedMonth] = useState(12); // December
  const [transactionType, setTransactionType] = useState('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  
  // New filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [amountFrom, setAmountFrom] = useState('');
  const [amountTo, setAmountTo] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subcategoryFilter, setSubcategoryFilter] = useState('all');
  
  // API data state
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Load all data in parallel
        const [expensesData, incomesData] = await Promise.all([
          expensesApi.getAll(),
          incomeApi.getAll()
        ]);
        
        setExpenses(expensesData || []);
        setIncomes(incomesData || []);

        // Combine and format transactions
        const allTransactions = [
          ...(expensesData || []).map(t => ({ ...t, type: 'expense' })),
          ...(incomesData || []).map(t => ({ ...t, type: 'income' }))
        ];
        
        setTransactions(allTransactions);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load data from server');
        // Set empty arrays as fallback
        setExpenses([]);
        setIncomes([]);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Helper function to get month name for display
  const getMonthName = (monthNum) => {
    return new Date(0, monthNum - 1).toLocaleString('default', { month: 'long' });
  };

  // Prepare chart data from API data
  const expenseStackedData = prepareStackedDataFromAPI(transactions, 'expense');
  const incomeStackedData = prepareStackedDataFromAPI(transactions, 'income');
  const expenseTrendData = prepareMonthlyTrendData(transactions, 'expense');
  const incomeTrendData = prepareMonthlyTrendData(transactions, 'income');

  // Get unique categories and subcategories for filter dropdowns
  const uniqueCategories = [...new Set(transactions.map(t => t.category || 'uncategorized'))].sort();
  const subcategoriesByCategory = uniqueCategories.reduce((acc, category) => {
    acc[category] = [...new Set(
      transactions
        .filter(t => (t.category || 'uncategorized') === category && t.subcategory)
        .map(t => t.subcategory)
    )].sort();
    return acc;
  }, {});

  // Subcategory options for the selected category
  const subcategoryOptions = categoryFilter !== 'all' ? subcategoriesByCategory[categoryFilter] || [] : [];

  // Filter transactions based on all filters
  const filteredTransactions = transactions.filter(transaction => {
    // Type filter
    if (transactionType !== 'all' && transaction.type !== transactionType) return false;
    
    // Search filter
    if (searchTerm && !transaction.info?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    // Date range filter
    if (dateFrom && new Date(transaction.date) < new Date(dateFrom)) return false;
    if (dateTo && new Date(transaction.date) > new Date(dateTo)) return false;
    
    // Amount range filter
    const amount = Math.abs(transaction.amount);
    if (amountFrom && amount < parseFloat(amountFrom)) return false;
    if (amountTo && amount > parseFloat(amountTo)) return false;
    
    // Category filter
    if (categoryFilter !== 'all' && (transaction.category || 'uncategorized') !== categoryFilter) return false;
    // Subcategory filter
    if (subcategoryFilter && subcategoryFilter !== 'all' && transaction.subcategory !== subcategoryFilter) return false;
    
    return true;
  }).sort((a, b) => {
    let comparison = 0;

    if (sortField === 'date') {
      comparison = new Date(a.date) - new Date(b.date);
    } else if (sortField === 'amount') {
      comparison = a.amount - b.amount;
    } else if (sortField === 'category') {
      comparison = (a.category || 'uncategorized').localeCompare(b.category || 'uncategorized');
    } else {
      comparison = (a[sortField] || '').toString().localeCompare((b[sortField] || '').toString());
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalPages = Math.ceil(filteredTransactions.length / pageSize);

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setAmountFrom('');
    setAmountTo('');
    setCategoryFilter('all');
    setSubcategoryFilter('all');
    setTransactionType('all');
    setCurrentPage(1);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="py-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading financial data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Financial Dashboard</h1>
      </div>

      {/* Show API connection status */}
      {error ? (
        <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
          <div className="text-red-800 text-sm">
            ⚠ {error}
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-6">
          <div className="text-green-800 text-sm">
            ✓ Connected to API server at localhost:5555 ({transactions.length} transactions loaded)
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
          <select
            className="w-full border border-gray-300 rounded-md p-2"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          >
            <option value={2022}>2022</option>
            <option value={2023}>2023</option>
            <option value={2024}>2024</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
          <select
            className="w-full border border-gray-300 rounded-md p-2"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expense Charts */}
      {expenseStackedData.length > 0 && (
        <>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">Expenses by Category</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={expenseStackedData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {expenseStackedData.length > 0 &&
                    Object.keys(expenseStackedData[0])
                      .filter(key => key !== 'name' && key !== 'total')
                      .map((key, index) => (
                        <Bar 
                          key={key} 
                          dataKey={key} 
                          stackId="a" 
                          fill={`rgb(${Math.max(50, 200 - index * 30)}, ${Math.max(50, 150 - index * 20)}, ${Math.max(50, 100 + index * 30)})`} 
                        />
                      ))
                  }
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {expenseTrendData.length > 0 && (
            <div className="bg-white p-4 rounded-lg shadow mb-6">
              <h2 className="text-xl font-semibold mb-4">Expenses Trend by Category</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={expenseTrendData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {expenseTrendData.length > 0 &&
                      Object.keys(expenseTrendData[0])
                        .filter(key => key !== 'month')
                        .map((key) => (
                          <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={`rgb(${COLORS[key]?.[0] || 128}, ${COLORS[key]?.[1] || 128}, ${COLORS[key]?.[2] || 128})`}
                            activeDot={{ r: 8 }}
                          />
                        ))
                    }
                    <Brush
                      dataKey="month"
                      height={30}
                      stroke="#8884d8"
                      startIndex={Math.max(0, expenseTrendData.length - 12)}
                      endIndex={expenseTrendData.length - 1}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {/* Income Charts */}
      {incomeStackedData.length > 0 && (
        <>
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <h2 className="text-xl font-semibold mb-4">Income by Category</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={incomeStackedData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {incomeStackedData.length > 0 &&
                    Object.keys(incomeStackedData[0])
                      .filter(key => key !== 'name' && key !== 'total')
                      .map((key, index) => (
                        <Bar 
                          key={key} 
                          dataKey={key} 
                          stackId="a" 
                          fill={`rgb(${Math.max(50, 150 + index * 20)}, ${Math.max(50, 200 - index * 25)}, ${Math.max(50, 100 + index * 35)})`} 
                        />
                      ))
                  }
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {incomeTrendData.length > 0 && (
            <div className="bg-white p-4 rounded-lg shadow mb-6">
              <h2 className="text-xl font-semibold mb-4">Income Trend by Category</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={incomeTrendData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {incomeTrendData.length > 0 &&
                      Object.keys(incomeTrendData[0])
                        .filter(key => key !== 'month')
                        .map((key) => (
                          <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={`rgb(${COLORS[key]?.[0] || 128}, ${COLORS[key]?.[1] || 128}, ${COLORS[key]?.[2] || 128})`}
                            activeDot={{ r: 8 }}
                          />
                        ))
                    }
                    <Brush
                      dataKey="month"
                      height={30}
                      stroke="#8884d8"
                      startIndex={Math.max(0, incomeTrendData.length - 12)}
                      endIndex={incomeTrendData.length - 1}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {/* Transactions Table */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Transactions</h2>
          <button
            onClick={resetFilters}
            className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
          >
            Reset Filters
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search Description</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Transaction Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              className="w-full border border-gray-300 rounded-md p-2"
              value={transactionType}
              onChange={(e) => {
                setTransactionType(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Transactions</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              className="w-full border border-gray-300 rounded-md p-2"
              value={categoryFilter}
              onChange={e => {
                setCategoryFilter(e.target.value);
                setSubcategoryFilter('all'); // Reset subcategory when category changes
                setCurrentPage(1);
              }}
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Subcategory Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
            <select
              className="w-full border border-gray-300 rounded-md p-2"
              value={subcategoryFilter || 'all'}
              onChange={e => {
                setSubcategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              disabled={categoryFilter === 'all' || subcategoryOptions.length === 0}
            >
              <option value="all">All Subcategories</option>
              {subcategoryOptions.map(subcat => (
                <option key={subcat} value={subcat}>{subcat}</option>
              ))}
            </select>
          </div>

          {/* Page Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Per Page</label>
            <select
              className="w-full border border-gray-300 rounded-md p-2"
              value={pageSize}
              onChange={(e) => {
                setPageSize(parseInt(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-md p-2"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-md p-2"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Amount Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount From</label>
            <input
              type="number"
              step="0.01"
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="Min amount"
              value={amountFrom}
              onChange={(e) => {
                setAmountFrom(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount To</label>
            <input
              type="number"
              step="0.01"
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="Max amount"
              value={amountTo}
              onChange={(e) => {
                setAmountTo(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('date')}
                >
                  Date {sortField === 'date' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('info')}
                >
                  Description {sortField === 'info' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('amount')}
                >
                  Amount {sortField === 'amount' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('category')}
                >
                  Category {sortField === 'category' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('account')}
                >
                  Account {sortField === 'account' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(transaction.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.info || 'No description'}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${Number(transaction.amount) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${Math.abs(Number(transaction.amount)).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.category || 'uncategorized'} 
                    {transaction.subcategory && ` (${transaction.subcategory})`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.account || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {transaction.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span> to{' '}
              <span className="font-medium">
                {Math.min(currentPage * pageSize, filteredTransactions.length)}
              </span>{' '}
              of <span className="font-medium">{filteredTransactions.length}</span> results
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 border rounded ${currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 border rounded ${currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}