import { useEffect, useState } from "react";
import API from "../api/axios";
import AttendanceCard from "../components/AttendanceCard";
import LeaveCard from "../components/LeaveCard";
import { formatDate } from "../utils/formatDate";

function AdminDashboard() {
  const [summary, setSummary] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [leavesLoading, setLeavesLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = async () => {
    setSummaryLoading(true);
    setError("");
    try {
      const { data } = await API.get("/attendance/admin/summary", {
        params: { month: "current" },
      });
      setSummary(data?.data || data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load attendance summary";
      setError(message);
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchPendingLeaves = async () => {
    setLeavesLoading(true);
    try {
      const { data } = await API.get("/leave/pending");
      setPendingLeaves(data?.data || data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load pending leaves";
      setError(message);
    } finally {
      setLeavesLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    fetchPendingLeaves();
  }, []);

  const totalEmployees = summary.length;
  const totalPresent = summary.reduce(
    (acc, row) => acc + (row.presentDays || 0),
    0
  );
  const totalAbsent = summary.reduce(
    (acc, row) => acc + (row.absentDays || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">
          Admin Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          High level overview of attendance, employees and leave.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-500/10 border border-red-500 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <AttendanceCard
          title="Employees tracked"
          value={totalEmployees}
          subtitle="In current month summary"
        />
        <AttendanceCard
          title="Total present days"
          value={totalPresent}
          subtitle="Sum of present days"
          tone="success"
        />
        <AttendanceCard
          title="Total absent days"
          value={totalAbsent}
          subtitle="Sum of absent days"
          tone="warning"
        />
        <LeaveCard
          title="Pending leave requests"
          count={pendingLeaves.length}
          tone="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-medium">Attendance summary</h2>
            {summaryLoading && (
              <p className="text-xs text-slate-400">Refreshing...</p>
            )}
          </div>
          {summaryLoading ? (
            <p className="text-sm text-slate-300">Loading...</p>
          ) : summary.length === 0 ? (
            <p className="text-sm text-slate-300">
              No summary data for the current month.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border border-slate-700">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Employee
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Department
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Total days
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Present
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Absent
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((row) => (
                    <tr
                      key={row.userId || row.user?._id}
                      className="odd:bg-slate-900/40"
                    >
                      <td className="px-3 py-2 border-b border-slate-800">
                        {row.user?.name || "-"}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {row.user?.department || "-"}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {row.totalDays}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {row.presentDays}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {row.absentDays}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-medium">Pending leave overview</h2>
            {leavesLoading && (
              <p className="text-xs text-slate-400">Refreshing...</p>
            )}
          </div>
          {leavesLoading ? (
            <p className="text-sm text-slate-300">Loading...</p>
          ) : pendingLeaves.length === 0 ? (
            <p className="text-sm text-slate-300">
              No pending leave requests.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border border-slate-700">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Employee
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Department
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Period
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Reason
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pendingLeaves.slice(0, 5).map((req) => (
                    <tr key={req._id} className="odd:bg-slate-900/40">
                      <td className="px-3 py-2 border-b border-slate-800">
                        {req.user?.name || "-"}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {req.user?.department || "-"}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {formatDate(req.fromDate)} -{" "}
                        {formatDate(req.toDate)}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800 max-w-xs truncate">
                        {req.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-400">
            For full approval workflow, use the{" "}
            <span className="font-medium text-slate-200">
              Leave Requests
            </span>{" "}
            section in the sidebar.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

