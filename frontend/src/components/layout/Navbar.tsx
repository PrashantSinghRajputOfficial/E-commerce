import { Link, useNavigate, useLocation } from "react-router-dom";
import { Heart, Search, ShoppingBag, User, Menu, X, LogOut, LayoutDashboard, Package, ChevronRight } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { useApp } from "@/context/AppContext";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const NAV_LEFT = [
  { to: "/shop", label: "Collections" },
  { to: "/shop?section=heritage", label: "Heritage" },
  { to: "/shop?section=everyday", label: "Everyday" },
];

const NAV_RIGHT = [
  { to: "/shop?section=bridal", label: "Bridal" },
  { to: "/shop?section=solid-gold", label: "Solid Gold", isSpecial: true },
];

export default function Navbar() {
  const { cartCount, wishlist } = useShop();
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isActive = (to: string) => {
    try {
      const currentPath = location.pathname.toLowerCase().replace(/\/$/, "");
      const currentParams = new URLSearchParams(location.search);
      
      const targetUrl = new URL(to, window.location.origin);
      const targetPath = targetUrl.pathname.toLowerCase().replace(/\/$/, "");
      const targetParams = targetUrl.searchParams;

      if (currentPath !== targetPath) return false;

      // Special case for root Collections link
      if (targetParams.toString() === "") {
        // Only active if no category and no search query
        return !currentParams.has("category") && !currentParams.has("q");
      }

      // Check for category match (handles spaces, pluses, etc.)
      const targetCat = targetParams.get("category");
      if (targetCat) {
        const currentCat = currentParams.get("category");
        if (!currentCat) return false;
        
        // Match if currentCat contains our target (handling multiple selected categories)
        const currentCats = currentCat.split(",").map(c => c.trim().toLowerCase());
        return currentCats.includes(targetCat.toLowerCase());
      }

      // Fallback for other query parameters
      return Array.from(targetParams.entries()).every(([key, value]) => {
        return currentParams.get(key)?.toLowerCase() === value.toLowerCase();
      });
    } catch (e) {
      return false;
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 100);
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setDrawer(false);
    navigate("/");
  };

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  return (
    <>
      {/* ── Announcement ── */}
      <div className="bg-[#FFF8F2] text-[#D4AF37] py-2 px-4 text-center border-b border-[#EFE7DD] relative z-[60]">
        <p className="text-[10px] uppercase tracking-[0.3em] font-bold">
          Complimentary Worldwide Shipping on Orders Over ₹5,000
        </p>
      </div>

      {/* ── Header ── */}
      <header 
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled 
            ? "bg-white/95 backdrop-blur-md border-b border-border/50 py-3 shadow-sm" 
            : "bg-[#FFF8F2] py-6"
        )}
      >
        <div className="container-luxury flex items-center justify-between">
          
          {/* Left: Navigation */}
          <div className="hidden lg:flex items-center gap-10 flex-1">
            {NAV_LEFT.map((link) => (
              <NavLink 
                key={link.to} 
                to={link.to} 
                label={link.label} 
                active={isActive(link.to)} 
              />
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setDrawer(true)}
            className="lg:hidden p-2 -ml-2 text-charcoal"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6 stroke-[1.5px]" />
          </button>

          {/* Center: Logo */}
          <Link 
            to="/" 
            className="flex items-center hover:opacity-80 transition-opacity ml-4 lg:ml-0"
          >
            <img 
              src="/vrinda.png" 
              alt="Vrindā" 
              className="h-16 md:h-20 w-auto object-contain scale-[1.3] md:scale-[1.4] origin-left"
            />
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center justify-end gap-2 md:gap-6 flex-1">
            <nav className="hidden lg:flex items-center gap-10 mr-4">
              {NAV_RIGHT.map((link) => (
                <NavLink 
                  key={link.to} 
                  to={link.to} 
                  label={link.label} 
                  active={isActive(link.to)} 
                  isSpecial={link.isSpecial}
                />
              ))}
            </nav>

            <div className="flex items-center gap-1 md:gap-3">
              <IconButton onClick={() => setSearchOpen(true)} aria-label="Search">
                <Search className="w-5 h-5" />
              </IconButton>

              <div className="relative" ref={profileRef}>
                {user ? (
                  <button 
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="w-9 h-9 rounded-full overflow-hidden bg-gold/10 border border-gold/20 flex items-center justify-center text-[11px] font-bold text-gold hover:bg-gold/20 transition-all shadow-sm"
                  >
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.initials
                    )}
                  </button>
                ) : (
                  <IconButton onClick={() => navigate("/login")} aria-label="Account">
                    <User className="w-5 h-5" />
                  </IconButton>
                )}

                <AnimatePresence>
                  {profileOpen && user && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12, scale: 0.95 }}
                      className="absolute right-0 mt-4 w-64 bg-white border border-border/50 rounded-2xl shadow-xl overflow-hidden"
                    >
                      <div className="p-5 bg-[#FFF8F2] border-b border-border/30">
                        <p className="text-sm font-semibold text-charcoal">{user.name}</p>
                        <p className="text-[10px] text-charcoal/80 truncate uppercase tracking-wider mt-0.5">{user.email}</p>
                      </div>
                      <div className="p-2">
                        {isAdmin && (
                          <ProfileItem 
                            icon={<LayoutDashboard className="w-4 h-4" />} 
                            label="Admin Panel" 
                            onClick={() => { navigate("/admin"); setProfileOpen(false); }} 
                          />
                        )}
                        <ProfileItem 
                          icon={<User className="w-4 h-4" />} 
                          label="My Account" 
                          onClick={() => { navigate("/profile"); setProfileOpen(false); }} 
                        />
                        <ProfileItem 
                          icon={<Package className="w-4 h-4" />} 
                          label="Orders" 
                          onClick={() => { navigate("/profile/orders"); setProfileOpen(false); }} 
                        />
                        <div className="h-px bg-border/20 my-2 mx-3" />
                        <ProfileItem 
                          icon={<LogOut className="w-4 h-4" />} 
                          label="Sign Out" 
                          onClick={handleLogout}
                          danger
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <IconButton onClick={() => navigate("/wishlist")} aria-label="Wishlist">
                <Heart className={cn("w-5 h-5", wishlist.length > 0 && "fill-rose-500 text-rose-500")} />
                {wishlist.length > 0 && <Badge count={wishlist.length} />}
              </IconButton>

              <IconButton onClick={() => navigate("/cart")} aria-label="Cart">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && <Badge count={cartCount} />}
              </IconButton>
            </div>
          </div>
        </div>
      </header>

      {/* ── Search Overlay ── */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-start pt-20 md:pt-32 p-6"
          >
            {/* Background pattern */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_2px_2px,gold_1px,transparent_0)] bg-[length:40px_40px]" />
            </div>

            <motion.button 
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              onClick={() => setSearchOpen(false)}
              className="absolute top-8 right-8 md:top-12 md:right-12 p-3 hover:bg-gold/5 rounded-full transition-all text-charcoal/80 hover:text-charcoal z-10"
            >
              <X className="w-8 h-8 stroke-[1px]" />
            </motion.button>
            
            <div className="w-full max-w-4xl relative z-10">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center mb-16"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gold mb-6">Explore the Maison</p>
                <h2 className="font-display text-4xl md:text-6xl text-charcoal leading-tight">What are you <br/><span className="italic text-gold">looking for today?</span></h2>
              </motion.div>

              <motion.form 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onSubmit={handleSearch} 
                className="relative group max-w-2xl mx-auto"
              >
                <div className="relative">
                  <input 
                    ref={searchInputRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by collection or style..."
                    className="w-full bg-transparent border-b border-charcoal/40 py-8 text-2xl md:text-3xl font-display outline-none focus:border-gold transition-all text-center placeholder:text-charcoal/60 text-charcoal"
                  />
                  <motion.div 
                    className="absolute bottom-0 left-0 h-[2px] bg-gold"
                    initial={{ width: 0 }}
                    animate={{ width: searchQuery ? "100%" : 0 }}
                  />
                </div>
                
                <button 
                  type="submit" 
                  className={cn(
                    "absolute right-0 top-1/2 -translate-y-1/2 p-4 transition-all duration-500",
                    searchQuery ? "text-gold scale-110" : "text-charcoal/60"
                  )}
                >
                  <Search className="w-8 h-8 md:w-10 md:h-10 stroke-[1.5px]" />
                </button>
              </motion.form>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-20"
              >
                <p className="text-center text-[9px] font-bold uppercase tracking-[0.3em] text-charcoal/70 mb-8">Popular Collections</p>
                <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                  {[
                    { label: "Bridal Couture", section: "bridal" },
                    { label: "Heritage Gold", section: "heritage" },
                    { label: "Daily Essentials", section: "everyday" },
                    { label: "New Arrivals", q: "new" }
                  ].map((item, i) => (
                    <motion.button 
                      key={item.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + (i * 0.1) }}
                      onClick={() => {
                        const url = item.section 
                          ? `/shop?section=${item.section}` 
                          : `/shop?q=${item.q}`;
                        navigate(url);
                        setSearchOpen(false);
                      }}
                      className="group flex flex-col items-center gap-3"
                    >
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border border-gold/10 bg-gold/[0.02] flex items-center justify-center group-hover:border-gold/40 group-hover:bg-gold/5 transition-all duration-500 group-hover:scale-110 shadow-sm">
                        <ChevronRight className="w-5 h-5 text-gold/40 group-hover:text-gold transition-colors" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-charcoal group-hover:text-gold transition-colors">{item.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Bottom bar decorative */}
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              className="absolute bottom-0 left-0 right-0 h-1 bg-gold/10 origin-left"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile Sidebar ── */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] bg-charcoal/20 backdrop-blur-sm"
              onClick={() => setDrawer(false)} 
            />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 35, stiffness: 350 }}
              className="fixed left-0 top-0 bottom-0 z-[160] w-[300px] bg-[#FFF8F2] shadow-2xl flex flex-col"
            >
              <div className="p-8 flex items-center justify-between border-b border-border/30">
                <Link to="/" onClick={() => setDrawer(false)}>
                  <img 
                    src="/vrinda.png" 
                    alt="Vrindā" 
                    className="h-12 w-auto object-contain scale-[1.4] origin-left"
                  />
                </Link>
                <button onClick={() => setDrawer(false)} className="p-2 hover:opacity-50 transition-opacity text-charcoal">
                  <X className="w-5 h-5 stroke-[1.5px]" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-4 space-y-1">
                {[...NAV_LEFT, ...NAV_RIGHT].map((link) => {
                  const active = isActive(link.to);
                  return (
                    <Link 
                      key={link.to} 
                      to={link.to} 
                      onClick={() => setDrawer(false)}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] transition-all",
                        active ? "text-gold bg-gold/5" : "text-charcoal/60 hover:text-charcoal hover:bg-white/50"
                      )}
                    >
                      {link.label}
                      <ChevronRight className="w-3 h-3 opacity-30" />
                    </Link>
                  );
                })}
              </nav>

              <div className="p-8 border-t border-border/30 bg-white/30">
                {user ? (
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gold/10 border border-gold/20 flex items-center justify-center text-[10px] font-bold text-gold">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        user.initials
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate text-charcoal">{user.name}</p>
                      <button onClick={handleLogout} className="text-[9px] font-bold uppercase tracking-widest text-rose mt-0.5">Sign Out</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => { navigate("/login"); setDrawer(false); }} className="py-3 bg-charcoal text-white text-[10px] font-bold uppercase tracking-widest rounded-lg">
                      Log In
                    </button>
                    <button onClick={() => { navigate("/signup"); setDrawer(false); }} className="py-3 border border-border text-charcoal text-[10px] font-bold uppercase tracking-widest rounded-lg">
                      Join
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── UI Components ── */

function NavLink({ to, label, active, isSpecial }: { to: string; label: string; active: boolean; isSpecial?: boolean }) {
  return (
    <Link 
      to={to}
      className={cn(
        "relative py-1 text-[10px] font-bold uppercase tracking-[0.25em] transition-all duration-500",
        active ? "text-gold" : "text-charcoal/60 hover:text-charcoal",
        isSpecial && "text-gold px-5 py-2 border border-gold/30 rounded-full hover:bg-gold/5 hover:border-gold/60 shadow-sm"
      )}
    >
      {label}
      {active && !isSpecial && (
        <motion.div 
          layoutId="navbar-underline"
          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gold"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </Link>
  );
}

function IconButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button 
      className={cn(
        "relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/60 transition-all duration-300 active:scale-95 text-charcoal/60 hover:text-charcoal",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Badge({ count }: { count: number }) {
  return (
    <motion.span 
      key={count}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-[#D4AF37] text-[10px] font-bold text-white rounded-full flex items-center justify-center pointer-events-none shadow-md z-10 border-2 border-white"
    >
      {count > 9 ? "9+" : count}
    </motion.span>
  );
}

function ProfileItem({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
        danger 
          ? "text-rose hover:bg-rose/5" 
          : "text-charcoal/60 hover:bg-[#FFF8F2] hover:text-gold"
      )}
    >
      <span className="opacity-60">{icon}</span>
      {label}
    </button>
  );
}
