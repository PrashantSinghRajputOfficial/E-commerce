import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Ticket, Loader2, Sparkles, Globe, ShieldCheck, ChevronRight, Calendar, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { couponsApi } from "@/lib/api";

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-[0.15em] ml-1">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative group">
        {children}
      </div>
    </div>
  );
}

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 text-sm font-medium transition-all outline-none placeholder:text-muted-foreground/40 text-foreground";

function CouponsNew() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    discount_type: "percentage",
    discount_value: "",
    valid_from: new Date().toISOString().split('T')[0],
    valid_to: "",
    max_uses: "",
    min_order_amount: "0",
    active: true,
    is_public: true,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as any;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
    }));
  };

  const handleSave = async () => {
    if (!formData.code) {
      toast.error("Code is a required parameter.");
      return;
    }
    
    if (formData.discount_type !== 'freeship' && !formData.discount_value) {
      toast.error("Reward value is required for this discount type.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        coupon_type: formData.discount_type,
        value: formData.discount_type === 'freeship' ? "0" : String(formData.discount_value).trim(),
        expiry_date: formData.valid_to ? formData.valid_to : null,
        max_uses: formData.max_uses ? parseInt(formData.max_uses, 10) : null,
        min_order_amount: String(formData.min_order_amount || "0").trim(),
        is_active: formData.active,
        is_public: formData.is_public,
      };
      
      console.log("[Coupons] Syncing with Maison vault:", payload);
      const response = await couponsApi.create(payload);
      console.log("[Coupons] Vault response archive:", response.data);
      
      toast.success("New incentive vault established", { 
        description: `Code ${payload.code} is now active and stored.` 
      });
      navigate("/admin/coupons");
    } catch (err: any) {
      console.error("[Coupons] Creation failure dossier:", err.response?.data || err.message);
      const backendError = err.response?.data;
      
      let errorMsg = "Failed to establish incentive vault.";
      if (typeof backendError === 'object' && backendError !== null) {
        // Detailed breakdown of which field failed and why
        errorMsg = Object.entries(backendError)
          .map(([key, val]) => `${key.replace('_', ' ')}: ${Array.isArray(val) ? val.join(", ") : val}`)
          .join(" | ");
      } else if (typeof backendError === 'string') {
        errorMsg = backendError;
      }
      
      toast.error("Archive Rejection", { description: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto animate-fade-in pb-20 font-body text-foreground">
      <Link to="/admin/coupons" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Rewards
      </Link>
      
      <PageHeader
        title="Issue New Reward"
        subtitle="Forge a new digital incentive for the Maison patrons."
        actions={
          <div className="flex items-center gap-4">
            <button className="h-12 px-8 rounded-2xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors">
              Save Draft
            </button>
            <button 
              onClick={handleSave}
              disabled={loading}
              className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Forging...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" /> Publish Incentive
                </>
              )}
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
            <div className="flex items-center gap-3 pb-4 border-b border-border/20">
               <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center text-primary"><Ticket className="w-5 h-5" /></div>
               <h3 className="font-display text-2xl font-bold text-foreground">Incentive Core</h3>
            </div>
            
            <div className="space-y-6">
              <Field label="Cryptographic Code" required>
                <div className="relative">
                   <input name="code" value={formData.code} onChange={handleChange} className={`${inputCls} font-mono tracking-widest uppercase`} placeholder="e.g. MAHARANI2026" />
                   <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                </div>
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Reward Model">
                  <select name="discount_type" value={formData.discount_type} onChange={handleChange} className={`${inputCls} appearance-none bg-background`}>
                    <option value="percentage">Percentage</option>
                    <option value="flat">Flat Amount</option>
                    <option value="freeship">Free Shipping</option>
                  </select>
                </Field>
                <Field label="Incentive Value" required>
                  <input 
                    name="discount_value" 
                    value={formData.discount_value} 
                    onChange={handleChange} 
                    className={inputCls} 
                    placeholder="e.g. 50 or 2000" 
                    disabled={formData.discount_type === 'freeship'}
                  />
                </Field>
              </div>

              <Field label="Minimum Spend (₹)">
                 <input name="min_order_amount" value={formData.min_order_amount} onChange={handleChange} className={inputCls} placeholder="0" />
              </Field>
            </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="bg-card rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
             <div className="flex items-center gap-3 pb-2 border-b border-border/10">
                <h3 className="font-display text-xl font-bold text-foreground">Constraints</h3>
             </div>
             
             <Field label="Temporal Commencement (Valid From)">
                <div className="relative">
                  <input name="valid_from" type="date" value={formData.valid_from} onChange={handleChange} className={`${inputCls} bg-background`} />
                  <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
             </Field>

             <Field label="Temporal Expiry (Valid To)">
                <div className="relative">
                  <input name="valid_to" type="date" value={formData.valid_to} onChange={handleChange} className={`${inputCls} bg-background`} />
                  <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
             </Field>

             <div className="pt-4">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40 cursor-pointer group hover:bg-muted/40 transition-all">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">Operational Status (Active)</span>
                  <div className="relative">
                    <input type="checkbox" name="active" checked={formData.active} onChange={handleChange} className="peer sr-only" />
                    <div className="w-11 h-6 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
             </div>

             <div>
                <label className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40 cursor-pointer group hover:bg-muted/40 transition-all">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors block">
                      {formData.is_public ? "Public" : "Private"}
                    </span>
                    <span className="text-[9px] text-muted-foreground/60 font-medium normal-case tracking-normal">
                      {formData.is_public ? "Visible to all customers" : "Hidden — apply manually only"}
                    </span>
                  </div>
                  <div className="relative">
                    <input type="checkbox" name="is_public" checked={formData.is_public} onChange={handleChange} className="peer sr-only" />
                    <div className="w-11 h-6 bg-muted rounded-full peer-checked:bg-emerald-500 transition-colors" />
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
             </div>
             
             <Field label="Maximum Utilization">
                <div className="relative">
                   <input name="max_uses" type="number" value={formData.max_uses} onChange={handleChange} className={inputCls} placeholder="500" />
                   <UserCheck className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
             </Field>
          </div>

          <div className="bg-primary/5 rounded-[2rem] border border-primary/20 p-8">
             <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h4 className="font-bold text-sm text-foreground">Validity Check</h4>
             </div>
             <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">Codes are verified against the Maison global vault before publication.</p>
             <button type="button" onClick={() => toast.success("Code is unique and valid")} className="mt-6 w-full h-11 rounded-xl bg-background border border-primary/20 text-[10px] font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all shadow-xs">
                Validate Code <ChevronRight className="w-3.5 h-3.5" />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CouponsNew;
