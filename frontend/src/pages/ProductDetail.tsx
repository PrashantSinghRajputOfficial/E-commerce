import { Link, useParams, useNavigate } from "react-router-dom";
import { formatPrice } from "@/data/products";
import { useState, useEffect, useMemo, useRef } from "react";
import { Heart, Star, Truck, ShieldCheck, RefreshCw, Minus, Plus, Play, CheckCircle2, Gem, Loader2, AlertCircle, MessageSquare, X, Clock, Info } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "@/components/shop/ProductCard";
import { useProduct, useProducts, mapProduct } from "@/hooks/useProducts";
import { useReviews } from "@/hooks/useReviews";
import { toast } from "sonner";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: apiProduct, loading, error } = useProduct(id);
  const product = useMemo(() => apiProduct ? mapProduct(apiProduct) : null, [apiProduct]);

  const { user } = useApp();
  const { addToCart, toggleWishlist, isWished } = useShop();
  const { data: reviews, loading: reviewsLoading, createReview } = useReviews({ product: Number(id) });
  
  const { data: relatedData } = useProducts({ category: product?.category });
  const related = useMemo(() => relatedData.map(mapProduct).filter(p => String(p.id) !== String(id)).slice(0, 4), [relatedData, id]);

  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [activeMedia, setActiveMedia] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const reviewFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSize(product.sizes[0] || "2.4");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [id, product]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800";
  };

  const handleOpenReview = () => {
    if (!user) {
      toast.error("Please sign in to share your story.");
      navigate("/login");
      return;
    }
    setShowReviewForm(true);
    setTimeout(() => {
      reviewFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to share your story with the Maison.");
      return;
    }

    setSubmittingReview(true);
    try {
      console.log(`[ProductDetail] Submitting whisper for product ${id}...`);
      const res = await createReview({
        product: Number(id),
        rating: newReview.rating,
        comment: newReview.comment
      });
      
      if (res.success) {
        toast.success("Your story has been shared with the Maison");
        setShowReviewForm(false);
        setNewReview({ rating: 5, comment: "" });
      } else {
        toast.error(`Vault Rejection: ${res.error}`);
      }
    } catch (err: any) {
      console.error("[ProductDetail] Submission crash:", err);
      toast.error("A critical error occurred during synchronization.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleWish = async () => {
    if (product) {
      await toggleWishlist(product);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#FFF8F2] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (error || !product)
    return (
      <div className="container mx-auto px-6 py-32 text-center bg-[#FFF8F2] min-h-screen">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h1 className="font-display text-4xl mb-4 text-charcoal">Piece not found</h1>
        <Link to="/shop" className="text-gold font-bold underline">Back to Shop</Link>
      </div>
    );

  return (
    <div className="bg-[#FFF8F2] min-h-screen pb-20">
      <div className="container-luxury py-12">
        <nav className="text-[10px] font-bold uppercase tracking-[0.25em] text-charcoal/80 mb-10 flex items-center gap-2">
          <Link to="/" className="hover:text-gold transition-colors">Home</Link> 
          <span className="opacity-30">/</span>
          <Link to="/shop" className="hover:text-gold transition-colors">Shop</Link> 
          <span className="opacity-30">/</span>
          <span className="text-charcoal">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-12 xl:gap-20">
          {/* MEDIA GALLERY */}
          <div className="lg:col-span-7">
            <div className="relative aspect-square bg-white rounded-[3rem] overflow-hidden shadow-elegant group border border-[#EFE7DD]">
              <AnimatePresence mode="wait">
                {showVideo && product.video ? (
                  <motion.video
                    key="video"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    autoPlay muted loop playsInline
                    className="w-full h-full object-cover"
                  >
                    <source src={product.video} type="video/mp4" />
                  </motion.video>
                ) : (
                  <motion.img
                    key={activeMedia}
                    initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    src={product.gallery[activeMedia] || product.image}
                    alt={product.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover"
                  />
                )}
              </AnimatePresence>

              {product.video && (
                <button 
                  onClick={() => setShowVideo(!showVideo)}
                  className="absolute bottom-8 right-8 w-16 h-16 rounded-full bg-white/90 backdrop-blur shadow-2xl flex items-center justify-center hover:scale-110 transition-all z-10 border border-[#EFE7DD]"
                >
                  {showVideo ? <Gem className="w-6 h-6 text-gold" /> : <Play className="w-6 h-6 text-gold fill-current" />}
                </button>
              )}
              
              {product.badge && (
                <div className="absolute top-8 left-8 px-5 py-2 bg-charcoal text-white text-[10px] uppercase tracking-[0.2em] font-bold rounded-full shadow-lg">
                  {product.badge}
                </div>
              )}
            </div>

            <div className="grid grid-cols-5 gap-4 mt-8">
              {product.gallery.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => { setActiveMedia(i); setShowVideo(false); }} 
                  className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${!showVideo && activeMedia === i ? "border-gold scale-95 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <img src={img} alt="" onError={handleImageError} className="w-full h-full object-cover" />
                </button>
              ))}
              {product.video && (
                <button 
                  onClick={() => setShowVideo(true)}
                  className={`aspect-square rounded-2xl overflow-hidden border-2 bg-white flex flex-col items-center justify-center gap-1 transition-all ${showVideo ? "border-gold scale-95 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <Play className="w-5 h-5 text-gold" />
                  <span className="text-[9px] font-bold uppercase tracking-widest text-charcoal">Film</span>
                </button>
              )}
            </div>
          </div>

          {/* PRODUCT INFO */}
          <div className="lg:col-span-5 flex flex-col pt-4">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-gold">{product.category}</span>
              <span className="w-10 h-px bg-[#EFE7DD]" />
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                <span className="text-[12px] font-bold text-charcoal">{product.rating > 0 ? product.rating : "—"}</span>
                <span className="text-[10px] text-charcoal/70 font-bold uppercase tracking-widest">({reviews.filter(r => r.status === 'approved').length} whispers)</span>
              </div>
            </div>
            
            <h1 className="font-display text-4xl md:text-5xl xl:text-6xl text-charcoal mb-8 leading-[1.1]">{product.name}</h1>
            
            <div className="flex items-baseline gap-4 mb-10">
              <span className="text-4xl font-display font-medium text-charcoal">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <span className="text-2xl text-charcoal/60 line-through font-light">{formatPrice(product.oldPrice)}</span>
              )}
            </div>

            <p className="text-charcoal leading-relaxed mb-12 text-lg font-medium italic">"{product.description}"</p>

            <div className="space-y-10 mb-12">
              <div>
                <div className="flex justify-between items-end mb-5">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-charcoal">Select Size (inches)</p>
                  <button onClick={() => setShowSizeGuide(true)} className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold border-b-2 border-gold/20 pb-0.5 hover:border-gold transition-colors">Size Guide</button>
                </div>
                <div className="flex flex-wrap gap-4">
                  {product.sizes.map((s) => (
                    <button 
                      key={s} 
                      onClick={() => setSize(s)}
                      className={`w-14 h-14 rounded-2xl border-2 text-[13px] font-bold transition-all ${size === s ? "border-gold bg-gold text-white shadow-lg scale-110" : "border-[#EFE7DD] bg-white text-charcoal hover:border-gold/50"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-5">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-charcoal">Quantity</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${product.stock === 0 ? 'text-rose-500' : product.stock <= 5 ? 'text-amber-500' : 'text-emerald-600'}`}>
                    {product.stock === 0 ? 'Out of Stock' : `${product.stock} Available`}
                  </p>
                </div>
                <div className="inline-flex items-center rounded-2xl bg-white border-2 border-[#EFE7DD] p-1.5 shadow-sm">
                  <button disabled={qty <= 1 || product.stock === 0} onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 rounded-xl hover:bg-[#FFF8F2] transition-colors flex items-center justify-center text-charcoal/40 hover:text-charcoal disabled:opacity-30"><Minus className="w-4 h-4" /></button>
                  <span className="w-14 text-center font-bold text-charcoal">{product.stock === 0 ? 0 : qty}</span>
                  <button disabled={qty >= product.stock || product.stock === 0} onClick={() => setQty(Math.min(product.stock, qty + 1))} className="w-10 h-10 rounded-xl hover:bg-[#FFF8F2] transition-colors flex items-center justify-center text-charcoal/40 hover:text-charcoal disabled:opacity-30"><Plus className="w-4 h-4" /></button>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mb-14">
              <button 
                disabled={product.stock === 0}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addToCart(product, size, qty);
                }} 
                className="flex-1 h-16 bg-charcoal text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-gold transition-all duration-500 shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {product.stock === 0 ? "Out of Stock" : "Add to Maison Bag"}
              </button>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleToggleWish();
                }} 
                className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center transition-all ${isWished(product.id) ? "border-rose bg-rose text-white shadow-lg scale-105" : "border-[#EFE7DD] bg-white text-charcoal/20 hover:text-rose hover:border-rose/30"}`}
              >
                <Heart className={`w-6 h-6 ${isWished(product.id) ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="space-y-6 pt-10 border-t border-[#EFE7DD]">
              {[
                { icon: Truck, t: "Complimentary Boutique Shipping", d: "Arrives in 3-5 business days in our signature gift box." },
                { icon: ShieldCheck, t: "The Vrindā Lifetime Promise", d: "Complimentary annual polishing and stone inspection." },
              ].map(({ icon: I, t, d }) => (
                <div key={t} className="flex gap-5">
                  <div className="w-10 h-10 rounded-2xl bg-white border border-[#EFE7DD] flex items-center justify-center shrink-0 text-gold shadow-sm"><I className="w-5 h-5" /></div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.15em] text-charcoal">{t}</p>
                    <p className="text-xs text-charcoal/50 mt-1 leading-relaxed font-medium">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <section className="mt-40 pt-24 border-t border-[#EFE7DD]">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 mb-20">
            <div className="text-center md:text-left">
              <h2 className="font-display text-5xl md:text-6xl text-charcoal mb-4">Collector's Voice</h2>
              <p className="text-charcoal/50 font-medium text-lg max-w-md">Verified reviews from our global community of jewelry connoisseurs.</p>
            </div>
            <div className="bg-white p-8 rounded-[2.5rem] border border-[#EFE7DD] shadow-elegant text-center min-w-[240px]">
              <div className="text-6xl font-display font-medium text-charcoal mb-2">{product.rating > 0 ? product.rating : "—"}</div>
              <div className="flex justify-center gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className={`w-5 h-5 ${i <= Math.round(product.rating) ? "fill-gold text-gold" : "text-border"}`} />)}
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">Based on {reviews.filter(r => r.status === 'approved').length} Whispers</p>
            </div>
          </div>

          <div className="mb-20 text-center" ref={reviewFormRef}>
             {!showReviewForm ? (
               <button 
                onClick={handleOpenReview}
                className="h-14 px-10 rounded-2xl border-2 border-gold text-gold text-[11px] font-black uppercase tracking-[0.3em] hover:bg-gold hover:text-white transition-all shadow-gold"
               >
                 Share Your Maison Story
               </button>
             ) : (
               <motion.form 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                onSubmit={handleReviewSubmit}
                className="max-w-2xl mx-auto bg-white p-10 rounded-[2.5rem] border border-border shadow-luxe space-y-8 text-left"
               >
                  <div className="flex justify-between items-center">
                    <h3 className="font-display text-2xl">Refine Your Whispers</h3>
                    <button type="button" onClick={() => setShowReviewForm(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Artisanal Rating</p>
                    <div className="flex gap-2">
                       {[1,2,3,4,5].map(i => (
                         <button 
                          key={i} type="button" 
                          onClick={() => setNewReview({...newReview, rating: i})}
                          className="hover:scale-110 transition-transform"
                         >
                           <Star className={`w-8 h-8 ${i <= newReview.rating ? "fill-gold text-gold" : "text-border"}`} />
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Narrative</p>
                    <textarea 
                      required
                      value={newReview.comment}
                      onChange={e => setNewReview({...newReview, comment: e.target.value})}
                      className="w-full h-32 px-6 py-4 rounded-2xl bg-muted/20 border border-transparent focus:border-gold/30 focus:bg-white transition-all outline-none text-sm font-medium resize-none"
                      placeholder="Share the soul of your experience with this piece..."
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={submittingReview}
                    className="w-full h-14 bg-charcoal text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-xl hover:bg-gold transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {submittingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                    Share Story
                  </button>
               </motion.form>
             )}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviewsLoading ? (
               Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-[3rem]" />)
            ) : reviews.length === 0 ? (
               <button 
                onClick={handleOpenReview}
                className="col-span-full text-center py-20 bg-white/50 border border-dashed border-border rounded-[3rem] hover:bg-white hover:border-gold/30 transition-all group"
               >
                  <p className="text-muted-foreground italic font-medium group-hover:text-gold transition-colors">No whispers have been shared for this piece yet. Be the first to tell its story.</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gold mt-4 opacity-0 group-hover:opacity-100 transition-opacity">Share Your Story</p>
               </button>
            ) : (
              reviews.map((rev) => (
                <motion.div 
                  key={rev.id} 
                  whileHover={{ y: -8 }}
                  className="bg-white p-10 rounded-[3rem] border border-[#EFE7DD] shadow-sm relative overflow-hidden group hover:shadow-elegant transition-all duration-500"
                >
                  <div className="flex gap-0.5 mb-8">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < rev.rating ? "fill-gold text-gold" : "text-[#EFE7DD]"}`} />
                    ))}
                  </div>
                  <p className="text-lg leading-relaxed mb-10 font-medium italic text-charcoal/80 group-hover:text-charcoal transition-colors">"{rev.comment}"</p>
                  <div className="flex items-center justify-between pt-6 border-t border-[#FFF8F2]">
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.25em] text-charcoal">{rev.user_full_name || rev.username || "Maison Patron"}</p>
                      <p className="text-[10px] text-charcoal/30 mt-1 font-bold uppercase tracking-widest">{new Date(rev.created_at).toLocaleDateString()}</p>
                    </div>
                    {rev.status?.toLowerCase() === "approved" ? (
                      <div className="flex items-center gap-2 text-gold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Verified</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-amber-500/60">
                        <Clock className="w-4 h-4" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Pending</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
          
          <div className="text-center mt-20">
            <button className="text-[11px] font-black uppercase tracking-[0.4em] text-gold border-b-2 border-gold/30 pb-3 hover:border-gold hover:text-charcoal transition-all">Load More Whispers</button>
          </div>
        </section>

        {/* SIMILAR PRODUCTS */}
        {related.length > 0 && (
          <section className="mt-40">
            <div className="text-center mb-20">
              <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gold mb-4">Curated Pairings</p>
              <h2 className="font-display text-5xl md:text-7xl text-charcoal">You May Also Love</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      <AnimatePresence>
        {showSizeGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[3rem] w-full max-w-2xl shadow-2xl border border-[#EFE7DD] overflow-hidden"
            >
              <div className="flex items-center justify-between p-8 border-b border-[#F8F6F2]">
                <div>
                  <h2 className="font-display text-3xl text-charcoal">Size Guide</h2>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold mt-1">Bangle Measurement Matrix</p>
                </div>
                <button onClick={() => setShowSizeGuide(false)} className="w-12 h-12 rounded-full bg-[#FFF8F2] flex items-center justify-center hover:bg-gold hover:text-white transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-8">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/40 border-b border-[#EFE7DD]">
                        <th className="pb-4">Size (Inches)</th>
                        <th className="pb-4">Diameter (mm)</th>
                        <th className="pb-4">Circumference (mm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8F6F2]">
                      {[
                        { s: '2.2', d: '54.0', c: '169.6' },
                        { s: '2.4', d: '57.2', c: '179.6' },
                        { s: '2.6', d: '60.3', c: '189.5' },
                        { s: '2.8', d: '63.5', c: '199.4' },
                        { s: '2.10', d: '66.7', c: '209.3' },
                      ].map((row) => (
                        <tr key={row.s} className="group">
                          <td className="py-4 text-sm font-black text-charcoal group-hover:text-gold transition-colors">{row.s}</td>
                          <td className="py-4 text-sm font-medium text-charcoal/60">{row.d}</td>
                          <td className="py-4 text-sm font-medium text-charcoal/60">{row.c}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8 p-6 bg-[#FFF8F2] rounded-2xl border border-[#EFE7DD]">
                  <p className="text-[11px] font-black uppercase tracking-widest text-charcoal mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4 text-gold" /> How to measure?
                  </p>
                  <p className="text-xs text-charcoal/60 leading-relaxed font-medium">
                    Measure the inner diameter of a bangle you already own, or wrap a string around your knuckles (with your thumb tucked in) and measure the length.
                  </p>
                </div>
              </div>

              <div className="p-8 bg-[#F8F6F2]/50 border-t border-[#EFE7DD] flex justify-center">
                <button 
                  onClick={() => setShowSizeGuide(false)}
                  className="bg-charcoal text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-gold transition-all"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetail;
