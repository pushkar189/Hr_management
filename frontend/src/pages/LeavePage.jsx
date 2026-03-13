import { useEffect, useState } from "react";
import API from "../api/axios";
import LeaveCard from "../components/LeaveCard";
import { formatDate } from "../utils/formatDate";

function LeavePage() {
  const [form, setForm] = useState({
    reason: "",
    fromDate: "",
    toDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fetchLeaves = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/leave/me");
      setLeaves(data?.data || data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load leave requests";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await API.post("/leave/apply", form);
      setSuccess("Leave request submitted");
      setForm({ reason: "", fromDate: "", toDate: "" });
      fetchLeaves();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to submit leave request";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const pending = leaves.filter((l) => l.status === "Pending").length;
  const approved = leaves.filter((l) => l.status === "Approved").length;
  const rejected = leaves.filter((l) => l.status === "Rejected").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">
          Leave
        </h1>
        <p className="text-sm text-slate-400">
          Apply for leave and track request status.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <LeaveCard title="Pending" count={pending} tone="warning" />
        <LeaveCard title="Approved" count={approved} tone="success" />
        <LeaveCard title="Rejected" count={rejected} tone="danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <h2 className="text-base font-medium mb-3">Apply for leave</h2>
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
              <label className="block text-xs mb-1" htmlFor="reason">
                Reason
              </label>
              <textarea
                id="reason"
                name="reason"
                required
                rows={3}
                value={form.reason}
                onChange={handleChange}
                className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Describe the reason for your leave..."
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs mb-1" htmlFor="fromDate">
                  From
                </label>
                <input
                  id="fromDate"
                  name="fromDate"
                  type="date"
                  required
                  value={form.fromDate}
                  onChange={handleChange}
                  className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs mb-1" htmlFor="toDate">
                  To
                </label>
                <input
                  id="toDate"
                  name="toDate"
                  type="date"
                  required
                  value={form.toDate}
                  onChange={handleChange}
                  className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 px-4 py-2 text-xs font-medium"
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </form>
        </div>

        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <h2 className="text-base font-medium mb-3">Your leave requests</h2>
          {loading ? (
            <p className="text-sm text-slate-300">Loading...</p>
          ) : leaves.length === 0 ? (
            <p className="text-sm text-slate-300">
              You have not submitted any leave requests yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border border-slate-700">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Period
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Reason
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave._id} className="odd:bg-slate-900/40">
                      <td className="px-3 py-2 border-b border-slate-800">
                        {formatDate(leave.fromDate)} -{" "}
                        {formatDate(leave.toDate)}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800 max-w-xs truncate">
                        {leave.reason}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            leave.status === "Approved"
                              ? "bg-emerald-500/10 text-emerald-300"
                              : leave.status === "Rejected"
                              ? "bg-rose-500/10 text-rose-300"
                              : "bg-amber-500/10 text-amber-300"
                          }`}
                        >
                          {leave.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LeavePage;

