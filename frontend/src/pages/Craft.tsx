import { motion } from "framer-motion";
import meenakariImg from "@/assets/green_red_bangle.png";
import kundanImg from "@/assets/bangle-bridal.jpg";
import forgingImg from "@/assets/yellowGolden.png";

const Craft = () => {
  return (
    <div className="min-h-screen bg-[#FFF8F2] pb-20 text-charcoal">
      {/* Visual Header */}
      <div className="pt-32 pb-20 container-luxury">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gold mb-6">The Artisan's Touch</p>
          <h1 className="font-display text-5xl md:text-7xl mb-8 leading-tight">
            Mastering the <br/><span className="italic text-gold">Eternal Arts</span>
          </h1>
          <p className="text-charcoal/90 text-lg leading-relaxed italic">
            "In every hammer strike and every brush stroke, there is a prayer. 
            We do not just make jewelry; we breathe life into metal."
          </p>
        </motion.div>
      </div>

      <div className="container-luxury">
        <div className="space-y-40">
          {[
            {
              title: "Meenakari",
              subtitle: "The Sacred Dance of Enamel",
              desc: "A technique that requires nerves of steel and a surgeon's precision. Our artisans engrave intricate patterns into the metal, then fill them with hand-crushed glass enamel. Each color is fired individually at high temperatures, creating a permanent, lustrous glow that never fades.",
              img: meenakariImg,
              accent: "Red & Green Heritage"
            },
            {
              title: "Kundan Setting",
              subtitle: "The Purest Bond",
              desc: "The ancient art of setting gemstones in hyper-purified 24K gold foil. This method creates a seamless, brilliant bond that allows light to dance through the stones with unparalleled clarity. It is the hallmark of Indian royal jewelry, preserved in our Jaipur atelier.",
              img: kundanImg,
              reverse: true,
              accent: "24K Gold Foil"
            },
            {
              title: "Hand-Forging",
              subtitle: "Formed by Fire & Will",
              desc: "Unlike modern commercial jewelry, we never use mass-production molds. Every curve of a Vrindā bangle is hand-forged, hammered from a solid bar of gold. This traditional 'Ghaat' work ensures that the piece is structurally superior, lightweight, and bears the unique soul of its creator.",
              img: forgingImg,
              accent: "Solid 22K Core"
            }
          ].map((step, i) => (
            <div key={i} className={`grid md:grid-cols-2 gap-20 items-center ${step.reverse ? 'md:flex-row-reverse' : ''}`}>
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className={`relative group ${step.reverse ? 'md:order-2' : ''}`}
              >
                <div className="aspect-square rounded-[60px] overflow-hidden shadow-2xl">
                  <img src={step.img} alt={step.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                </div>
                {/* Visual Accent */}
                <div className={`absolute -bottom-6 ${step.reverse ? '-left-6' : '-right-6'} bg-white px-8 py-4 rounded-full shadow-xl border border-gold/10`}>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-gold">{step.accent}</p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={step.reverse ? 'md:order-1' : ''}
              >
                <p className="text-gold text-[10px] font-bold uppercase tracking-[0.3em] mb-4">{step.subtitle}</p>
                <h3 className="font-display text-5xl mb-8">{step.title}</h3>
                <p className="text-charcoal/90 text-sm leading-relaxed mb-10 max-w-md">{step.desc}</p>
                <div className="w-20 h-[1px] bg-gold" />
              </motion.div>
            </div>
          ))}
        </div>

        {/* Process Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-40 pt-24 border-t border-gold/10 text-center"
        >
          <h2 className="font-display text-4xl mb-20">The Journey of a Piece</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { n: "01", t: "Design", d: "Pencil sketches inspired by nature" },
              { n: "02", t: "Forging", d: "Transforming raw gold into form" },
              { n: "03", t: "Enamelling", d: "Filling life with vibrant colors" },
              { n: "04", t: "Setting", d: "The final dance of stones" }
            ].map((s, i) => (
              <div key={i} className="p-8 rounded-3xl hover:bg-white transition-colors duration-500 group">
                <p className="text-gold/20 text-4xl font-display mb-4 group-hover:text-gold/40 transition-colors">{s.n}</p>
                <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2">{s.t}</h4>
                <p className="text-charcoal/80 text-xs">{s.d}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Craft;

