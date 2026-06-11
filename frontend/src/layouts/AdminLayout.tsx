import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Boxes,
  Warehouse,
  Ticket,
  Truck,
  BarChart3,
  Star,
  Undo2,
  Bell,
  Settings,
  Search,
  Moon,
  Sun,
  Zap,
  ShieldCheck,
  Menu,
  X,
  User,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";

const nav = [
  {
    group: "Overview",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    group: "Catalog",
    items: [
      { to: "/admin/products", label: "Products", icon: Package },
      { to: "/admin/categories", label: "Categories", icon: Tags },
      { to: "/admin/inventory", label: "Inventory", icon: Boxes },
      { to: "/admin/warehouse", label: "Warehouse", icon: Warehouse },
    ],
  },
  {
    group: "Sales",
    items: [
      { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { to: "/admin/customers", label: "Customers", icon: Users },
      { to: "/admin/coupons", label: "Coupons", icon: Ticket },
      { to: "/admin/shipping", label: "Shipping", icon: Truck },
      { to: "/admin/returns", label: "Returns", icon: Undo2 },
      { to: "/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    group: "System",
    items: [
      { to: "/admin/notifications", label: "Notifications", icon: Bell },
      { to: "/admin/admins", label: "Admin Roles", icon: ShieldCheck },
      // { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme, user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const dark = theme === "dark";

  const handleLogout = () => {
    logout();
    setProfileMenuOpen(false);
    navigate("/");
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-card border-r border-border/60">
      {/* Logo Section */}
      <div className="px-6 py-8 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-xl overflow-hidden shadow-gold shrink-0 bg-background border border-border/40">
          <img 
            src="/vrinda.png" 
            alt="Vrindā" 
            className="w-full h-full object-cover scale-[1.6]"
          />
        </div>
        <div className="min-w-0">
          <Link
            to="/admin"
            className="font-display font-bold text-lg text-foreground tracking-tight truncate block hover:text-gold transition-colors"
          >
            Vrindā Admin
          </Link>
          <Link to="/" className="text-[10px] text-primary hover:text-gold-dark uppercase tracking-[0.2em] font-bold flex items-center gap-1 mt-0.5 transition-colors">
            View Storefront <ChevronRight className="w-2 h-2" />
          </Link>
        </div>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-7 scrollbar-hide">
        {nav.map((g) => (
          <div key={g.group}>
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">
              {g.group}
            </p>
            <ul className="space-y-1">
              {g.items.map((it) => {
                const Icon = it.icon;
                const isActive = it.end
                  ? pathname === it.to
                  : pathname === it.to || pathname.startsWith(it.to + "/");
                return (
                  <li key={it.to}>
                    <NavLink
                      to={it.to}
                      end={it.end}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-300 relative group ${
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-primary" : "group-hover:text-primary"}`}
                      />
                      <span className="truncate">{it.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="active-indicator"
                          className="absolute left-0 w-1 h-5 rounded-r-full bg-primary"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        />
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer Profile Section */}
      <div className="p-4 border-t border-border/60" ref={profileRef}>
        <AnimatePresence>
          {profileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute bottom-[80px] left-4 right-4 bg-card border border-border shadow-luxe rounded-2xl overflow-hidden z-50 p-1.5"
            >
              <div className="px-3.5 py-3 border-b border-border/40 mb-1">
                <p className="text-xs font-bold text-foreground truncate">
                  {user?.name}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
              <div className="space-y-0.5">
                <button
                  onClick={() => {
                    navigate("/admin/profile");
                    setProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground rounded-lg transition-colors"
                >
                  <User className="w-3.5 h-3.5" /> My Profile
                </button>
                {/* <button
                  onClick={() => {
                    navigate("/admin/settings");
                    setProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground rounded-lg transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" /> System Settings
                </button> */}
                <div className="h-px bg-border/40 my-1 mx-2" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-rose-gold hover:bg-rose-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setProfileMenuOpen(!profileMenuOpen)}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-300 group ${profileMenuOpen ? "bg-muted shadow-inner" : "hover:bg-muted/50"}`}
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gold to-gold-dark flex items-center justify-center text-[11px] font-bold text-white shadow-sm shrink-0">
            {user?.initials ?? "A"}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-bold text-foreground truncate leading-tight">
              {user?.name ?? "Admin"}
            </p>
            <p className="text-[10px] text-muted-foreground capitalize font-medium">
              {user?.role ?? "Administrator"}
            </p>
          </div>
          <ChevronRight
            className={`w-3.5 h-3.5 text-muted-foreground/40 transition-transform duration-300 ${profileMenuOpen ? "rotate-90" : "group-hover:translate-x-0.5"}`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex w-full bg-background font-body">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col sticky top-0 h-screen overflow-hidden">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40 bg-charcoal/40 backdrop-blur-md"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-72 shadow-2xl"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 bg-background/50">
        {/* Top header */}
        <header className="sticky top-0 z-30 h-16 flex items-center gap-4 px-6 border-b border-border bg-card shadow-xs">
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-muted/40 hover:bg-muted transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-4.5 h-4.5 text-foreground" />
          </button>

          {/* Modern Search */}
          <div className="flex-1 max-w-md relative hidden md:block group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              placeholder="Search catalog, orders, or customers..."
              className="w-full h-10 pl-11 pr-4 rounded-xl bg-muted/30 border border-transparent text-[13px] focus:outline-none focus:bg-background focus:border-border focus:ring-4 focus:ring-gold/5 transition-all placeholder:text-muted-foreground/60 text-foreground"
            />
          </div>

          <div className="flex-1" />

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              aria-label="Toggle theme"
            >
              {dark ? (
                <Sun className="w-4.5 h-4.5" />
              ) : (
                <Moon className="w-4.5 h-4.5" />
              )}
            </button>

            <Link
              to="/admin/notifications"
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground relative"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-rose-gold border-2 border-background" />
            </Link>

            <div className="w-px h-6 bg-border/60 mx-2" />

            <Link
              to="/admin/profile"
              className="flex items-center gap-3 pl-1 group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-gold to-gold-dark flex items-center justify-center text-[11px] font-bold text-white shadow-sm group-hover:shadow-gold transition-all duration-300">
                {user?.initials ?? "A"}
              </div>
              <div className="hidden xl:block text-left pr-2">
                <p className="text-xs font-bold text-foreground leading-tight">
                  {user?.name ?? "Admin"}
                </p>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold">
                  {user?.role ?? "Super Admin"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-6 py-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
