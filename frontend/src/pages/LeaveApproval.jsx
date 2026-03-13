import { useEffect, useState } from "react";
import API from "../api/axios";
import { formatDate } from "../utils/formatDate";

function LeaveApproval() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPending = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/leave/pending");
      setRequests(data?.data || data || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load pending leave requests";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const actOnRequest = async (id, action) => {
    try {
      await API.post(`/leave/${id}/${action}`);
      fetchPending();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to update request";
      setError(message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">
          Leave Requests
        </h1>
        <p className="text-sm text-slate-400">
          Review and approve or reject employee leave requests.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-500/10 border border-red-500 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="bg-slate-800/70 rounded-xl border border-slate-700 p-4">
        <h2 className="text-base font-medium mb-3">Pending requests</h2>
        {loading ? (
          <p className="text-sm text-slate-300">Loading...</p>
        ) : requests.length === 0 ? (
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
                  <th className="px-3 py-2 text-right border-b border-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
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
                    <td className="px-3 py-2 border-b border-slate-800">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => actOnRequest(req._id, "approve")}
                          className="rounded-md bg-emerald-600 hover:bg-emerald-500 px-3 py-1 text-[11px]"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => actOnRequest(req._id, "reject")}
                          className="rounded-md bg-rose-600 hover:bg-rose-500 px-3 py-1 text-[11px]"
                        >
                          Reject
                        </button>
                      </div>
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

export default LeaveApproval;

