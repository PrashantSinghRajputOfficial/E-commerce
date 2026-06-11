import { PageHeader } from "@/components/admin/PageHeader";
import { Save, Shield, Bell, Zap, Store, Globe, Eye, UserCheck, MessageSquare, Loader2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-card rounded-[2rem] border border-border shadow-sm overflow-hidden"
    >
      <div className="flex items-center gap-4 px-8 py-6 border-b border-border bg-muted/20">
        <div className="w-12 h-12 rounded-2xl bg-background shadow-xs flex items-center justify-center text-primary border border-border/50">
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="font-display text-2xl font-bold text-card-foreground">{title}</h3>
      </div>
      <div className="p-8 space-y-6">
        {children}
      </div>
    </motion.div>
  );
}

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 text-sm font-semibold transition-all outline-none placeholder:text-muted-foreground/50 text-foreground [color-scheme:light_dark]";

function Toggle({ label, desc, defaultChecked }: { label: string; desc: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between py-4 group border-b border-border/40 last:border-0">
      <div className="pr-6">
        <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors block mb-0.5">{label}</span>
        <span className="text-[11px] text-muted-foreground font-medium leading-relaxed">{desc}</span>
      </div>
      <button 
        type="button"
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative w-16 h-8 rounded-full transition-all duration-500 shadow-inner flex items-center px-1.5",
          checked ? "bg-emerald-500 shadow-emerald-900/20" : "bg-muted"
        )}
      >
        <div className={cn(
          "absolute text-[8px] font-black uppercase tracking-tighter transition-all duration-500 select-none",
          checked ? "left-3 text-white opacity-100" : "left-8 text-muted-foreground opacity-0"
        )}>
          ON
        </div>
        <div className={cn(
          "absolute text-[8px] font-black uppercase tracking-tighter transition-all duration-500 select-none",
          checked ? "right-8 text-emerald-100 opacity-0" : "right-3 text-muted-foreground opacity-100"
        )}>
          OFF
        </div>
        <motion.div 
          animate={{ x: checked ? 32 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="w-5 h-5 bg-background rounded-full shadow-md flex items-center justify-center relative z-10"
        >
          {checked ? <Check className="w-3 h-3 text-emerald-600" strokeWidth={4} /> : <X className="w-3 h-3 text-muted-foreground" strokeWidth={4} />}
        </motion.div>
      </button>
    </div>
  );
}

function SettingsPage() {
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    toast.promise(new Promise(res => setTimeout(res, 2000)), {
      loading: "Synchronizing system core...",
      success: () => {
        setLoading(false);
        return "Maison configurations updated successfully";
      },
      error: () => {
        setLoading(false);
        return "Failed to propagate settings";
      },
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in pb-20">
      <PageHeader 
        title="Maison Config" 
        subtitle="Fine-tune the operational essence and security protocols of your digital atelier." 
        actions={
          <button 
            onClick={handleSave}
            disabled={loading}
            className="h-12 px-8 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? "Propagating..." : "Save Maison Configuration"}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <Section title="Maison Identity" icon={Store}>
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 ml-1">Store Name</label>
              <input className={inputCls} defaultValue="Vrindā Maison" />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 ml-1">Patron Support Email</label>
              <input type="email" className={inputCls} defaultValue="concierge@vrinda.com" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 ml-1">Currency</label>
                <input className={inputCls} defaultValue="INR (₹)" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 ml-1">Timezone</label>
                <input className={inputCls} defaultValue="IST (GMT+5:30)" />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Communication" icon={Bell}>
          <div className="space-y-1">
            <Toggle label="Email Dispatch" desc="Send automated invoices and order updates to patrons." defaultChecked />
            <Toggle label="SMS Concierge" desc="Real-time delivery alerts via mobile networks." defaultChecked />
            <Toggle label="Artisan Notifications" desc="Alert workshop staff for new custom commissions." />
            <Toggle label="Marketing Insights" desc="In-app bulletins for performance and trends." defaultChecked />
          </div>
        </Section>

        <Section title="Security & Access" icon={Shield}>
          <div className="space-y-1">
            <Toggle label="MFA Verification" desc="Enforce two-factor authentication for all administrators." defaultChecked />
            <Toggle label="Patron Data Masking" desc="Obfuscate customer sensitive details in common views." defaultChecked />
            <Toggle label="Audit Logging" desc="Track every interaction within the Maison Control." defaultChecked />
            <div className="pt-6 mt-4 border-t border-border/40">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 ml-1">Session Duration</label>
              <select className={cn(inputCls, "appearance-none bg-no-repeat bg-[right_1.25rem_center]")}>
                <option>30 Minutes (Recommended)</option>
                <option>1 Hour</option>
                <option>Never (Not Secure)</option>
              </select>
            </div>
          </div>
        </Section>

        <Section title="Intelligence Node" icon={Zap}>
          <div className="space-y-1">
            <Toggle label="AI Description Weaver" desc="Generate luxury copy for new bangle listings." defaultChecked />
            <Toggle label="Predictive Inventory" desc="Forecast stock peak and exhaustion dates." defaultChecked />
            <Toggle label="Smart Curation" desc="Autonomous product recommendations on storefront." defaultChecked />
            <Toggle label="Anomaly Detection" desc="Flag unusual order patterns for fraud prevention." />
          </div>
        </Section>
      </div>
    </div>
  );
}

export default SettingsPage;
