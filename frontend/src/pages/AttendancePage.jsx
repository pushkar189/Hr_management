import { useEffect, useState } from "react";
import API from "../api/axios";
import AttendanceCard from "../components/AttendanceCard";
import { formatDate, formatTime } from "../utils/formatDate";

function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await API.get("/attendance/me", {
          params: { month: "current" },
        });
        const list = data?.data || data || [];
        setRecords(list);
      } catch (err) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Failed to load attendance";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalDays = records.length;
  const presentDays = records.filter((r) => r.status === "Present").length;
  const absentDays = records.filter((r) => r.status === "Absent").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">
          Attendance
        </h1>
        <p className="text-sm text-slate-400">
          Your attendance details for the current month.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AttendanceCard
          title="Total Days"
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
      </div>

      {error && (
        <div className="rounded-md bg-red-500/10 border border-red-500 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
        <h2 className="text-base font-medium mb-3">Monthly records</h2>
        {loading ? (
          <p className="text-sm text-slate-300">Loading...</p>
        ) : records.length === 0 ? (
          <p className="text-sm text-slate-300">
            No attendance records for this month.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-slate-700">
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
                {records.map((rec) => (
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
  );
}

export default AttendancePage;

