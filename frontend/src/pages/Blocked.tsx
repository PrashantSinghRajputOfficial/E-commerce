import { useApp } from "@/context/AppContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldOff, Phone, MessageCircle, LogOut } from "lucide-react";

const SUPPORT_PHONE = "+91 95091 67614";
const WHATSAPP_NUMBER = "919509167614"; // no + or spaces

const Blocked = () => {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#FFF8F2] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg"
      >
        {/* Card */}
        <div className="bg-white rounded-[2.5rem] border border-[#EFE7DD] shadow-xl overflow-hidden">
          {/* Top banner */}
          <div className="bg-gradient-to-br from-red-500 to-rose-600 p-10 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldOff className="w-10 h-10 text-white" />
            </div>
            <h1 className="font-display text-3xl font-bold text-white mb-1">Account Suspended</h1>
            <p className="text-white/80 text-sm font-medium">Your access to Vrindā Maison has been restricted.</p>
          </div>

          {/* Body */}
          <div className="p-8 space-y-6">
            {/* User info */}
            <div className="flex items-center gap-4 p-4 bg-[#F8F6F2] rounded-2xl">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B76E79] flex items-center justify-center text-white font-bold text-lg">
                  {user?.initials}
                </div>
              )}
              <div>
                <p className="font-bold text-[#1F2937] text-sm">{user?.name}</p>
                <p className="text-xs text-[#6B7280]">{user?.email}</p>
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Reason for suspension</p>
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl">
                <p className="text-sm text-red-700 font-medium leading-relaxed">
                  {user?.block_reason || "Your account has been suspended for violating our platform policies."}
                </p>
              </div>
            </div>

            {/* Support section */}
            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Contact Support</p>
              <p className="text-xs text-[#6B7280]">
                If you believe this is a mistake, please reach out to our support team.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${SUPPORT_PHONE}`}
                  className="flex items-center justify-center gap-2 h-12 bg-[#1F2937] text-white rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call Us
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hello, my account (${user?.email}) has been blocked. I need assistance.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 h-12 bg-[#25D366] text-white rounded-2xl text-[11px] font-bold uppercase tracking-widest hover:opacity-90 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl border border-[#EFE7DD] text-[#6B7280] text-[11px] font-bold uppercase tracking-widest hover:bg-[#F8F6F2] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-[#9CA3AF] mt-6 uppercase tracking-widest font-bold">
          Vrindā Maison · Support available 10am – 7pm IST
        </p>
      </motion.div>
    </div>
  );
};

export default Blocked;
