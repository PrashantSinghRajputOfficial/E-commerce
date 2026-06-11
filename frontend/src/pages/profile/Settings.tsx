import { Bell, Shield, AlertCircle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const AccountSettings = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    order_updates: true,
    promotions: false,
    account_activity: true,
    two_factor: false,
    biometric_login: true,
  });
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load settings from backend on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await api.get("/users/me/");
      console.log("Loaded user data:", response.data);
      
      if (response.data.notification_settings && Object.keys(response.data.notification_settings).length > 0) {
        console.log("Setting settings from DB:", response.data.notification_settings);
        setSettings(response.data.notification_settings);
      } else {
        console.log("No settings in DB, using defaults");
      }
    } catch (err: any) {
      console.error("Failed to load settings:", err);
      toast({
        title: "Info",
        description: "Using default settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: string) => {
    setSaving(key);
    const newValue = !settings[key as keyof typeof settings];

    try {
      const token = localStorage.getItem("access_token");
      console.log("Token exists:", !!token);
      
      const updatedSettings = { ...settings, [key]: newValue };
      
      console.log("Sending request to /users/me/");
      const response = await api.patch("/users/me/", {
        notification_settings: updatedSettings,
      });

      console.log("Response:", response);
      
      if (response.status === 200) {
        setSettings(updatedSettings);
        toast({
          title: "✓ Saved",
          description: `Setting updated successfully`,
        });
      }
    } catch (err: any) {
      console.error("Save error:", err);
      console.error("Error response:", err.response);
      const errorMsg = err.response?.data?.detail || err.message || "Failed to update setting";
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Account Settings</h1>
        <p className="text-[#6B7280] text-sm mt-1">Manage your account preferences and security settings.</p>
      </div>

      <div className="space-y-6">
        {/* Notifications */}
        <div className="bg-white rounded-3xl border border-[#EFE7DD] p-8 shadow-soft">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#F8F6F2] rounded-xl flex items-center justify-center">
              <Bell className="w-5 h-5 text-[#1F2937]" />
            </div>
            <h3 className="font-display text-xl font-semibold text-[#1F2937]">Notifications</h3>
          </div>

          <div className="space-y-6">
            {/* Order Updates */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#EFE7DD] last:border-0 last:pb-0">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#1F2937]">Order Updates</h4>
                <p className="text-xs text-[#6B7280] mt-0.5">Get updates about your order status and shipping.</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle("order_updates")}
                disabled={saving !== null}
                className={`flex-shrink-0 w-12 h-6 rounded-full transition-all relative mt-1 ${
                  settings.order_updates ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"
                } hover:shadow-md disabled:opacity-50 active:scale-95`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    settings.order_updates ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            {/* Promotions */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#EFE7DD] last:border-0 last:pb-0">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#1F2937]">Promotions</h4>
                <p className="text-xs text-[#6B7280] mt-0.5">Get notified about exclusive offers and new collections.</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle("promotions")}
                disabled={saving !== null}
                className={`flex-shrink-0 w-12 h-6 rounded-full transition-all relative mt-1 ${
                  settings.promotions ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"
                } hover:shadow-md disabled:opacity-50 active:scale-95`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    settings.promotions ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            {/* Account Activity */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#1F2937]">Account Activity</h4>
                <p className="text-xs text-[#6B7280] mt-0.5">Security alerts and login notifications.</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle("account_activity")}
                disabled={saving !== null}
                className={`flex-shrink-0 w-12 h-6 rounded-full transition-all relative mt-1 ${
                  settings.account_activity ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"
                } hover:shadow-md disabled:opacity-50 active:scale-95`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    settings.account_activity ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="bg-white rounded-3xl border border-[#EFE7DD] p-8 shadow-soft">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#F8F6F2] rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#1F2937]" />
            </div>
            <h3 className="font-display text-xl font-semibold text-[#1F2937]">Security</h3>
          </div>

          <div className="space-y-6">
            {/* Two-Factor Authentication */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#EFE7DD] last:border-0 last:pb-0">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#1F2937]">Two-Factor Authentication</h4>
                <p className="text-xs text-[#6B7280] mt-0.5">Add an extra layer of security to your account.</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle("two_factor")}
                disabled={saving !== null}
                className={`flex-shrink-0 w-12 h-6 rounded-full transition-all relative mt-1 ${
                  settings.two_factor ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"
                } hover:shadow-md disabled:opacity-50 active:scale-95`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    settings.two_factor ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            {/* Biometric Login */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#1F2937]">Biometric Login</h4>
                <p className="text-xs text-[#6B7280] mt-0.5">Use FaceID or Fingerprint on mobile devices.</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle("biometric_login")}
                disabled={saving !== null}
                className={`flex-shrink-0 w-12 h-6 rounded-full transition-all relative mt-1 ${
                  settings.biometric_login ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"
                } hover:shadow-md disabled:opacity-50 active:scale-95`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    settings.biometric_login ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 rounded-3xl border border-red-100 p-8 shadow-soft">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-500 shadow-sm border border-red-100">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-semibold text-red-600">Danger Zone</h3>
          </div>
          <p className="text-sm text-red-500/80 mb-6">
            Account deletion is currently not available for customers.
          </p>
          <button
            type="button"
            disabled
            className="bg-red-500 text-white px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wide opacity-50 cursor-not-allowed"
          >
            Delete My Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
