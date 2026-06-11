import { PageHeader } from "@/components/admin/PageHeader";
import { Bell, Package, AlertTriangle, RefreshCcw, Truck, CheckCheck, Clock, ArrowRight, User, Settings, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/hooks/useNotifications";

import { Link } from "react-router-dom";

function NotificationsPage() {
  const { data: notifications, loading, error, markAsRead, markAllAsRead, refresh } = useNotifications();

  const handleMarkAllRead = async () => {
    const success = await markAllAsRead();
    if (success) toast.success("Maison alerts cleared");
    else toast.error("Failed to clear alerts");
  };

  const handleToggleRead = async (id: number) => {
    await markAsRead(id);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return Package;
      case 'stock': return AlertTriangle;
      case 'refund': return RefreshCcw;
      case 'shipping': return Truck;
      default: return Bell;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'order': return "text-primary";
      case 'stock': return "text-amber-600";
      case 'refund': return "text-indigo-600";
      case 'shipping': return "text-emerald-600";
      default: return "text-primary";
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'order': return "bg-gold/10";
      case 'stock': return "bg-amber-50";
      case 'refund': return "bg-indigo-50";
      case 'shipping': return "bg-emerald-50";
      default: return "bg-gold/10";
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Intelligence Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Reconnect</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Maison Intelligence" 
        subtitle="Real-time alerts and system logs from the heart of the digital atelier." 
        actions={
          <button 
            onClick={handleMarkAllRead}
            className="h-10 px-5 rounded-xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-primary hover:bg-muted transition-all flex items-center gap-2"
          >
            <CheckCheck className="w-4 h-4" /> Clear All
          </button>
        }
      />
      
      <div className="bg-card rounded-[2.5rem] border border-border/40 shadow-sm overflow-hidden divide-y divide-border/20">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-32">
             <Bell className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
             <h3 className="text-lg font-bold text-foreground">The Maison is peaceful</h3>
             <p className="text-muted-foreground mt-1 italic">No new alerts at this time.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {notifications.map((it, i) => {
              const Icon = getIcon(it.type);
              return (
                <motion.div 
                  key={it.id} 
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleToggleRead(it.id)}
                  className={`p-7 flex items-center gap-6 hover:bg-muted/40 transition-all cursor-pointer relative group ${!it.read ? "bg-primary/5" : ""}`}
                >
                  {!it.read && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-r-full shadow-gold" />
                  )}
                  
                  <div className={`w-14 h-14 rounded-2xl ${getBg(it.type)} flex items-center justify-center ${getColor(it.type)} shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-500`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                       <h4 className={`text-sm font-bold truncate ${!it.read ? "text-foreground" : "text-muted-foreground"}`}>{it.title}</h4>
                       {!it.read && <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-glow shrink-0" />}
                    </div>
                    <p className="text-[13px] text-muted-foreground font-medium italic">{it.description || it.desc}</p>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end gap-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                       <Clock className="w-3 h-3 opacity-60" /> {new Date(it.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      <div className="mt-10 bg-muted/30 rounded-[2rem] border border-border/30 p-8 flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center text-primary">
               <Settings className="w-5 h-5" />
            </div>
            <div>
               <p className="text-sm font-bold text-foreground leading-none">Alert Preferences</p>
               <p className="text-[11px] text-muted-foreground font-medium mt-1">Configure which events trigger digital notifications.</p>
            </div>
         </div>
         <Link to="/admin/settings" className="h-10 px-5 rounded-xl bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-foreground hover:bg-muted hover:shadow-sm transition-all flex items-center justify-center">Manage Config</Link>
      </div>
    </div>
  );
}

export default NotificationsPage;
