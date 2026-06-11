import { useState } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { useApp } from "@/context/AppContext";
import { Camera, Save, User, Mail, Phone, Shield, MapPin, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/lib/api";

const inputCls = "w-full h-11 px-4 rounded-xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-white focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none";

function Profile() {
  const { user, updateUser } = useApp();
  
  const nameParts = (user?.name || "").split(" ");
  const [form, setForm] = useState({
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" ") || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "Admin",
    location: "Jaipur, Rajasthan",
  });
  
  const [loading, setLoading] = useState(false);

  const updateField = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.updateProfile({
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
      });
      
      updateUser({
        name: `${data.first_name} ${data.last_name}`.trim(),
        phone: data.phone,
        initials: data.first_name?.[0]?.toUpperCase() || "A",
      });
      
      toast.success("Identity records updated successfully");
    } catch {
      toast.error("Failed to sync with Maison core");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader title="Identity & Access" subtitle="Manage your personal credentials and Maison authority." />

      <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Summary */}
        <div className="space-y-6">
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700 pointer-events-none">
              <Sparkles className="w-32 h-32 text-gold" />
            </div>
            
            <div className="relative inline-block mb-6">
              <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-tr from-gold to-gold-dark p-1 shadow-gold group-hover:scale-105 transition-transform duration-500">
                <div className="w-full h-full rounded-[2.3rem] bg-background flex items-center justify-center text-4xl font-display font-bold text-primary">
                  {user?.initials || "A"}
                </div>
              </div>
              <button
                type="button"
                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-card border border-border shadow-elegant flex items-center justify-center hover:bg-muted transition-colors text-primary active:scale-95"
                title="Change Avatar"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            
            <h3 className="font-display text-2xl font-bold text-foreground">{form.first_name} {form.last_name}</h3>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mt-3">
              <Shield className="w-3 h-3" /> {form.role.replace('_', ' ')}
            </div>
            
            <div className="mt-8 space-y-3 pt-6 border-t border-border/30">
               <div className="flex items-center gap-3 text-xs text-muted-foreground justify-center font-medium">
                  <Mail className="w-3.5 h-3.5" /> {form.email}
               </div>
               <div className="flex items-center gap-3 text-xs text-muted-foreground justify-center font-medium">
                  <MapPin className="w-3.5 h-3.5" /> {form.location}
               </div>
            </div>
          </div>

          <div className="bg-card rounded-3xl border border-border/40 p-6 shadow-sm">
             <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-4 ml-1">Access Status</h4>
             <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                <span className="text-[10px] font-bold uppercase tracking-widest">Active Session</span>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             </div>
          </div>
        </div>

        {/* Right Column: Edit Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-foreground">Personnel Dossier</h3>
              <p className="text-xs text-muted-foreground mt-1 font-medium italic">Update your profile records and public Maison bio.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">First Name</label>
                <div className="relative">
                   <input className={`${inputCls} bg-muted/20`} value={form.first_name} onChange={updateField("first_name")} />
                   <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Last Name</label>
                <div className="relative">
                   <input className={`${inputCls} bg-muted/20`} value={form.last_name} onChange={updateField("last_name")} />
                   <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Digital Address</label>
                <div className="relative">
                  <input type="email" className={`${inputCls} opacity-60 cursor-not-allowed bg-muted/20`} value={form.email} disabled />
                  <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Mobile Contact</label>
                <div className="relative">
                  <input className={`${inputCls} bg-muted/20`} value={form.phone} onChange={updateField("phone")} />
                  <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 pt-6 border-t border-border/30">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-12 px-8 rounded-2xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors"
              >
                Reset Records
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                   <>
                     <Loader2 className="w-4 h-4 animate-spin" />
                     Archiving...
                   </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Records
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Profile;
