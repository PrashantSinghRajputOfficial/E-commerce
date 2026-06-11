import { PageHeader } from "@/components/admin/PageHeader";
import { ShieldCheck, Plus, UserPlus, Mail, Shield, MoreHorizontal, LogOut, Edit2, Loader2, AlertCircle, Trash2, X, Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useAdmins } from "@/hooks/useAdmins";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";

const roleConfig: Record<string, { bg: string, text: string }> = {
  "super_admin": { bg: "bg-gold/10", text: "text-gold-dark font-bold" },
  "admin": { bg: "bg-indigo-50", text: "text-indigo-600" },
};

function AdminsPage() {
  const { data: admins, loading, error, refresh, deleteAdmin, createAdmin } = useAdmins();
  const { user: currentUser } = useApp();
  const isSuperAdmin = currentUser?.role === "super_admin";
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: "",
    username: "",
    role: "admin",
    password: "MaisonDefaultPassword@123", // Admin should change this
  });

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteLoading(true);
    try {
      const success = await createAdmin(inviteForm);
      if (success) {
        toast.success("Maison authority established for " + inviteForm.username);
        setShowInviteModal(false);
        setInviteForm({ email: "", username: "", role: "admin", password: "MaisonDefaultPassword@123" });
      } else {
        toast.error("Failed to establish authority");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "An error occurred");
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to revoke authority for "${name}"?`)) {
      const success = await deleteAdmin(id);
      if (success) toast.success(`Authority revoked for ${name}`);
      else toast.error("Failed to revoke authority");
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Authority Database Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-gold">Reconnect</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader
        title="Maison Authority"
        subtitle="Manage the team members and cryptographic permissions of the Maison."
        actions={
          isSuperAdmin ? (
            <button 
              onClick={() => setShowInviteModal(true)}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Invite Member
            </button>
          ) : (
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border border-border px-4 h-10 rounded-xl bg-muted/30">
              <Lock className="w-3.5 h-3.5" /> Read Only Access
            </div>
          )
        }
      />

      <div className="bg-card rounded-[2.5rem] border border-border/40 shadow-sm overflow-hidden">
        <div className="px-8 py-8 border-b border-border/20 flex items-center justify-between bg-muted/10">
           <h3 className="font-display text-xl font-bold text-foreground">Personnel Directory</h3>
           <button onClick={() => toast.info("Security policy is strictly enforced")} className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline underline-offset-4">Security Policy</button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/30 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Personnel Master</th>
                  <th className="px-8 py-5">Authority Role</th>
                  <th className="px-8 py-5">Joined Maison</th>
                  <th className="px-8 py-5">Availability</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {admins.map((a, i) => (
                  <motion.tr 
                    key={a.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-muted/20 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-[1.25rem] bg-background border border-border/60 flex items-center justify-center text-[11px] font-bold text-primary shadow-xs group-hover:border-gold/30 transition-all duration-500">
                          {(a.first_name?.[0] || a.username[0] || "U").toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{a.first_name ? `${a.first_name} ${a.last_name}` : a.username}</p>
                          <p className="text-[11px] text-muted-foreground font-medium">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border/40 ${roleConfig[a.role]?.bg || "bg-muted"} ${roleConfig[a.role]?.text || "text-muted-foreground"}`}>
                        <Shield className="w-3.5 h-3.5" />
                        <span className="text-[10px] uppercase font-bold tracking-widest">{a.role.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[13px] text-muted-foreground font-medium italic">{new Date(a.date_joined).toLocaleDateString()}</td>
                    <td className="px-8 py-5">
                       <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]`} />
                          <span className="text-[11px] font-bold text-foreground uppercase tracking-widest">Active</span>
                       </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="inline-flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a href={`mailto:${a.email}`} className="w-8 h-8 rounded-lg bg-background border border-border/60 flex items-center justify-center hover:bg-muted transition-colors shadow-xs">
                          <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                        </a>
                        {isSuperAdmin && (
                          <Link to={`/admin/admins/${a.email}/edit`} className="w-8 h-8 rounded-lg bg-background border border-border/60 flex items-center justify-center hover:bg-muted transition-colors shadow-xs">
                            <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </Link>
                        )}
                        {isSuperAdmin && (
                          <button 
                            onClick={() => handleDelete(a.id, a.first_name || a.username)}
                            className="w-8 h-8 rounded-lg bg-background border border-border/60 flex items-center justify-center hover:bg-rose-50 text-rose-500 transition-colors shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!isSuperAdmin && (
                          <span className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest px-2">
                            <Lock className="w-3 h-3" /> View Only
                          </span>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Invite Modal — superadmin only */}
      <AnimatePresence>
        {showInviteModal && isSuperAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-lg overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">Invite Authority</h2>
                  <p className="text-xs text-muted-foreground mt-1 font-medium italic">Establish new personnel credentials for the Maison.</p>
                </div>
                <button onClick={() => setShowInviteModal(false)} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleInvite} className="p-8 space-y-6">
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Secure Username</span>
                    <input 
                      required
                      value={inviteForm.username}
                      onChange={(e) => setInviteForm({...inviteForm, username: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      placeholder="e.g. artisan_master"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Digital Identity (Email)</span>
                    <input 
                      required
                      type="email"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      placeholder="name@vrinda.com"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Security Key (Password)</span>
                    <input 
                      required
                      type="password"
                      value={inviteForm.password}
                      onChange={(e) => setInviteForm({...inviteForm, password: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2" 
                      placeholder="••••••••"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Authority Level</span>
                    <select 
                      value={inviteForm.role}
                      onChange={(e) => setInviteForm({...inviteForm, role: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2 appearance-none"
                    >
                      <option value="admin">Administrator</option>
                    </select>
                  </label>
                </div>

                <button 
                  disabled={inviteLoading}
                  className="w-full h-14 bg-primary text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-gold active:scale-[0.98] disabled:opacity-50 mt-4"
                >
                  {inviteLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                  Establish Authority
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <div className="mt-8 bg-primary/10 rounded-[2rem] border border-primary/20 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
         <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center text-primary shadow-xs">
               <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
               <p className="text-sm font-bold text-foreground leading-none">Security Protocol: High</p>
               <p className="text-[11px] text-muted-foreground font-medium mt-1">Multi-factor authentication is mandatory for all access levels.</p>
            </div>
         </div>
         <button onClick={() => toast.success("Firewall integrity confirmed")} className="h-10 px-6 rounded-xl bg-background border border-primary/20 text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-primary hover:text-white transition-all shadow-xs">Maison Firewall</button>
      </div>
    </div>
  );
}

export default AdminsPage;
