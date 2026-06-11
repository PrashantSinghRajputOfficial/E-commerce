import { Link } from "react-router-dom";
import { useShop } from "@/context/ShopContext";
import { formatPrice } from "@/data/products";
import { Heart, X, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Wishlist = () => {
  const { wishlist, toggleWishlist, moveToCart } = useShop();

  if (wishlist.length === 0)
    return (
      <div className="container mx-auto px-6 py-32 text-center max-w-md">
        <Heart className="w-12 h-12 mx-auto mb-6 text-primary" />
        <h1 className="font-display text-5xl mb-4">Your wishlist awaits</h1>
        <p className="text-muted-foreground mb-8">Save the pieces that move you.</p>
        <Link to="/shop" className="inline-block bg-foreground text-ivory px-8 py-4 text-xs uppercase tracking-luxe hover:bg-primary transition-colors">
          Explore the Collection
        </Link>
      </div>
    );

  return (
    <div className="container mx-auto px-6 py-16">
      <header className="text-center mb-8 md:mb-16">
        <p className="text-xs uppercase tracking-luxe text-primary mb-3">Saved with love</p>
        <h1 className="font-display text-5xl md:text-6xl">Wishlist</h1>
      </header>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-10">
        <AnimatePresence>
          {wishlist.map((p) => (
            <motion.div
              key={p.id} layout
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="group relative"
            >
              <button onClick={() => toggleWishlist(p)} aria-label="Remove" className="absolute top-4 right-4 z-10 w-10 h-10 bg-background/90 rounded-full flex items-center justify-center hover:bg-rose hover:text-white transition-all shadow-md active:scale-90">
                <X className="w-4 h-4" />
              </button>
              <Link to={`/product/${p.id}`} className="image-zoom block aspect-[4/5] bg-muted overflow-hidden rounded-2xl border border-border/40">
                <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
              </Link>
              <div className="pt-6 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold mb-2">{p.category}</p>
                <Link to={`/product/${p.id}`} className="font-display text-2xl block text-charcoal hover:text-gold transition-colors">{p.name}</Link>
                <p className="mt-2 font-display text-lg text-charcoal/80">{formatPrice(p.price)}</p>
                <button 
                  onClick={() => moveToCart(p)} 
                  className="mt-6 inline-flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.15em] text-charcoal border-b-2 border-gold/30 pb-1 hover:border-gold hover:text-gold transition-all"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Move to Maison Bag
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Wishlist;