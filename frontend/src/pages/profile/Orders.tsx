import { useState, useMemo } from "react";
import { ShoppingBag, Search, Filter, ChevronRight, Package, Clock, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useOrders } from "@/hooks/useOrders";
import { formatPrice } from "@/data/products";

const Orders = () => {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const { data: orders, loading, error, refresh } = useOrders();

  const filteredOrders = useMemo(() => {
    return (orders || []).filter(o => {
      const matchesFilter = filter === "all" || o.status.toLowerCase() === filter.toLowerCase();
      const matchesSearch = !q || String(o.id).includes(q) || 
        o.items?.some((item: any) => item.product_name?.toLowerCase().includes(q.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, q]);

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'processing': return <Clock className="w-4 h-4 text-amber-500" />;
      default: return <Package className="w-4 h-4 text-blue-500" />;
    }
  };

  if (error) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center text-center px-6">
      <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
      <h2 className="font-display text-2xl text-charcoal mb-2">Sync failure</h2>
      <p className="text-charcoal/60 text-sm mb-8">{error}</p>
      <button onClick={refresh} className="bg-charcoal text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gold transition-all">
        Retry Sync
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">My Orders</h1>
          <p className="text-[#6B7280] text-sm mt-1">Track and manage your luxury acquisitions.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="bg-white border border-[#EFE7DD] rounded-xl pl-10 pr-4 py-2 text-sm focus:border-[#D4AF37] outline-none transition-all w-full md:w-64"
            />
          </div>
          <div className="bg-white border border-[#EFE7DD] rounded-xl p-1 flex">
            {['all', 'processing', 'delivered'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                  filter === f ? "bg-[#F5E9DC] text-[#D4AF37]" : "text-[#6B7280] hover:text-[#1F2937]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-3xl border border-[#EFE7DD] animate-pulse"></div>
          ))
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-3xl border border-[#EFE7DD] shadow-soft overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#F8F6F2] rounded-2xl flex items-center justify-center group-hover:bg-[#F5E9DC] transition-colors">
                      <ShoppingBag className="w-6 h-6 text-[#1F2937]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1F2937]">Order #{order.id}</h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-[#6B7280] uppercase tracking-widest font-bold">Total Amount</p>
                      <p className="text-lg font-bold text-[#1F2937]">{formatPrice(parseFloat(order.total_amount || (order as any).total || 0))}</p>
                    </div>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${
                      order.status === 'delivered' ? 'bg-green-50 border-green-100' : 'bg-[#F5E9DC] border-[#F5E9DC]'
                    }`}>
                      {getStatusIcon(order.status)}
                      <span className={`text-xs font-bold uppercase tracking-widest ${
                        order.status === 'delivered' ? 'text-green-700' : 'text-[#D4AF37]'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-[#EFE7DD]">
                  <div className="flex -space-x-3 overflow-hidden">
                    {order.items?.slice(0, 3).map((item: any, i: number) => (
                      <img 
                        key={i}
                        src={item.product_image || item.product?.image} 
                        alt={item.product_name || ""} 
                        className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover bg-[#F8F6F2]" 
                      />
                    ))}
                    {order.items?.length > 3 && (
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F6F2] text-[10px] font-bold text-[#6B7280] ring-2 ring-white">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                  <Link 
                    to={`/profile/orders/${order.id}`}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37] hover:underline"
                  >
                    View Details <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-20 rounded-3xl border border-[#EFE7DD] text-center shadow-soft">
            <div className="w-20 h-20 bg-[#F8F6F2] rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-[#6B7280]" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#1F2937]">No orders found</h3>
            <p className="text-[#6B7280] mt-2 max-w-xs mx-auto leading-relaxed">
              {filter === 'all' 
                ? "You haven't placed any orders yet. Explore our collection to find something special."
                : `You don't have any orders with status "${filter}".`
              }
            </p>
            <Link to="/shop" className="inline-block mt-8 bg-[#D4AF37] text-white px-8 py-3 rounded-xl text-sm font-bold shadow-gold hover:opacity-90 transition-all">
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
