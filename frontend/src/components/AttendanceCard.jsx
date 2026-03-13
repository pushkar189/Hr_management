function AttendanceCard({ title, value, subtitle, tone = "default" }) {
  const toneClasses =
    tone === "success"
      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/40"
      : tone === "warning"
      ? "bg-amber-500/10 text-amber-300 border-amber-500/40"
      : "bg-slate-800/80 text-slate-100 border-slate-700";

  return (
    <div className={`rounded-xl border p-4 ${toneClasses}`}>
      <p className="text-xs uppercase tracking-wide text-slate-400">
        {title}
      </p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}

export default AttendanceCard;

