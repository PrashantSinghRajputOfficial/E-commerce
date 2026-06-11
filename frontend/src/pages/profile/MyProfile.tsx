import { useApp } from "@/context/AppContext";
import { User, Mail, Phone, Edit3, Loader2, Camera } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { authApi, uploadApi } from "@/lib/api";
import { motion } from "framer-motion";

const MyProfile = () => {
  const { user, updateUser } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nameParts = (user?.name || "").split(" ");
  const [formData, setFormData] = useState({
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" ") || "",
    phone: user?.phone || "",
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
        initials: (data.name || "U").substring(0, 2).toUpperCase(),
      });
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) { toast.error("Only JPG, PNG, WebP or GIF allowed"); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error("File size must be under 2MB"); return; }
    setUploadingAvatar(true);
    try {
      const { data: uploadData } = await uploadApi.profileImage(file);
      await authApi.updateProfile({ avatar: uploadData.url });
      updateUser({ avatar: uploadData.url });
      toast.success("Profile photo updated");
    } catch {
      toast.error("Failed to upload photo");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAvatarRemove = async () => {
    setUploadingAvatar(true);
    try {
      await authApi.updateProfile({ avatar: null });
      updateUser({ avatar: "" });
      toast.success("Profile photo removed");
    } catch {
      toast.error("Failed to remove photo");
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-8 border border-[#EFE7DD] shadow-soft">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Personal Information</h1>
            <p className="text-[#6B7280] text-sm mt-1">Manage your personal details and how we can reach you.</p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37] hover:text-[#B76E79] transition-colors bg-[#F5E9DC] px-4 py-2 rounded-full"
          >
            <Edit3 className="w-4 h-4" /> {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          <div className="flex items-center gap-6 pb-8 border-b border-[#EFE7DD]">
            <div className="relative">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-gold" />
              ) : (
                <div className="w-24 h-24 rounded-full gradient-gold flex items-center justify-center text-3xl font-display font-bold text-white shadow-gold border-4 border-white">
                  {user?.initials}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-0 right-0 w-8 h-8 bg-[#1F2937] text-white rounded-full flex items-center justify-center border-2 border-white hover:bg-[#D4AF37] transition-colors shadow-sm disabled:opacity-50"
              >
                {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </button>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleAvatarUpload} />
            </div>
            <div>
              <h4 className="font-semibold text-[#1F2937]">Profile Photo</h4>
              <p className="text-xs text-[#6B7280] mt-1">Accepts JPG, PNG or GIF. Max size 2MB.</p>
              <div className="flex gap-3 mt-3">
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingAvatar} className="text-xs font-bold text-[#D4AF37] hover:underline disabled:opacity-50">
                  {uploadingAvatar ? "Uploading..." : "Upload New"}
                </button>
                {user?.avatar && (
                  <button type="button" onClick={handleAvatarRemove} disabled={uploadingAvatar} className="text-xs font-bold text-red-400 hover:underline disabled:opacity-50">
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] flex items-center gap-2">
                <User className="w-3 h-3" /> First Name
              </label>
              {isEditing ? (
                <input value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="w-full bg-[#F8F6F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm focus:border-[#D4AF37] outline-none transition-all" />
              ) : (
                <p className="text-sm font-semibold text-[#1F2937] bg-[#F8F6F2]/50 px-4 py-3 rounded-xl">{formData.first_name || "—"}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] flex items-center gap-2">
                <User className="w-3 h-3" /> Last Name
              </label>
              {isEditing ? (
                <input value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="w-full bg-[#F8F6F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm focus:border-[#D4AF37] outline-none transition-all" />
              ) : (
                <p className="text-sm font-semibold text-[#1F2937] bg-[#F8F6F2]/50 px-4 py-3 rounded-xl">{formData.last_name || "—"}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] flex items-center gap-2">
                <Mail className="w-3 h-3" /> Email Address
              </label>
              <div className="relative">
                <p className="text-sm font-semibold text-[#6B7280] bg-[#F8F6F2] px-4 py-3 rounded-xl border border-[#EFE7DD] cursor-not-allowed">{user?.email}</p>
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <span className="text-[9px] font-bold bg-green-100 text-green-600 px-2 py-0.5 rounded-full uppercase tracking-tighter">Verified</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] flex items-center gap-2">
                <Phone className="w-3 h-3" /> Phone Number
              </label>
              {isEditing ? (
                <input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#F8F6F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm focus:border-[#D4AF37] outline-none transition-all" />
              ) : (
                <p className="text-sm font-semibold text-[#1F2937] bg-[#F8F6F2]/50 px-4 py-3 rounded-xl">{formData.phone || "—"}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end pt-4">
              <button type="submit" disabled={saving}
                className="bg-[#D4AF37] text-white px-10 py-4 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-gold disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Changes
              </button>
            </motion.div>
          )}
        </form>
      </div>
    </div>
  );
};

export default MyProfile;
