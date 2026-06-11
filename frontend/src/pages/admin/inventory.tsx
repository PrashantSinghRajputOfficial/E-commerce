import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AlertTriangle, ArrowUpDown, Boxes, Package, RefreshCcw, Warehouse, History, MoreHorizontal, Loader2, AlertCircle, Save, X, Download, Truck } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useProducts, mapProduct } from "@/hooks/useProducts";
import { useInventory } from "@/hooks/useInventory";
import { useState, useMemo } from "react";
import { exportToCSV } from "@/lib/export";
import { cn } from "@/lib/utils";

function InventoryPage() {
  const { data, loading: productsLoading, error: productsError, refresh: refreshProducts } = useProducts();
  const { logs, lowStock: lowStockData, updateStock, refresh: refreshInventory, loading: invLoading } = useInventory();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStock, setNewStock] = useState<number>(0);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<"ledger" | "logs">("ledger");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "none">("none");

  const products = useMemo(() => (data || []).map(mapProduct), [data]);

  const sortedProducts = useMemo(() => {
    if (!products) return [];
    if (sortOrder === "none") return products;
    return [...products].sort((a, b) => {
      return sortOrder === "asc" ? a.stock - b.stock : b.stock - a.stock;
    });
  }, [products, sortOrder]);
  
  const stats = useMemo(() => {
    const low = (lowStockData || []).length;
    const out = products.filter((p) => p.stock === 0).length;
    return { low, out };
  }, [products, lowStockData]);

  const handleSort = () => {
    if (sortOrder === "none") setSortOrder("asc");
    else if (sortOrder === "asc") setSortOrder("desc");
    else setSortOrder("none");
    toast.info(`Ledger sorted by stock level (${sortOrder === "none" ? "ascending" : sortOrder === "asc" ? "descending" : "original order"})`);
  };

  const handleUpdateStock = async (id: string, currentStock: number, name: string) => {
    setUpdating(true);
    try {
      const success = await updateStock(id, currentStock, newStock);
      if (success) {
        toast.success(`Stock for "${name}" updated to ${newStock} units`);
        setEditingId(null);
        refreshProducts();
      } else {
        toast.error("Failed to update stock levels");
      }
    } catch (err: any) {
      console.error("[Inventory] Update crash:", err);
      toast.error("An error occurred during synchronization");
    } finally {
      setUpdating(false);
    }
  };

  const refresh = () => {
    refreshProducts();
    refreshInventory();
  };

  const error = productsError;
  const loading = productsLoading || invLoading;

  const handleExport = () => {
    const exportData = activeTab === "ledger" ? products : logs;
    if (!exportData.length) return toast.error("No data to export");
    exportToCSV(exportData, activeTab === "ledger" ? "Maison_Inventory" : "Maison_Inventory_Logs");
    toast.success(`${activeTab === "ledger" ? "Inventory ledger" : "Activity log"} exported`);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Logistics Sync Failed</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Sync</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12">
      <PageHeader 
        title="Stock Operations" 
        subtitle="Precision tracking across global warehouses and transit hubs." 
        actions={
          <div className="flex items-center gap-3">
             <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" /> Export dossier
            </button>
            <button 
              onClick={() => { refresh(); toast.success("Real-time stock sync complete"); }}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <RefreshCcw className="w-3.5 h-3.5" /> Sync Warehouses
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: "Low Level Alerts", value: stats.low, icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-500/10" },
          { label: "Stock-Out SKUs", value: stats.out, icon: Package, color: "text-rose-600", bg: "bg-rose-500/10" },
          { label: "In-Transit Volume", value: "0", icon: Truck, color: "text-indigo-600", bg: "bg-indigo-500/10" },
        ].map((s, i) => (
          <motion.div 
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card rounded-3xl p-6 border border-border/60 shadow-sm flex items-center gap-5 group hover:shadow-elegant transition-all duration-500"
          >
            <div className={`w-14 h-14 rounded-2xl ${s.bg} flex items-center justify-center ${s.color} group-hover:scale-110 transition-transform`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{s.label}</p>
              <div className="font-display text-2xl font-bold text-foreground mt-0.5">
                {loading ? "..." : s.value}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-[2rem] border border-border/60 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-border/40 flex items-center justify-between bg-muted/20">
           <div className="flex items-center gap-8">
              <button 
                onClick={() => setActiveTab("ledger")}
                className={`font-display text-xl font-bold transition-colors ${activeTab === "ledger" ? "text-foreground" : "text-muted-foreground/40 hover:text-muted-foreground"}`}
              >
                Stock Ledger
              </button>
              <button 
                onClick={() => setActiveTab("logs")}
                className={`font-display text-xl font-bold transition-colors flex items-center gap-2 ${activeTab === "logs" ? "text-foreground" : "text-muted-foreground/40 hover:text-muted-foreground"}`}
              >
                Activity Logs
                {logs.length > 0 && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
              </button>
           </div>
           <div className="flex items-center gap-3">
              <button 
                onClick={handleSort}
                className="h-9 px-4 rounded-xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2"
              >
                <ArrowUpDown className={cn("w-3.5 h-3.5 transition-transform", sortOrder === "desc" && "rotate-180", sortOrder !== "none" && "text-primary")} /> 
                Sort by Level {sortOrder !== "none" && `(${sortOrder === "asc" ? "↑" : "↓"})`}
              </button>
           </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : activeTab === "ledger" ? (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Product Master</th>
                  <th className="px-8 py-5">Internal SKU</th>
                  <th className="px-8 py-5">Collection</th>
                  <th className="px-8 py-5 text-center">Available Units</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {sortedProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-muted overflow-hidden flex items-center justify-center shadow-xs group-hover:bg-background transition-colors">
                          {p.image ? <img src={p.image} className="w-full h-full object-cover" /> : "💍"}
                        </div>
                        <span className="text-sm font-bold text-foreground">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <code className="text-[11px] font-bold text-muted-foreground bg-muted/40 px-2 py-1 rounded-md">{p.id}</code>
                    </td>
                    <td className="px-8 py-5 text-xs font-semibold text-muted-foreground">{p.category}</td>
                    <td className="px-8 py-5 text-center">
                      {editingId === p.id ? (
                        <div className="flex items-center justify-center gap-2">
                           <input 
                            type="number" 
                            autoFocus
                            value={newStock} 
                            onChange={e => setNewStock(+e.target.value)}
                            className="w-20 h-8 px-2 rounded-lg border border-primary bg-background text-foreground outline-none text-sm font-bold text-center" 
                           />
                           <button 
                            disabled={updating}
                            onClick={() => handleUpdateStock(p.id, p.name)}
                            className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                           >
                             {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                           </button>
                           <button 
                            onClick={() => setEditingId(null)}
                            className="w-8 h-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80"
                           >
                             <X className="w-4 h-4" />
                           </button>
                        </div>
                      ) : (
                        <span 
                          onClick={() => { setEditingId(p.id); setNewStock(p.stock); }}
                          className={`text-sm font-bold cursor-pointer hover:underline decoration-gold/50 ${p.stock < 10 ? 'text-rose-500' : p.stock < 30 ? 'text-amber-600' : 'text-foreground'}`}
                        >
                          {p.stock}
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5"><StatusBadge status={p.stock === 0 ? "Out of Stock" : p.stock < 10 ? "Low Stock" : "Active"} /></td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setEditingId(p.id); setNewStock(p.stock); }} 
                          className="h-8 px-4 rounded-lg bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-all shadow-xs"
                        >
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Timestamp</th>
                  <th className="px-8 py-5">Artisanal Piece</th>
                  <th className="px-8 py-5">Action</th>
                  <th className="px-8 py-5">Adjustment</th>
                  <th className="px-8 py-5">Authorized By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center text-sm text-muted-foreground italic font-medium">
                      No historical transactions found in the logs.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-8 py-5 text-xs font-bold text-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-8 py-5 text-sm font-semibold text-foreground">{log.product_name}</td>
                      <td className="px-8 py-5">
                         <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-widest ${log.action === 'Update' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-amber-500/10 text-amber-600'}`}>
                           {log.action}
                         </span>
                      </td>
                      <td className="px-8 py-5">
                         <span className={`text-sm font-bold ${log.adjustment > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                           {log.adjustment > 0 ? '+' : ''}{log.adjustment} units
                         </span>
                      </td>
                      <td className="px-8 py-5 text-xs font-medium text-muted-foreground">{log.user || "System Node"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-8 py-6 bg-muted/10 border-t border-border/30 flex items-center justify-between">
           <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Ledger accurate as of <span className="text-foreground">{new Date().toLocaleString()}</span>
          </p>
          <button onClick={handleExport} className="text-[11px] font-bold uppercase tracking-widest text-primary hover:underline">Download Report</button>
        </div>
      </div>
    </div>
  );
}

export default InventoryPage;