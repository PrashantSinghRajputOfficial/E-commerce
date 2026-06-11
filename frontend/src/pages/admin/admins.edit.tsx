import { useParams, useNavigate, Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save, ArrowLeft, Shield, Mail, Globe, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { useAdmins } from "@/hooks/useAdmins";

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 text-sm font-medium transition-all outline-none text-foreground";

const roles = [
  { label: "Administrator", value: "admin" },
  { label: "Customer", value: "customer" },
];

function AdminsEdit() {
  const { email } = useParams();
  const navigate = useNavigate();
  const { data: users, loading: usersLoading, error, updateAdmin } = useAdmins();
  
  const admin = users.find(u => u.email === decodeURIComponent(email || ""));
  
  const [form, setForm] = useState({ email: decodeURIComponent(email || ""), role: "admin" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (admin) {
      setForm({ email: admin.email, role: admin.role });
    }
  }, [admin]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admin) return;
    
    setSaving(true);
    try {
      const success = await updateAdmin(admin.id, { role: form.role });
      if (success) {
        toast.success("Security credentials updated");
        navigate("/admin/admins");
      } else {
        toast.error("Failed to update credentials");
      }
    } catch {
      toast.error("An error occurred during synchronization");
    } finally {
      setSaving(false);
    }
  };

  if (usersLoading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (error || (!usersLoading && !admin)) {
    return (
      <div className="text-center py-32 font-body text-foreground">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <p className="text-muted-foreground font-display text-2xl italic">Personnel record not found.</p>
        <Link to="/admin/admins" className="mt-8 inline-flex items-center gap-2 text-primary hover:underline text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="w-4 h-4" /> Back to Personnel
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto animate-fade-in pb-20 font-body text-foreground">
      <Link to="/admin/admins" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Personnel
      </Link>
      
      <PageHeader
        title="Authority Curation"
        subtitle={`Modifying the Maison permissions for ${form.email}.`}
        actions={
          <button 
            form="admin-edit-form"
            type="submit"
            disabled={saving}
            className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Commit Changes
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-10">
        <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
          <div className="flex items-center gap-3 pb-4 border-b border-border/20">
             <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center text-primary"><Shield className="w-5 h-5" /></div>
             <h3 className="font-display text-2xl font-bold text-foreground">Personnel Identity</h3>
          </div>

          <form id="admin-edit-form" onSubmit={onSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Digital Identifier (Email)</label>
              <div className="relative">
                <input className={`${inputCls} opacity-60 cursor-not-allowed`} value={form.email} disabled />
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Assigned Authority Role</label>
              <div className="relative">
                <select 
                  className={`${inputCls} appearance-none bg-background`} 
                  value={form.role} 
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                   <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground font-medium italic ml-1 mt-2">Changing roles may affect cryptographic access to Maison modules.</p>
            </div>
          </form>
        </div>

        <div className="bg-primary/5 rounded-[2rem] border border-primary/20 p-8 flex items-center gap-6">
           <div className="w-14 h-14 rounded-2xl bg-background border border-border flex items-center justify-center text-primary shadow-xs">
              <Globe className="w-6 h-6" />
           </div>
           <div>
              <p className="text-sm font-bold text-foreground leading-none">Global Propagation</p>
              <p className="text-[11px] text-muted-foreground font-medium mt-1">Changes to authority levels will propagate across all Maison dispatch nodes instantly.</p>
           </div>
        </div>
      </div>
    </div>
  );
}

export default AdminsEdit;
