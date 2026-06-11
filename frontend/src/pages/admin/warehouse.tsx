import { PageHeader } from "@/components/admin/PageHeader";
import { MapPin, Plus, ArrowRightLeft, Globe, ShieldCheck, MoreHorizontal, Warehouse, Loader2, AlertCircle, Trash2, Edit2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useWarehouses } from "@/hooks/useWarehouses";
import { useState } from "react";
import { toast } from "sonner";

function WarehousePage() {
  const { data, loading, error, deleteWarehouse, refresh } = useWarehouses();

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to decommission node "${name}"?`)) {
      const success = await deleteWarehouse(id);
      if (success) toast.success(`Node "${name}" decommissioned`);
      else toast.error("Failed to decommission node");
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Logistics Grid Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Re-sync Grid</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12">
      <PageHeader
        title="Maison Logistics"
        subtitle="Orchestrate the flow of heirlooms across our global distribution network."
        actions={
          <Link
            to="/admin/warehouse/new"
            className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Facility
          </Link>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-[2.5rem] border border-dashed border-border/60">
           <Warehouse className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
           <h3 className="text-lg font-bold text-foreground">No logistical nodes defined</h3>
           <p className="text-muted-foreground mt-1 italic">Establish your first facility to begin distribution.</p>
           <Link to="/admin/warehouse/new" className="mt-6 inline-flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-xs underline underline-offset-4">Provision First Node</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <AnimatePresence>
            {data.map((w, i) => (
              <motion.div 
                key={w.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-[2.5rem] border border-border/60 shadow-sm hover:shadow-md transition-all duration-500 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700 pointer-events-none">
                   <Warehouse className="w-32 h-32 text-gold" />
                </div>

                <div className="flex items-start justify-between mb-8">
                  <div className="flex gap-5">
                     <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-primary shadow-xs group-hover:bg-primary group-hover:text-white transition-all duration-500">
                        <Globe className="w-6 h-6" />
                     </div>
                     <div>
                        <h3 className="font-display text-2xl font-bold text-foreground group-hover:text-primary transition-colors">{w.name}</h3>
                        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground mt-1 font-medium italic">
                          <MapPin className="w-3.5 h-3.5 text-gold" /> {w.location}
                        </div>
                     </div>
                  </div>
                  <div className="flex gap-2">
                    <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest border h-fit ${w.status === "Active" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 border-amber-500/20"}`}>
                      {w.status}
                    </span>
                    <Link 
                      to={`/admin/warehouse/${w.id}/edit`}
                      className="p-2 hover:bg-muted text-muted-foreground rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleDelete(w.id, w.name)}
                      className="p-2 hover:bg-rose-500/10 text-rose-500 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 relative">
                  <div className="p-4 rounded-2xl bg-muted/40 border border-border/40 hover:bg-background transition-colors">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 mb-1">On-Hand</p>
                    <div className="text-xl font-bold text-foreground">{Number(w.stock || 0).toLocaleString()}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-muted/40 border border-border/40 hover:bg-background transition-colors">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 mb-1">Personnel</p>
                    <div className="text-xl font-bold text-foreground">{w.staff_count || 0} members</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-muted/40 border border-border/40 hover:bg-background transition-colors">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 mb-1">Utilization</p>
                    <div className="text-xl font-bold text-primary">{w.capacity_used || "0"}%</div>
                  </div>
                </div>
                
                <div className="mt-8 flex justify-end">
                   <Link to="/admin/inventory" className="text-[11px] font-bold uppercase tracking-widest text-primary hover:underline underline-offset-4 flex items-center gap-2">
                     Audit Inventory <ArrowRightLeft className="w-3.5 h-3.5" />
                   </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Static Footer Section kept for UI richness */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-card rounded-[2.5rem] border border-border/40 shadow-sm overflow-hidden">
          <div className="px-8 py-8 border-b border-border/20 flex items-center justify-between bg-muted/10">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-background shadow-xs flex items-center justify-center text-primary">
                   <ArrowRightLeft className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">Internal Transfers</h3>
             </div>
             <button onClick={() => toast.info("Transfer history log is active")} className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline">View History</button>
          </div>
          <div className="p-4">
             <div className="py-10 text-center">
                <p className="text-xs text-muted-foreground italic font-medium">Monitoring active logistical movements...</p>
             </div>
          </div>
        </div>

        <div className="bg-card rounded-[2.5rem] border border-border/40 shadow-sm overflow-hidden">
          <div className="px-8 py-8 border-b border-border/20 flex items-center justify-between bg-muted/10">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-background shadow-xs flex items-center justify-center text-primary">
                   <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">Certified Partners</h3>
             </div>
             <button onClick={() => toast.info("Vendor registration portal")} className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline">Register New</button>
          </div>
          <div className="p-4">
             <div className="py-10 text-center">
                <p className="text-xs text-muted-foreground italic font-medium">Managing artisanal supply chain partners...</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WarehousePage;
