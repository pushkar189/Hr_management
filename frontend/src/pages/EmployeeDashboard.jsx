import { useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AttendanceCard from "../components/AttendanceCard";
import LeaveCard from "../components/LeaveCard";
import { formatDate, formatTime } from "../utils/formatDate";

function EmployeeDashboard() {
  const { user } = useAuth();
  const [todayLoading, setTodayLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [error, setError] = useState("");

  const [attendance, setAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  const [leaveForm, setLeaveForm] = useState({
    reason: "",
    fromDate: "",
    toDate: "",
  });
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [leaveLoading, setLeaveLoading] = useState(false);

  const fetchAttendance = async () => {
    setAttendanceLoading(true);
    try {
      const { data } = await API.get("/attendance/me", {
        params: { month: "current" },
      });
      setAttendance(data?.data || data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load attendance";
      setError(message);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const fetchLeaves = async () => {
    setLeaveLoading(true);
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
      setLeaveLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchLeaves();
  }, []);

  const handleCheck = async (type) => {
    setTodayLoading(true);
    setError("");
    setActionMessage("");
    try {
      const endpoint =
        type === "in" ? "/attendance/check-in" : "/attendance/check-out";
      const { data } = await API.post(endpoint);
      setActionMessage(data?.message || "Success");
      fetchAttendance();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Action failed";
      setError(message);
    } finally {
      setTodayLoading(false);
    }
  };

  const handleLeaveChange = (e) => {
    setLeaveForm({ ...leaveForm, [e.target.name]: e.target.value });
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setLeaveSubmitting(true);
    setError("");
    setActionMessage("");
    try {
      await API.post("/leave/apply", leaveForm);
      setActionMessage("Leave request submitted");
      setLeaveForm({ reason: "", fromDate: "", toDate: "" });
      fetchLeaves();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to submit leave request";
      setError(message);
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const totalDays = attendance.length;
  const presentDays = attendance.filter((r) => r.status === "Present").length;
  const absentDays = attendance.filter((r) => r.status === "Absent").length;

  const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;
  const approvedLeaves = leaves.filter((l) => l.status === "Approved").length;
  const rejectedLeaves = leaves.filter((l) => l.status === "Rejected").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">
            Employee Dashboard
          </h1>
          <p className="text-sm text-slate-400">
            Welcome back{user ? `, ${user.name}` : ""}. Manage your
            attendance and leave in one place.
          </p>
        </div>
        <div className="text-right text-xs text-slate-400">
          <p>Today</p>
          <p className="text-sm font-medium text-slate-100">
            {formatDate(new Date())}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <AttendanceCard
          title="Total days"
          value={totalDays}
          subtitle="Records in current month"
        />
        <AttendanceCard
          title="Present"
          value={presentDays}
          subtitle="Marked as Present"
          tone="success"
        />
        <AttendanceCard
          title="Absent"
          value={absentDays}
          subtitle="Marked as Absent"
          tone="warning"
        />
        <LeaveCard title="Pending leave" count={pendingLeaves} tone="warning" />
      </div>

      {(error || actionMessage) && (
        <div>
          {error && (
            <div className="mb-2 rounded-md bg-red-500/10 border border-red-500 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}
          {actionMessage && (
            <div className="rounded-md bg-emerald-500/10 border border-emerald-500 px-3 py-2 text-sm text-emerald-200">
              {actionMessage}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-slate-800/70 rounded-xl border border-slate-700 p-4 space-y-4">
          <h2 className="text-base font-medium">Quick actions</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => handleCheck("in")}
              disabled={todayLoading}
              className="flex-1 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 px-4 py-2 text-sm font-medium"
            >
              Check in
            </button>
            <button
              onClick={() => handleCheck("out")}
              disabled={todayLoading}
              className="flex-1 rounded-md bg-amber-600 hover:bg-amber-500 disabled:bg-amber-900 px-4 py-2 text-sm font-medium"
            >
              Check out
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Use these buttons once at the start and end of your working
            day.
          </p>
        </div>

        <div className="lg:col-span-2 bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-medium">This month&apos;s attendance</h2>
            {attendanceLoading && (
              <p className="text-xs text-slate-400">Refreshing...</p>
            )}
          </div>
          {attendanceLoading ? (
            <p className="text-sm text-slate-300">Loading...</p>
          ) : attendance.length === 0 ? (
            <p className="text-sm text-slate-300">
              No attendance records for this month.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border border-slate-700">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Date
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Status
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Check-in
                    </th>
                    <th className="px-3 py-2 text-left border-b border-slate-700">
                      Check-out
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((rec) => (
                    <tr key={rec._id} className="odd:bg-slate-900/40">
                      <td className="px-3 py-2 border-b border-slate-800">
                        {formatDate(rec.date)}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {rec.status}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {formatTime(rec.checkInTime)}
                      </td>
                      <td className="px-3 py-2 border-b border-slate-800">
                        {formatTime(rec.checkOutTime)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <h2 className="text-base font-medium mb-3">Apply for leave</h2>
          <form
            onSubmit={handleLeaveSubmit}
            className="space-y-4 text-sm"
          >
            <div>
              <label className="block text-xs mb-1" htmlFor="reason">
                Reason
              </label>
              <textarea
                id="reason"
                name="reason"
                rows={3}
                required
                value={leaveForm.reason}
                onChange={handleLeaveChange}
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
                  value={leaveForm.fromDate}
                  onChange={handleLeaveChange}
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
                  value={leaveForm.toDate}
                  onChange={handleLeaveChange}
                  className="w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={leaveSubmitting}
              className="mt-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 px-4 py-2 text-xs font-medium"
            >
              {leaveSubmitting ? "Submitting..." : "Submit request"}
            </button>
          </form>
        </div>

        <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
          <h2 className="text-base font-medium mb-3">Leave history</h2>
          {leaveLoading ? (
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LeaveCard title="Approved leave" count={approvedLeaves} tone="success" />
        <LeaveCard title="Rejected leave" count={rejectedLeaves} tone="danger" />
      </div>
    </div>
  );
}

export default EmployeeDashboard;

