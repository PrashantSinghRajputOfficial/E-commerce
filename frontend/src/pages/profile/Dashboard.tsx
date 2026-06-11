import { useApp } from "@/context/AppContext";
import { useShop } from "@/context/ShopContext";
import { 
  ShoppingBag, 
  Heart, 
  Ticket, 
  ShieldCheck, 
  Clock, 
  ChevronRight,
  HeadphonesIcon,
  Star,
  Loader2,
  Phone,
  MessageCircle,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { useOrders } from "@/hooks/useOrders";
import { useCoupons } from "@/hooks/useCoupons";
import { useReviews } from "@/hooks/useReviews";
import { formatPrice } from "@/data/products";

const Dashboard = () => {
  const [showContact, setShowContact] = useState(false);
  const { user, isInitialized } = useApp();
  const { wishlist } = useShop();
  
  // Connect to real APIs
  const { data: orders, loading: ordersLoading } = useOrders();
  const { data: coupons, loading: couponsLoading } = useCoupons();
  const { data: reviews, loading: reviewsLoading } = useReviews();

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  
  const activeCouponsCount = useMemo(() => {
    const now = new Date();
    return coupons.filter(c => c.active && (!c.valid_to || new Date(c.valid_to) > now)).length;
  }, [coupons]);

  const stats = [
    { label: "Total Orders", value: orders.length, icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Wishlist Items", value: wishlist.length, icon: Heart, color: "text-rose-500", bg: "bg-rose-50" },
    { label: "Active Coupons", value: activeCouponsCount, icon: Ticket, color: "text-[#D4AF37]", bg: "bg-[#F5E9DC]" },
    { label: "Total Reviews", value: reviews.length, icon: Star, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  const loading = ordersLoading || couponsLoading || reviewsLoading || !isInitialized;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="bg-white rounded-3xl p-8 border border-[#EFE7DD] shadow-soft relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#D4AF37] font-medium text-sm">Welcome back,</span>
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Verified Maison Member</span>
            </div>
            <h1 className="font-display text-4xl font-semibold text-[#1F2937]">Hello, {user?.name?.split(' ')[0]}!</h1>
            <p className="text-[#6B7280] mt-2 max-w-md">
              Manage your orders, update your profile, and explore your exclusive luxury collection.
            </p>
          </div>
          <div className="flex gap-4">
            <Link to="/shop" className="bg-[#D4AF37] text-white px-6 py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-all shadow-gold">
              Continue Shopping
            </Link>
          </div>
        </div>
        {/* Decorative element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#F5E9DC] rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-[#EFE7DD] shadow-soft group hover:border-[#D4AF37]/30 transition-all"
          >
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-[#6B7280] text-xs font-medium uppercase tracking-wider">{stat.label}</p>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-[#1F2937]">Recent Orders</h3>
            <Link to="/profile/orders" className="text-[#D4AF37] text-sm font-medium hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              [1, 2].map((i) => (
                <div key={i} className="h-24 bg-white rounded-2xl border border-[#EFE7DD] animate-pulse"></div>
              ))
            ) : recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <Link key={order.id} to={`/profile/orders/${order.id}`} className="block bg-white p-6 rounded-2xl border border-[#EFE7DD] shadow-soft flex items-center justify-between group hover:border-[#D4AF37]/40 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#F8F6F2] rounded-xl flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-[#1F2937]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1F2937]">Order #{order.id}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-[#6B7280]" />
                        <p className="text-xs text-[#6B7280]">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#1F2937]">{formatPrice(parseFloat(order.total_amount || (order as any).total || 0))}</p>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase mt-1 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-[#F5E9DC] text-[#D4AF37]'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-[#EFE7DD] text-center">
                <div className="w-16 h-16 bg-[#F8F6F2] rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-8 h-8 text-[#6B7280]" />
                </div>
                <h4 className="text-[#1F2937] font-semibold">No orders yet</h4>
                <p className="text-[#6B7280] text-sm mt-1">Start your journey with our exquisite collection.</p>
                <Link to="/shop" className="inline-block mt-4 text-[#D4AF37] text-sm font-bold hover:underline">
                  Shop Now
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="space-y-6">
          {/* Support Card */}
          <div className="bg-[#1F2937] rounded-3xl p-8 text-white relative overflow-visible shadow-luxe group">
            <div className="relative z-10">
              <HeadphonesIcon className="w-10 h-10 text-[#D4AF37] mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="font-display text-2xl font-semibold mb-2">Need Help?</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Our concierge service is available 24/7 for any inquiries or assistance.
              </p>
              <button
                onClick={() => setShowContact(true)}
                className="w-full bg-[#D4AF37] text-white py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-all"
              >
                Contact Concierge
              </button>

              {/* Contact options popup */}
              <AnimatePresence>
                {showContact && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full left-0 right-0 mb-3 bg-white rounded-2xl shadow-2xl border border-[#EFE7DD] overflow-hidden z-20"
                  >
                    <div className="flex items-center justify-between px-5 py-3 border-b border-[#EFE7DD]">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#1F2937]">Reach Us</span>
                      <button onClick={() => setShowContact(false)} className="text-[#6B7280] hover:text-[#1F2937]">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <a
                      href="tel:+919509167614"
                      onClick={() => setShowContact(false)}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-[#F8F6F2] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1F2937]">Call Us</p>
                        <p className="text-xs text-[#6B7280]">+91 95091 67614</p>
                      </div>
                    </a>
                    <a
                      href="https://wa.me/919509167614?text=Hello%20Vrinda%20Jewellery%20%E2%9C%A8%0AI%20need%20help%20with%20my%20order."
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowContact(false)}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-[#F8F6F2] transition-colors border-t border-[#EFE7DD]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1F2937]">WhatsApp</p>
                        <p className="text-xs text-[#6B7280]">Chat with our team</p>
                      </div>
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Background pattern */}
            <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10">
              <div className="w-full h-full border-4 border-white rounded-full translate-x-16 translate-y-16"></div>
            </div>
          </div>

          {/* Wishlist Preview */}
          <div className="bg-white rounded-3xl p-6 border border-[#EFE7DD] shadow-soft">
            <h3 className="font-display text-xl font-semibold text-[#1F2937] mb-4">Wishlist Preview</h3>
            {wishlist.length > 0 ? (
              <div className="space-y-4">
                {wishlist.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-[#F8F6F2]" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1F2937] truncate">{item.name}</p>
                      <p className="text-xs text-[#D4AF37] font-bold">{formatPrice(item.price)}</p>
                    </div>
                  </div>
                ))}
                <Link to="/profile/wishlist" className="block text-center text-[#D4AF37] text-sm font-bold hover:underline mt-4">
                  View Full Wishlist
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-[#6B7280]">Your wishlist is empty</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
