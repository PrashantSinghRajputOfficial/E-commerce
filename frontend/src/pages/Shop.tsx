import { useMemo, useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import ProductCard from "@/components/shop/ProductCard";
import ProductSkeleton from "@/components/shop/ProductSkeleton";
import QuickView from "@/components/shop/QuickView";
import { Search, SlidersHorizontal, X, ChevronDown, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useProducts, mapProduct, useCategories } from "@/hooks/useProducts";
import type { Product } from "@/data/products";

const categoryContent: Record<string, { title: string; subtitle: string }> = {
  Bridal: { title: "The Bridal Atelier", subtitle: "Exquisite kundan and meenakari masterpieces for your most precious moments." },
  Traditional: { title: "Heritage Collection", subtitle: "Timeless designs that carry the echoes of our shared history." },
  Heritage: { title: "Heritage Collection", subtitle: "Timeless designs that carry the echoes of our shared history." },
  "Daily Wear": { title: "Everyday Luxury", subtitle: "Sophisticated, lightweight pieces made to accompany you every single day." },
  Everyday: { title: "Everyday Luxury", subtitle: "Sophisticated, lightweight pieces made to accompany you every single day." },
  Gold: { title: "Solid Gold", subtitle: "Pure 22K and 18K gold artistry, crafted with uncompromising precision." },
  "Solid Gold": { title: "Solid Gold", subtitle: "Pure 22K and 18K gold artistry, crafted with uncompromising precision." },
  Artificial: { title: "Fashion Boutique", subtitle: "Playful glamour and artisanal designs for every celebration." },
};

const sectionContent: Record<string, { title: string; subtitle: string }> = {
  heritage: { title: "Heritage Collection", subtitle: "Timeless designs that carry the echoes of our shared history." },
  everyday: { title: "Everyday Luxury", subtitle: "Sophisticated, lightweight pieces made to accompany you every single day." },
  bridal: { title: "The Bridal Atelier", subtitle: "Exquisite kundan and meenakari masterpieces for your most precious moments." },
  "solid-gold": { title: "Solid Gold", subtitle: "Pure 22K and 18K gold artistry, crafted with uncompromising precision." },
};

const Shop = () => {
  const [params, setParams] = useSearchParams();
  
  // Initial states from URL
  const initialCat = params.get("category") || "";
  const initialQ = params.get("q") || "";
  const initialSort = params.get("sort") || "featured";

  const [activeCat, setActiveCat] = useState<string>(initialCat);
  const [colors, setColors] = useState<string[]>([]);
  const [materials, setMaterials] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sort, setSort] = useState(initialSort);
  const [q, setQ] = useState(initialQ);
  const [quick, setQuick] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Fetch Categories for Sidebar
  const { data: catData, loading: catLoading } = useCategories();
  
  // Fetch Products based on current filters
  const apiParams = useMemo(() => {
    const p: any = { search: q };
    if (activeCat) {
      p.category__name = activeCat;
    }
    // Section filter (heritage / everyday / bridal / solid-gold)
    const section = params.get("section");
    if (section && section !== "all") {
      p.display_section = section;
    }
    if (sort === "low") p.ordering = "price";
    if (sort === "high") p.ordering = "-price";
    if (sort === "newest") p.ordering = "-id";
    if (sort === "rating") p.ordering = "-rating";
    return p;
  }, [activeCat, q, sort, params]);

  const { data: productsData, loading, error, refresh } = useProducts(apiParams);

  const products = useMemo(() => productsData.map(mapProduct), [productsData]);

  // Derived filters from fetched products
  const ALL_CATS = catData.map(c => c.name);
  const COLORS = Array.from(new Set(products.map(p => p.color))).filter(Boolean).sort();
  const MATERIALS = Array.from(new Set(products.map(p => p.material))).filter(Boolean).sort();

  // Sync state to URL
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (activeCat) next.set("category", activeCat); else next.delete("category");
    if (q) next.set("q", q); else next.delete("q");
    if (sort !== "featured") next.set("sort", sort); else next.delete("sort");
    
    if (next.toString() !== params.toString()) {
      setParams(next, { replace: true });
    }
  }, [activeCat, q, sort]);

  // Sync URL to state
  useEffect(() => {
    const urlCat = params.get("category") || "";
    const urlQ = params.get("q") || "";
    const urlSort = params.get("sort") || "featured";

    if (urlCat !== activeCat) setActiveCat(urlCat);
    if (urlQ !== q) setQ(urlQ);
    if (urlSort !== sort) setSort(urlSort);
  }, [params]);

  // Scroll to top on filter change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeCat, q, colors, materials, maxPrice, sort]);

  const toggle = <T,>(arr: T[], v: T, set: (a: T[]) => void) => {
    const next = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
    set(next);
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
       if (colors.length > 0 && !colors.includes(p.color)) return false;
       if (materials.length > 0 && !materials.includes(p.material)) return false;
       if (p.price > maxPrice) return false;
       return true;
    });
  }, [products, colors, materials, maxPrice]);

  const headerInfo = useMemo(() => {
    const section = params.get("section");
    if (section && sectionContent[section]) return sectionContent[section];
    if (activeCat && categoryContent[activeCat]) return categoryContent[activeCat];
    if (activeCat) return { title: activeCat, subtitle: "A curated collection of artisanal masterpieces." };
    return { title: "All Collections", subtitle: "A curated universe of heirloom and modern bangles, made to last lifetimes." };
  }, [activeCat, params]);

  const FilterPanel = (
    <div className="space-y-8">
      {/* Category */}
      <div className="bg-white/50 p-6 rounded-2xl border border-border/40 shadow-sm">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal mb-5 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-gold"></span> Collections
        </h4>
        <div className="space-y-3">
          {ALL_CATS.map((c) => (
            <button 
              key={c} 
              onClick={() => setActiveCat(activeCat === c ? "" : c)}
              className={cn(
                "w-full flex items-center justify-between text-left transition-all group",
                activeCat === c ? "text-charcoal" : "text-charcoal hover:text-gold"
              )}
            >
              <span className={cn(
                "text-[13px] font-medium tracking-wide",
                activeCat === c && "text-gold font-semibold"
              )}>
                {c}
              </span>
              <div className={cn(
                "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                activeCat === c ? "bg-gold border-gold" : "border-border group-hover:border-gold/50"
              )}>
                {activeCat === c && <Check className="w-2.5 h-2.5 text-white" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="bg-white/50 p-6 rounded-2xl border border-border/40 shadow-sm">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal mb-5 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-gold"></span> Price range
        </h4>
        <div className="px-1 space-y-6">
          <div className="relative h-6 flex items-center">
            {/* Custom Track */}
            <div className="absolute w-full h-1 bg-muted rounded-full overflow-hidden">
              <div 
                className="absolute h-full bg-gold transition-all" 
                style={{ width: `${(maxPrice / 55000) * 100}%` }}
              />
            </div>
            {/* Input Range */}
            <input 
              type="range" min={1000} max={55000} step={1000} 
              value={maxPrice} 
              onChange={(e) => setMaxPrice(+e.target.value)} 
              className="absolute w-full appearance-none bg-transparent cursor-pointer z-10 
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white 
                         [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-gold 
                         [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:transition-transform
                         [&::-webkit-slider-thumb]:hover:scale-125 [&::-moz-range-thumb]:w-5 
                         [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-gold
                         [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:rounded-full" 
            />
          </div>
          
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 bg-white border border-border/40 rounded-xl p-3 shadow-xs">
              <p className="text-[8px] font-bold uppercase text-charcoal/40 mb-1">Minimum</p>
              <p className="text-[13px] font-bold text-charcoal">₹1,000</p>
            </div>
            <div className="h-px w-3 bg-border/40" />
            <div className="flex-1 bg-white border border-border/40 rounded-xl p-3 shadow-xs">
              <p className="text-[8px] font-bold uppercase text-charcoal/40 mb-1">Maximum</p>
              <p className="text-[13px] font-bold text-charcoal">₹{maxPrice.toLocaleString("en-IN")}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {[10000, 25000, 50000].map((val) => (
              <button 
                key={val}
                onClick={() => setMaxPrice(val)}
                className={cn(
                  "text-[9px] px-3 py-1.5 rounded-lg border transition-all font-bold tracking-widest uppercase",
                  maxPrice === val 
                    ? "bg-gold border-gold text-white" 
                    : "bg-white border-border/40 text-charcoal/60 hover:border-gold/40 hover:text-gold"
                )}
              >
                Under ₹{val / 1000}k
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Color */}
      <div className="bg-white/50 p-6 rounded-2xl border border-border/40 shadow-sm">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal mb-5 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-gold"></span> Color Palette
        </h4>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button 
              key={c} onClick={() => toggle(colors, c, setColors)}
              className={cn(
                "text-[10px] px-4 py-2 rounded-full border transition-all uppercase tracking-widest font-bold",
                colors.includes(c) 
                  ? "border-gold bg-gold text-white shadow-md scale-105" 
                  : "border-border text-charcoal hover:border-gold hover:text-gold bg-white"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div className="bg-white/50 p-6 rounded-2xl border border-border/40 shadow-sm">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal mb-5 flex items-center gap-2">
          <span className="w-4 h-[1px] bg-gold"></span> Material
        </h4>
        <div className="space-y-2">
          {MATERIALS.map((m) => (
            <label key={m} className="flex items-center group cursor-pointer py-1">
              <input 
                type="checkbox" 
                checked={materials.includes(m)}
                onChange={() => toggle(materials, m, setMaterials)}
                className="hidden"
              />
              <div className={cn(
                "w-4 h-4 rounded-sm border mr-3 flex items-center justify-center transition-all",
                materials.includes(m) ? "bg-gold border-gold" : "bg-white border-border group-hover:border-gold/50"
              )}>
                {materials.includes(m) && <Check className="w-3 h-3 text-white" />}
              </div>
              <span className={cn(
                "text-[13px] tracking-wide transition-colors",
                materials.includes(m) ? "text-charcoal font-semibold" : "text-charcoal group-hover:text-gold"
              )}>
                {m}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      {(activeCat || colors.length > 0 || materials.length > 0 || maxPrice < 100000 || q) && (
        <button 
          onClick={() => { setActiveCat(""); setColors([]); setMaterials([]); setMaxPrice(100000); setQ(""); }}
          className="w-full py-4 rounded-xl bg-charcoal text-white text-[10px] uppercase tracking-[0.25em] font-bold hover:bg-gold transition-all shadow-lg active:scale-[0.98]"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF8F2]">
      {/* ── Dynamic Page Header ── */}
      <div className="relative pt-10 pb-8 md:pt-14 md:pb-10 overflow-hidden bg-[#FFF8F2]">
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>
        
        <div className="container-luxury relative text-center">
          <motion.div
            key={headerInfo.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold mb-3">The Maison</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal mb-4 leading-[1.1]">
              {headerInfo.title.split(' ').map((word, i) => (
                <span key={i} className={i === headerInfo.title.split(' ').length - 1 ? "italic text-gold block sm:inline" : ""}>
                  {word}{' '}
                </span>
              ))}
            </h1>
            <p className="text-charcoal/90 text-xs md:text-sm max-w-2xl mx-auto leading-relaxed px-4">
              {headerInfo.subtitle}
            </p>
          </motion.div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="sticky top-[64px] z-30 bg-white/80 backdrop-blur-xl border-y border-[#EFE7DD]">
        <div className="container-luxury h-14 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="hidden lg:block">
              <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/70">
                Showing <span className="text-charcoal">{filteredProducts.length}</span> results
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setFiltersOpen(true)} 
              className="lg:hidden flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider border border-[#EFE7DD] px-4 h-9 rounded-full hover:bg-[#FFF8F2] transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" /> Filters
            </button>

            <div className="relative group hidden sm:block">
              <select 
                value={sort} 
                onChange={(e) => setSort(e.target.value)} 
                className="appearance-none text-[10px] font-bold uppercase tracking-wider bg-white border border-[#EFE7DD] pl-5 pr-10 h-9 rounded-full cursor-pointer hover:border-gold/40 outline-none transition-colors text-charcoal"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">New Arrivals</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-charcoal/70 pointer-events-none group-hover:text-gold transition-colors" />
            </div>
          </div>
        </div>
      </div>

      <div className="container-luxury pt-6 pb-12 bg-[#FFF8F2]">
        <div className="grid lg:grid-cols-[240px_1fr] gap-12">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-[134px]">
              {FilterPanel}
            </div>
          </aside>

          {/* Main Grid */}
          <div>
            <div className="lg:hidden flex items-center justify-between mb-6">
               <p className="text-[10px] font-bold uppercase tracking-widest text-charcoal/70">
                Showing <span className="text-charcoal">{filteredProducts.length}</span> pieces
              </p>
              
              <div className="relative">
                <select 
                  value={sort} 
                  onChange={(e) => setSort(e.target.value)} 
                  className="appearance-none text-[10px] font-bold uppercase tracking-widest bg-transparent border-none pr-6 outline-none text-charcoal"
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">New Arrivals</option>
                </select>
                <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-gold pointer-events-none" />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-x-6 gap-y-10">
                {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
              </div>
            ) : filteredProducts.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-24 border border-dashed border-[#EFE7DD] rounded-3xl bg-white/50"
              >
                <div className="w-14 h-14 rounded-full bg-[#FFF8F2] flex items-center justify-center mx-auto mb-6">
                  <Search className="w-5 h-5 text-charcoal/70" />
                </div>
                <h3 className="font-display text-2xl mb-2 text-charcoal">No matching pieces</h3>
                <p className="text-charcoal/70 text-xs max-w-[200px] mx-auto mb-6">Try adjusting your filters to find your perfect piece.</p>
                <button 
                  onClick={() => { setActiveCat(""); setColors([]); setMaterials([]); setMaxPrice(100000); setQ(""); }}
                  className="text-[10px] uppercase tracking-widest font-bold text-gold underline underline-offset-4"
                >
                  Reset all filters
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-x-6 gap-y-10 md:gap-x-10 md:gap-y-14">
                {filteredProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} onQuickView={setQuick} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-foreground/40 backdrop-blur-sm lg:hidden" 
              onClick={() => setFiltersOpen(false)} 
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-[280px] z-[110] bg-background shadow-2xl p-8 overflow-auto lg:hidden" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-border/40">
                <h3 className="font-display text-xl">Refine</h3>
                <button onClick={() => setFiltersOpen(false)} className="w-7 h-7 flex items-center justify-center bg-muted rounded-full transition-colors active:scale-95"><X className="w-3.5 h-3.5" /></button>
              </div>
              {FilterPanel}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <QuickView product={quick} onClose={() => setQuick(null)} />
    </div>
  );
};

export default Shop;
