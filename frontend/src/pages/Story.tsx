import { motion } from "framer-motion";
import heroImage from "@/assets/hero-bangles.jpg";
import traditional from "@/assets/bangle-traditional.jpg";
import gold from "@/assets/bangle-gold.jpg";

const Story = () => {
  return (
    <div className="min-h-screen bg-[#FFF8F2] pb-20">
      {/* Immersive Hero */}
      <div className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <img 
          src={heroImage} 
          alt="Vrindā Heritage" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-charcoal/30 backdrop-blur-[2px]" />
        <div className="relative z-10 text-center text-white px-6">
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-bold uppercase tracking-[0.5em] mb-6"
          >
            Since 1924
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-display text-6xl md:text-8xl leading-tight"
          >
            A Century of <br/><span className="italic text-gold">Soulful Artistry</span>
          </motion.h1>
        </div>
      </div>

      <div className="container-luxury pt-24">
        <div className="grid md:grid-cols-2 gap-20 items-center mb-32">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl text-charcoal mb-8 leading-tight">Hand-Forged in the <br/><span className="text-gold italic">Heart of Jaipur</span></h2>
            <div className="space-y-6 text-charcoal/90 text-sm leading-relaxed max-w-lg">
              <p>
                Our journey began in the narrow, gold-dusted lanes of Johari Bazar. In 1924, our founders established 
                a small atelier dedicated to the preservation of ancient Rajasthani jewelry techniques that were 
                fading into history.
              </p>
              <p>
                Today, Vrindā remains a family-owned Maison. We still work in the same district, often with the 
                great-grandchildren of our original master artisans. This continuity is the thread that binds 
                our heritage to your heirloom.
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl"
          >
            <img 
              src={traditional} 
              alt="Artisan Heritage" 
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 gap-20 items-center mb-32 md:flex-row-reverse">
          <motion.div 
            initial={{ opacity: 0, order: 2 }}
            whileInView={{ opacity: 1, order: 2 }}
            viewport={{ once: true }}
            className="md:order-2"
          >
            <h2 className="font-display text-4xl text-charcoal mb-8 leading-tight text-right md:text-left">The <span className="text-gold italic">Golden</span> Standard</h2>
            <div className="space-y-6 text-charcoal/90 text-sm leading-relaxed max-w-lg md:ml-auto md:text-right">
              <p>
                We believe that jewelry is more than an accessory; it is an extension of the soul. This is why 
                we refuse to compromise. We use only the finest 22K gold, ethically sourced gemstones, and 
                natural pearls.
              </p>
              <p>
                Every piece undergoes a journey of hundreds of hours, from the initial pencil sketch to the 
                final high-polish finish. When you wear a Vrindā bangle, you wear a century of devotion.
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, order: 1 }}
            whileInView={{ opacity: 1, scale: 1, order: 1 }}
            viewport={{ once: true }}
            className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl md:order-1"
          >
            <img 
              src={gold} 
              alt="Gold Craftsmanship" 
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white/80 backdrop-blur-xl border border-gold/10 rounded-[60px] p-16 md:p-24 text-center relative overflow-hidden"
        >
          {/* Decorative pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle_at_center,gold_1px,transparent_0)] bg-[length:30px_30px]" />
          
          <h2 className="font-display text-4xl text-charcoal mb-16 relative z-10">Our Sacred Pillars</h2>
          <div className="grid md:grid-cols-3 gap-16 relative z-10">
            {[
              { title: "Authenticity", desc: "No machines, no shortcuts. Every detail is hand-carved by master artisans." },
              { title: "Devotion", desc: "We treat every commission as a sacred duty to beauty and tradition." },
              { title: "Elegance", desc: "Designed to transcend trends, our pieces are timeless by definition." }
            ].map((item, i) => (
              <div key={i} className="group">
                <div className="w-12 h-[1px] bg-gold/30 mx-auto mb-8 transition-all group-hover:w-24 group-hover:bg-gold" />
                <h4 className="text-gold text-[10px] font-bold uppercase tracking-[0.4em] mb-6">{item.title}</h4>
                <p className="text-charcoal/80 text-xs leading-relaxed italic">"{item.desc}"</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Story;

