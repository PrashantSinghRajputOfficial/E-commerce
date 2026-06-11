import { Product, formatPrice } from "@/data/products";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useShop } from "@/context/ShopContext";

const QuickView = ({ product, onClose }: { product: Product | null; onClose: () => void }) => {
  const { addToCart, toggleWishlist, isWished } = useShop();
  const wished = product ? isWished(product.id) : false;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-[#FFF8F2] w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/80 backdrop-blur shadow-sm flex items-center justify-center text-charcoal/80 hover:text-charcoal transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Product Image */}
            <div className="md:w-1/2 aspect-square md:aspect-auto bg-white">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Info */}
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col">
              <div className="mb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold mb-3">{product.category}</p>
                <h2 className="font-display text-3xl md:text-4xl text-charcoal mb-4">{product.name}</h2>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-charcoal">{formatPrice(product.price)}</span>
                  {product.oldPrice && (
                    <span className="text-lg text-charcoal/60 line-through">{formatPrice(product.oldPrice)}</span>
                  )}
                </div>
              </div>

              <p className="text-charcoal/90 text-sm leading-relaxed mb-8 italic">
                "{product.description}"
              </p>

              <div className="space-y-6 mt-auto">
                <div className="flex gap-3">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addToCart(product);
                      onClose();
                    }}
                    className="flex-1 h-14 bg-charcoal text-white text-[11px] font-bold uppercase tracking-[0.2em] rounded-2xl hover:bg-gold transition-all shadow-lg flex items-center justify-center gap-3"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Bag
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border border-[#EFE7DD] ${
                      wished ? "bg-rose text-white border-rose shadow-lg" : "bg-white text-charcoal/70 hover:text-rose"
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${wished ? "fill-white" : ""}`} />
                  </button>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  onClick={onClose}
                  className="block text-center text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/80 hover:text-gold transition-colors py-2"
                >
                  View Full Details
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import { X } from "lucide-react";

export default QuickView;
