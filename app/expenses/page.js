// app/expenses/page.js
'use client';

import { useState, useEffect } from 'react';
import { FaExclamationCircle, FaEdit, FaSave, FaTimes, FaSort, FaSortUp, FaSortDown, FaCut } from 'react-icons/fa';


export default function Expenses() {
	// Category hierarchy
	const categoryHierarchy = {
		"other": {
			"fees": [],
			"official": [],
			"charity": []
		},
		"fun": {
			"eatout": [],
			"drink": [],
			"entertainment": [],
			"travel": [],
			"booze": []
		},
		"bills": {
			"subscription": [],
			"internet": [],
			"mobile": [],
			"studentloan": [],
			"hydro": [],
			"gasbill": [],
			"transportation": []
		},
		"home": {
			"hardware": [],
			"dollarstore": [],
			"pet": [],
			"supplies": [],
			"security": [],
			"durablegoods": [],
			"furniture": []
		},
		"food": {
			"bulk": [],
			"groceries": []
		},
		"car": {
			"gas": [],
			"carloan": [],
			"parking": [],
			"parkingpermit": []
		},
		"mortgage": {
			"regular": []
		},
		"child": {
			"registeredprograms": []
		}
	};

	// Dummy data
	const dummyData = [
		{
			"id": "TX12345678",
			"date": "2023-04-15",
			"info": "Grocery shopping at Whole Foods",
			"amount": 87.43,
			"accountKey": "checking-main",
			"category": "food",
			"subcategory": "groceries",
			"manual": false
		},
		{
			"id": "TX23456789",
			"date": "2023-04-12",
			"info": "Monthly internet bill payment",
			"amount": 79.99,
			"accountKey": "checking-main",
			"category": "bills",
			"subcategory": "internet",
			"manual": false
		},
		{
			"id": "TX34567890",
			"date": "2023-04-10",
			"info": "Dinner at Italian restaurant",
			"amount": 63.25,
			"accountKey": "credit-visa",
			"category": "fun",
			"subcategory": "eatout",
			"manual": false
		},
		{
			"id": "TX45678901",
			"date": "2023-04-01",
			"info": "Monthly mortgage payment",
			"amount": 1250.00,
			"accountKey": "checking-main",
			"category": "mortgage",
			"subcategory": "regular",
			"manual": false
		},
		{
			"id": "TX56789012",
			"date": "2023-04-18",
			"info": "Tax",
			"amount": 3250.00,
			"accountKey": "checking-main",
			"category": "other",
			"subcategory": "official",
			"manual": true
		}
	];

	const [expenses, setExpenses] = useState([]);
	const [editingId, setEditingId] = useState(null);
	const [editFormData, setEditFormData] = useState({});
	const [splittingId, setSplittingId] = useState(null);
	const [splitFormData, setSplitFormData] = useState({
		expense1: {},
		expense2: {}
	});
	const [pageSize, setPageSize] = useState(10);
	const [currentPage, setCurrentPage] = useState(1);
	const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });


	// Load dummy data
	useEffect(() => {
		setExpenses(dummyData);
	}, []);

	// Handle sorting
	const requestSort = (key) => {
		let direction = 'asc';
		if (sortConfig.key === key && sortConfig.direction === 'asc') {
			direction = 'desc';
		}
		setSortConfig({ key, direction });
	};

	const getSortIcon = (columnName) => {
		if (sortConfig.key !== columnName) return <FaSort className="inline ml-1" />;
		return sortConfig.direction === 'asc' ? <FaSortUp className="inline ml-1" /> : <FaSortDown className="inline ml-1" />;
	};

	// Sort and paginate data
	const sortedExpenses = [...expenses].sort((a, b) => {
		if (a[sortConfig.key] < b[sortConfig.key]) {
			return sortConfig.direction === 'asc' ? -1 : 1;
		}
		if (a[sortConfig.key] > b[sortConfig.key]) {
			return sortConfig.direction === 'asc' ? 1 : -1;
		}
		return 0;
	});

	const indexOfLastExpense = currentPage * pageSize;
	const indexOfFirstExpense = indexOfLastExpense - pageSize;
	const currentExpenses = sortedExpenses.slice(indexOfFirstExpense, indexOfLastExpense);
	const totalPages = Math.ceil(expenses.length / pageSize);

	// Edit functions
	const handleEditClick = (expense) => {
		setEditingId(expense.id);
		setEditFormData({ ...expense });
	};

	const handleCancelClick = () => {
		setEditingId(null);
	};

	const handleEditFormChange = (event, field) => {
		const value = field === 'manual'
			? event.target.checked
			: field === 'amount'
				? parseFloat(event.target.value)
				: event.target.value;

		setEditFormData({ ...editFormData, [field]: value });
	};

	const handleEditFormSubmit = () => {
		const newExpenses = expenses.map((expense) => {
			if (expense.id === editingId) {
				return editFormData;
			}
			return expense;
		});

		setExpenses(newExpenses);
		setEditingId(null);
	};

	// Split functions

	const handleSplitClick = (expense) => {
		setSplittingId(expense.id);
		setSplitFormData({
			expense1: { ...expense },
			expense2: {
				"id": `${expense.id}_split`,
				"date": "2023-04-15",
				"info": "",
				"amount": 0,
				"accountKey": "",
				"category": "",
				"subcategory": "",
				"manual": true
			}
		});
	};

	const handleSplitCancel = () => {
		setSplittingId(null);
		setSplitFormData({ expense1: {}, expense2: {} });
	};

	const handleSplitFormChange = (event, field, expenseNum) => {
		const originalExpense = expenses.find(exp => exp.id === splittingId);

		let value = event.target.value;

		if (field === 'amount') {
			value = parseFloat(event.target.value) || 0;
			if (value < 0) value = 0;

			let oppositeAmount = Number((originalExpense.amount - value).toFixed(2));
			if (oppositeAmount < 0) {
				oppositeAmount = 0;
				value = Number(originalExpense.amount.toFixed(2));
			}
			splitFormData[`expense${expenseNum === 1 ? 2 : 1}`].amount = oppositeAmount;
		}
		else if (field === 'manual') {
			value = event.target.checked;
		}

		setSplitFormData(prev => ({
			...prev,
			[`expense${expenseNum}`]: {
				...prev[`expense${expenseNum}`],
				[field]: value
			}
		}));
	};

	const handleSplitFormSubmit = () => {
		const originalExpense = expenses.find(exp => exp.id === splittingId);
		const totalAmount = splitFormData.expense1.amount + splitFormData.expense2.amount;

		// Validate that amounts sum to original
		if (Math.abs(totalAmount - originalExpense.amount) > 0.01) {
			alert(`The sum of amounts (${totalAmount.toFixed(2)}) must equal the original amount (${originalExpense.amount.toFixed(2)})`);
			return;
		}

		// Validate all required fields for both expenses
		const requiredFields = ['date', 'info', 'amount', 'accountKey', 'category', 'subcategory'];
		const missingFields = [];

		// Check first expense
		requiredFields.forEach(field => {
			if (!splitFormData.expense1[field]) {
				missingFields.push(`Original expense: ${field}`);
			}
		});

		// Check second expense
		requiredFields.forEach(field => {
			if (!splitFormData.expense2[field]) {
				missingFields.push(`New expense: ${field}`);
			}
		});

		if (missingFields.length > 0) {
			alert(`Please fill in all required fields:\n${missingFields.join('\n')}`);
			return;
		}

		const newId = `TX${Date.now()}`;
		const expense2WithNewId = {
			...splitFormData.expense2,
			id: newId
		};

		// Replace original expense with the two split expenses
		const newExpenses = expenses.map(expense => {
			if (expense.id === splittingId) {
				return splitFormData.expense1;
			}
			return expense;
		});

		// Add the second expense
		newExpenses.push(expense2WithNewId);

		setExpenses(newExpenses);
		setSplittingId(null);
		setSplitFormData({ expense1: {}, expense2: {} });
	};

	return (
		<div className="py-6">
			<h1 className="text-2xl font-bold mb-6">Expenses</h1>

			{/* Page size selector */}
			<div className="flex justify-between items-center mb-4">
				<div>
					<label className="mr-2">Items per page:</label>
					<select
						className="border rounded p-1"
						value={pageSize}
						onChange={(e) => {
							setPageSize(Number(e.target.value));
							setCurrentPage(1);
						}}
					>
						<option value={10}>10</option>
						<option value={20}>20</option>
						<option value={50}>50</option>
					</select>
				</div>
			</div>

			{splittingId && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
						<h3 className="text-lg font-semibold mb-4">Split Expense</h3>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							{/* First Expense */}
							<div className="border rounded-lg p-4">
								<h4 className="font-medium mb-3 text-blue-600">Original Expense</h4>

								<div className="space-y-3">
									<div>
										<label className="block text-sm font-medium mb-1">Date</label>
										<input
											type="date"
											value={splitFormData.expense1.date || ''}
											onChange={(e) => handleSplitFormChange(e, 'date', 1)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Description</label>
										<input
											type="text"
											value={splitFormData.expense1.info || ''}
											onChange={(e) => handleSplitFormChange(e, 'info', 1)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Amount</label>
										<input
											type="number"
											step="0.01"
											value={splitFormData.expense1.amount || 0}
											onChange={(e) => handleSplitFormChange(e, 'amount', 1)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Account</label>
										<input
											type="text"
											value={splitFormData.expense1.accountKey || ''}
											onChange={(e) => handleSplitFormChange(e, 'accountKey', 1)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Category</label>
										<select
											value={splitFormData.expense1.category || ''}
											onChange={(e) => {
												const newCategory = e.target.value;
												handleSplitFormChange(e, 'category', 1);
												setSplitFormData(prev => ({
													...prev,
													expense1: {
														...prev.expense1,
														category: newCategory,
														subcategory: ''
													}
												}));
											}}
											className="w-full border rounded p-2"
										>
											<option value="">Select Category</option>
											{Object.keys(categoryHierarchy).map((category) => (
												<option key={category} value={category}>
													{category.charAt(0).toUpperCase() + category.slice(1)}
												</option>
											))}
										</select>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Subcategory</label>
										<select
											value={splitFormData.expense1.subcategory || ''}
											onChange={(e) => handleSplitFormChange(e, 'subcategory', 1)}
											className="w-full border rounded p-2"
											disabled={!splitFormData.expense1.category}
										>
											<option value="">Select Subcategory</option>
											{splitFormData.expense1.category &&
												Object.keys(categoryHierarchy[splitFormData.expense1.category] || {}).map((subcategory) => (
													<option key={subcategory} value={subcategory}>
														{subcategory.charAt(0).toUpperCase() + subcategory.slice(1)}
													</option>
												))
											}
										</select>
									</div>

									<div className="flex items-center">
										<input
											type="checkbox"
											checked={splitFormData.expense1.manual || false}
											onChange={(e) => handleSplitFormChange(e, 'manual', 1)}
											className="mr-2"
										/>
										<label className="text-sm font-medium">Manual Entry</label>
									</div>
								</div>
							</div>

							{/* Second Expense */}
							<div className="border rounded-lg p-4">
								<h4 className="font-medium mb-3 text-green-600">New Expense</h4>

								<div className="space-y-3">
									<div>
										<label className="block text-sm font-medium mb-1">Date</label>
										<input
											type="date"
											value={splitFormData.expense2.date || ''}
											onChange={(e) => handleSplitFormChange(e, 'date', 2)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Description *</label>
										<input
											type="text"
											value={splitFormData.expense2.info || ''}
											onChange={(e) => handleSplitFormChange(e, 'info', 2)}
											className="w-full border rounded p-2"
											placeholder="Enter description (required)"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Amount</label>
										<input
											type="number"
											step="0.01"
											value={splitFormData.expense2.amount || 0}
											onChange={(e) => handleSplitFormChange(e, 'amount', 2)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Account</label>
										<input
											type="text"
											value={splitFormData.expense2.accountKey || ''}
											onChange={(e) => handleSplitFormChange(e, 'accountKey', 2)}
											className="w-full border rounded p-2"
										/>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Category</label>
										<select
											value={splitFormData.expense2.category || ''}
											onChange={(e) => {
												const newCategory = e.target.value;
												handleSplitFormChange(e, 'category', 2);
												setSplitFormData(prev => ({
													...prev,
													expense2: {
														...prev.expense2,
														category: newCategory,
														subcategory: ''
													}
												}));
											}}
											className="w-full border rounded p-2"
										>
											<option value="">Select Category</option>
											{Object.keys(categoryHierarchy).map((category) => (
												<option key={category} value={category}>
													{category.charAt(0).toUpperCase() + category.slice(1)}
												</option>
											))}
										</select>
									</div>

									<div>
										<label className="block text-sm font-medium mb-1">Subcategory</label>
										<select
											value={splitFormData.expense2.subcategory || ''}
											onChange={(e) => handleSplitFormChange(e, 'subcategory', 2)}
											className="w-full border rounded p-2"
											disabled={!splitFormData.expense2.category}
										>
											<option value="">Select Subcategory</option>
											{splitFormData.expense2.category &&
												Object.keys(categoryHierarchy[splitFormData.expense2.category] || {}).map((subcategory) => (
													<option key={subcategory} value={subcategory}>
														{subcategory.charAt(0).toUpperCase() + subcategory.slice(1)}
													</option>
												))
											}
										</select>
									</div>

									<div className="flex items-center">
										<input
											type="checkbox"
											checked={splitFormData.expense2.manual || false}
											onChange={(e) => handleSplitFormChange(e, 'manual', 2)}
											className="mr-2"
										/>
										<label className="text-sm font-medium">Manual Entry</label>
									</div>
								</div>
							</div>
						</div>

						{/* Amount validation display */}
						<div className="mt-4 p-3 bg-gray-50 rounded">
							<div className="text-sm">
								<div>Original Amount: ${expenses.find(exp => exp.id === splittingId)?.amount.toFixed(2)}</div>
								<div>Sum of Split: ${((splitFormData.expense1.amount || 0) + (splitFormData.expense2.amount || 0)).toFixed(2)}</div>
								<div className={`font-medium ${Math.abs(((splitFormData.expense1.amount || 0) + (splitFormData.expense2.amount || 0)) -
									(expenses.find(exp => exp.id === splittingId)?.amount || 0)) < 0.01
										? 'text-green-600' : 'text-red-600'
									}`}>
									{Math.abs(((splitFormData.expense1.amount || 0) + (splitFormData.expense2.amount || 0)) -
										(expenses.find(exp => exp.id === splittingId)?.amount || 0)) < 0.01
										? '✓ Amounts match' : '✗ Amounts must match original'}
								</div>
							</div>
						</div>

						{/* Action buttons */}
						<div className="flex justify-end space-x-3 mt-6">
							<button
								onClick={handleSplitCancel}
								className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
							>
								Cancel
							</button>
							<button
								onClick={handleSplitFormSubmit}
								className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
							>
								Split Expense
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Expenses table */}
			<div className="overflow-x-auto shadow-md rounded-lg">
				<table className="min-w-full bg-white">
					<thead className="bg-gray-100">
						<tr>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('date')}
							>
								Date {getSortIcon('date')}
							</th>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('info')}
							>
								Info {getSortIcon('info')}
							</th>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('amount')}
							>
								Amount {getSortIcon('amount')}
							</th>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('accountKey')}
							>
								Account {getSortIcon('accountKey')}
							</th>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('category')}
							>
								Category {getSortIcon('category')}
							</th>
							<th
								className="py-3 px-4 text-left cursor-pointer"
								onClick={() => requestSort('subcategory')}
							>
								Subcategory {getSortIcon('subcategory')}
							</th>
							<th
								className="py-3 px-4 text-center cursor-pointer"
								onClick={() => requestSort('manual')}
							>
								Manual {getSortIcon('manual')}
							</th>
							<th className="py-3 px-4 text-center">Actions</th>
						</tr>
					</thead>
					<tbody>
						{currentExpenses.map((expense) => (
							<tr key={expense.id} className="border-t hover:bg-gray-50">
								{editingId === expense.id ? (
									// Edit mode
									<>
										<td className="py-2 px-4">
											<input
												type="date"
												value={editFormData.date}
												onChange={(e) => handleEditFormChange(e, 'date')}
												className="border rounded p-1 w-full"
											/>
										</td>
										<td className="py-2 px-4">
											<input
												type="text"
												value={editFormData.info}
												onChange={(e) => handleEditFormChange(e, 'info')}
												className="border rounded p-1 w-full"
											/>
										</td>
										<td className="py-2 px-4">
											<input
												type="number"
												step="0.01"
												value={editFormData.amount}
												onChange={(e) => handleEditFormChange(e, 'amount')}
												className="border rounded p-1 w-full"
											/>
										</td>
										<td className="py-2 px-4">
											<input
												type="text"
												value={editFormData.accountKey}
												onChange={(e) => handleEditFormChange(e, 'accountKey')}
												className="border rounded p-1 w-full"
											/>
										</td>
										<td className="py-2 px-4">
											<select
												value={editFormData.category}
												onChange={(e) => {
													const newCategory = e.target.value;
													handleEditFormChange(e, 'category');
													// Reset subcategory when category changes
													setEditFormData(prev => ({
														...prev,
														category: newCategory,
														subcategory: ''
													}));
												}}
												className="border rounded p-1 w-full"
											>
												<option value="">Select Category</option>
												{Object.keys(categoryHierarchy).map((category) => (
													<option key={category} value={category}>
														{category.charAt(0).toUpperCase() + category.slice(1)}
													</option>
												))}
											</select>
										</td>
										<td className="py-2 px-4">
											<select
												value={editFormData.subcategory}
												onChange={(e) => handleEditFormChange(e, 'subcategory')}
												className="border rounded p-1 w-full"
												disabled={!editFormData.category}
											>
												<option value="">Select Subcategory</option>
												{editFormData.category &&
													Object.keys(categoryHierarchy[editFormData.category] || {}).map((subcategory) => (
														<option key={subcategory} value={subcategory}>
															{subcategory.charAt(0).toUpperCase() + subcategory.slice(1)}
														</option>
													))
												}
											</select>
										</td>
										<td className="py-2 px-4 text-center">
											<input
												type="checkbox"
												checked={editFormData.manual}
												onChange={(e) => handleEditFormChange(e, 'manual')}
												className="w-4 h-4"
											/>
										</td>
										<td className="py-2 px-4 text-center">
											<button
												className="text-green-600 hover:text-green-800 mr-2"
												onClick={handleEditFormSubmit}
											>
												<FaSave className="inline" />
											</button>
											<button
												className="text-red-600 hover:text-red-800"
												onClick={handleCancelClick}
											>
												<FaTimes className="inline" />
											</button>
										</td>
									</>
								) : (
									// View mode
									<>
										<td className="py-3 px-4">{new Date(expense.date).toLocaleDateString()}</td>
										<td className="py-3 px-4">{expense.info}</td>
										<td className="py-3 px-4">${expense.amount.toFixed(2)}</td>
										<td className="py-3 px-4">{expense.accountKey}</td>
										<td className="py-3 px-4">{expense.category}</td>
										<td className="py-3 px-4">{expense.subcategory}</td>
										<td className="py-3 px-4 text-center">
											{expense.manual && <FaExclamationCircle className="inline text-yellow-500" />}
										</td>
										<td className="py-3 px-4 text-center">
											<button
												className="text-blue-600 hover:text-blue-800 mr-2"
												onClick={() => handleEditClick(expense)}
											>
												<FaEdit className="inline" />
											</button>
											<button
												className="text-green-600 hover:text-green-800"
												onClick={() => handleSplitClick(expense)}
												title="Split expense"
											>
												<FaCut className="inline" />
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
				<div className="flex justify-between items-center mt-4">
					<div>
						Showing {indexOfFirstExpense + 1} to {Math.min(indexOfLastExpense, expenses.length)} of {expenses.length} entries
					</div>
					<div className="flex space-x-2">
						<button
							onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
							disabled={currentPage === 1}
							className={`px-3 py-1 rounded ${currentPage === 1
									? 'bg-gray-200 text-gray-500 cursor-not-allowed'
									: 'bg-blue-500 text-white hover:bg-blue-600'
								}`}
						>
							Previous
						</button>
						{Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
							<button
								key={page}
								onClick={() => setCurrentPage(page)}
								className={`px-3 py-1 rounded ${currentPage === page
										? 'bg-blue-600 text-white'
										: 'bg-gray-200 hover:bg-gray-300'
									}`}
							>
								{page}
							</button>
						))}
						<button
							onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
							disabled={currentPage === totalPages}
							className={`px-3 py-1 rounded ${currentPage === totalPages
									? 'bg-gray-200 text-gray-500 cursor-not-allowed'
									: 'bg-blue-500 text-white hover:bg-blue-600'
								}`}
						>
							Next
						</button>
					</div>
				</div>
			)}
		</div>
	);
}