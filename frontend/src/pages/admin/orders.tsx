import { Eye, Printer, Search, MoreHorizontal, Download, Filter, ArrowRight, Loader2, AlertCircle, X, MapPin, Phone, Mail, ShoppingBag, ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useOrders, useOrder } from "@/hooks/useOrders";
import { exportToCSV } from "@/lib/export";

const ORDER_STATUSES = [
  { label: "Pending",   value: "pending"   },
  { label: "Accepted",  value: "accepted"  },
  { label: "Packed",    value: "packed"    },
  { label: "Shipped",   value: "shipped"   },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

// Only allow forward transitions — can never go back
const ALLOWED_NEXT: Record<string, string[]> = {
  pending:   ["accepted", "cancelled"],
  accepted:  ["packed", "cancelled"],
  packed:    ["shipped", "cancelled"],
  shipped:   ["delivered"],
  delivered: [],
  cancelled: [],
};

const getAllowedStatuses = (current: string) =>
  ORDER_STATUSES.filter(s =>
    s.value === current || (ALLOWED_NEXT[current] ?? []).includes(s.value)
  );

const tabs = ["All", "Pending", "Accepted", "Packed", "Shipped", "Delivered", "Cancelled"];

// Helper to safely parse price strings that might contain currency symbols or commas
const parsePrice = (val: any): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9.-]+/g, "");
  return parseFloat(cleaned) || 0;
};

// ─── Order Details Modal ─────────────────────────────────────────────────────
function OrderDetailsModal({ 
  id, 
  onClose, 
  onUpdateStatus 
}: { 
  id: string | number; 
  onClose: () => void;
  onUpdateStatus: (status: string) => void;
}) {
  const { data: order, loading, error } = useOrder(String(id));

  // Robust calculation of financials
  const { subtotal, discountAmount, shippingCost, totalAmount } = useMemo(() => {
    if (!order) return { subtotal: 0, discountAmount: 0, shippingCost: 0, totalAmount: 0 };
    
    // 1. Calculate subtotal from manifested pieces (most reliable)
    const itemsTotal = (order.items || []).reduce((sum, item) => {
      const price = parsePrice(item.price);
      const qty = parseInt(item.quantity) || 1;
      return sum + (price * qty);
    }, 0);

    // 2. Extract discount amount from all possible backend field names
    const discount = parsePrice(
      order.discount_amount || 
      (order as any).discount || 
      order.coupon?.discount_value || 
      0
    );

    // 3. Extract shipping cost
    const shipping = parsePrice(
      order.shipping_cost || 
      (order as any).shipping || 
      (order as any).shipping_price || 
      0
    );

    // 4. Final total as recorded in the vault
    const total = parsePrice(order.total_amount || (order as any).total || 0);

    return { 
      subtotal: itemsTotal, 
      discountAmount: discount, 
      shippingCost: shipping, 
      totalAmount: total 
    };
  }, [order]);

  const handlePrint = () => {
    if (!order) return;
    
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Failed to open print window. Check your pop-up blocker.");
      return;
    }

    const patronName = (order as any).full_name || order.customer?.name || "Maison Patron";
    const address = (order as any).address || (order as any).shipping_address || "Maison Pickup";
    const cityLine = (order as any).city ? `${(order as any).city}, ${(order as any).state} ${(order as any).pincode}` : "";

    const itemsHtml = order.items?.map(item => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 12px 0;">
          <div style="font-weight: 700; font-size: 14px;">${item.product_name || item.product?.name}</div>
          <div style="font-size: 11px; color: #666; margin-top: 4px;">SKU: ${item.product_id || item.product?.id} | Size: ${item.size || "Std"}</div>
        </td>
        <td style="padding: 12px 0; text-align: center;">${item.quantity}</td>
        <td style="padding: 12px 0; text-align: right;">₹${parsePrice(item.price).toLocaleString("en-IN")}</td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>Vrindā Maison - Order Dossier #${id}</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;700&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Inter', sans-serif; color: #1a1a1a; margin: 0; padding: 40px; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 60px; border-bottom: 2px solid #D4AF37; padding-bottom: 20px; }
            .brand { font-family: 'Playfair Display', serif; font-size: 32px; color: #1a1a1a; letter-spacing: -0.02em; }
            .dossier-label { font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; font-size: 10px; color: #D4AF37; margin-bottom: 4px; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #999; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #999; padding-bottom: 12px; border-bottom: 2px solid #1a1a1a; }
            .total-section { margin-left: auto; width: 300px; }
            .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
            .grand-total { font-size: 20px; font-weight: 700; border-top: 2px solid #D4AF37; margin-top: 12px; padding-top: 12px; }
            .footer { margin-top: 80px; text-align: center; font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 0.1em; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">Vrindā<span style="color:#D4AF37">.</span></div>
              <div style="font-size: 12px; color: #666; margin-top: 4px;">Heirloom Bangles & Luxury Jewelry</div>
            </div>
            <div style="text-align: right;">
              <div class="dossier-label">Acquisition Record</div>
              <div style="font-weight: 700; font-size: 20px;">#${id}</div>
              <div style="font-size: 12px; color: #666; margin-top: 4px;">Date: ${new Date(order.created_at).toLocaleDateString()}</div>
            </div>
          </div>

          <div class="grid">
            <div>
              <div class="section-title">Shipping Node</div>
              <div style="font-weight: 700; font-size: 15px; margin-bottom: 4px;">${patronName}</div>
              <div style="font-size: 13px; color: #444;">${address}</div>
              <div style="font-size: 13px; color: #444;">${cityLine}</div>
              <div style="font-size: 13px; color: #444; margin-top: 8px;">T: ${order.phone || "Verified"}</div>
            </div>
            <div>
              <div class="section-title">Financial Records</div>
              <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
                <div style="display: flex; justify-content: space-between;"><span style="color: #666;">Payment:</span> <span style="font-weight: 700; text-transform: uppercase;">${order.payment_method}</span></div>
                <div style="display: flex; justify-content: space-between;"><span style="color: #666;">TXN ID:</span> <span style="font-family: monospace;">${order.payment_id}</span></div>
                <div style="display: flex; justify-content: space-between;"><span style="color: #666;">Status:</span> <span style="font-weight: 700; color: #D4AF37; text-transform: uppercase;">${order.status}</span></div>
              </div>
            </div>
          </div>

          <div class="section-title">Manifested Pieces</div>
          <table>
            <thead>
              <tr>
                <th style="width: 60%;">Description</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Value</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-row"><span>Subtotal</span> <span>₹${subtotal.toLocaleString("en-IN")}</span></div>
            <div class="total-row"><span>Shipping</span> <span>${shippingCost === 0 ? "Complimentary" : `₹${shippingCost.toLocaleString("en-IN")}`}</span></div>
            ${discountAmount > 0 ? `<div class="total-row" style="color: #10b981; font-weight: 700;"><span>Maison Reward (${order.coupon_code || 'Applied'})</span> <span>-₹${discountAmount.toLocaleString("en-IN")}</span></div>` : ""}
            <div class="total-row grand-total"><span>Total Amount</span> <span style="color: #D4AF37">₹${totalAmount.toLocaleString("en-IN")}</span></div>
          </div>

          <div class="footer">
            © 2026 Vrindā Maison · Established 1924 · Handcrafted with Devotion
          </div>

          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <h2 className="font-display text-3xl font-bold text-foreground">Order #{id}</h2>
              <p className="text-xs text-muted-foreground mt-1 font-medium italic">Record retrieved from Maison vault.</p>
            </div>
            {order && <StatusBadge status={order.status} />}
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Accessing Archives...</p>
            </div>
          ) : error || !order ? (
            <div className="h-64 flex flex-col items-center justify-center text-rose-500">
               <AlertCircle className="w-12 h-12 mb-2" />
               <p className="font-bold">Entry not found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-10">
                {/* Status Transition Control */}
                <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6">
                   <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-4">Workflow Transition</h3>
                   <div className="flex flex-wrap gap-3">
                      {getAllowedStatuses(order.status).map((s) => (
                        <button
                          key={s.value}
                          onClick={() => onUpdateStatus(s.value)}
                          disabled={order.status === s.value}
                          className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                            order.status === s.value 
                              ? "bg-primary text-white shadow-gold cursor-default" 
                              : "bg-background border border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                      {getAllowedStatuses(order.status).length === 1 && (
                        <p className="text-[10px] text-muted-foreground italic font-medium self-center">No further transitions available</p>
                      )}
                   </div>
                </div>

                {/* Items */}
                <div className="space-y-6">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Manifested Pieces</h3>
                  <div className="space-y-4">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-5 p-4 rounded-2xl bg-muted/20 border border-border/40">
                         <div className="w-16 h-16 rounded-xl bg-card border border-border/40 flex items-center justify-center text-2xl overflow-hidden shadow-xs">
                           {item.product_image || item.product?.image ? <img src={item.product_image || item.product?.image} className="w-full h-full object-cover" /> : "💍"}
                         </div>
                         <div className="flex-1">
                           <p className="text-sm font-bold text-foreground">{item.product_name || item.product?.name}</p>
                           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">SKU: {item.product_id || item.product?.id} • Size: {item.size || "Standard"}</p>
                         </div>
                         <div className="text-right">
                           <p className="text-xs font-bold text-foreground">₹{parsePrice(item.price).toLocaleString("en-IN")}</p>
                           <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Qty: {item.quantity}</p>
                         </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Logistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Shipping Node</h3>
                    <div className="space-y-2 text-sm text-muted-foreground font-medium">
                       <p className="font-bold text-foreground mb-1">{(order as any).full_name || order.customer?.name || "Maison Patron"}</p>
                       <p className="flex gap-2"><MapPin className="w-4 h-4 text-gold shrink-0" /> {(order as any).address || (order as any).shipping_address || "Maison Pickup"}</p>
                       {(order as any).city && <p className="ml-6">{(order as any).city}, {(order as any).state} {(order as any).pincode}</p>}
                       <p className="flex gap-2"><Phone className="w-4 h-4 text-gold shrink-0" /> {order.phone || "Verified Patron"}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2">Financial Records</h3>
                    <div className="space-y-2 text-sm text-muted-foreground font-medium">
                       <p className="flex items-center justify-between">Payment: <span className="text-foreground font-bold uppercase">{order.payment_method}</span></p>
                       <p className="flex items-center justify-between truncate">TXN ID: <span className="text-[10px] font-bold bg-muted/50 px-1.5 py-0.5 rounded">{order.payment_id}</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-8">
                <div className="bg-muted/30 border border-border/40 rounded-[2rem] p-6 space-y-6">
                   <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground">Value Matrix</h3>
                   <div className="space-y-3 text-sm">
                      <div className="flex justify-between text-muted-foreground font-medium"><span>Subtotal</span> <span>₹{subtotal.toLocaleString("en-IN")}</span></div>
                      <div className="flex justify-between text-muted-foreground font-medium"><span>Shipping</span> <span className={shippingCost === 0 ? "text-emerald-500" : ""}>{shippingCost === 0 ? "Complimentary" : `₹${shippingCost.toLocaleString("en-IN")}`}</span></div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-bold"><span>Maison Reward (${order.coupon_code || order.coupon?.code || 'Applied'})</span> <span>-₹{discountAmount.toLocaleString("en-IN")}</span></div>
                      )}
                      <div className="flex justify-between text-muted-foreground/60 text-[10px] italic">
                         <span>Duties & Taxes</span>
                         <span>Calculated at checkout</span>
                      </div>
                      <div className="pt-3 border-t border-border/40 flex justify-between text-foreground font-bold text-lg">
                        <span>Total Amount</span>
                        <span className="text-primary">₹{totalAmount.toLocaleString("en-IN")}</span>
                      </div>
                   </div>
                </div>

                <button 
                  onClick={handlePrint}
                  className="w-full h-14 rounded-2xl bg-primary text-white font-bold uppercase tracking-widest shadow-gold flex items-center justify-center gap-3 hover:opacity-95 transition-all"
                >
                  <Printer className="w-5 h-5" /> Print Dossier
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function OrdersPage() {
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<number | string | null>(null);
  const { data, loading, error, updateStatus, refresh } = useOrders();

  const filtered = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.filter((o) =>
      (tab === "All" || o.status.toLowerCase() === tab.toLowerCase()) &&
      (String(o.id).toLowerCase().includes(q.toLowerCase()) || 
       o.customer?.name?.toLowerCase().includes(q.toLowerCase()) ||
       o.customer?.email?.toLowerCase().includes(q.toLowerCase()))
    );
  }, [data, tab, q]);

  const handleAction = async (id: number | string, action: string, status?: string) => {
    if (action === "Update Status" && status) {
      const statusObj = ORDER_STATUSES.find(s => s.value === status);
      const displayLabel = statusObj ? statusObj.label : status;

      console.log(`[OrdersPage] Triggering status transition for #${id} to ${status}`);
      const res = await updateStatus(id, status);
      
      if (res.success) {
        toast.success(`Order #${id} status updated to ${displayLabel} in Maison records`);
        // We don't close the modal here to allow the user to see the change in the details view
      } else {
        toast.error(`Workflow Update Failed: ${res.error}`);
      }
      return;
    }
    if (action === "View Details") {
      setSelectedOrderId(id);
      return;
    }
    toast.success(`${action} for #${id} successful`);
  };

  const handleContact = (email: string | undefined) => {
    if (!email) return;
    window.location.href = `mailto:${email}`;
    toast.success(`Opening Maison communication uplink for ${email}`);
  };

  const handleExport = () => {
    if (!filtered.length) return toast.error("No data to export");
    const exportData = filtered.map(o => ({
      ID: o.id,
      Customer: o.customer?.name || "Unknown",
      Email: o.customer?.email || "N/A",
      Amount: o.total_amount || (o as any).total || 0,
      Status: o.status,
      Date: new Date(o.created_at).toLocaleString(),
      Payment: o.payment_method
    }));
    exportToCSV(exportData, "Maison_Orders");
    toast.success("Orders exported successfully");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Orders Unavailable</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Sales Orders" 
        subtitle="Manage the fulfillment lifecycle of your digital storefront." 
        actions={
          <div className="flex items-center gap-3">
             <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <button 
              onClick={() => toast.success("Opening bulk print queue...")}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" /> Bulk Print
            </button>
          </div>
        }
      />

      {/* Tabs & Search & Sort */}
      <div className="bg-card rounded-[2rem] border border-border/60 shadow-sm overflow-hidden">
        <div className="px-8 pt-8 pb-4 flex flex-wrap items-center justify-between gap-6 border-b border-border/40">
          <div className="flex items-center gap-1 bg-muted/50 p-1.5 rounded-2xl border border-border/60 shadow-xs">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-2 rounded-[14px] text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                  tab === t 
                    ? "bg-background text-primary shadow-sm ring-1 ring-gold/10" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex-1 max-w-sm relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search by ID"
              className="w-full h-10 pl-11 pr-4 rounded-xl bg-muted/30 border border-transparent text-[13px] focus:outline-none focus:bg-background focus:border-border transition-all text-foreground"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/20 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
                  <th className="px-8 py-5">Order ID</th>
                  <th className="px-8 py-5">Customer Details</th>
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5">Total Amount</th>
                  <th className="px-8 py-5">Payment</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                <AnimatePresence mode="popLayout">
                  {filtered.map((o, i) => (
                    <motion.tr 
                      key={o.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.02 }}
                      className="hover:bg-muted/20 transition-colors group"
                    >
                      <td className="px-8 py-5 text-sm font-bold text-foreground">#{o.id}</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center text-[11px] font-bold text-primary group-hover:bg-background transition-colors">
                          {(o.full_name || o.customer?.name || "P").split(" ").map((n: string) => n[0]).join("").toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{o.full_name || o.customer?.name || "Unknown Patron"}</p>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest mt-0.5 group-hover:text-primary transition-colors truncate max-w-[150px]">{o.customer?.email || "No digital identity"}</p>
                        </div>
                      </div>
                    </td>
                      <td className="px-8 py-5 text-[13px] text-muted-foreground font-medium italic">{new Date(o.created_at).toLocaleDateString()}</td>
                      <td className="px-8 py-5 text-sm font-bold text-foreground">₹{Number(o.total_amount || o.total || 0).toLocaleString("en-IN")}</td>
                      <td className="px-8 py-5">
                         <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-tight px-2 py-1 rounded-md bg-muted/40">{o.payment_method}</span>
                      </td>
                      <td className="px-8 py-5">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="relative group/select">
                            <select 
                              value={o.status}
                              onChange={(e) => handleAction(o.id, "Update Status", e.target.value)}
                              className="appearance-none h-9 pl-4 pr-10 rounded-xl bg-background border border-border/60 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:border-primary/30 focus:border-primary/50 outline-none transition-all cursor-pointer shadow-xs"
                            >
                              {getAllowedStatuses(o.status).map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none group-hover/select:text-primary transition-colors" />
                          </div>

                          <button 
                            onClick={() => handleAction(o.id, "View Details")}
                            className="w-9 h-9 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-muted hover:border-primary/30 transition-all shadow-xs active:scale-95"
                            title="View Details"
                          >
                            <Eye className="w-4.5 h-4.5 text-muted-foreground" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
          
          {!loading && filtered.length === 0 && (
             <div className="py-20 text-center">
              <p className="text-muted-foreground font-medium italic">No orders found matching your criteria.</p>
              <button onClick={() => { setTab("All"); setQ(""); }} className="mt-4 text-primary text-xs font-bold uppercase tracking-widest underline underline-offset-4">Reset Filters</button>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {!loading && filtered.length > 0 && (
          <div className="px-8 py-6 bg-muted/20 border-t border-border/30 flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              Showing <span className="text-foreground">{filtered.length}</span> of <span className="text-foreground">{data.length}</span> orders
            </p>
            <div className="flex gap-2">
               <button className="h-9 px-4 rounded-xl bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors disabled:opacity-40" disabled>Previous</button>
               <button className="h-9 px-4 rounded-xl bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-colors" disabled>Next Page</button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedOrderId && (
          <OrderDetailsModal 
            id={selectedOrderId} 
            onClose={() => setSelectedOrderId(null)}
            onUpdateStatus={(status) => handleAction(selectedOrderId, "Update Status", status)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default OrdersPage;
