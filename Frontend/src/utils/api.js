import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data)
};

export const expenseAPI = {
  addExpense: (data) => API.post("/expenses", data),
  getUserExpenses: () => API.get("/expenses/my"),
  updateExpense: (id, data) => API.put(`/expenses/${id}`, data),
  deleteExpense: (id) => API.delete(`/expenses/${id}`)
};

export const adminAPI = {
  getAllUsers: () => API.get("/admin/users"),
  getDailyReport: (date) => API.get("/admin/day-report", { params: { date } }),
  getMonthlyReport: (month, year) => API.get("/admin/month-report", { params: { month, year } }),
  getSalaryCalculation: (userId, month, year) => API.get("/admin/salary", { params: { userId, month, year } })
};

export default API;
