import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { adminAPI } from "../utils/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const downloadDailyReport = (userReport) => {

  // Prepare rows
  const data = userReport.expenses.map((exp) => ({
    User: userReport.name,
    Date: userReport.expenseDate,
    Time: exp.time,
    Title: exp.title,
    Category: exp.category,
    Amount: exp.amount
  }));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Create workbook
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Daily Report"
  );

  // Generate excel buffer
  const excelBuffer = XLSX.write(
    workbook,
    {
      bookType: "xlsx",
      type: "array"
    }
  );

  // Create blob
  const fileData = new Blob(
    [excelBuffer],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  );

  // Download
  saveAs(
    fileData,
    `${userReport.name}_Daily_Report_${userReport.expenseDate}.xlsx`
  );

};
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [dailyReport, setDailyReport] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, dailyRes, monthlyRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getDailyReport(selectedDate),
        adminAPI.getMonthlyReport(selectedMonth, selectedYear)
      ]);
      setUsers(usersRes.data.users);
      setDailyReport(dailyRes.data.report);
      setMonthlyReport(monthlyRes.data.report);
    } catch (err) {
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleRefresh = () => {
    fetchData();
  };

  // Prepare data for charts
  const dailyChartData = dailyReport.map(item => ({
  name: item.name || "Unknown",
  total: item.totalExpenses
}));

  const monthlyChartData = monthlyReport.map(item => ({
    name: item.name || "Unknown",
    expenses: item.monthlyExpenses,
    salary: item.finalSalary
  }));

  const categoryData = dailyReport.flatMap(item =>
    item.expenses.map(exp => ({
      title: exp.title,
      amount: exp.amount
    }))
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gray-800 text-white p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="container mx-auto flex space-x-4 p-4">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 font-semibold ${activeTab === "overview" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("daily")}
            className={`px-4 py-2 font-semibold ${activeTab === "daily" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          >
            Daily Report
          </button>
          <button
            onClick={() => setActiveTab("monthly")}
            className={`px-4 py-2 font-semibold ${activeTab === "monthly" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          >
            Monthly Report
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 font-semibold ${activeTab === "users" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          >
            All Users
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h2>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-gray-600 font-semibold">Total Users</h3>
                <p className="text-4xl font-bold text-blue-600">{users.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-gray-600 font-semibold">Daily Total Expenses</h3>
                <p className="text-4xl font-bold text-green-600">
                  ₹{dailyReport.reduce((sum, item) => sum + item.totalExpenses, 0)}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-gray-600 font-semibold">Monthly Total Expenses</h3>
                <p className="text-4xl font-bold text-purple-600">
                  ₹{monthlyReport.reduce((sum, item) => sum + item.monthlyExpenses, 0)}
                </p>
              </div>
            </div>

            {dailyChartData.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Daily Expenses by User</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="total" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Expense Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={dailyChartData}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        label
                      >
                        {dailyChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Daily Report Tab */}
        {activeTab === "daily" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Daily Report</h2>
            <div className="mb-4 flex gap-4">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <button
                onClick={fetchData}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
              >
                Load Report
              </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-4 py-2 text-left">User</th>
                    <th className="px-4 py-2 text-left">Total Expenses</th>
                    <th className="px-4 py-2 text-left">
  Entry Count
</th>

<th className="px-4 py-2 text-left">
  Action
</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyReport.map((item) => (
                    <tr key={item.userId} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{item.name}</td>
                      <td className="px-4 py-2 font-semibold">₹{item.totalExpenses}</td>
                      <td className="px-4 py-2">
  {item.expenses.length}
</td>

<td className="px-4 py-2">
  <button
    onClick={() => downloadDailyReport(item)}
    className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded"
  >
    Download Report
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Monthly Report Tab */}
        {activeTab === "monthly" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Monthly Report</h2>
            <div className="mb-4 flex gap-4">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2024, i).toLocaleString("default", { month: "long" })}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                {Array.from({ length: 3 }, (_, i) => (
                  <option key={2024 + i} value={2024 + i}>
                    {2024 + i}
                  </option>
                ))}
              </select>
              <button
                onClick={fetchData}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
              >
                Load Report
              </button>
            </div>

            {monthlyChartData.length > 0 && (
              <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Monthly Expenses vs Final Salary</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="expenses" fill="#3b82f6" name="Expenses" />
                    <Bar dataKey="salary" fill="#10b981" name="Final Salary" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="bg-white p-6 rounded-lg shadow-lg overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-4 py-2 text-left">Employee</th>
                    <th className="px-4 py-2 text-left">Base Salary</th>
                    <th className="px-4 py-2 text-left">Total Expenses</th>
                    <th className="px-4 py-2 text-left">Incentive</th>
                    <th className="px-4 py-2 text-left">Final Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.map((item) => (
                    <tr key={item.userId} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{item.name}</td>
                      <td className="px-4 py-2">₹{item.baseSalary}</td>
                      <td className="px-4 py-2 font-semibold">₹{item.monthlyExpenses}</td>
                      <td className="px-4 py-2 text-green-600">₹{item.incentive}</td>
                      <td className="px-4 py-2 font-bold">₹{item.finalSalary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">All Users</h2>
            <div className="bg-white p-6 rounded-lg shadow-lg overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Role</th>
                    <th className="px-4 py-2 text-left">Base Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{user.name}</td>
                      <td className="px-4 py-2">{user.email}</td>
                      <td className="px-4 py-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${user.role === "admin" ? "bg-purple-200 text-purple-800" : "bg-blue-200 text-blue-800"}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-2">₹{user.baseSalary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
