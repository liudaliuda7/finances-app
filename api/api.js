// api/api.js
const API_BASE_URL = 'http://localhost:5555/api';

// Generic API request handler
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Handle empty responses (like DELETE operations)
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }

    return null;
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
}

// Expenses API functions
export const expensesApi = {
  // GET /api/expenses - Get all expenses
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/expenses${queryString ? `?${queryString}` : ''}`;
    return apiRequest(endpoint);
  },

  // GET /api/expenses/:id - Get single expense
  getById: async (id) => {
    return apiRequest(`/expenses/${id}`);
  },

  // POST /api/expenses - Create new expense
  create: async (expenseData) => {
    return apiRequest('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  },

  // PUT /api/expenses/:id - Update expense
  update: async (id, expenseData) => {
    return apiRequest(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(expenseData),
    });
  },

  // DELETE /api/expenses/:id - Delete expense
  delete: async (id) => {
    return apiRequest(`/expenses/${id}`, {
      method: 'DELETE',
    });
  },
};

// Income API functions (assuming similar structure)
export const incomeApi = {
  // GET /api/incomes - Get all incomes
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/incomes${queryString ? `?${queryString}` : ''}`;
    return apiRequest(endpoint);
  },

  // GET /api/incomes/:id - Get single income
  getById: async (id) => {
    return apiRequest(`/incomes/${id}`);
  },

  // POST /api/incomes - Create new income
  create: async (incomeData) => {
    return apiRequest('/incomes', {
      method: 'POST',
      body: JSON.stringify(incomeData),
    });
  },

  // PUT /api/incomes/:id - Update income
  update: async (id, incomeData) => {
    return apiRequest(`/incomes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(incomeData),
    });
  },

  // DELETE /api/incomes/:id - Delete income
  delete: async (id) => {
    return apiRequest(`/incomes/${id}`, {
      method: 'DELETE',
    });
  },
};

// File upload
export const filesApi = {
  upload: async (file, account) => {
    const url = `${API_BASE_URL}/process`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('account', account);

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`File upload failed:`, error);
      throw error;
    }
  }
};

// Export default API object
export default {
  expenses: expensesApi,
  income: incomeApi,
  files: filesApi
};