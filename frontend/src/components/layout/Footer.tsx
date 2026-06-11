import { Instagram, Facebook, Youtube, Mail, MapPin, Phone, ArrowRight, Loader2, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    console.log("[Newsletter] Subscribed:", email);
    toast.success("Welcome to the Maison", { description: "You are now part of our private inner circle." });
    setSubscribed(true);
    setEmail("");
    setLoading(false);
  };

  return (
    <footer className="bg-[#111111] text-[#FFF8F2] pt-16 md:pt-24 pb-8 md:pb-12 overflow-hidden relative border-t border-[#222222]">
      {/* Subtle decorative elements */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[hsl(var(--gold))]/10 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[hsl(var(--gold))]/10 rounded-full blur-[100px] translate-y-1/4 pointer-events-none" />
      
      <div className="container-luxury relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-16 mb-20">
          
          {/* Brand & Philosophy */}
          <div className="lg:col-span-4">
            <Link to="/" className="mb-8 block hover:opacity-80 transition-opacity pl-2">
              <img 
                src="/vrinda.png" 
                alt="Vrindā" 
                className="h-16 md:h-20 w-auto object-contain brightness-110 scale-[1.7] md:scale-[1.8] origin-left"
              />
            </Link>
            <p className="text-[#FFF8F2]/80 text-sm leading-relaxed max-w-sm mb-10 font-medium italic">
              "Since 1924, crafting soulful heirlooms that bridge the gap between ancient heritage and modern elegance. Every piece is hand-forged for the connoisseur of fine jewelry."
            </p>
            <div className="flex gap-4">
              {[Instagram, Facebook, Youtube, Mail].map((Icon, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[hsl(var(--gold))] hover:border-[hsl(var(--gold))] hover:text-white transition-all duration-500 group text-[#FFF8F2] shadow-sm"
                >
                  <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Groups */}
          <div className="lg:col-span-2">
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-8 text-[hsl(var(--gold))] font-black">Collections</h4>
            <ul className="space-y-4">
              {["Bridal", "Heritage", "Solid Gold", "Everyday", "Artificial"].map((item) => (
                <li key={item}>
                  <Link to={`/shop?category=${item}`} className="text-[#FFF8F2]/90 hover:text-[hsl(var(--gold))] transition-colors text-xs font-bold uppercase tracking-widest flex items-center group">
                    {item}
                    <ArrowRight className="w-3 h-3 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-8 text-[hsl(var(--gold))] font-black">The Maison</h4>
            <ul className="space-y-4">
              <li>
                <Link to="/story" className="text-[#FFF8F2]/90 hover:text-[hsl(var(--gold))] transition-colors text-xs font-bold uppercase tracking-widest">Our Story</Link>
              </li>
              <li>
                <Link to="/craft" className="text-[#FFF8F2]/90 hover:text-[hsl(var(--gold))] transition-colors text-xs font-bold uppercase tracking-widest">Craftsmanship</Link>
              </li>
              <li>
                <Link to="/boutiques" className="text-[#FFF8F2]/90 hover:text-[hsl(var(--gold))] transition-colors text-xs font-bold uppercase tracking-widest">Boutiques</Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div className="lg:col-span-4">
            <h4 className="text-[10px] uppercase tracking-[0.3em] mb-8 text-[hsl(var(--gold))] font-black">Private Invitations</h4>
            <p className="text-[#FFF8F2]/80 text-xs mb-6 font-medium leading-relaxed">
              Join the inner circle for early access to new collections and private exhibitions.
            </p>
            
            <form onSubmit={handleSubscribe} className="relative mb-10 group">
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={subscribed ? "THANK YOU FOR JOINING" : "YOUR EMAIL ADDRESS"} 
                disabled={subscribed || loading}
                className="w-full bg-transparent border-b border-white/20 py-3 text-xs outline-none placeholder:text-white/40 tracking-widest text-[#FFF8F2] font-bold focus:border-[hsl(var(--gold))] transition-colors disabled:cursor-not-allowed uppercase" 
              />
              <button 
                type="submit"
                disabled={subscribed || loading || !email}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-widest text-[hsl(var(--gold))] font-black hover:text-white transition-colors disabled:opacity-30"
              >
                {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : subscribed ? <Check className="w-3 h-3" /> : "Subscribe"}
              </button>
            </form>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[hsl(var(--gold))]" />
                <p className="text-[10px] uppercase tracking-widest text-[#FFF8F2]/90 font-bold">Johari Bazar, Jaipur, Rajasthan</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[hsl(var(--gold))]" />
                <p className="text-[10px] uppercase tracking-widest text-[#FFF8F2]/90 font-bold">+91 141 256 7890</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex gap-8 text-[9px] uppercase tracking-[0.3em] font-black text-[#FFF8F2]/80">
            <a href="#" className="hover:text-[hsl(var(--gold))] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[hsl(var(--gold))] transition-colors">Terms</a>
            <a href="#" className="hover:text-[hsl(var(--gold))] transition-colors">Shipping</a>
          </div>
          
          <p className="text-[9px] uppercase tracking-[0.3em] font-black text-[#FFF8F2]/80">
            © 2026 Vrindā Maison · Handcrafted with Devotion
          </p>
          
          <div className="flex items-center gap-6 grayscale opacity-60 hover:opacity-100 transition-opacity">
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-3 brightness-200" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-3 brightness-200" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-3 brightness-200" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
