import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  TrendingUp, TrendingDown, IndianRupee, ShoppingBag,
  Users, Activity, Package, ArrowRight,
  Sparkles, Loader2, AlertCircle, Filter, Bell, Clock
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis,
  Tooltip, CartesianGrid, BarChart, Bar, Cell
} from "recharts";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import { useNotifications } from "@/hooks/useNotifications";
import { formatPrice } from "@/data/products";

// ─── KPI Card Component ──────────────────────────────────────────────────────
function KPICard({ label, value, delta, trend, icon: Icon, index, loading, link, subtitle }: any) {
  const up = trend === "up" || (typeof delta === "number" && delta >= 0) || (typeof delta === "string" && delta.startsWith('+'));
  
  return (
    <Link to={link || "#"}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-card rounded-3xl p-7 border border-border/60 shadow-sm hover:shadow-md transition-all duration-500 group relative overflow-hidden h-full"
      >
        <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700 pointer-events-none">
          <Icon className="w-24 h-24 rotate-12" />
        </div>
        
        <div className="flex items-center justify-between mb-5">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-xs">
            <Icon className="w-5 h-5" />
          </div>
          {delta !== undefined && (
            <div className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 ${up ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`}>
              {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {typeof delta === "number" ? `${Math.abs(delta)}%` : delta}
            </div>
          )}
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60 mb-1">{label}</p>
          {loading ? (
            <div className="h-9 w-32 bg-muted animate-pulse rounded-lg" />
          ) : (
            <div className="font-display text-3xl font-bold text-foreground tracking-tight">{value ?? "—"}</div>
          )}
          {subtitle && !loading && (
            <p className="text-[10px] text-muted-foreground font-medium mt-1">{subtitle}</p>
          )}
        </div>
        
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
            <span className="w-1 h-1 rounded-full bg-border" />
            Live Sync
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary group-hover:translate-x-1 transition-transform flex items-center gap-1">
            Explore <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </motion.div>
    </Link>
  );
}

// ─── Dashboard Main ──────────────────────────────────────────────────────────
function Dashboard() {
  const { 
    kpis, revenue, categories, visitors, lowStock, recentOrders, customersCount,
    loading, error, refresh 
  } = useAdminDashboard();

  const { data: notifications, loading: notesLoading, refresh: refreshNotes } = useNotifications();

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refresh(), refreshNotes()]);
      toast.success("Maison intelligence grid synchronized");
    } finally {
      setRefreshing(false);
    }
  };

  const kpiCards = [
    { 
      label: "Gross Revenue", 
      value: (kpis?.revenue?.total || kpis?.revenue?.value) 
        ? formatPrice(parseFloat(kpis.revenue.total || kpis.revenue.value)) 
        : "₹0", 
      delta: kpis?.revenue?.delta_pct ?? 0, 
      trend: (kpis?.revenue?.delta_pct ?? 0) >= 0 ? "up" : "down", 
      icon: IndianRupee, 
      link: "/admin/analytics" 
    },
    { 
      label: "Total Orders", 
      value: kpis?.orders?.total ?? kpis?.orders?.count ?? 0, 
      delta: kpis?.orders?.delta_pct ?? 0, 
      trend: (kpis?.orders?.delta_pct ?? 0) >= 0 ? "up" : "down", 
      icon: ShoppingBag, 
      link: "/admin/orders" 
    },
    { 
      label: "Patron Count", 
      value: customersCount ?? kpis?.customers?.total ?? 0, 
      delta: kpis?.customers?.delta_pct !== undefined ? `${kpis.customers.delta_pct >= 0 ? '+' : ''}${kpis.customers.delta_pct}%` : undefined,
      trend: (kpis?.customers?.delta_pct ?? 0) >= 0 ? "up" : "down", 
      icon: Users, 
      link: "/admin/customers" 
    },
    { 
      label: "Conversion Rate", 
      value: kpis?.conversion_rate?.value !== undefined 
        ? `${kpis.conversion_rate.value}%` 
        : (visitors?.conversion_rate !== undefined ? `${visitors.conversion_rate}%` : "0%"), 
      subtitle: kpis?.conversion_rate?.unique_buyers !== undefined
        ? `${kpis.conversion_rate.unique_buyers} of ${kpis.conversion_rate.total_customers} customers ordered`
        : undefined,
      delta: undefined,
      trend: "up",
      icon: Activity, 
      link: "/admin/analytics" 
    },
  ];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <AlertCircle className="w-16 h-16 text-rose-500 mb-6" />
        <h2 className="font-display text-3xl font-bold text-foreground">Intelligence Grid Offline</h2>
        <p className="text-muted-foreground mt-2 max-w-md">{error}</p>
        <button onClick={refresh} className="mt-8 px-8 py-3 bg-primary text-white rounded-2xl font-bold uppercase tracking-widest text-[11px] shadow-gold hover:opacity-90 transition-all">
          Attempt Re-synchronization
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in text-foreground pb-20">
      <PageHeader
        title="Maison Overview"
        subtitle="Real-time operations and handpicked performance intelligence."
        actions={
          <button 
            onClick={() => toast.success("Maison synthesis report generating...")} 
            className="h-10 px-5 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-colors shadow-xs flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            AI Synthesis
          </button>
        }
      />

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {kpiCards.map((k, i) => (
          <KPICard key={k.label} {...k} index={i} loading={loading} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-10">
        {/* Revenue Performance */}
        <div className="xl:col-span-2 bg-card rounded-[2.5rem] border border-border/40 p-8 shadow-sm">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-foreground">Revenue Stream</h3>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Verified acquisitions across global nodes</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-gold" />
              <span className="text-[10px] font-bold uppercase text-muted-foreground">Artisanal Value</span>
            </div>
          </div>

          <div className="h-[340px] w-full">
            {loading ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-muted/20 rounded-3xl gap-4">
                 <Loader2 className="w-8 h-8 text-primary animate-spin" />
                 <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Consulting Vaults...</p>
              </div>
            ) : revenue.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-border/60 rounded-3xl bg-muted/5">
                 <IndianRupee className="w-10 h-10 text-muted-foreground/20 mb-4" />
                 <p className="text-sm font-bold text-muted-foreground">No revenue data available for this cycle</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.1)" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: "#9CA3AF", fontSize: 11, fontWeight: 500 }} 
                    dy={15}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: "#9CA3AF", fontSize: 11, fontWeight: 500 }} 
                  />
                  <Tooltip 
                    cursor={{ stroke: "rgba(212,175,55,0.2)", strokeWidth: 2 }}
                    contentStyle={{ 
                      borderRadius: "20px", 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))", 
                      boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                      padding: "16px 20px",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#goldGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Critical Inventory */}
        <div className="bg-card rounded-[2.5rem] border border-border/40 p-8 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-2xl font-bold text-foreground">Critical Status</h3>
            <Link to="/admin/inventory" className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-gold hover:text-white transition-all shadow-xs">
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex-1 space-y-5">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-14 w-full bg-muted animate-pulse rounded-2xl" />)}
              </div>
            ) : lowStock.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10 px-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                  <Package className="w-8 h-8" />
                </div>
                <p className="text-sm font-bold text-foreground uppercase tracking-widest">Vault is Optimal</p>
                <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed font-medium">All artisanal pieces are sufficiently stocked across nodes.</p>
              </div>
            ) : (
              lowStock.slice(0, 5).map((p: any) => (
                <div key={p.id} className="flex items-center gap-4 p-4 rounded-2xl border border-transparent hover:border-border/60 hover:bg-muted/40 transition-all group">
                  <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden shrink-0 shadow-xs border border-border/20 group-hover:scale-95 transition-transform">
                    {p.image ? <img src={p.image} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-2xl">💍</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{p.name}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SKU: {p.id}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-bold ${p.stock === 0 ? "text-rose-500" : "text-amber-500"}`}>
                      {p.stock} Units
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <Link to="/admin/inventory" className="mt-8 w-full py-4 rounded-xl border border-border text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted transition-colors">
            Audit Full Ledger
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-10">
        {/* Category Mastery */}
        <div className="bg-card rounded-[2.5rem] border border-border/40 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-foreground">Category Mastery</h3>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Artisanal distribution across collections</p>
            </div>
            <Link to="/admin/categories" className="p-2.5 rounded-xl hover:bg-muted transition-colors">
              <Filter className="w-4.5 h-4.5 text-muted-foreground" />
            </Link>
          </div>

          <div className="h-[300px] w-full">
            {loading ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-muted/20 rounded-3xl gap-4">
                 <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : categories.length === 0 ? (
               <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-border/60 rounded-3xl">
                  <p className="text-sm font-bold text-muted-foreground">No category data recorded</p>
               </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(128,128,128,0.1)" />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: "#4B5563", fontSize: 12, fontWeight: 600 }} 
                    width={100}
                  />
                  <Tooltip 
                    cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                    contentStyle={{ 
                      borderRadius: "16px", 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.08)"
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={24}>
                    {categories.map((_: any, index: number) => (
                      <Cell key={index} fill={index % 2 === 0 ? "hsl(var(--primary))" : "hsl(var(--gold-soft))"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Intelligence Center */}
        <div className="bg-card rounded-[2.5rem] border border-border/40 p-8 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-2xl font-bold text-foreground">Maison Intelligence</h3>
            <Link to="/admin/notifications" className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-white transition-all shadow-xs">
              <Bell className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex-1 space-y-4 overflow-hidden">
            {notesLoading ? (
               <div className="space-y-4">
                 {[1, 2, 3, 4].map(i => <div key={i} className="h-16 w-full bg-muted animate-pulse rounded-2xl" />)}
               </div>
            ) : notifications.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-center py-10">
                 <Bell className="w-12 h-12 text-muted-foreground/10 mb-6" />
                 <p className="text-sm font-bold text-foreground uppercase tracking-widest">Atelier is Peaceful</p>
                 <p className="text-[11px] text-muted-foreground mt-2 font-medium leading-relaxed">No pending operational alerts for this cycle.</p>
               </div>
            ) : (
              notifications.slice(0, 4).map((n: any) => (
                <div key={n.id} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/20 border border-transparent hover:border-border/60 transition-all group">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${!n.read ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    <Bell className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate ${!n.read ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate font-medium">{n.description || n.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[9px] font-bold text-muted-foreground flex items-center gap-1 uppercase tracking-tighter">
                      <Clock className="w-2.5 h-2.5" /> {new Date(n.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <Link to="/admin/notifications" className="mt-8 w-full py-4 rounded-xl border border-border text-center text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted transition-colors">
            Access Full Archives
          </Link>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-card rounded-[2.5rem] border border-border/40 shadow-sm overflow-hidden mb-12">
        <div className="px-8 py-8 flex items-center justify-between border-b border-border/40 bg-muted/5">
          <div>
            <h3 className="font-display text-2xl font-bold text-foreground">Recent Acquisitions</h3>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Monitoring the latest sales activity across all boutiques</p>
          </div>
          <Link to="/admin/orders" className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:underline border-b border-primary/20 pb-0.5">
            Manage Manifests
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted/10 text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground/70">
                <th className="px-8 py-5">Identifier</th>
                <th className="px-8 py-5">Patron</th>
                <th className="px-8 py-5">Cycle Date</th>
                <th className="px-8 py-5">Acquisition Value</th>
                <th className="px-8 py-5">State</th>
                <th className="px-8 py-5 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-8 py-5"><div className="h-12 w-full bg-muted animate-pulse rounded-xl" /></td></tr>
                ))
              ) : recentOrders.length === 0 ? (
                 <tr>
                    <td colSpan={6} className="px-8 py-20 text-center text-sm text-muted-foreground italic font-medium">
                        No recent acquisitions found in the manifests.
                    </td>
                 </tr>
              ) : (
                recentOrders.map((o: any) => (
                  <tr key={o.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-8 py-5 text-sm font-bold text-foreground">#{o.id}</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold text-primary shadow-xs border border-border/20">
                          {o.customer?.name ? o.customer.name.split(" ").map((n: string) => n[0]).join("") : (o.customer?.[0] || "P").toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-foreground">{o.customer?.name || o.customer || "Unknown Patron"}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[11px] text-muted-foreground font-bold uppercase tracking-tighter">{new Date(o.created_at || o.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-8 py-5 text-sm font-display font-bold text-foreground">{formatPrice(parseFloat(o.total_amount || o.total || "0"))}</td>
                    <td className="px-8 py-5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-8 py-5 text-right">
                      <Link to={`/admin/orders`} className="inline-flex w-9 h-9 rounded-xl border border-border/60 items-center justify-center hover:bg-background hover:shadow-elegant transition-all group-hover:border-primary/40 group-hover:scale-105 active:scale-95">
                        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
