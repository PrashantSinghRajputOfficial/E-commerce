import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { User, Mail, MapPin, Shield, Edit3, Camera, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { authApi } from "@/lib/api";

const Profile = () => {
  const { user, updateUser } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const nameParts = (user?.name || "").split(" ");
  const [formData, setFormData] = useState({
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" ") || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authApi.updateProfile({
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
      });
      updateUser({
        name: data.name,
        phone: data.phone,
        address: formData.address,
        initials: data.name.substring(0, 2).toUpperCase(),
      });
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const displayName = `${formData.first_name} ${formData.last_name}`.trim() || user?.name || "";

  return (
    <div className="bg-[#FFF8F2] min-h-screen pb-20">
      <div className="container-luxury py-12 md:py-20 max-w-5xl">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="w-full md:w-72 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-[#EFE7DD] text-center shadow-elegant">
              <div className="relative inline-block mx-auto mb-6">
                <div className="w-24 h-24 rounded-full bg-gold/10 border border-gold/20 flex items-center justify-center text-3xl font-black text-gold shadow-sm">
                  {user?.initials}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-charcoal text-white rounded-full flex items-center justify-center border-4 border-white hover:bg-gold transition-all shadow-md">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <h2 className="font-display text-2xl text-charcoal truncate px-2">{displayName}</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold mt-2">
                {user?.role === "admin" ? "Maison Curator" : "Maison Member"}
              </p>
            </div>

            <nav className="bg-white rounded-[2rem] border border-[#EFE7DD] overflow-hidden shadow-sm">
              {[
                { label: "Personal Info", icon: User, active: true },
                { label: "Shipping Address", icon: MapPin },
                { label: "Privacy & Security", icon: Shield },
              ].map((item) => (
                <button key={item.label}
                  className={`w-full flex items-center gap-4 px-8 py-5 text-[11px] font-black uppercase tracking-widest transition-all ${item.active ? "bg-gold/10 text-gold border-r-4 border-gold" : "text-charcoal hover:bg-[#FFF8F2] hover:text-charcoal"}`}>
                  <item.icon className="w-4.5 h-4.5" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex-1 w-full space-y-8">
            <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-[#EFE7DD] shadow-elegant">
              <div className="flex items-center justify-between mb-12 pb-6 border-b border-[#FFF8F2]">
                <h1 className="font-display text-3xl md:text-4xl text-charcoal">Account Details</h1>
                <button onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gold hover:text-charcoal transition-colors">
                  <Edit3 className="w-4 h-4" /> {isEditing ? "Discard Changes" : "Edit Profile"}
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                      <User className="w-3 h-3" /> First Name
                    </label>
                    {isEditing ? (
                      <input value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal outline-none focus:border-gold transition-all" />
                    ) : (
                      <p className="text-sm font-bold text-charcoal px-1">{formData.first_name || "—"}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                      <User className="w-3 h-3" /> Last Name
                    </label>
                    {isEditing ? (
                      <input value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal outline-none focus:border-gold transition-all" />
                    ) : (
                      <p className="text-sm font-bold text-charcoal px-1">{formData.last_name || "—"}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                      <Mail className="w-3 h-3" /> Email Address
                    </label>
                    <p className="text-sm font-bold text-charcoal/90 px-1">{user?.email}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/80">Phone Number</label>
                    {isEditing ? (
                      <input value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal outline-none focus:border-gold transition-all" />
                    ) : (
                      <p className="text-sm font-bold text-charcoal px-1">{formData.phone || "—"}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                    <MapPin className="w-3 h-3" /> Primary Address
                  </label>
                  {isEditing ? (
                    <textarea value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-4 text-sm font-bold text-charcoal outline-none focus:border-gold transition-all min-h-[100px] resize-none" />
                  ) : (
                    <p className="text-sm font-bold text-charcoal px-1 leading-relaxed">{formData.address || "—"}</p>
                  )}
                </div>

                {isEditing && (
                  <motion.button type="submit" disabled={saving}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-charcoal text-white px-12 h-14 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-gold transition-all mt-6 disabled:opacity-60 flex items-center gap-3 shadow-xl active:scale-95"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save My Details
                  </motion.button>
                )}
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[2.5rem] border border-[#EFE7DD] shadow-sm flex items-center gap-6 group hover:shadow-elegant transition-all">
                <div className="w-16 h-16 rounded-2xl bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-transform shadow-sm">
                  <Shield className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold">Status</p>
                  <p className="text-lg font-bold text-charcoal">Gold Tier Member</p>
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border border-[#EFE7DD] shadow-sm group hover:shadow-elegant transition-all">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold mb-2">Lifetime Savings</p>
                <p className="font-display text-4xl text-charcoal">₹0</p>
                <p className="text-[9px] font-bold text-charcoal/70 uppercase mt-2">Through exclusive Maison offers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
