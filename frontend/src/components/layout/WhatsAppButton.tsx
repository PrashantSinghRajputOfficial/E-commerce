import { motion } from "framer-motion";

const WhatsAppButton = () => {
  const phoneNumber = "919509167614";
  const message = "Hello Vrinda Jewellery ✨\nI’m interested in your premium bangles collection.\nPlease help me with designs, pricing, and availability.";
  
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-4 md:bottom-8 right-4 md:right-8 z-[100] flex items-center group"
    >
      {/* Tooltip */}
      <div className="absolute right-full mr-4 px-4 py-2 bg-white text-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-elegant border border-[hsl(var(--gold))]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        Chat With Us
      </div>

      {/* Pulse Effect */}
      <div className="absolute inset-0 rounded-full bg-[hsl(var(--gold))]/20 animate-ping pointer-events-none" />
      
      {/* Main Button */}
      <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-full bg-white border border-[hsl(var(--gold))]/20 shadow-gold flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:shadow-luxe">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white via-white to-[hsl(var(--gold))]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* WhatsApp Image */}
        <img 
          src="/whatsapp.jpg" 
          alt="WhatsApp" 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
    </motion.a>
  );
};

export default WhatsAppButton;
