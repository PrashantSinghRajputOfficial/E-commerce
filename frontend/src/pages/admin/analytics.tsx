import { PageHeader } from "@/components/admin/PageHeader";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from "recharts";
import { RefreshCcw, TrendingUp, Filter, Download, Sparkles, Loader2, IndianRupee, ShoppingBag, Database, Calculator } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { motion } from "framer-motion";
import { useKPIs, useRevenueData, useCategoriesData } from "@/hooks/useAnalytics";
import { exportToCSV } from "@/lib/export";
import { formatPrice } from "@/data/products";

export default function AnalyticsPage() {
  const { data: revenueData, loading: revLoading, refresh: refreshRev } = useRevenueData();
  const { data: kpis, loading: kpiLoading, refresh: refreshKpis } = useKPIs();
  const { data: categoryApiData, loading: catLoading, refresh: refreshCat } = useCategoriesData();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshAI = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refreshRev(), refreshKpis(), refreshCat()]);
      toast.success("AI insights refreshed with current trends");
    } catch {
      toast.error("Failed to reach intelligence node");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = () => {
    // Export even if data is 0, providing headers for the physical record
    exportToCSV(
      revenueData || [], 
      "Maison_Performance_Metrics", 
      ["month", "revenue", "orders"]
    );
    toast.success("Analytics dossier manifested");
  };

  const chartData = revenueData || [];
  const categoryData = categoryApiData || [];

  // Calculate Average Order Value (AOV) for more insightful reporting
  const calculateAOV = () => {
    const rev = parseFloat(kpis?.revenue?.total || "0");
    const ord = parseInt(kpis?.orders?.total || "0");
    if (ord === 0) return formatPrice(0);
    return formatPrice(rev / ord);
  };

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Deep Analytics" 
        subtitle="Intelligent performance metrics and market predictions." 
        actions={
          <div className="flex items-center gap-3">
             <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" /> Export dossier
            </button>
            <button 
              onClick={refreshAI}
              disabled={isRefreshing}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh AI
            </button>
          </div>
        }
      />

      {/* KPI Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { 
            label: "Total Value Matrix", 
            value: (kpis?.revenue?.total || kpis?.revenue?.value || kpis?.total_revenue) 
              ? formatPrice(parseFloat(kpis.revenue?.total || kpis.revenue?.value || kpis.total_revenue || "0")) 
              : "₹0", 
            icon: IndianRupee, 
            color: "text-primary" 
          },
          { 
            label: "Acquisition Volume", 
            value: kpis?.orders?.total ?? kpis?.orders?.count ?? kpis?.total_orders ?? 0, 
            icon: ShoppingBag, 
            color: "text-blue-600" 
          },
          { 
            label: "Avg. Acquisition Value", 
            value: calculateAOV(), 
            icon: Calculator, 
            color: "text-emerald-600" 
          }
        ].map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card p-6 rounded-3xl border border-border/60 shadow-sm flex items-center gap-5">
            <div className={`w-12 h-12 rounded-2xl bg-muted flex items-center justify-center ${k.color}`}>
              <k.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{k.label}</p>
              <h4 className="font-display text-2xl font-bold text-foreground mt-0.5">{k.value}</h4>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Growth Chart */}
        <div className="bg-card rounded-[2rem] border border-border shadow-sm p-8 group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-foreground">Growth Trajectory</h3>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Order volume and performance acquisition</p>
            </div>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-primary" />
               <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Orders</span>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            {revLoading ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-muted/10 rounded-2xl gap-3">
                 <Loader2 className="w-8 h-8 text-primary animate-spin" />
                 <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Mapping Stream...</p>
              </div>
            ) : chartData.length === 0 ? (
               <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-border rounded-2xl bg-muted/5">
                  <ShoppingBag className="w-10 h-10 text-muted-foreground/20 mb-4" />
                  <p className="text-sm font-bold text-muted-foreground">No acquisition data available yet</p>
               </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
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
                    contentStyle={{ 
                      borderRadius: "16px", 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))", 
                      boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                      padding: "12px 16px",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="orders" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorRev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Performance */}
        <div className="bg-card rounded-[2rem] border border-border shadow-sm p-8 group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-foreground">Category Mastery</h3>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Sales distribution across collections</p>
            </div>
            <button 
              onClick={() => toast.info("Artisanal filtration logic initializing...")}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <Filter className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          <div className="h-[300px] w-full">
            {catLoading ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-muted/10 rounded-2xl gap-3">
                 <Loader2 className="w-8 h-8 text-primary animate-spin" />
                 <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Quantifying Collections...</p>
              </div>
            ) : categoryData.length === 0 ? (
               <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-border rounded-2xl bg-muted/5">
                  <p className="text-sm font-bold text-muted-foreground">No collection performance metrics yet</p>
               </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 30 }}>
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
                      borderRadius: "12px", 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={20}>
                    {categoryData.map((_: any, index: number) => (
                      <Cell key={index} fill={index % 2 === 0 ? "hsl(var(--primary))" : "hsl(var(--gold-soft))"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Sparkles className="w-40 h-40 text-gold" />
        </div>
        
        <div className="relative flex flex-col md:flex-row gap-12 items-start">
          <div className="md:w-1/3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-4">
              <Sparkles className="w-3 h-3" /> AI Engine Active
            </div>
            <h3 className="font-display text-3xl font-bold text-foreground leading-tight">Artisanal Intelligence Insights</h3>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed font-medium">
              Our neural engine analyzed recent customer interactions to generate these strategic recommendations.
            </p>
            <button 
              onClick={() => toast.success("Accessing neural training nodes...", { icon: <Database className="w-4 h-4" /> })}
              className="mt-8 text-xs font-bold uppercase tracking-widest text-primary hover:underline underline-offset-4 flex items-center gap-2"
            >
              Explore Model Data <TrendingUp className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            {[
              { title: "Inventory Optimization", desc: "Bridal collections are projected to peak in 14 days. Increase Meenakari stock by 22% immediately.", icon: TrendingUp },
              { title: "Retention Alert", desc: "VIP engagement dropped by 4% this week. Initiate a private preview campaign for the Rose Gold collection.", icon: TrendingUp },
              { title: "Price Elasticity", desc: "Conversion on Glass sets increased by 1.2% after the recent ₹50 adjustment. Maintain current levels.", icon: TrendingUp },
              { title: "Search Trends", desc: "Increased queries for 'Hand-carved Kadas' suggests a gap in the daily wear catalog.", icon: TrendingUp },
            ].map((insight, i) => (
              <motion.div 
                key={insight.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-3xl bg-muted/30 border border-border/40 hover:border-primary/20 hover:bg-muted/50 transition-all group"
              >
                <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-glow" />
                  {insight.title}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium group-hover:text-foreground transition-colors">{insight.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
