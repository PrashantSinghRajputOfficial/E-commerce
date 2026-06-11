import { PageHeader } from "@/components/admin/PageHeader";
import { Mail, Phone, Filter, Download, UserPlus, Loader2, AlertCircle, X, Save, Eye, ShieldOff, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useCustomers, ApiUser } from "@/hooks/useCustomers";
import { useAddresses } from "@/hooks/useAddresses";
import { useKPIs } from "@/hooks/useAnalytics";
import { authApi } from "@/lib/api";
import { useState, useMemo } from "react";
import { exportToCSV } from "@/lib/export";

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 text-sm font-medium transition-all outline-none text-foreground";

function PatronDefaultAddress({ userId }: { userId: number | string }) {
  const { data: addressesData, loading } = useAddresses(userId);
  const addresses = Array.isArray(addressesData) ? addressesData : (addressesData as any)?.results || [];
  const defaultAddress = addresses.find((a: any) => a.is_default);

  if (loading) return <div className="flex justify-center p-4"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>;
  if (!defaultAddress) return null;
  
  return (
    <div className="space-y-3">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Primary Shipping Hub</h3>
      <div className="p-4 rounded-xl bg-muted/20 border border-border/40 text-xs">
        <p className="text-muted-foreground leading-relaxed">
          {defaultAddress.address_line_1 || defaultAddress.address_line1}{ (defaultAddress.address_line_2 || defaultAddress.address_line2) ? `, ${defaultAddress.address_line_2 || defaultAddress.address_line2}` : ""}<br />
          {defaultAddress.city}, {defaultAddress.state} - {defaultAddress.postal_code}
        </p>
      </div>
    </div>
  );
}

function CustomersPage() {
  const [q, setQ] = useState("");
  const { data, loading, error, createUser, blockUser, refresh } = useCustomers();
  const { data: kpis, loading: kpiLoading } = useKPIs();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [blockLoading, setBlockLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [selectedPatron, setSelectedPatron] = useState<ApiUser | null>(null);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const filtered = useMemo(() => {
    return (data || []).filter((c) =>
      c.username?.toLowerCase().includes(q.toLowerCase()) || 
      c.email?.toLowerCase().includes(q.toLowerCase()) ||
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(q.toLowerCase())
    );
  }, [data, q]);

  const stats = useMemo(() => {
    const totalPatrons = kpis?.customers?.total ?? (data || []).length;
    const patronDelta = kpis?.customers?.delta_pct !== undefined 
      ? `${kpis.customers.delta_pct >= 0 ? '+' : ''}${kpis.customers.delta_pct}% this week`
      : "Acquisition steady";

    return [
      { label: "Total Patrons", value: totalPatrons.toLocaleString(), sub: patronDelta, color: "text-primary" },
      { label: "Active VIPs", value: kpis?.customers?.vip_count?.toLocaleString() ?? "0", sub: "Top spenders", color: "text-gold" },
      { label: "Avg. Lifetime Value", value: `₹${(kpis?.customers?.avg_ltv || 0).toLocaleString()}`, sub: "Growth metrics", color: "text-emerald-600" },
      { label: "Retention Rate", value: `${kpis?.customers?.retention_rate || 0}%`, sub: "Modern benchmark", color: "text-indigo-600" },
    ];
  }, [kpis, data]);

  const handleOpenAdd = () => {
    setFormData({ firstName: "", lastName: "", email: "", phone: "", username: "", password: "" });
    setShowAddModal(true);
  };

  const handleOpenView = async (user: ApiUser) => {
    setSelectedPatron(user);
    setShowViewModal(true);
    setViewLoading(true);
    try {
      // Fetch full record from database to ensure no fields are missing
      const { data: fullUser } = await authApi.detail(user.id);
      setSelectedPatron(fullUser);
    } catch (err) {
      console.warn("[CustomersPage] Full record fetch failed, using list snapshot.");
    } finally {
      setViewLoading(false);
    }
  };

  // Derive identity fields for the selected patron with high precision
  const patronIdentity = useMemo(() => {
    if (!selectedPatron) return { firstName: "—", lastName: "—", fullName: "Maison Patron" };
    
    // Check all possible field variants from backend (snake, camel, etc.)
    let f = selectedPatron.first_name || (selectedPatron as any).firstName || (selectedPatron as any).first_name;
    let l = selectedPatron.last_name || (selectedPatron as any).lastName || (selectedPatron as any).last_name;
    
    // If specific fields are missing, try the combined name fields
    const combinedName = (selectedPatron as any).full_name || (selectedPatron as any).name || (selectedPatron as any).displayName;
    
    if ((!f || !l) && combinedName) {
      const parts = combinedName.trim().split(" ");
      if (!f) f = parts[0];
      if (!l) l = parts.slice(1).join(" ");
    }
    
    return {
      firstName: f || "Not Provided",
      lastName: l || "Not Provided",
      fullName: (f || l) ? `${f || ""} ${l || ""}`.trim() : (combinedName || selectedPatron.username)
    };
  }, [selectedPatron]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    
    try {
      console.log("[CustomersPage] Establishing new patron...");
      const success = await createUser({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        username: formData.username || formData.email.split('@')[0],
        phone: formData.phone,
        password: formData.password,
        role: "customer", // Ensure role is always customer
      });
      
      if (success) {
        toast.success("New patron established");
        setShowAddModal(false);
        refresh();
      } else {
        toast.error("Establishment failed. Verify identity credentials.");
      }
    } catch (err) {
      console.error("[CustomersPage] Submission crash:", err);
      toast.error("A critical synchronization error occurred");
    } finally {
      setModalLoading(false);
    }
  };

  const handleContact = (email: string) => {
    window.location.href = `mailto:${email}`;
    toast.success(`Opening Maison communication uplink for ${email}`);
  };

  const handleOpenBlock = (patron: ApiUser) => {
    setSelectedPatron(patron);
    setBlockReason("");
    setShowBlockModal(true);
  };

  const handleBlockSubmit = async () => {
    if (!selectedPatron) return;
    setBlockLoading(true);
    try {
      const result = await blockUser(selectedPatron.id, 'block', blockReason);
      if (result.success) {
        toast.success(`${selectedPatron.username} has been blocked`);
        setShowBlockModal(false);
        setShowViewModal(false);
      } else {
        toast.error(result.error || "Block failed");
      }
    } finally {
      setBlockLoading(false);
    }
  };

  const handleUnblock = async (patron: ApiUser) => {
    const result = await blockUser(patron.id, 'unblock');
    if (result.success) {
      toast.success(`${patron.username} has been unblocked`);
      setShowViewModal(false);
    } else {
      toast.error(result.error || "Unblock failed");
    }
  };

  const handleExport = () => {
    if (!filtered.length) return toast.error("No data to export");
    const exportData = filtered.map(c => ({
      ID: c.id,
      Username: c.username,
      Email: c.email,
      Name: `${c.first_name} ${c.last_name}`,
      Phone: c.phone,
      Role: c.role,
      Joined: new Date(c.date_joined).toLocaleDateString()
    }));
    exportToCSV(exportData, "Maison_Patrons");
    toast.success("Patron records exported successfully");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Personnel Database Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Re-authenticate</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Customer Relations" 
        subtitle="Analyzing the lifestyle and loyalty of your Maison patrons." 
        actions={
          <div className="flex items-center gap-3">
             <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" /> Export List
            </button>
            <button 
              onClick={handleOpenAdd}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Add Patron
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {stats.map((s, i) => (
          <motion.div 
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card rounded-3xl p-6 border border-border/60 shadow-sm group hover:shadow-md transition-all duration-500"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-2">{s.label}</p>
            <div className={`font-display text-3xl font-bold ${s.color}`}>{kpiLoading ? "..." : s.value}</div>
            <p className="text-[10px] font-semibold text-muted-foreground mt-3 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-primary/40" />
              {kpiLoading ? "Calculating..." : s.sub}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-[2rem] border border-border/60 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-border/40 flex items-center justify-between bg-muted/10">
           <h3 className="font-display text-xl font-bold text-foreground">Member Directory</h3>
           <div className="flex items-center gap-3">
              <div className="relative group">
                <input 
                  value={q} onChange={(e) => setQ(e.target.value)}
                  placeholder="Filter members..." 
                  className="h-9 pl-4 pr-10 rounded-xl bg-background border border-border text-[12px] focus:outline-none focus:ring-4 focus:ring-gold/5 transition-all w-48 shadow-xs focus:shadow-sm text-foreground"
                />
                <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/20 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Patron</th>
                  <th className="px-8 py-5 text-center">Digital Identity</th>
                  <th className="px-8 py-5">Mobile</th>
                  <th className="px-8 py-5">Joined Maison</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                <AnimatePresence mode="popLayout">
                  {filtered.map((c) => (
                    <motion.tr 
                      key={c.id} 
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-muted/20 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-2xl bg-muted border border-border/60 flex items-center justify-center text-xs font-bold text-primary shadow-xs group-hover:border-gold/30 transition-all">
                            {(c.first_name?.[0] || c.username?.[0] || "P").toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-foreground">{c.first_name ? `${c.first_name} ${c.last_name}` : c.username}</span>
                              {c.is_blocked && (
                                <span className="text-[9px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full uppercase tracking-tight">Blocked</span>
                              )}
                            </div>
                            <div className="text-[11px] text-muted-foreground font-medium">@{c.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-center">
                        <span className="text-xs font-medium text-foreground">{c.email}</span>
                      </td>
                      <td className="px-8 py-5 font-display font-bold text-foreground">{c.phone || "—"}</td>
                      <td className="px-8 py-5 text-xs text-muted-foreground font-medium italic">{new Date(c.date_joined).toLocaleDateString()}</td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleContact(c.email)}
                            className="w-9 h-9 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-muted hover:border-primary/30 transition-all shadow-xs active:scale-95"
                            title="Direct Message"
                          >
                            <Mail className="w-4.5 h-4.5 text-muted-foreground" />
                          </button>
                          
                          <button 
                            onClick={() => handleOpenView(c)}
                            className="w-9 h-9 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-muted hover:border-primary/30 transition-all shadow-xs active:scale-95"
                            title="View Profile"
                          >
                            <Eye className="w-4.5 h-4.5 text-muted-foreground" />
                          </button>

                          {c.is_blocked ? (
                            <button
                              onClick={() => handleUnblock(c)}
                              className="w-9 h-9 rounded-xl bg-green-50 border border-green-200 flex items-center justify-center hover:bg-green-100 transition-all shadow-xs active:scale-95"
                              title="Unblock"
                            >
                              <ShieldCheck className="w-4 h-4 text-green-600" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenBlock(c)}
                              className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center hover:bg-red-100 transition-all shadow-xs active:scale-95"
                              title="Block User"
                            >
                              <ShieldOff className="w-4 h-4 text-red-500" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>
        
        {!loading && filtered.length > 0 && (
          <div className="px-8 py-6 bg-muted/10 border-t border-border/30 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Displaying <span className="text-foreground">{filtered.length}</span> of <span className="text-foreground">{(data || []).length}</span> patrons
            </p>
            <div className="flex gap-2">
               <button className="h-8 px-4 rounded-xl bg-background border border-border text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors" disabled>Previous</button>
               <button className="h-8 px-4 rounded-xl bg-background border border-border text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-all" disabled>Next Page</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Patron Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
                <div>
                  <h2 className="font-display text-3xl font-bold text-foreground">New Patron Entry</h2>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">Record the identity of a Maison patron.</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">First Name</label>
                    <input 
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      className={inputCls}
                      placeholder="e.g. Maharani"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Last Name</label>
                    <input 
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      className={inputCls}
                      placeholder="e.g. Gayatri Devi"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Digital Identity (Email)</label>
                    <div className="relative">
                      <input 
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className={inputCls}
                        placeholder="patron@maison.com"
                      />
                      <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Unique Alias</label>
                    <input 
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      className={inputCls}
                      placeholder="maharani_01"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Mobile Contact</label>
                    <div className="relative">
                      <input 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className={inputCls}
                        placeholder="+91 XXXXX XXXXX"
                      />
                      <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Security Key</label>
                    <input 
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className={inputCls}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Confirm Key</label>
                    <input 
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      className={inputCls}
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-border/20">
                  <button 
                    disabled={modalLoading}
                    onClick={(e) => {
                      if (formData.password !== formData.confirmPassword) {
                        e.preventDefault();
                        toast.error("Security keys do not match");
                      }
                    }}
                    type="submit"
                    className="w-full h-14 bg-primary text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl shadow-gold hover:opacity-95 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                  >
                    {modalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Establish Patron Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Patron Profile Modal */}
      <AnimatePresence>
        {showViewModal && selectedPatron && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary shadow-xs">
                    {(selectedPatron?.first_name?.[0] || selectedPatron?.username?.[0] || "P").toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-bold text-foreground">{patronIdentity.fullName}</h2>
                    <p className="text-xs text-muted-foreground mt-1 font-medium">Patron Profile & Maison Records</p>
                  </div>
                </div>
                <button onClick={() => setShowViewModal(false)} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">First Name</p>
                    <p className="text-sm font-bold text-foreground">{patronIdentity.firstName}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Last Name</p>
                    <p className="text-sm font-bold text-foreground">{patronIdentity.lastName}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Maison Alias (Username)</p>
                    <p className="text-sm font-bold text-primary">@{selectedPatron?.username || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Email Address</p>
                    <p className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gold" /> {selectedPatron?.email || "N/A"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Phone Number</p>
                    <p className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-gold" /> {selectedPatron?.phone || "Not recorded"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Account Created</p>
                    <p className="text-sm font-bold text-foreground italic">{selectedPatron?.date_joined ? new Date(selectedPatron.date_joined).toLocaleDateString() : "Unknown"}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-border/20">
                  <PatronDefaultAddress userId={selectedPatron?.id || ""} />
                </div>

                <div className="pt-6 border-t border-border/20 space-y-3">
                  {selectedPatron?.is_blocked && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      <p className="font-bold mb-1">Account Blocked</p>
                      <p className="text-red-600">{selectedPatron.block_reason || "No reason provided"}</p>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button 
                      onClick={() => { handleContact(selectedPatron?.email || ""); setShowViewModal(false); }}
                      className="flex-1 h-12 bg-primary text-white text-[11px] font-bold uppercase tracking-widest rounded-xl shadow-gold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                    >
                      <Mail className="w-4 h-4" /> Send Message
                    </button>
                    {selectedPatron?.is_blocked ? (
                      <button
                        onClick={() => selectedPatron && handleUnblock(selectedPatron)}
                        className="flex-1 h-12 bg-green-600 text-white text-[11px] font-bold uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4" /> Unblock
                      </button>
                    ) : (
                      <button
                        onClick={() => selectedPatron && handleOpenBlock(selectedPatron)}
                        className="flex-1 h-12 bg-red-500 text-white text-[11px] font-bold uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldOff className="w-4 h-4" /> Block
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Block Reason Modal */}
      <AnimatePresence>
        {showBlockModal && selectedPatron && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2rem] w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-border/40 flex justify-between items-center bg-red-50">
                <div className="flex items-center gap-3">
                  <ShieldOff className="w-5 h-5 text-red-500" />
                  <div>
                    <h2 className="font-display text-xl font-bold text-foreground">Block Patron</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">@{selectedPatron.username}</p>
                  </div>
                </div>
                <button onClick={() => setShowBlockModal(false)} className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-sm text-muted-foreground">
                  This will immediately revoke <span className="font-bold text-foreground">@{selectedPatron.username}</span>'s access. Provide a reason for record.
                </p>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
                    Block Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="e.g. Suspicious activity, fraudulent orders, policy violation..."
                    className="w-full h-28 px-4 py-3 rounded-xl bg-muted/30 border border-border/60 focus:border-red-400 focus:ring-4 focus:ring-red-100 text-sm outline-none resize-none transition-all"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowBlockModal(false)}
                    className="flex-1 h-11 rounded-xl border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBlockSubmit}
                    disabled={!blockReason.trim() || blockLoading}
                    className="flex-1 h-11 bg-red-500 text-white rounded-xl text-[11px] font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  >
                    {blockLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldOff className="w-4 h-4" />}
                    Confirm Block
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CustomersPage;
