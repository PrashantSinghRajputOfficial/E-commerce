import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, Calendar, Clock, User, MessageSquare } from "lucide-react";
import { useState } from "react";
import heroBoutique from "@/assets/hero-bangles.jpg";

const Boutiques = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedBoutique, setSelectedBoutique] = useState("");

  const locations = [
    {
      city: "Jaipur",
      name: "The Flagship Atelier",
      desc: "Our founding sanctuary, located in the historic heart of Jaipur's jewelry district.",
      address: "12-15 Johari Bazar, Jaipur",
      hours: "By Appointment: 11 AM - 8 PM",
      img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80"
    },
    {
      city: "New Delhi",
      name: "The Heritage Suite",
      desc: "An intimate gallery designed for private bridal consultations and collection previews.",
      address: "D-56 Defence Colony, New Delhi",
      hours: "By Appointment: 11 AM - 8 PM",
      img: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80"
    },
    {
      city: "Mumbai",
      name: "The Gold Salon",
      desc: "A modernist interpretation of traditional luxury, overlooking the Arabian Sea.",
      address: "Turner Road, Bandra West, Mumbai",
      hours: "By Appointment: 11 AM - 8 PM",
      img: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80"
    }
  ];

  const handleBook = (name: string) => {
    setSelectedBoutique(name);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FFF8F2] pb-32 text-charcoal">
      {/* Immersive Hero Image */}
      <div className="relative h-[60vh] overflow-hidden">
        <img 
          src={heroBoutique} 
          alt="Luxury Jewelry Salon" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.8em] mb-4">Vrindā Maison</p>
            <h1 className="font-display text-5xl md:text-7xl">Private Ateliers</h1>
          </motion.div>
        </div>
      </div>

      {/* Editorial Header */}
      <div className="pt-24 pb-32 container-luxury border-b border-gold/10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.6em] text-gold mb-8">Personal Invitations</p>
          <h2 className="font-display text-5xl md:text-7xl mb-12 leading-tight">
            Sanctuaries of <br/><span className="italic text-gold">High Jewelry</span>
          </h2>
          <p className="text-charcoal/80 text-xl max-w-2xl leading-relaxed font-light">
            Vrindā boutiques are not mere stores; they are private galleries where time slows down. 
            We invite you to experience our collections in an environment of absolute tranquility.
          </p>
        </motion.div>
      </div>

      <div className="container-luxury pt-32">
        <div className="space-y-64">
          {locations.map((loc, i) => (
            <div key={i} className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-24 items-center`}>
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="flex-1 w-full"
              >
                <div className="aspect-[16/10] lg:aspect-[4/5] rounded-[2px] overflow-hidden grayscale hover:grayscale-0 transition-all duration-1000 shadow-2xl">
                  <img src={loc.img} alt={loc.name} className="w-full h-full object-cover" />
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: i % 2 === 0 ? 30 : -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex-1 max-w-md"
              >
                <p className="text-gold text-[10px] font-bold uppercase tracking-[0.4em] mb-6">{loc.city}</p>
                <h3 className="font-display text-5xl mb-8">{loc.name}</h3>
                <p className="text-charcoal/90 text-sm leading-relaxed mb-12 italic">"{loc.desc}"</p>
                
                <div className="space-y-4 mb-16">
                  <div className="flex justify-between border-b border-gold/10 pb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-charcoal">Location</span>
                    <span className="text-[11px] font-medium">{loc.address}</span>
                  </div>
                  <div className="flex justify-between border-b border-gold/10 pb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-charcoal">Experience</span>
                    <span className="text-[11px] font-medium">{loc.hours}</span>
                  </div>
                </div>

                <button 
                  disabled
                  className="group flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.3em] text-gold/50 cursor-not-allowed opacity-60"
                >
                  Book a Consultation  (Coming Soon) <ArrowUpRight className="w-4 h-4" />
                </button>
              </motion.div>
            </div>
          ))}
        </div>

        {/* Global Concierge */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-64 bg-charcoal text-white p-20 md:p-32 rounded-[2px] text-center"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gold/90 mb-10">Global Concierge</p>
          <h2 className="font-display text-4xl md:text-6xl mb-12 leading-tight">Can't visit us <br/><span className="italic text-gold">in person?</span></h2>
          <p className="text-white/80 text-sm max-w-xl mx-auto mb-16 leading-relaxed">
            Our private advisors are available for digital walk-throughs and secure global shipping. 
            The Maison experience, delivered to your door.
          </p>
          <div className="flex flex-wrap justify-center gap-12">
            <a href="mailto:concierge@vrinda.com" className="text-[10px] font-black uppercase tracking-[0.3em] border-b border-gold/40 pb-2 hover:text-gold transition-colors">Email Concierge</a>
            <a href="tel:+911412567890" className="text-[10px] font-black uppercase tracking-[0.3em] border-b border-gold/40 pb-2 hover:text-gold transition-colors">Speak with an Advisor</a>
          </div>
        </motion.div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBookingOpen(false)}
              className="absolute inset-0 bg-charcoal/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-10">
                <button 
                  onClick={() => setBookingOpen(false)}
                  className="absolute top-8 right-8 text-charcoal/80 hover:text-charcoal transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>

                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-gold mb-4">Request Appointment</p>
                <h3 className="font-display text-3xl mb-8">Consultation at <br/><span className="text-gold italic">{selectedBoutique}</span></h3>
                
                <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setBookingOpen(false); }}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                        <User className="w-3 h-3" /> Full Name
                      </label>
                      <input className="w-full bg-[#FFF8F2] border-none rounded-xl p-4 text-sm outline-none focus:ring-1 focus:ring-gold/30" placeholder="Aishwarya Rai" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Preferred Date
                      </label>
                      <input type="date" className="w-full bg-[#FFF8F2] border-none rounded-xl p-4 text-sm outline-none focus:ring-1 focus:ring-gold/30" required />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-charcoal/80 flex items-center gap-2">
                      <MessageSquare className="w-3 h-3" /> Interests
                    </label>
                    <textarea 
                      className="w-full bg-[#FFF8F2] border-none rounded-xl p-4 text-sm outline-none focus:ring-1 focus:ring-gold/30 h-32" 
                      placeholder="Bridal collection, Heritage bangles, etc."
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-5 bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.4em] hover:bg-gold transition-all duration-500 rounded-xl"
                  >
                    Send Request
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Boutiques;


