// app/incomes/page.js
'use client';

import { useState, useEffect } from 'react';
import { FaExclamationCircle, FaEdit, FaSave, FaTimes, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

export default function Incomes() {
  // Category hierarchy
  const categoryHierarchy = {
    "other": {
      "gift": []
    },
    "government": {
      "federal": [],
      "provincial": [],
      "municipal": []
    },
    "interest": {
      "interest": []
    },
    "rebate": {
      "rebate": [],
      "refund": []
    },
    "salary": {
      "foobar": [],
      "hello": []
    }
  };

  // Dummy data
  const dummyData = [
    {
      "id": "t1",
      "date": "2023-12-15",
      "info": "Year-end bonus",
      "amount": 1500.00,
      "account": "Checking",
      "category": "salary",
      "subcategory": "foobar",
      "manual": false
    },
    {
      "id": "t2",
      "date": "2023-12-20",
      "info": "Tax refund",
      "amount": 750.50,
      "account": "Savings",
      "category": "rebate",
      "subcategory": "refund",
      "manual": false
    },
    {
      "id": "t3",
      "date": "2024-01-05",
      "info": "Bank interest",
      "amount": 25.75,
      "account": "Savings",
      "category": "interest",
      "subcategory": "interest",
      "manual": true
    },
    {
      "id": "t4",
      "date": "2024-01-10",
      "info": "Birthday present from mom",
      "amount": 100.00,
      "account": "Checking",
      "category": "other",
      "subcategory": "gift",
      "manual": true
    },
    {
      "id": "t5",
      "date": "2024-01-15",
      "info": "Municipal tax credit",
      "amount": 250.00,
      "account": "Checking",
      "category": "government",
      "subcategory": "municipal",
      "manual": false
    }
  ];

  const [incomes, setIncomes] = useState(dummyData);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [availableSubcategories, setAvailableSubcategories] = useState([]);

  // Handle sorting
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get sorted data
  const getSortedData = () => {
    const sortableItems = [...incomes];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  };

  // Get current page data
  const getCurrentPageData = () => {
    const sortedData = getSortedData();
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  };

  // Start editing a row
  const startEditing = (id) => {
    const incomeToEdit = incomes.find(income => income.id === id);
    setEditData({ ...incomeToEdit });
    setEditingId(id);
    
    // Set available subcategories based on selected category
    if (incomeToEdit.category) {
      setAvailableSubcategories(Object.keys(categoryHierarchy[incomeToEdit.category] || {}));
    }
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditData({});
  };

  // Save edited data
  const saveEditing = () => {
    setIncomes(incomes.map(income => 
      income.id === editingId ? { ...income, ...editData } : income
    ));
    setEditingId(null);
    setEditData({});
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setEditData({ ...editData, [name]: checked });
    } else if (name === 'amount') {
      setEditData({ ...editData, [name]: parseFloat(value) || 0 });
    } else if (name === 'category') {
      const newCategory = value;
      const subcategories = Object.keys(categoryHierarchy[newCategory] || {});
      setAvailableSubcategories(subcategories);
      setEditData({ 
        ...editData, 
        [name]: newCategory,
        subcategory: subcategories.length > 0 ? subcategories[0] : ''
      });
    } else {
      setEditData({ ...editData, [name]: value });
    }
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="inline ml-1" />;
    return sortConfig.direction === 'asc' ? 
      <FaSortUp className="inline ml-1" /> : 
      <FaSortDown className="inline ml-1" />;
  };

  // Calculate total pages
  const totalPages = Math.ceil(incomes.length / pageSize);

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold mb-6">Income Transactions</h1>
      
      {/* Page size selector */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <label className="mr-2">Items per page:</label>
          <select 
            value={pageSize} 
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border rounded p-1"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div>
          Showing {Math.min((currentPage - 1) * pageSize + 1, incomes.length)} to {Math.min(currentPage * pageSize, incomes.length)} of {incomes.length} entries
        </div>
      </div>
      
      {/* Income table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 shadow-md rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('date')}>
                Date {getSortIcon('date')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('info')}>
                Info {getSortIcon('info')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('amount')}>
                Amount {getSortIcon('amount')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('account')}>
                Account {getSortIcon('account')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('category')}>
                Category {getSortIcon('category')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('subcategory')}>
                Subcategory {getSortIcon('subcategory')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer" onClick={() => requestSort('manual')}>
                Manual {getSortIcon('manual')}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {getCurrentPageData().map(income => (
              <tr key={income.id} className="hover:bg-gray-50">
                {editingId === income.id ? (
                  // Editing mode
                  <>
                    <td className="px-4 py-3">
                      <input 
                        type="date" 
                        name="date" 
                        value={editData.date || ''} 
                        onChange={handleInputChange}
                        className="w-full border rounded p-1"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input 
                        type="text" 
                        name="info" 
                        value={editData.info || ''} 
                        onChange={handleInputChange}
                        className="w-full border rounded p-1"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input 
                        type="number" 
                        name="amount" 
                        value={editData.amount || 0} 
                        onChange={handleInputChange}
                        step="0.01"
                        className="w-full border rounded p-1"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input 
                        type="text" 
                        name="account" 
                        value={editData.account || ''} 
                        onChange={handleInputChange}
                        className="w-full border rounded p-1"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select 
                        name="category" 
                        value={editData.category || ''} 
                        onChange={handleInputChange}
                        className="w-full border rounded p-1"
                      >
                        <option value="">Select Category</option>
                        {Object.keys(categoryHierarchy).map(category => (
                          <option key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select 
                        name="subcategory" 
                        value={editData.subcategory || ''} 
                        onChange={handleInputChange}
                        className="w-full border rounded p-1"
                        disabled={!editData.category}
                      >
                        <option value="">Select Subcategory</option>
                        {availableSubcategories.map(subcategory => (
                          <option key={subcategory} value={subcategory}>
                            {subcategory.charAt(0).toUpperCase() + subcategory.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          name="manual" 
                          checked={editData.manual || false} 
                          onChange={handleInputChange}
                          className="sr-only peer"
                        />
                        <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </td>
                    <td className="px-4 py-3">
                      <button 
                        onClick={saveEditing} 
                        className="text-green-600 hover:text-green-800 mr-2"
                        title="Save"
                      >
                        <FaSave />
                      </button>
                      <button 
                        onClick={cancelEditing} 
                        className="text-red-600 hover:text-red-800"
                        title="Cancel"
                      >
                        <FaTimes />
                      </button>
                    </td>
                  </>
                ) : (
                  // View mode
                  <>
                    <td className="px-4 py-3">{income.date}</td>
                    <td className="px-4 py-3">{income.info}</td>
                    <td className="px-4 py-3">${income.amount.toFixed(2)}</td>
                    <td className="px-4 py-3">{income.account}</td>
                    <td className="px-4 py-3">{income.category.charAt(0).toUpperCase() + income.category.slice(1)}</td>
                    <td className="px-4 py-3">{income.subcategory.charAt(0).toUpperCase() + income.subcategory.slice(1)}</td>
                    <td className="px-4 py-3">
                      {income.manual && <FaExclamationCircle className="text-yellow-500" title="Manual entry" />}
                    </td>
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => startEditing(income.id)} 
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4">
          <nav className="inline-flex rounded-md shadow">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-l-md border ${
                currentPage === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Previous
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 border-t border-b ${
                  currentPage === i + 1
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-r-md border ${
                currentPage === totalPages 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Next
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}