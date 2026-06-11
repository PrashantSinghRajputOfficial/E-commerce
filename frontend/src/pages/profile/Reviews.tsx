import { Star, MessageSquare, Image as ImageIcon, ChevronRight, ShoppingBag, Loader2 } from "lucide-react";
import { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { reviewsApi } from "@/lib/api";

const Reviews = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewsApi.my()
      .then(({ data }) => setReviews(Array.isArray(data) ? data : (data?.results ?? [])))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg = total > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / total).toFixed(1) : "0.0";
    return { total, avg };
  }, [reviews]);

  if (loading) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse">Syncing Whispers...</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">My Reviews</h1>
          <p className="text-[#6B7280] text-sm mt-1">Share your experience with the Maison community.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#EFE7DD] text-xs font-bold text-[#D4AF37] uppercase tracking-widest shadow-soft">
          <Star className="w-4 h-4 fill-[#D4AF37]" /> Average {stats.avg}
        </div>
      </div>

      <div className="space-y-6">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <motion.div 
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-[#EFE7DD] p-8 shadow-soft group hover:border-[#D4AF37]/30 transition-all"
            >
              <div className="flex flex-col md:flex-row gap-8">
                {/* Product Info */}
                <div className="w-full md:w-48 shrink-0">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-[#F8F6F2] mb-3">
                    <img 
                      src={review.product_image || "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800"} 
                      alt={review.product_name} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Artisanal</p>
                  <h4 className="font-semibold text-[#1F2937] text-sm line-clamp-2 mt-1">{review.product_name || "Masterpiece"}</h4>
                  <Link to={`/product/${review.product}`} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mt-3 hover:text-[#D4AF37] transition-colors">
                    View Product <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Review Content */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star 
                          key={s} 
                          className={`w-4 h-4 ${s <= review.rating ? "text-[#D4AF37] fill-[#D4AF37]" : "text-[#EFE7DD] fill-[#EFE7DD]"}`} 
                        />
                      ))}
                      <span className="text-xs font-bold text-[#1F2937] ml-2">{review.rating}.0</span>
                    </div>
                    <span className="text-[10px] text-[#6B7280] font-medium">{new Date(review.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>

                  <p className="text-[#1F2937] text-sm leading-relaxed mb-6 italic">"{review.comment}"</p>

                  <div className="flex items-center justify-between pt-6 border-t border-[#EFE7DD]">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${review.status === 'approved' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{review.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="bg-white p-20 rounded-3xl border border-[#EFE7DD] text-center shadow-soft">
            <div className="w-20 h-20 bg-[#F8F6F2] rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-[#6B7280]" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#1F2937]">No reviews yet</h3>
            <p className="text-[#6B7280] mt-2 max-w-xs mx-auto leading-relaxed">
              You haven't shared any reviews yet. Tell us about your recent purchases!
            </p>
            <Link to="/profile/orders" className="inline-block mt-8 bg-[#D4AF37] text-white px-8 py-3 rounded-xl text-sm font-bold shadow-gold hover:opacity-90 transition-all">
              Go to My Orders
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reviews;
