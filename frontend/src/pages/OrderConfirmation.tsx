import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ShoppingBag, ArrowRight } from "lucide-react";

const OrderConfirmation = () => {
  const location = useLocation();
  const orderId = location.state?.orderId || "ORD-" + Math.random().toString(36).substr(2, 9).toUpperCase();

  return (
    <div className="container mx-auto px-6 py-20 flex flex-col items-center justify-center text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mb-8"
      >
        <CheckCircle2 className="w-10 h-10" />
      </motion.div>
      
      <h1 className="font-display text-4xl mb-4">Thank you for your order</h1>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        Your order <span className="text-foreground font-semibold">#{orderId}</span> has been placed successfully. 
        We'll send you an email confirmation with tracking details shortly.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <Link 
          to={`/profile/orders/${orderId.replace('#', '')}`} 
          className="flex items-center justify-center gap-2 px-8 py-3 bg-foreground text-ivory text-xs uppercase tracking-luxe hover:bg-primary transition-colors"
        >
          View This Order <ShoppingBag className="w-4 h-4" />
        </Link>
        <Link 
          to="/profile/orders" 
          className="flex items-center justify-center gap-2 px-8 py-3 border border-border text-xs uppercase tracking-luxe hover:bg-muted transition-colors"
        >
          All Orders <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      
      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
        <div className="p-6 rounded-2xl bg-muted/30">
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-primary mb-2">Support</h4>
          <p className="text-sm font-medium">24/7 Concierge</p>
          <p className="text-xs text-muted-foreground mt-1">support@vrinda.com</p>
        </div>
        <div className="p-6 rounded-2xl bg-muted/30">
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-primary mb-2">Shipping</h4>
          <p className="text-sm font-medium">Standard Delivery</p>
          <p className="text-xs text-muted-foreground mt-1">3-5 Business Days</p>
        </div>
        <div className="p-6 rounded-2xl bg-muted/30">
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-primary mb-2">Care</h4>
          <p className="text-sm font-medium">Lifetime Polish</p>
          <p className="text-xs text-muted-foreground mt-1">Complimentary Service</p>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
