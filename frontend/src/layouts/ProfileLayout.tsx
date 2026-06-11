import { Outlet, Link, useLocation } from "react-router-dom";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Ticket,
  Bell,
  Star,
  Settings,
  LogOut,
  ChevronRight,
  LayoutDashboard,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { motion } from "framer-motion";

const ProfileLayout = () => {
  const { user, logout } = useApp();
  const location = useLocation();

  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/profile" },
    { label: "My Profile", icon: User, path: "/profile/my-profile" },
    { label: "Orders", icon: ShoppingBag, path: "/profile/orders" },
    { label: "Wishlist", icon: Heart, path: "/profile/wishlist" },
    { label: "Addresses", icon: MapPin, path: "/profile/addresses" },
    { label: "Payment Methods", icon: CreditCard, path: "/profile/payments" },
    { label: "Coupons", icon: Ticket, path: "/profile/coupons" },
    { label: "Notifications", icon: Bell, path: "/profile/notifications" },
    { label: "My Reviews", icon: Star, path: "/profile/reviews" },
    // { label: "Account Settings", icon: Settings, path: "/profile/settings" },
  ];

  const isActive = (path: string) => {
    if (path === "/profile") {
      return location.pathname === "/profile";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] pt-24 pb-20">
      <div className="container-luxury">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-80 shrink-0">
            <div className="bg-white rounded-3xl border border-[#EFE7DD] shadow-soft overflow-hidden sticky top-32">
              {/* User Profile Header */}
              <div className="p-8 text-center border-b border-[#EFE7DD] bg-gradient-to-b from-white to-[#F8F6F2]/30">
                <div className="relative inline-block mb-4">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-24 h-24 rounded-full object-cover shadow-gold border-4 border-white"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full gradient-gold flex items-center justify-center text-3xl font-display font-bold text-white shadow-gold border-4 border-white">
                      {user?.initials}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#EFE7DD]">
                    <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white"></div>
                  </div>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#1F2937]">
                  {user?.name}
                </h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="bg-[#F5E9DC] text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                    Gold Member
                  </span>
                </div>
              </div>

              {/* Navigation Menu */}
              <nav className="p-4 space-y-1">
                {menuItems.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      className={`flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                        active
                          ? "bg-[#F5E9DC] text-[#D4AF37] shadow-sm"
                          : "text-[#6B7280] hover:bg-[#F8F6F2] hover:text-[#1F2937]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon
                          className={`w-5 h-5 transition-colors ${active ? "text-[#D4AF37]" : "group-hover:text-[#D4AF37]"}`}
                        />
                        <span className="text-sm font-medium">
                          {item.label}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 transition-all ${active ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"}`}
                      />
                    </Link>
                  );
                })}

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-red-500 hover:bg-red-50 transition-all duration-300 mt-4 group"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-medium">Log Out</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;
