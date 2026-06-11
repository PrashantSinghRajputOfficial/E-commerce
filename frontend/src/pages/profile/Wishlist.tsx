import { useShop } from "@/context/ShopContext";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const Wishlist = () => {
  const { wishlist, toggleWishlist, moveToCart } = useShop();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">My Wishlist</h1>
          <p className="text-[#6B7280] text-sm mt-1">Items you've fallen in love with.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-full border border-[#EFE7DD] text-xs font-bold text-[#D4AF37] uppercase tracking-widest">
          {wishlist.length} {wishlist.length === 1 ? 'Item' : 'Items'}
        </div>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {wishlist.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-3xl border border-[#EFE7DD] overflow-hidden group hover:border-[#D4AF37]/30 transition-all shadow-soft flex flex-col"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#F8F6F2]">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={() => toggleWishlist(item)}
                      className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-rose-500 shadow-sm hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  {item.discount > 0 && (
                    <div className="absolute top-4 left-4 bg-[#B76E79] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      {item.discount}% Off
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37] mb-1">{item.category}</p>
                    <h4 className="font-display text-lg font-semibold text-[#1F2937] line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-2">
                      <p className="font-bold text-[#1F2937]">₹{item.price}</p>
                      {item.oldPrice && (
                        <p className="text-xs text-[#6B7280] line-through">₹{item.oldPrice}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <Link 
                      to={`/product/${item.id}`}
                      className="flex items-center justify-center gap-2 border border-[#EFE7DD] text-[#1F2937] py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#F8F6F2] transition-colors"
                    >
                      Details
                    </Link>
                    <button 
                      onClick={() => moveToCart(item)}
                      className="flex items-center justify-center gap-2 bg-[#D4AF37] text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-90 transition-all"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white p-20 rounded-3xl border border-[#EFE7DD] text-center shadow-soft">
          <div className="w-20 h-20 bg-[#F5E9DC] rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-10 h-10 text-[#D4AF37]" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#1F2937]">Your wishlist is empty</h3>
          <p className="text-[#6B7280] mt-2 max-w-xs mx-auto leading-relaxed">
            Save your favorite pieces here to keep an eye on them or purchase them later.
          </p>
          <Link to="/shop" className="inline-flex items-center gap-2 mt-8 bg-[#D4AF37] text-white px-8 py-3 rounded-xl text-sm font-bold shadow-gold hover:opacity-90 transition-all group">
            Discover Collection <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
