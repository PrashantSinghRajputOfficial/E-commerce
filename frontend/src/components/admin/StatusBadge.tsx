const map: Record<string, string> = {
  Active: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  "Low Stock": "bg-amber-500/10 text-amber-600 border-amber-500/20",
  "Out of Stock": "bg-rose-500/10 text-rose-600 border-rose-500/20",
  Delivered: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  Shipped: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Packed: "bg-primary/10 text-primary border-primary/20",
  Pending: "bg-slate-500/10 text-slate-600 border-slate-500/20",
  Accepted: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  "Out for Delivery": "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  Returned: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  Cancelled: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  Approved: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Rejected: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  Refunded: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  VIP: "bg-primary/10 text-primary border-primary/30 font-bold",
  Gold: "bg-primary/10 text-primary border-primary/20",
  Silver: "bg-slate-500/10 text-slate-600 border-slate-500/20",
};

export function StatusBadge({ status }: { status: string }) {
  // Case-insensitive lookup
  const normalizedStatus = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";
  const cls = map[normalizedStatus] ?? map[status] ?? "bg-slate-50 text-slate-600 border-slate-200";
  
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cls} shadow-xs transition-all duration-300 hover:scale-[1.02]`}
    >
      {status}
    </span>
  );
}
