function LeaveCard({ title, count, tone = "default" }) {
  const toneClasses =
    tone === "success"
      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/40"
      : tone === "danger"
      ? "bg-rose-500/10 text-rose-300 border-rose-500/40"
      : "bg-slate-800/80 text-slate-100 border-slate-700";

  return (
    <div className={`rounded-xl border p-4 ${toneClasses}`}>
      <p className="text-xs uppercase tracking-wide text-slate-400">
        {title}
      </p>
      <p className="mt-2 text-2xl font-semibold">{count}</p>
    </div>
  );
}

export default LeaveCard;

