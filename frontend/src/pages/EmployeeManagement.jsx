import { useState } from "react";
import API from "../api/axios";

function EmployeeManagement() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    role: "employee",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await API.post("/auth/create-employee", form);
      setSuccess("Employee created successfully.");
      setForm({
        name: "",
        email: "",
        password: "",
        department: "",
        role: "employee",
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to create employee";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">
          Employees
        </h1>
        <p className="text-sm text-slate-400">
          Create new employee accounts for the organization.
        </p>
      </div>

      <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4 max-w-xl">
        <h2 className="text-base font-medium mb-3">Create employee</h2>
        {error && (
          <div className="mb-3 rounded-md bg-red-500/10 border border-red-500 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-3 rounded-md bg-emerald-500/10 border border-emerald-500 px-3 py-2 text-xs text-emerald-200">
            {success}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs mb-1" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs mb-1" htmlFor="password">
              Temporary password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs mb-1" htmlFor="department">
              Department
            </label>
            <input
              id="department"
              name="department"
              type="text"
              required
              value={form.department}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs mb-1" htmlFor="role">
              Role
            </label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 px-4 py-2 text-xs font-medium"
          >
            {loading ? "Creating..." : "Create employee"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EmployeeManagement;

