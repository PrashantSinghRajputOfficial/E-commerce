import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Undo2, User, Clock, IndianRupee, Loader2, AlertCircle, X, ShieldCheck, Mail, Phone, ShoppingBag, CreditCard, ChevronDown } from "lucide-react";
import { useReturns, useReturn } from "@/hooks/useReturns";
import { useState, useEffect } from "react";
import { formatPrice } from "@/data/products";

const returnStatuses = ["pending", "approved", "rejected", "refunded"];

// Forward-only transitions for returns
const RETURN_ALLOWED_NEXT: Record<string, string[]> = {
  pending:  ["approved", "rejected"],
  approved: ["refunded"],
  rejected: [],
  refunded: [],
};

const getAllowedReturnStatuses = (current: string) =>
  returnStatuses.filter(s =>
    s === current || (RETURN_ALLOWED_NEXT[current] ?? []).includes(s)
  );

// ─── Return Details Modal ────────────────────────────────────────────────────
function ReturnDetailsModal({ 
  id, 
  onClose, 
  onUpdateStatus 
}: { 
  id: string | number; 
  onClose: () => void;
  onUpdateStatus: (id: number | string, status: string) => void;
}) {
  const { data: ret, loading, error } = useReturn(String(id));
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  // Sync selectedStatus with ret.status once data is loaded or refreshed
  useEffect(() => {
    if (ret?.status) setSelectedStatus(ret.status);
  }, [ret?.status]);

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
      <div className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-lg p-12 flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gold animate-pulse">Accessing Vault Records...</p>
      </div>
    </div>
  );

  if (error || !ret) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
      <div className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-lg p-12 flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="font-display text-2xl font-bold">Record Not Found</h2>
        <button onClick={onClose} className="mt-6 px-8 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Close Dossier</button>
      </div>
    </div>
  );

  const currentStatus = selectedStatus || ret.status;
  const orderPrice = Number(ret.order_total || ret.refund_amount || 0);
  const patronUsername = ret.user_username || "—";
  const patronEmail    = ret.user_email || "—";
  const patronPhone    = ret.user_phone || "—";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-4xl overflow-hidden flex flex-col"
      >
        <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <h2 className="font-display text-3xl font-bold text-foreground">Return Dossier RTN-{id}</h2>
              <p className="text-xs text-muted-foreground mt-1 font-medium italic">Associated with Order #{ret.order_id || ret.order?.id || ret.order}</p>
            </div>
            <StatusBadge status={ret.status} />
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              {/* Status Transition */}
              <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Workflow Transition</h3>
                    {selectedStatus && selectedStatus !== ret.status && (
                      <span className="text-[9px] font-bold bg-gold text-white px-2 py-0.5 rounded-full animate-pulse uppercase tracking-widest">To be updated: {selectedStatus}</span>
                    )}
                 </div>
                 <div className="flex flex-wrap gap-3">
                    {getAllowedReturnStatuses(ret.status).map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedStatus(s)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                          currentStatus === s 
                            ? "bg-primary text-white shadow-gold" 
                            : "bg-background border border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                    {getAllowedReturnStatuses(ret.status).length === 1 && (
                      <p className="text-[10px] text-muted-foreground italic font-medium self-center">No further transitions available</p>
                    )}
                 </div>
              </div>

              {/* Reason & Narrative */}
              <div className="space-y-6">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Return Narrative</h3>
                <div className="bg-muted/20 border border-border/40 rounded-2xl p-6 space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Discrepancy Reason</p>
                    <p className="text-lg font-display font-bold text-foreground">{ret.reason}</p>
                  </div>
                  {ret.description && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Detailed Narrative</p>
                      <p className="text-sm text-foreground/80 leading-relaxed italic">"{ret.description}"</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patron & Order Context */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Patron Identity</h3>
                  <div className="space-y-3 text-sm text-muted-foreground font-medium">
                     <p className="font-bold text-foreground mb-1 flex items-center gap-2">
                       <User className="w-4 h-4 text-gold" /> {patronUsername}
                     </p>
                     <p className="flex items-center gap-2">
                       <Mail className="w-4 h-4 text-gold" /> 
                       <span className="text-foreground font-bold">{patronEmail}</span>
                     </p>
                     <p className="flex items-center gap-2">
                       <Phone className="w-4 h-4 text-gold" /> 
                       <span className="text-foreground font-bold">{patronPhone}</span>
                     </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Contextual Data</h3>
                  <div className="space-y-2 text-sm text-muted-foreground font-medium">
                     <p className="flex items-center justify-between">Original Order: <span className="text-primary font-bold">#{ret.order_id || ret.order?.id || ret.order}</span></p>
                     <p className="flex items-center justify-between">Request Date: <span className="text-foreground">{new Date(ret.created_at).toLocaleDateString()}</span></p>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Ledger */}
            <div className="space-y-8">
              <div className="bg-muted/30 border border-border/40 rounded-[2rem] p-6 space-y-6">
                 <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground">Refund Ledger</h3>
                 <div className="space-y-4 text-sm">
                    <div className="flex justify-between text-muted-foreground font-medium">
                      <span>Assessed Value</span> 
                      <span className="text-foreground font-bold">{formatPrice(orderPrice)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground/60 text-[10px] italic">
                       <span>Logistics Fee</span>
                       <span>Maison Complimentary</span>
                    </div>
                    <div className="pt-3 border-t border-border/40 flex justify-between text-foreground font-bold text-lg">
                      <span>Total Refund</span>
                      <span className="text-primary">{formatPrice(orderPrice)}</span>
                    </div>
                 </div>
              </div>

              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center gap-3">
                 <CreditCard className="w-5 h-5 text-primary" />
                 <p className="text-[10px] font-bold text-primary uppercase tracking-widest leading-relaxed">
                   Refunds are processed back to the original payment source via the Maison clearing node.
                 </p>
              </div>

              <button 
                onClick={async () => { await onUpdateStatus(ret.id, currentStatus); onClose(); }}
                className="w-full h-14 rounded-2xl bg-primary text-white font-bold uppercase tracking-widest shadow-gold flex items-center justify-center gap-3 hover:opacity-95 transition-all"
              >
                <ShieldCheck className="w-5 h-5" /> Save & Update Status
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ReturnsPage() {
  const { data: returns, loading, error, updateReturnStatus, refresh } = useReturns();
  const [selectedReturnId, setSelectedReturnId] = useState<number | string | null>(null);

  const handleProcess = async (id: number | string, status: string) => {
    const success = await updateReturnStatus(id, status);
    if (success) toast.success(`Return #${id} status updated to ${status}`);
    else toast.error("Failed to update return status");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Reverse Logistics Unreachable</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader title="Reverse Logistics" subtitle="Processing delicate returns and Maison refund requests." />
      
      <div className="bg-card rounded-[2rem] border border-border/60 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Request ID</th>
                  <th className="px-8 py-5">Original Order</th>
                  <th className="px-8 py-5">Patron</th>
                  <th className="px-8 py-5">Discrepancy Reason</th>
                  <th className="px-8 py-5">Refund Value</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {returns.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-8 py-20 text-center text-sm text-muted-foreground italic font-medium">
                       No return requests currently in the queue.
                    </td>
                  </tr>
                ) : (
                  returns.map((r, i) => (
                    <motion.tr 
                      key={r.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-muted/20 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-foreground">RTN-{r.id}</span>
                          <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1 mt-0.5 uppercase tracking-tighter">
                            <Clock className="w-2.5 h-2.5" /> {new Date(r.created_at || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">#{r.order_id || r.order}</span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-primary">
                            {(r.customer_name || "Guest").split(" ").map((n: string) => n[0]).join("")}
                          </div>
                          <span className="text-sm font-medium text-foreground">{r.customer_name || "Guest Patron"}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-[13px] text-muted-foreground font-medium italic">{r.reason}</td>
                      <td className="px-8 py-5 font-display font-bold text-foreground">
                        {r.refund_amount ? `₹${Number(r.refund_amount).toLocaleString("en-IN")}` : <span className="text-muted-foreground text-xs italic">Pending</span>}
                      </td>
                      <td className="px-8 py-5"><StatusBadge status={r.status} /></td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <select 
                            onChange={(e) => handleProcess(r.id, e.target.value)}
                            className="h-8 px-2 rounded-lg bg-background border border-border text-[9px] font-bold uppercase outline-none hover:border-primary/40 transition-all text-foreground"
                            defaultValue=""
                            value={r.status}
                          >
                            <option value="" disabled>Update Status</option>
                            {getAllowedReturnStatuses(r.status).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button 
                            onClick={() => setSelectedReturnId(r.id)}
                            className="inline-flex items-center gap-2 h-8 px-3 rounded-lg bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-primary hover:text-white transition-all shadow-xs group-hover:border-primary/40"
                          >
                            Dossier <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedReturnId && (
          <ReturnDetailsModal 
            id={selectedReturnId} 
            onClose={() => setSelectedReturnId(null)}
            onUpdateStatus={handleProcess}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReturnsPage;
