import { Bell, ShoppingBag, Star, Ticket, Info, CheckCircle2, Loader2, Package, AlertTriangle, RefreshCcw, Truck } from "lucide-react";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";
import { toast } from "sonner";

const Notifications = () => {
  const { data: notifications, loading, markAllAsRead, markAsRead } = useNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return Package;
      case 'stock': return AlertTriangle;
      case 'refund': return RefreshCcw;
      case 'shipping': return Truck;
      case 'review': return Star;
      case 'coupon': return Ticket;
      default: return Bell;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'order': return "text-blue-600";
      case 'stock': return "text-amber-600";
      case 'refund': return "text-indigo-600";
      case 'shipping': return "text-emerald-600";
      case 'review': return "text-amber-500";
      case 'coupon': return "text-[#D4AF37]";
      default: return "text-primary";
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'order': return "bg-blue-50";
      case 'stock': return "bg-amber-50";
      case 'refund': return "bg-indigo-50";
      case 'shipping': return "bg-emerald-50";
      case 'review': return "bg-amber-50";
      case 'coupon': return "bg-[#F5E9DC]";
      default: return "bg-gold/10";
    }
  };

  const handleMarkAllRead = async () => {
    const success = await markAllAsRead();
    if (success) toast.success("All alerts cleared");
  };

  if (loading) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse">Accessing Intelligence...</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Notifications</h1>
          <p className="text-[#6B7280] text-sm mt-1">Stay updated with your account activity.</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={handleMarkAllRead}
            className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-[#EFE7DD] shadow-soft overflow-hidden">
        {notifications.length > 0 ? (
          <div className="divide-y divide-[#EFE7DD]">
            <AnimatePresence mode="popLayout">
              {notifications.map((notif) => {
                const Icon = getIcon(notif.type);
                return (
                  <motion.div 
                    key={notif.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => !notif.read && markAsRead(notif.id)}
                    className={`p-6 flex gap-4 hover:bg-[#F8F6F2]/50 transition-colors relative cursor-pointer ${!notif.read ? "bg-[#F5E9DC]/10" : ""}`}
                  >
                    {!notif.read && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#D4AF37]"></div>
                    )}
                    
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${getBg(notif.type)} ${getColor(notif.type)}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={`text-sm font-bold ${!notif.read ? "text-[#1F2937]" : "text-[#6B7280]"}`}>{notif.title}</h4>
                        <span className="text-[10px] text-[#6B7280] font-medium">{new Date(notif.created_at || Date.now()).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-[#6B7280] leading-relaxed line-clamp-2">{notif.description || notif.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-[#F8F6F2] rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-[#6B7280]" />
            </div>
            <h3 className="text-[#1F2937] font-semibold">No notifications</h3>
            <p className="text-[#6B7280] text-sm mt-1">We'll notify you here when something happens.</p>
          </div>
        )}
      </div>

      <div className="bg-[#F8F6F2] p-6 rounded-2xl border border-[#EFE7DD] flex items-center gap-4">
        <Info className="w-5 h-5 text-[#D4AF37]" />
        <p className="text-xs text-[#6B7280] leading-relaxed">
          You can manage your email notification preferences in <strong>Account Settings</strong>.
        </p>
      </div>
    </div>
  );
};

export default Notifications;
