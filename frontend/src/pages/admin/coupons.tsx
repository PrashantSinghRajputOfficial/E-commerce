import { Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { Plus, Copy, Ticket, Calendar, Users, Loader2, AlertCircle, Trash2, Download, ShieldCheck, ShieldAlert, Tag, Wallet, Check, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useCoupons } from "@/hooks/useCoupons";
import { exportToCSV } from "@/lib/export";

function CouponsPage() {
  const { data, loading, error, deleteCoupon, updateCoupon, refresh } = useCoupons();

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Digital code ${code} copied to clipboard`);
  };

  const handleToggle = async (c: any) => {
    const newStatus = !c.is_active;
    const success = await updateCoupon(c.id, { is_active: newStatus });
    if (success) {
      toast.success(`Code "${c.code}" is now ${newStatus ? 'active' : 'inactive'}`);
    } else {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: number, code: string) => {
    if (confirm(`Are you sure you want to deactivate and remove code "${code}"?`)) {
      const success = await deleteCoupon(id);
      if (success) toast.success(`Code "${code}" deactivated`);
      else toast.error("Failed to deactivate code");
    }
  };

  const handleExport = () => {
    if (!data.length) return toast.error("No coupons to export");
    exportToCSV(data, "Maison_Coupons");
    toast.success("Reward records exported successfully");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Incentive Vault Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12">
      <PageHeader
        title="Promotional Vault"
        subtitle="Manage the exclusive rewards and incentives for your Maison patrons."
        actions={
          <div className="flex items-center gap-3">
             <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <Link
              to="/admin/coupons/new"
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Create Incentive
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
          <AnimatePresence>
            {data.map((c, i) => (
              <motion.div 
                key={c.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.08 }}
                className={`bg-card rounded-[2.5rem] p-8 border border-border/60 shadow-sm hover:shadow-md transition-all duration-500 relative overflow-hidden group ${!c.is_active ? 'opacity-60 grayscale-[0.3]' : ''}`}
              >
                <div className="absolute top-0 right-0 p-8 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-700 pointer-events-none text-primary">
                  <Ticket className="w-32 h-32 rotate-[15deg]" />
                </div>

                <div className="flex items-center justify-between mb-8">
                  <div className="flex gap-2">
                    <div className="px-3 py-1 rounded-full bg-muted text-[9px] font-bold uppercase tracking-widest text-primary border border-border/60 shadow-xs whitespace-nowrap">
                      {c.coupon_type === 'percentage' ? 'Percentage' : c.coupon_type === 'freeship' ? 'Free Shipping' : 'Flat Amount'}
                    </div>
                    <button 
                      onClick={() => handleToggle(c)}
                      title={c.is_active ? "Click to Deactivate" : "Click to Activate"}
                      className={`flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border transition-all hover:opacity-80 active:scale-95 whitespace-nowrap ${
                        c.is_active 
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                          : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                      }`}
                    >
                      {c.is_active ? (
                        <><ShieldCheck className="w-2.5 h-2.5" /> Active</>
                      ) : (
                        <><ShieldAlert className="w-2.5 h-2.5" /> Inactive</>
                      )}
                    </button>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button 
                      onClick={() => handleDelete(c.id, c.code)}
                      className="p-2 bg-rose-500/5 hover:bg-rose-500/20 text-rose-500 rounded-xl transition-all border border-rose-500/10 shadow-sm"
                      title="Delete Code"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-8">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Reward Value</p>
                  <div className="font-display text-5xl font-bold text-primary tracking-tighter group-hover:scale-105 origin-left transition-transform duration-500 truncate">
                    {c.coupon_type === 'percentage' ? `${parseFloat(c.value)}%` : c.coupon_type === 'freeship' ? 'FREE' : `₹${parseFloat(c.value)}`}
                  </div>
                </div>

                <div className="bg-muted/40 rounded-2xl border border-border/60 p-4 flex items-center justify-between group-hover:border-gold/30 transition-colors mb-6 gap-3">
                  <div className="min-w-0">
                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Cryptographic Code</p>
                    <code className="text-sm font-bold text-foreground tracking-[0.1em] block truncate">{c.code}</code>
                  </div>
                  <button 
                    onClick={() => handleCopy(c.code)}
                    className="w-10 h-10 shrink-0 rounded-xl bg-background border border-border flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all shadow-xs active:scale-95"
                    title="Copy Digital Code"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-border/30 pt-6">
                  <div className="flex items-center gap-2.5">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Expiry Date</p>
                        <p className="text-[11px] font-bold text-foreground truncate">
                          {c.expiry_date ? new Date(c.expiry_date).toLocaleDateString() : "Indefinite"}
                        </p>
                      </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                      <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Min Spend</p>
                        <p className="text-[11px] font-bold text-foreground truncate">₹{parseFloat(c.min_order_amount)}</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Utilization</p>
                        <p className="text-[11px] font-bold text-foreground truncate">{c.used_count}/{c.max_uses || "∞"}</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                      <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Model</p>
                        <p className="text-[11px] font-bold text-foreground truncate capitalize">{c.coupon_type}</p>
                      </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          <Link 
            to="/admin/coupons/new"
            className="rounded-[2.5rem] border-2 border-dashed border-border flex flex-col items-center justify-center p-10 text-muted-foreground/60 hover:border-gold/40 hover:text-primary hover:bg-muted/20 transition-all group min-h-[360px]"
          >
            <div className="w-16 h-16 rounded-full border border-current flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest font-display">Issue New Reward</span>
            <p className="text-center text-[11px] mt-4 max-w-[140px] leading-relaxed">Design a new campaign for your patrons</p>
          </Link>
        </div>
      )}
    </div>
  );
}

export default CouponsPage;

