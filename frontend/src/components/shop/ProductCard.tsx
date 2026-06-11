import { Product, formatPrice } from "@/data/products";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useShop } from "@/context/ShopContext";

interface Props {
  product: Product;
  onQuickView?: (p: Product) => void;
  index?: number;
}

const ProductCard = ({ product, onQuickView, index = 0 }: Props) => {
  const { toggleWishlist, isWished, addToCart } = useShop();
  const wished = isWished(product.id);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800";
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      {/* Image container */}
      <div className="relative rounded-2xl overflow-hidden bg-white aspect-[4/5] border border-border/30 shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-shadow duration-500 group-hover:shadow-elegant">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
        </Link>

        {/* Badge */}
        {product.badge && (
          <span className={`absolute top-3 left-3 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] rounded-full shadow-sm ${
            product.badge === "Sale"
              ? "bg-rose-gold text-white"
              : product.badge === "New"
              ? "bg-charcoal text-white"
              : "bg-gold text-white"
          }`}>
            {product.badge}
          </span>
        )}

        {/* Wishlist button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm z-10 ${
            wished
              ? "bg-rose-gold text-white"
              : "bg-white/80 backdrop-blur-sm text-charcoal/70 hover:bg-white hover:text-rose-gold hover:scale-110"
          }`}
        >
          <Heart className={`w-4 h-4 ${wished ? "fill-white" : ""}`} />
        </button>

        {/* Hover actions */}
        <div className="absolute inset-x-3 bottom-3 flex gap-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(product);
            }}
            className="flex-1 h-11 bg-charcoal text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-gold transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
          </button>
          {onQuickView && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label="Quick view"
              className="w-11 h-11 bg-white text-charcoal rounded-xl flex items-center justify-center hover:bg-gold hover:text-white transition-all shadow-lg"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="pt-4 px-1">
        <div className="flex justify-between items-center mb-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
            {product.category}
          </p>
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-gold text-gold" />
              <span className="text-[10px] font-bold text-charcoal">{product.rating}</span>
            </div>
          )}
        </div>
        
        <Link
          to={`/product/${product.id}`}
          className="font-display text-[16px] font-medium text-charcoal hover:text-gold transition-colors line-clamp-1 block mb-2"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-bold text-charcoal">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-xs text-charcoal/60 line-through">{formatPrice(product.oldPrice)}</span>
          )}
          {product.oldPrice && (
            <span className="text-[10px] font-bold text-green-600 ml-auto">
              {Math.round((1 - product.price / product.oldPrice) * 100)}% OFF
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
