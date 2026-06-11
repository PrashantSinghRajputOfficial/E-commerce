import { useParams, Link } from "react-router-dom";
import { formatPrice } from "@/data/products";
import { useOrder } from "@/hooks/useOrders";
import {
  ArrowLeft, MapPin, Phone, ShoppingBag, CheckCircle2,
  Loader2, AlertCircle, Printer, ChevronRight,
  Truck, Box, CircleDot, BadgeCheck, XCircle, MessageCircle,
  RotateCcw, X, ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ordersApi } from "@/lib/api";
import { toast } from "sonner";

// ── Helpers ──────────────────────────────────────────────────────────────────
const parsePrice = (val: any): number => {
  if (typeof val === "number") return val;
  if (!val) return 0;
  return parseFloat(String(val).replace(/[^0-9.-]+/g, "")) || 0;
};

// ── Order status steps ────────────────────────────────────────────────────────
const STATUS_STEPS = [
  { key: "pending",   label: "Pending",   icon: CircleDot },
  { key: "accepted",  label: "Accepted",  icon: CheckCircle2 },
  { key: "packed",    label: "Packed",    icon: Box },
  { key: "shipped",   label: "Shipped",   icon: Truck },
  { key: "delivered", label: "Delivered", icon: BadgeCheck },
];
const STATUS_ORDER = ["pending", "accepted", "packed", "shipped", "delivered"];

const StatusFlow = ({ status }: { status: string }) => {
  const s = status?.toLowerCase();
  if (s === "cancelled") {
    return (
      <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl">
        <XCircle className="w-5 h-5 text-rose-500" />
        <span className="text-sm font-bold text-rose-600 uppercase tracking-widest">Order Cancelled</span>
      </div>
    );
  }
  const current = STATUS_ORDER.indexOf(s);
  return (
    <div className="flex items-center w-full px-4">
      {STATUS_STEPS.map((step, i) => {
        const done   = current > i;
        const active = current === i;
        const Icon   = step.icon;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div className={`absolute top-5 h-0.5 ${done || active ? "bg-[#D4AF37]" : "bg-[#EFE7DD]"}`}
                   style={{ left: "-50%", width: "100%" }} />
            )}
            <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
              done   ? "bg-[#D4AF37] border-[#D4AF37] text-white" :
              active ? "bg-white border-[#D4AF37] text-[#D4AF37] shadow-md" :
                       "bg-white border-[#EFE7DD] text-[#C4B8AC]"
            }`}>
              {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
            </div>
            <p className={`mt-2 text-[10px] font-bold uppercase tracking-widest text-center ${
              active ? "text-[#D4AF37]" : done ? "text-[#1F2937]" : "text-[#C4B8AC]"
            }`}>{step.label}</p>
          </div>
        );
      })}
    </div>
  );
};

// ── Return status steps ───────────────────────────────────────────────────────
const RETURN_STEPS = [
  { key: "pending",  label: "Pending",  color: "text-amber-600", bg: "bg-amber-50",  border: "border-amber-200" },
  { key: "approved", label: "Approved", color: "text-blue-600",  bg: "bg-blue-50",   border: "border-blue-200"  },
  { key: "refunded", label: "Refunded", color: "text-green-700", bg: "bg-green-50",  border: "border-green-200" },
];

const RETURN_REASONS = [
  { value: "damaged",    label: "Damaged / Defective" },
  { value: "wrong_item", label: "Wrong Item Received" },
  { value: "not_needed", label: "No Longer Needed" },
  { value: "other",      label: "Other" },
];

// ── Main Component ────────────────────────────────────────────────────────────
const OrderDetail = () => {
  const { id } = useParams();
  const { data: order, loading, error } = useOrder(id);

  const [showContact,      setShowContact]      = useState(false);
  const [showReturnModal,  setShowReturnModal]  = useState(false);
  const [returnForm,       setReturnForm]       = useState({ reason: "", description: "" });
  const [returnSubmitting, setReturnSubmitting] = useState(false);
  const [returnSubmitted,  setReturnSubmitted]  = useState(false);

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse">Retrieving Maison Record...</p>
    </div>
  );

  if (error || !order) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
      <h2 className="font-display text-2xl text-[#1F2937] mb-2">Order Not Found</h2>
      <Link to="/profile/orders" className="mt-4 bg-[#1F2937] text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-all">
        Back to My Orders
      </Link>
    </div>
  );

  // Safe to compute after null-check
  const totalAmount    = parsePrice((order as any).total || order.total_amount || 0);
  const shippingCost   = parsePrice((order as any).shipping_cost || 0);
  const discountAmount = parsePrice((order as any).discount_amount || 0);
  const subtotal       = parsePrice((order as any).subtotal || (totalAmount - shippingCost + discountAmount));

  const existingReturn = (order as any).returns?.[0];
  const returnStatus   = existingReturn?.status ?? (returnSubmitted ? "pending" : null);
  const returnStepInfo = RETURN_STEPS.find(s => s.key === returnStatus);
  const returnStepIdx  = RETURN_STEPS.findIndex(s => s.key === returnStatus);

  const isDelivered = order.status?.toLowerCase() === "delivered";
  const statusColor =
    order.status === "delivered" ? "bg-green-50 border-green-200 text-green-700" :
    order.status === "cancelled" ? "bg-rose-50  border-rose-200  text-rose-600"  :
    order.status === "shipped"   ? "bg-blue-50  border-blue-200  text-blue-700"  :
    order.status === "accepted"  ? "bg-violet-50 border-violet-200 text-violet-700" :
    "bg-[#F5E9DC] border-[#F5E9DC] text-[#D4AF37]";

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnForm.reason) { toast.error("Please select a reason"); return; }
    setReturnSubmitting(true);
    try {
      await ordersApi.createReturn({ order: order.id, reason: returnForm.reason, description: returnForm.description });
      setReturnSubmitted(true);
      setShowReturnModal(false);
      toast.success("Return request submitted");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || err.response?.data?.error || "Failed to submit return");
    } finally {
      setReturnSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in pb-20">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/profile/orders" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#6B7280] hover:text-[#D4AF37] transition-colors mb-4 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#1F2937]">Order #{order.id}</h1>
            <span className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${statusColor}`}>
              {order.status}
            </span>
          </div>
          <p className="text-[#6B7280] text-sm font-medium">
            Placed on {new Date(order.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <button onClick={() => window.print()} className="hidden md:flex items-center gap-2 bg-white border border-[#EFE7DD] px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-[#1F2937] hover:bg-[#F8F6F2] transition-all shadow-sm">
          <Printer className="w-4 h-4" /> Print Invoice
        </button>
      </div>

      {/* Status Flow */}
      <div className="bg-white rounded-[2rem] border border-[#EFE7DD] p-8 mb-8 shadow-sm">
        <StatusFlow status={order.status} />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          {/* Items */}
          <div className="bg-white rounded-[2rem] border border-[#EFE7DD] shadow-sm overflow-hidden">
            <div className="px-8 py-5 border-b border-[#F8F6F2] bg-[#F8F6F2]/40 flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="font-display text-lg font-semibold text-[#1F2937]">Acquired Pieces</h3>
              <span className="ml-auto text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">
                {order.items?.length} item{order.items?.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="divide-y divide-[#F8F6F2]">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex gap-5 p-6 group hover:bg-[#FAFAF8] transition-colors">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F8F6F2] shrink-0 border border-[#EFE7DD]">
                    <img src={item.product_image || item.product?.image} alt={item.product_name}
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-[#1F2937] group-hover:text-[#D4AF37] transition-colors">{item.product_name}</h4>
                        <p className="text-[10px] text-[#6B7280] mt-1 font-bold uppercase tracking-widest">
                          SKU: VRD-BNG-{String(item.product_id || item.product?.id || item.id || "000").padStart(3, "0")}
                          <span className="mx-2 opacity-30">|</span>
                          Size: {item.size || "2.4"}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-[#1F2937]">{formatPrice(parsePrice(item.price))}</p>
                        <span className="inline-flex items-center justify-center mt-1 w-6 h-6 rounded-full bg-[#F8F6F2] border border-[#EFE7DD] text-[10px] font-bold text-[#6B7280]">
                          x{item.quantity}
                        </span>
                      </div>
                    </div>
                    <Link to={`/product/${item.product || item.product_id}`}
                          className="inline-flex items-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] hover:underline">
                      View Product <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Return Request — delivered orders only */}
          {isDelivered && (
            <div className="bg-white rounded-[2rem] border border-[#EFE7DD] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5E9DC] flex items-center justify-center">
                    <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#1F2937]">Return Request</h3>
                    <p className="text-[10px] text-[#6B7280]">Returns accepted within 7 days of delivery</p>
                  </div>
                </div>
                {!returnStatus && (
                  <button onClick={() => setShowReturnModal(true)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase tracking-widest hover:bg-[#F5E9DC] transition-all">
                    <RotateCcw className="w-3.5 h-3.5" /> Request Return
                  </button>
                )}
              </div>

              {returnStatus && returnStepInfo && (
                <div className={`p-4 rounded-2xl border ${returnStepInfo.bg} ${returnStepInfo.border}`}>
                  <p className={`text-xs font-black uppercase tracking-widest mb-3 ${returnStepInfo.color}`}>
                    Return Status: {returnStepInfo.label}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {RETURN_STEPS.map((step, i) => {
                      const done   = i < returnStepIdx;
                      const active = i === returnStepIdx;
                      return (
                        <div key={step.key} className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                            active ? `${step.bg} ${step.border} ${step.color}` :
                            done   ? "bg-[#F8F6F2] border-[#EFE7DD] text-[#1F2937]" :
                                     "bg-white border-[#EFE7DD] text-[#C4B8AC]"
                          }`}>
                            {done && <CheckCircle2 className="w-3 h-3" />}
                            {step.label}
                          </span>
                          {i < RETURN_STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-[#C4B8AC] shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                  {existingReturn?.admin_note && (
                    <p className="mt-3 text-xs text-[#6B7280] italic">Note: {existingReturn.admin_note}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Delivery + Payment */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-[2rem] p-6 border border-[#EFE7DD] shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-[#F5E9DC] flex items-center justify-center text-[#D4AF37]">
                  <MapPin className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-[#1F2937]">Delivery Address</h3>
              </div>
              <p className="text-sm font-bold text-[#1F2937]">{(order as any).full_name || "—"}</p>
              <p className="text-sm text-[#6B7280] leading-relaxed mt-1">
                {[(order as any).address, (order as any).city, (order as any).pincode].filter(Boolean).join(", ") || "Address not provided"}
              </p>
              {(order as any).phone && (
                <div className="mt-4 pt-4 border-t border-[#F8F6F2] flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span className="text-sm text-[#6B7280]">{(order as any).phone}</span>
                </div>
              )}
            </div>

            <div className="bg-white rounded-[2rem] p-6 border border-[#EFE7DD] shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-[#F5E9DC] flex items-center justify-center text-[#D4AF37]">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-[#1F2937]">Payment Information</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">Payment Method</p>
                  <p className="text-sm font-bold text-[#1F2937] mt-1 capitalize">{order.payment_method}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest">Transaction ID</p>
                  <p className="text-xs font-mono text-[#6B7280] mt-1 bg-[#F8F6F2] px-3 py-2 rounded-lg break-all">{order.payment_id || "—"}</p>
                </div>
                {order.payment_method?.toLowerCase() === "cod" && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100">
                    <MessageCircle className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-bold text-green-700">Cash on Delivery — Pay when arrives</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-[#1F2937] rounded-[2rem] p-7 text-white shadow-xl relative overflow-hidden">
            <h3 className="font-display text-xl font-semibold mb-6 relative z-10">Value Matrix</h3>
            <div className="space-y-3 relative z-10 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Maison Dispatch</span>
                <span className={shippingCost === 0 ? "text-green-400" : ""}>
                  {shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Reward ({(order as any).coupon_code || "Applied"})</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400">
                <span>Boutique Tax</span><span>Inclusive</span>
              </div>
              <div className="h-px bg-white/10 my-4" />
              <div>
                <p className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest mb-1">Total Value</p>
                <p className="font-display text-3xl font-semibold">{formatPrice(totalAmount)}</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-28 h-28 bg-[#D4AF37] opacity-10 rounded-full -mr-14 -mt-14 blur-2xl" />
          </div>

          <div className="bg-white rounded-[2rem] p-6 border border-[#EFE7DD] shadow-sm relative">
            <h4 className="font-semibold text-[#1F2937] mb-2">Need Help?</h4>
            <p className="text-sm text-[#6B7280] mb-5">Chat with our support team about this order.</p>
            <button onClick={() => setShowContact(!showContact)}
                    className="w-full py-3 rounded-xl border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase tracking-widest hover:bg-[#F5E9DC] transition-all">
              Contact Artisan
            </button>
            {showContact && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-3 border border-[#EFE7DD] rounded-2xl overflow-hidden">
                <a href="tel:+919509167614" className="flex items-center gap-3 px-4 py-3 hover:bg-[#F8F6F2] transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1F2937]">Call Us</p>
                    <p className="text-[10px] text-[#6B7280]">+91 95091 67614</p>
                  </div>
                </a>
                <a href={`https://wa.me/919509167614?text=${encodeURIComponent(`Hi, I need help with Order #${order.id}`)}`}
                   target="_blank" rel="noopener noreferrer"
                   className="flex items-center gap-3 px-4 py-3 hover:bg-[#F8F6F2] transition-colors border-t border-[#EFE7DD]">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1F2937]">WhatsApp</p>
                    <p className="text-[10px] text-[#6B7280]">Chat about this order</p>
                  </div>
                </a>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Return Modal */}
      <AnimatePresence>
        {showReturnModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 16 }}
                        className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl border border-[#EFE7DD] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-[#EFE7DD] bg-[#F8F6F2]/50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5E9DC] flex items-center justify-center">
                    <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#1F2937]">Return Order #{order.id}</h2>
                    <p className="text-[10px] text-[#6B7280]">Tell us why you want to return</p>
                  </div>
                </div>
                <button onClick={() => setShowReturnModal(false)}
                        className="w-8 h-8 rounded-full bg-white border border-[#EFE7DD] flex items-center justify-center hover:bg-[#F8F6F2]">
                  <X className="w-4 h-4 text-[#6B7280]" />
                </button>
              </div>
              <form onSubmit={handleReturnSubmit} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">
                    Return Reason <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select required value={returnForm.reason}
                            onChange={e => setReturnForm({ ...returnForm, reason: e.target.value })}
                            className="w-full h-12 pl-4 pr-10 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/40 focus:bg-white appearance-none outline-none text-sm font-medium text-[#1F2937] transition-all">
                      <option value="">Select a reason...</option>
                      {RETURN_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">Additional Details</label>
                  <textarea value={returnForm.description} rows={3}
                            onChange={e => setReturnForm({ ...returnForm, description: e.target.value })}
                            placeholder="Describe the issue (optional)..."
                            className="w-full px-4 py-3 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/40 focus:bg-white outline-none text-sm resize-none transition-all" />
                </div>
                <div className="p-3 bg-[#F5E9DC]/60 rounded-xl border border-[#EFE7DD] text-[11px] text-[#6B7280] leading-relaxed">
                  Our team will review your request within 2–3 business days.
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowReturnModal(false)}
                          className="flex-1 h-11 rounded-2xl border border-[#EFE7DD] text-xs font-bold uppercase tracking-widest text-[#6B7280] hover:bg-[#F8F6F2] transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={returnSubmitting}
                          className="flex-1 h-11 rounded-2xl bg-[#D4AF37] text-white text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {returnSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                    Submit Return
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderDetail;
