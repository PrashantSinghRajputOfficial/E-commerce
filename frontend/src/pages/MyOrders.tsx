import { motion } from "framer-motion";
import { ShoppingBag, Truck, CheckCircle2, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

const MyOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    // Load orders from localStorage
    const savedOrders = JSON.parse(localStorage.getItem("vrinda_orders") || "[]");
    setOrders(savedOrders);
  }, []);

  return (
    <div className="container mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">My Orders</h1>
      
      <div className="space-y-6">
        {orders.length > 0 ? (
          orders.map((order) => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl overflow-hidden border border-border/50"
            >
              <div className="p-6 border-b border-border/50 flex flex-wrap items-center justify-between gap-4 bg-muted/20">
                <div className="flex gap-8">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Order Placed</p>
                    <p className="text-sm font-medium">{order.date}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Total</p>
                    <p className="text-sm font-medium">₹{order.total.toLocaleString()}</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Order #</p>
                    <p className="text-sm font-medium">{order.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                  {order.status === "Delivered" ? <CheckCircle2 className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                  {order.status}
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex gap-6 items-center">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg truncate">{item.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">Quantity: {item.qty} · Size: {item.size}" · ₹{item.price.toLocaleString()}</p>
                      <Link to="/shop" className="text-xs text-primary font-medium mt-3 inline-flex items-center gap-1 hover:underline">
                        Buy it again <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                    <div className="hidden md:block">
                      <button className="px-6 py-2 border border-border rounded-full text-[10px] uppercase tracking-widest font-bold hover:bg-muted transition-colors">
                        Track Package
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-medium mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-8">When you place an order, it will appear here.</p>
            <Link to="/shop" className="bg-foreground text-ivory px-8 py-3 uppercase text-xs tracking-luxe hover:bg-primary transition-colors">
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
