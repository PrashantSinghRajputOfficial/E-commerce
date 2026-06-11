import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Star, Truck, ShieldCheck, RefreshCw, Gem, Sparkles, Award, Loader2, Check } from "lucide-react";
import { formatPrice } from "@/data/products";
import ProductCard from "@/components/shop/ProductCard";
import QuickView from "@/components/shop/QuickView";
import { useState, useEffect } from "react";
import type { Product } from "@/data/products";
import { useProducts, mapProduct, useCategories } from "@/hooks/useProducts";
import { useApp } from "@/context/AppContext";
import { useReviews } from "@/hooks/useReviews";
import { toast } from "sonner";

const W = { maxWidth: 1280, margin: "0 auto", padding: "0 24px" } as const;
const GOLD = "#D4AF37";
const ROSE = "#B76E79";
const DARK = "#1A1A1A";
const CREAM = "#FFF8F2";
const BORDER = "#EFE7DD";

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Index() {
  const [quick, setQuick] = useState<Product | null>(null);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribing(true);
    await new Promise(r => setTimeout(r, 1200));
    console.log("[Newsletter Home] Subscribed:", email);
    toast.success("Maison Invitation Accepted", { description: "You are now part of our inner circle." });
    setSubscribed(true);
    setEmail("");
    setSubscribing(false);
  };
  const { isInitialized } = useApp();
  
  // High priority data
  const { data: catData, loading: catLoading } = useCategories(isInitialized);
  const { data: featuredData, loading: featLoading } = useProducts({ is_featured: true }, isInitialized);
  
  // Defer trending products to secondary load
  const [showTrending, setShowTrending] = useState(false);
  const { data: trendingData, loading: trendLoading } = useProducts(undefined, showTrending);

  useEffect(() => {
    if (isInitialized) {
      // Small delay to let the initial frame render smoothly
      const t = setTimeout(() => setShowTrending(true), 200);
      return () => clearTimeout(t);
    }
  }, [isInitialized]);

  const featured = (featuredData || []).map(mapProduct);
  const trending = (trendingData || []).map(mapProduct).slice(0, 8);
  const collections = (catData || []).slice(0, 5);

  const heroImage = trending[0]?.image || featured[0]?.image || "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800";
  const accentImage = featured[0]?.image || trending[0]?.image || "https://images.unsplash.com/photo-1515562141207-7a88fb7ce33e?auto=format&fit=crop&q=80&w=800";

  return (
    <div style={{ fontFamily: "'Satoshi', sans-serif", background: CREAM, overflowX: "hidden", color: DARK }}>

      {/* ══ 1. HERO ══════════════════════════════════════════════════════ */}
      <section className="bg-[#FFF8F2] min-h-[92vh] flex items-center relative overflow-hidden">
        {/* Simplified Background */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.05, pointerEvents: "none" }}>
           <div style={{ position: "absolute", top: "10%", right: "10%", width: "400px", height: "400px", borderRadius: "50%", border: "1px solid rgba(212,175,55,0.2)" }} />
        </div>

        <div className="max-w-[1400px] mx-auto w-full relative z-10 px-6 py-12 md:py-20 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-[60px] items-center text-center lg:text-left">

            {/* LEFT — Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="order-2 lg:order-1"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-3 mb-6"
              >
                <span className="w-10 h-px bg-[#D4AF37]" />
                <span className="text-[10px] md:text-[11px] font-black tracking-[0.4em] uppercase text-[#D4AF37]">
                  Established 1924
                </span>
                <span className="w-10 h-px bg-[#D4AF37] lg:hidden" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.7 }}
                className="font-display text-[44px] sm:text-5xl md:text-6xl lg:text-[82px] font-semibold text-[#1A1A1A] leading-[1.05] mb-7 tracking-[-0.03em]"
              >
                Heirlooms for the<br />
                Modern <em className="italic text-[#D4AF37]">Soul.</em>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="text-base md:text-lg text-[#4B5563] leading-[1.8] mb-10 max-w-[520px] mx-auto lg:mx-0 font-medium"
              >
                Discover a curated collection of hand-forged jewelry that bridges the gap between ancient heritage and contemporary elegance.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start"
              >
                <Link to="/shop"
                  className="inline-flex items-center justify-center gap-3 px-8 md:px-11 py-4 md:py-[18px] rounded-full bg-[#1A1A1A] text-white text-xs md:text-[13px] font-bold no-underline tracking-[0.15em] uppercase shadow-[0_10px_20px_rgba(0,0,0,0.1)] transition-all duration-300 hover:bg-[#D4AF37] hover:-translate-y-1"
                >
                  Shop Collection <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                </Link>

                <Link to="/shop?category=Bridal"
                  className="inline-flex items-center justify-center gap-3 px-8 md:px-11 py-4 md:py-[18px] rounded-full bg-white text-[#1A1A1A] border-[1.5px] border-[#EFE7DD] text-xs md:text-[13px] font-bold no-underline tracking-[0.15em] uppercase transition-all duration-300 hover:border-[#D4AF37] hover:text-[#D4AF37] hover:-translate-y-1"
                >
                  The Bridal Edit
                </Link>
              </motion.div>
            </motion.div>

            {/* RIGHT — Hero Image Editorial */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative p-2 sm:p-5 order-1 lg:order-2 max-w-[400px] lg:max-w-none mx-auto mb-10 lg:mb-0"
            >
              {/* Main Image Frame */}
              <div className="relative rounded-[300px_300px_40px_40px] overflow-hidden aspect-[0.85] shadow-[0_50px_120px_rgba(0,0,0,0.12)] border border-[rgba(212,175,55,0.15)] bg-white">
                <img
                  src={heroImage}
                  alt="Luxury Jewelry Editorial"
                  className="w-full h-full object-cover"
                />

              </div>

              {/* Floating Accent Image */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="absolute bottom-[5%] -right-[5%] lg:-right-[10%] w-[50%] aspect-square rounded-full border-8 lg:border-[12px] border-white overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.15)] z-[3]"
              >
                <img
                  src={accentImage}
                  alt="Jewelry Detail"
                  className="w-full h-full object-cover"
                />
              </motion.div>

              {/* Floating Quality Tag */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="absolute top-[15%] lg:top-[20%] -left-[5%] lg:-left-[8%] bg-white px-5 lg:px-8 py-4 lg:py-5 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.08)] z-[4] border border-[#EFE7DD] text-center"
              >
                <div className="flex flex-col items-center gap-1.5">
                  <Star className="w-4 h-4 lg:w-5 lg:h-5 fill-[#D4AF37] text-[#D4AF37]" />
                  <span className="text-[8px] lg:text-[10px] font-extrabold text-[#1A1A1A] uppercase tracking-[0.2em]">Pure 22K Gold</span>
                  <span className="text-xs lg:text-sm font-display font-semibold text-[#D4AF37]">BIS Hallmarked</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ 2. TRUST STRIP ═══════════════════════════════════════════════ */}
      <section className="bg-white border-y border-[#EFE7DD]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFE7DD]">
            {[
              { icon: Gem, title: "BIS Hallmarked", sub: "Certified purity guaranteed" },
              { icon: Truck, title: "Insured Shipping", sub: "Complimentary for orders above ₹5K" },
              { icon: Award, title: "Lifetime Care", sub: "Complimentary polish & repair" },
              { icon: ShieldCheck, title: "Secure Payment", sub: "Fully encrypted transactions" },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-4 py-8 lg:px-6 xl:px-8">
                <div className="w-10 h-10 lg:w-11 lg:h-11 shrink-0 rounded-xl bg-[#FFF8F2] flex items-center justify-center text-[#D4AF37]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs lg:text-[13px] font-bold text-[#1A1A1A] m-0 uppercase tracking-wide">{title}</h4>
                  <p className="text-[10px] lg:text-[11px] text-[#6B7280] m-0 mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 3. CATEGORIES ════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-[#FFF8F2]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeIn()} className="text-center mb-12 lg:mb-[60px]">
            <span className="text-[10px] lg:text-[11px] font-bold text-[#D4AF37] uppercase tracking-[0.4em] block mb-3">The Collections</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-medium text-[#1A1A1A]">Shop by Category</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-6">
            {catLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rounded-3xl aspect-[3/4] bg-muted/40 animate-pulse" />
              ))
            ) : collections.map((c, i) => (
              <motion.div key={c.id} {...fadeIn(i * 0.1)}>
                <Link to={`/shop?category=${c.name}`} className="block text-decoration-none group">
                  <div className="relative rounded-3xl overflow-hidden aspect-[3/4] bg-white mb-4 border border-[#EFE7DD]">
                    <img src={c.image || "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800"} alt={c.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <h3 className="font-display text-xl lg:text-2xl text-white m-0">{c.name}</h3>
                      <p className="text-[9px] lg:text-[11px] text-white/80 mt-1.5 uppercase tracking-widest">{c.product_count} Masterpieces</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 4. FEATURED PRODUCTS ═════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeIn()} className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12 lg:mb-[50px]">
            <div>
              <span className="text-[10px] lg:text-[11px] font-bold text-[#B76E79] uppercase tracking-[0.4em] block mb-3">Handpicked</span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-medium text-[#1A1A1A]">Featured Collection</h2>
            </div>
            <Link to="/shop" className="text-xs lg:text-[13px] font-bold text-[#1A1A1A] no-underline uppercase tracking-widest border-b-2 border-[#D4AF37] pb-1.5 hover:text-[#D4AF37] transition-colors">
              View All
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
            {featLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-muted/30 animate-pulse rounded-3xl" />
              ))
            ) : featured.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onQuickView={setQuick} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ 5. EDITORIAL SPLIT ═══════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-[#FFF8F2]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[60px] items-center">
            <motion.div {...fadeIn()} className="rounded-[2.5rem] overflow-hidden aspect-square border-8 lg:border-[12px] border-white shadow-[0_20px_60px_rgba(0,0,0,0.05)] bg-muted">
              {trending[0] && (
                <img src={trending[0].image} alt="Craftsmanship" className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000" />
              )}
            </motion.div>
            <motion.div {...fadeIn(0.12)} className="text-center lg:text-left">
              <span className="text-[10px] lg:text-[11px] font-bold text-[#B76E79] uppercase tracking-[0.4em] block mb-4">The Atelier</span>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#1A1A1A] leading-[1.1] mb-6">
                Legacy in every<br /> single <em className="text-[#D4AF37] not-italic lg:italic">detail.</em>
              </h2>
              <p className="text-sm lg:text-base text-[#6B7280] leading-[1.8] mb-8 lg:mb-10 max-w-xl mx-auto lg:mx-0">
                From the lanes of old Jaipur to our modern ateliers, our craftsmen still set every stone by hand. We create pieces designed to be passed down through generations.
              </p>
              <div className="flex justify-center lg:justify-start gap-8 lg:gap-10 mb-10 lg:mb-10">
                {[{ n: "100+", l: "Artisans" }, { n: "50K+", l: "Pieces" }, { n: "100%", l: "Hallmarked" }].map(({ n, l }) => (
                  <div key={l}>
                    <p className="font-display text-2xl lg:text-[32px] font-semibold text-[#1A1A1A] m-0">{n}</p>
                    <p className="text-[9px] lg:text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest mt-1 lg:mt-2">{l}</p>
                  </div>
                ))}
              </div>
              <Link to="/shop" className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#1A1A1A] text-white text-xs lg:text-[13px] font-semibold no-underline uppercase tracking-widest transition-all duration-300 hover:bg-[#D4AF37]">
                Explore Our World <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ 6. ALL PRODUCTS GRID ═════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeIn()} className="text-center mb-12 lg:mb-[60px]">
            <span className="text-[10px] lg:text-[11px] font-bold text-[#D4AF37] uppercase tracking-[0.4em] block mb-3">Our Collection</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-medium text-[#1A1A1A]">Trending This Season</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10 lg:gap-8">
            {trendLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-muted/20 animate-pulse rounded-3xl" />
              ))
            ) : trending.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onQuickView={setQuick} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ 8. WHY CHOOSE US ═════════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-[#FFF8F2]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeIn()} className="text-center mb-12 lg:mb-[60px]">
            <span className="text-[10px] lg:text-[11px] font-bold text-[#B76E79] uppercase tracking-[0.4em] block mb-3">The Promise</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-medium text-[#1A1A1A]">Why Vrindā?</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Award, title: "Hallmarked Purity", desc: "Every single piece is BIS hallmarked, ensuring the highest standards of precious metal purity." },
              { icon: Sparkles, title: "Master Craftsmanship", desc: "Hand-crafted by artisans whose families have been in the trade for over five generations." },
              { icon: ShieldCheck, title: "Lifetime Polish", desc: "Complimentary polish & repair services for life on every heirloom piece purchased." },
              { icon: Gem, title: "Ethically Sourcing", desc: "All our gemstones and metals are ethically and responsibly sourced from certified partners." },
            ].map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} {...fadeIn(i * 0.08)}
                className="bg-white rounded-3xl p-8 lg:p-10 border border-[#EFE7DD] shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF8F2] flex items-center justify-center mb-6 text-[#D4AF37]">
                  <Icon className="w-6 h-6 lg:w-7 lg:h-7" />
                </div>
                <h3 className="font-display text-xl lg:text-2xl font-semibold text-[#1A1A1A] mb-3 lg:mb-4">{title}</h3>
                <p className="text-sm text-[#6B7280] leading-[1.7]">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 9. TESTIMONIALS ══════════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeIn()} className="text-center mb-12 lg:mb-[60px]">
            <span className="text-[10px] lg:text-[11px] font-bold text-[#D4AF37] uppercase tracking-[0.4em] block mb-3">Testimonials</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-medium text-white">What Our Customers Say</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Priya Sharma", city: "Mumbai", text: "The craftsmanship is beyond words. I wore my Vrindā bangles for my wedding and got countless compliments.", rating: 5 },
              { name: "Anjali Mehta", city: "Delhi", text: "Absolutely stunning quality. The packaging itself felt like a luxury experience. Will definitely order again.", rating: 5 },
              { name: "Riya Kapoor", city: "Jaipur", text: "Light enough to wear daily but looks so premium. My go-to gift for every occasion now.", rating: 5 },
              { name: "Sneha Reddy", city: "Bangalore", text: "The gold finish is so authentic. It's hard to find such intricate work at this price point. Exceptional!", rating: 5 },
            ].map((r, i) => (
              <motion.div key={r.name} {...fadeIn(i * 0.1)}
                className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-colors">
                <div className="flex gap-1 mb-5">
                  {Array.from({ length: r.rating }).map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />)}
                </div>
                <p className="text-sm lg:text-[15px] text-white/80 leading-[1.8] mb-6 italic">"{r.text}"</p>
                <div>
                  <p className="text-[13px] lg:text-sm font-semibold text-white m-0">{r.name}</p>
                  <p className="text-[9px] lg:text-[11px] text-[#D4AF37] font-bold uppercase tracking-widest mt-1">{r.city}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 10. NEWSLETTER ═══════════════════════════════════════════════ */}
      <section className="py-20 lg:py-[100px] bg-white">
        <div className="max-w-[640px] mx-auto px-6 text-center">
          <motion.div {...fadeIn()}>
            <span className="text-[10px] lg:text-[11px] font-bold text-[#D4AF37] uppercase tracking-[0.4em] block mb-4">The Inner Circle</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#1A1A1A] mb-4">Join the Maison</h2>
            <p className="text-sm lg:text-[15px] text-[#6B7280] leading-[1.8] mb-10">Subscribe to receive private invitations to new collection launches and exclusive atelier updates.</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-[480px] mx-auto">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={subscribed ? "THANK YOU FOR JOINING" : "ENTER YOUR EMAIL ADDRESS"}
                disabled={subscribed || subscribing}
                className="flex-1 h-14 px-5 rounded-xl border border-[#EFE7DD] bg-[#FFF8F2] text-[11px] lg:text-xs font-semibold outline-none text-[#1A1A1A] tracking-widest disabled:opacity-50 transition-all uppercase"
                 />
              <button 
                type="submit"
                disabled={subscribed || subscribing || !email}
                className="h-14 px-8 rounded-xl bg-[#D4AF37] text-[#1A1A1A] border-none text-[11px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#1A1A1A] hover:text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {subscribing ? <Loader2 className="w-4 h-4 animate-spin" /> : subscribed ? <Check className="w-4 h-4" /> : "Join Now"}
              </button>
            </form>
            {!subscribed && <p className="text-xs text-[#9CA3AF] mt-4 italic">Expect artisanal reveals and rare opportunities.</p>}
          </motion.div>
        </div>
      </section>

      <QuickView product={quick} onClose={() => setQuick(null)} />
    </div>
  );
}
