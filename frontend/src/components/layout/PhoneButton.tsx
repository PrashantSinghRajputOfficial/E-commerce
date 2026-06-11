import { motion } from "framer-motion";
import { Phone } from "lucide-react";

const PhoneButton = () => {
  const phoneNumber = "+919509167614";
  
  return (
    <motion.a
      href={`tel:${phoneNumber}`}
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-[4.5rem] md:bottom-[7.5rem] right-4 md:right-8 z-[100] flex items-center group"
    >
      {/* Tooltip */}
      <div className="absolute right-full mr-4 px-4 py-2 bg-white text-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-elegant border border-[hsl(var(--gold))]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        Call Us
      </div>

      {/* Pulse Effect */}
      <div className="absolute inset-0 rounded-full bg-[hsl(var(--gold))]/20 animate-ping pointer-events-none" style={{ animationDuration: '2.5s' }} />
      
      {/* Main Button */}
      <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-full bg-white border border-[hsl(var(--gold))]/20 shadow-gold flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:shadow-luxe">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white via-white to-[hsl(var(--gold))]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* Phone Icon */}
        <Phone className="w-5 h-5 md:w-6 md:h-6 text-[hsl(var(--gold))] group-hover:scale-110 transition-transform duration-500" fill="currentColor" />
      </div>
    </motion.a>
  );
};

export default PhoneButton;
