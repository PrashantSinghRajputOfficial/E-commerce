import { PageHeader } from "@/components/admin/PageHeader";
import { Truck, Package, MapPin, Globe, ArrowRight, MoreHorizontal, ShieldCheck, Clock, Loader2, AlertCircle, Plus, X, Check, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useShipping } from "@/hooks/useShipping";
import { useState } from "react";

function ShippingPage() {
  const { data: partners, loading, error, refresh, createMethod, updateMethod, deleteMethod } = useShipping();
  
  const [showModal, setShowModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState<any>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    base_rate: "",
    estimated_days_min: "3",
    estimated_days_max: "5",
    is_active: true,
    carrier: "Custom",
  });

  const handleOpenAdd = () => {
    setEditingPartner(null);
    setFormData({ name: "", base_rate: "", estimated_days_min: "3", estimated_days_max: "5", is_active: true, carrier: "Custom" });
    setShowModal(true);
  };

  const handleOpenEdit = (partner: any) => {
    setEditingPartner(partner);
    setFormData({
      name: partner.name,
      base_rate: partner.cost?.toString() || "",
      estimated_days_min: partner.estimated_days_min?.toString() || "3",
      estimated_days_max: partner.estimated_days_max?.toString() || "5",
      is_active: !!partner.is_active,
      carrier: partner.carrier || "Custom",
    });
    setShowModal(true);
  };

  const handleToggleStatus = async (partner: any) => {
    const newStatus = !partner.is_active;
    const success = await updateMethod(partner.id, { is_active: newStatus });
    if (success) {
      toast.success(`${partner.name} is now ${newStatus ? 'active' : 'inactive'}`);
    } else {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: number | string, name: string) => {
    if (confirm(`Are you sure you want to decommission the alliance with ${name}?`)) {
      const success = await deleteMethod(id);
      if (success) toast.success(`Carrier alliance with ${name} terminated`);
      else toast.error("Failed to decommission alliance");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    const payload = {
      name: formData.name,
      carrier: formData.carrier,
      cost: parseFloat(formData.base_rate),
      estimated_days_min: parseInt(formData.estimated_days_min),
      estimated_days_max: parseInt(formData.estimated_days_max),
      is_active: formData.is_active,
    };

    let success = false;
    if (editingPartner) {
      success = await updateMethod(editingPartner.id, payload);
    } else {
      success = await createMethod(payload);
    }

    if (success) {
      toast.success(editingPartner ? "Carrier parameters refined" : "New carrier alliance established");
      setShowModal(false);
    } else {
      toast.error("Failed to synchronize logistical records");
    }
    setFormLoading(false);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Logistics Grid Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-gold">Reconnect</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Maison Dispatch" 
        subtitle="Managing the delicate journey of our collection to patrons worldwide." 
        actions={
          <button 
            onClick={handleOpenAdd}
            className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Alliance
          </button>
        }
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {[
          { label: "Active Gateways", value: partners.filter(p => p.is_active || p.status === "Active").length.toString(), icon: Truck, color: "text-primary", bg: "bg-gold/10" },
          { label: "Alliance Partners", value: partners.length.toString(), icon: Globe, color: "text-indigo-600", bg: "bg-indigo-500/10" },
          { label: "Transit Integrity", value: "Verified", icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-500/10" },
        ].map((s, i) => (
          <motion.div 
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card rounded-[2rem] p-8 border border-border/60 shadow-sm group hover:shadow-md transition-all duration-500"
          >
            <div className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center ${s.color} mb-6 group-hover:scale-110 transition-transform shadow-xs`}>
              <s.icon className="w-5 h-5" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{s.label}</p>
            <div className="font-display text-3xl font-bold text-foreground mt-1">{loading ? "..." : s.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-[2rem] border border-border/60 shadow-sm overflow-hidden">
        <div className="px-8 py-8 border-b border-border/40 flex items-center justify-between bg-muted/10">
           <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-gold" />
              <h3 className="font-display text-xl font-bold text-foreground">Carrier Alliance Registry</h3>
           </div>
           <button onClick={() => toast.info("Displaying Maison shipping policy")} className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline">Logistics Standards</button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : partners.length === 0 ? (
            <div className="py-24 text-center px-6">
              <Truck className="w-16 h-16 text-muted-foreground/20 mx-auto mb-6" />
              <h3 className="text-lg font-bold text-foreground">No carrier partners recorded</h3>
              <p className="text-muted-foreground mt-1 italic max-w-xs mx-auto">Establish an alliance to begin distributing the collection globally.</p>
              <button onClick={handleOpenAdd} className="mt-8 text-xs font-bold uppercase tracking-widest text-primary underline underline-offset-4">Provision First Alliance</button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Carrier Partner</th>
                  <th className="px-8 py-5">Dispatch Node</th>
                  <th className="px-8 py-5">Boutique Rate</th>
                  <th className="px-8 py-5">Transit Window</th>
                  <th className="px-8 py-5">Operational Status</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {partners.map((p, i) => (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs transition-all ${p.is_active ? "bg-muted text-primary" : "bg-muted/40 text-muted-foreground"}`}>
                          <Truck className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-foreground">{p.name}</span>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter italic">{p.carrier}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-xs font-semibold text-muted-foreground">Global Dispatch</td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-primary italic">{p.cost ? `₹${p.cost}` : "Comp."}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium italic">
                        <Clock className="w-3.5 h-3.5" /> {p.estimated_days_min}–{p.estimated_days_max} Days
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest border ${p.is_active ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-muted text-muted-foreground border-border"}`}>
                        {p.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => handleToggleStatus(p)}
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shadow-xs ${p.is_active ? "bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100" : "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100"}`}
                          title={p.is_active ? "Deactivate" : "Activate"}
                        >
                          {p.is_active ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                         <button 
                          onClick={() => handleOpenEdit(p)}
                          className="w-9 h-9 rounded-xl bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors shadow-xs"
                        >
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button 
                          onClick={() => handleDelete(p.id, p.name)}
                          className="w-9 h-9 rounded-xl bg-background border border-border flex items-center justify-center hover:bg-rose-50 text-rose-500 transition-colors shadow-xs"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        <div className="px-8 py-6 bg-muted/10 border-t border-border/30">
           <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center">
            Maison Dispatch Node Sync: <span className="text-foreground">Optimal Performance</span>
          </p>
        </div>
      </div>

      {/* Alliance Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-lg overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">{editingPartner ? "Refine Alliance" : "New Carrier Alliance"}</h2>
                  <p className="text-xs text-muted-foreground mt-1 font-medium italic">Configure the dispatch parameters for the collection.</p>
                </div>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Alliance Identifier (Name)</span>
                    <input 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      placeholder="e.g. BlueDart Prime"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-6">
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Dispatch Core</span>
                      <select 
                        value={formData.carrier}
                        onChange={(e) => setFormData({...formData, carrier: e.target.value})}
                        className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2 appearance-none"
                      >
                        <option>BlueDart</option>
                        <option>Delhivery</option>
                        <option>DHL Luxury</option>
                        <option>FedEx Heritage</option>
                        <option>Custom</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Boutique Rate (₹)</span>
                      <input 
                        required
                        type="number"
                        value={formData.base_rate}
                        onChange={(e) => setFormData({...formData, base_rate: e.target.value})}
                        className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                        placeholder="250"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Window Min (Days)</span>
                      <input 
                        required
                        type="number"
                        value={formData.estimated_days_min}
                        onChange={(e) => setFormData({...formData, estimated_days_min: e.target.value})}
                        className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Window Max (Days)</span>
                      <input 
                        required
                        type="number"
                        value={formData.estimated_days_max}
                        onChange={(e) => setFormData({...formData, estimated_days_max: e.target.value})}
                        className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      />
                    </label>
                  </div>

                  <div className="pt-4">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, is_active: !formData.is_active})}
                      className="flex items-center gap-3 group"
                    >
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.is_active ? "bg-primary border-primary" : "border-border group-hover:border-primary/40"}`}>
                        {formData.is_active && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-foreground">Gateway Active</span>
                    </button>
                  </div>
                </div>

                <button 
                  disabled={formLoading}
                  className="w-full h-14 bg-primary text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-gold active:scale-[0.98] disabled:opacity-50 mt-4"
                >
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  {editingPartner ? "Confirm Refinements" : "Establish Alliance"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ShippingPage;
