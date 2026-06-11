import { MapPin, Plus, Edit2, Trash2, Home, Briefcase, Globe, X, Check, Loader2, AlertCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useAddresses, Address } from "@/hooks/useAddresses";

const Addresses = () => {
  const { data: addresses, loading, error, createAddress, updateAddress, deleteAddress, setDefault, refresh } = useAddresses();

  const [showModal, setShowAddModal] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    address_type: "home",
    is_default: false,
  });

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'home': return <Home className="w-5 h-5" />;
      case 'office': return <Briefcase className="w-5 h-5" />;
      default: return <Globe className="w-5 h-5" />;
    }
  };

  const handleOpenAdd = () => {
    setEditingAddr(null);
    setFormData({ 
      full_name: "", phone: "", address_line_1: "", address_line_2: "", 
      city: "", state: "", postal_code: "", country: "India", 
      address_type: "home", is_default: false 
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (addr: any) => {
    setEditingAddr(addr);
    setFormData({ 
      full_name: addr.full_name,
      phone: addr.phone,
      address_line_1: addr.address_line_1,
      address_line_2: addr.address_line_2 || "",
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code,
      country: addr.country,
      address_type: addr.address_type,
      is_default: addr.is_default
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id: number | string) => {
    if (confirm("Are you sure you want to remove this shipping node?")) {
      const success = await deleteAddress(id);
      if (success) toast.success("Shipping node decommissioned");
      else toast.error("Failed to decommission node");
    }
  };

  const handleSetDefault = async (id: number | string) => {
    const success = await setDefault(id);
    if (success) toast.success("Priority delivery hub updated");
    else toast.error("Failed to update priority hub");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    let success = false;
    if (editingAddr) {
      success = await updateAddress(editingAddr.id, formData);
    } else {
      success = await createAddress(formData);
    }

    if (success) {
      toast.success(editingAddr ? "Shipping node refined" : "New shipping node established");
      setShowAddModal(false);
    } else {
      toast.error("Failed to synchronize logistical records");
    }
    setFormLoading(false);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-[#1F2937]">Logistics Sync Failed</h2>
        <p className="text-[#6B7280] mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-[#D4AF37] text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-gold">Retry Sync</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Shipping Addresses</h1>
          <p className="text-[#6B7280] text-sm mt-1">Manage where your exquisite pieces are delivered.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-[#1F2937] text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-all shadow-soft"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {loading && addresses.length === 0 ? (
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse">Syncing Logistical Hubs...</p>
        </div>
      ) : addresses.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-12 border border-dashed border-[#EFE7DD] text-center">
          <div className="w-16 h-16 rounded-full bg-[#FFF8F2] flex items-center justify-center mx-auto mb-6">
            <MapPin className="w-8 h-8 text-[#D4AF37]/40" />
          </div>
          <h3 className="font-display text-xl text-[#1F2937] mb-2">No saved addresses</h3>
          <p className="text-[#6B7280] text-sm max-w-xs mx-auto mb-8">Establish your first shipping node to begin your collection journey.</p>
          <button 
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-gold"
          >
            <Plus className="w-4 h-4" /> Add New Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {addresses.map((addr) => (
              <motion.div 
                key={addr.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`bg-white rounded-3xl border p-8 shadow-soft transition-all relative group ${
                  addr.is_default ? "border-[#D4AF37] ring-1 ring-[#D4AF37]/30" : "border-[#EFE7DD] hover:border-[#D4AF37]/30"
                }`}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      addr.is_default ? "bg-[#F5E9DC] text-[#D4AF37]" : "bg-[#F8F6F2] text-[#6B7280]"
                    }`}>
                      {getIcon(addr.address_type)}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1F2937] uppercase tracking-tight">{addr.address_type} Address</h4>
                      {addr.is_default && <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-tighter">Default Hub</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenEdit(addr)}
                      className="p-2 text-[#6B7280] hover:text-[#D4AF37] hover:bg-[#F8F6F2] rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(addr.id)}
                      className="p-2 text-[#6B7280] hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-bold text-[#1F2937]">{addr.full_name}</p>
                    <p className="text-sm text-[#6B7280] mt-1 leading-relaxed">
                      {addr.address_line_1}
                      {addr.address_line_2 && <><br />{addr.address_line_2}</>}
                      <br />
                      {addr.city}, {addr.state} - {addr.postal_code}
                      <br />
                      {addr.country}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#EFE7DD] flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">Phone:</span>
                    <span className="text-sm font-medium text-[#1F2937]">{addr.phone}</span>
                  </div>
                </div>

                {!addr.is_default && (
                  <button 
                    onClick={() => handleSetDefault(addr.id)}
                    className="mt-6 w-full py-2.5 rounded-xl border border-[#EFE7DD] text-[10px] font-bold uppercase tracking-widest text-[#6B7280] hover:bg-[#F8F6F2] hover:text-[#1F2937] transition-all"
                  >
                    Designate as Default
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          <button 
            onClick={handleOpenAdd}
            className="bg-transparent rounded-3xl border-2 border-dashed border-[#EFE7DD] p-8 flex flex-col items-center justify-center text-[#6B7280] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all group min-h-[200px]"
          >
            <div className="w-12 h-12 rounded-full bg-[#F8F6F2] flex items-center justify-center mb-4 group-hover:bg-[#F5E9DC] transition-colors">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest">Add New Address</span>
          </button>
        </div>
      )}

      {/* Address Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white border border-[#EFE7DD] shadow-luxe rounded-[2.5rem] w-full max-w-lg overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-[#EFE7DD] flex justify-between items-center bg-[#F8F6F2]/50">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1F2937]">{editingAddr ? "Refine Address" : "New Shipping Node"}</h2>
                  <p className="text-xs text-[#6B7280] mt-1 font-medium">Specify the destination for your acquisitions.</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="w-10 h-10 rounded-full bg-white border border-[#EFE7DD] flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-[#6B7280]" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Label</label>
                    <select 
                      value={formData.address_type}
                      onChange={(e) => setFormData({...formData, address_type: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    >
                      <option value="home">Home</option>
                      <option value="office">Office</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Country</label>
                    <input 
                      required
                      placeholder="e.g. India"
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Full Name</label>
                    <input 
                      required
                      placeholder="Enter recipient's full name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Address Line 1</label>
                    <input 
                      required
                      placeholder="House No., Building Name..."
                      value={formData.address_line_1}
                      onChange={(e) => setFormData({...formData, address_line_1: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Address Line 2 (Optional)</label>
                    <input 
                      placeholder="Street, Landmark, Area..."
                      value={formData.address_line_2}
                      onChange={(e) => setFormData({...formData, address_line_2: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">City</label>
                    <input 
                      required
                      placeholder="e.g. Gurugram"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">State</label>
                    <input 
                      required
                      placeholder="e.g. Haryana"
                      value={formData.state}
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Pincode</label>
                    <input 
                      required
                      placeholder="6-digit code"
                      value={formData.postal_code}
                      onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Phone Number</label>
                    <input 
                      required
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="col-span-2 pt-4">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, is_default: !formData.is_default})}
                      className="flex items-center gap-3 group"
                    >
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.is_default ? "bg-[#D4AF37] border-[#D4AF37]" : "border-[#EFE7DD] group-hover:border-[#D4AF37]/40"}`}>
                        {formData.is_default && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#1F2937]">Set as default delivery hub</span>
                    </button>
                  </div>
                </div>

                <button 
                  disabled={formLoading}
                  className="w-full h-14 bg-[#1F2937] text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl hover:bg-[#D4AF37] transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] disabled:opacity-50"
                >
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  {editingAddr ? "Confirm Refinements" : "Establish Hub"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Addresses;
