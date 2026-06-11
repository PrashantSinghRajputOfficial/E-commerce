import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import hero from "@/assets/hero-bangles.jpg";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApp } from "@/context/AppContext";
import { Loader2, Eye, EyeOff, Search } from "lucide-react";
import { useState } from "react";

const schema = z.object({
  username: z.string().min(1, "Username or email is required"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useApp();
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onLogin = async (data: FormData) => {
    try {
      const role = await login(data.username, data.password);
      toast.success("Welcome back to Vrindā Maison!");
      
      if (role === "blocked") {
        navigate("/blocked");
      } else if (role === "admin" || role === "super_admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch {
      toast.error("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FFF8F2]">
      {/* Left — Form */}
      <div className="flex items-center justify-center p-8 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-3 mb-12 group">
            <span className="font-display text-3xl font-bold tracking-tight text-charcoal">Vrindā<span className="text-gold">.</span></span>
          </Link>

          <h1 className="font-display text-3xl md:text-4xl text-charcoal mb-2 tracking-tight">Sign in to the Maison</h1>
          <p className="text-charcoal/80 text-sm mb-10 font-bold uppercase tracking-widest">
            Don't have an account?{" "}
            <Link to="/signup" className="text-gold hover:text-charcoal transition-colors underline underline-offset-4">
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit(onLogin)} className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em] block mb-2 px-1">
                Username or Email
              </label>
              <input
                {...register("username")}
                autoComplete="username"
                className={`w-full h-12 px-4 rounded-xl border bg-white text-sm font-bold text-charcoal outline-none transition-all focus:border-gold shadow-sm ${
                  errors.username ? "border-rose" : "border-[#EFE7DD]"
                }`}
              />
              {errors.username && (
                <p className="text-[10px] font-bold text-rose mt-1.5 px-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <label className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em]">
                  Password
                </label>
                <a href="/forgot-password" className="text-[10px] font-bold text-gold hover:text-charcoal uppercase tracking-widest transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  {...register("password")}
                  autoComplete="current-password"
                  className={`w-full h-12 px-4 pr-12 rounded-xl border bg-white text-sm font-bold text-charcoal outline-none transition-all focus:border-gold shadow-sm ${
                    errors.password ? "border-rose" : "border-[#EFE7DD]"
                  }`}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/60 hover:text-charcoal transition-colors">
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[10px] font-bold text-rose mt-1.5 px-1">{errors.password.message}</p>
              )}
            </div>

            <button
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-charcoal text-white text-[11px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 mt-4"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {loading ? "AUTHENTICATING..." : "Sign in to account"}
            </button>
          </form>

          <p className="text-[10px] font-bold text-charcoal/70 text-center mt-10 leading-relaxed uppercase tracking-widest">
            By signing in, you agree to our<br />
            <a href="#" className="text-charcoal/90 hover:text-gold">Terms</a>
            {" "} & {" "}
            <a href="#" className="text-charcoal/90 hover:text-gold">Privacy Policy</a>
          </p>
        </motion.div>
      </div>

      {/* Right — Image */}
      <div className="hidden lg:block relative overflow-hidden">
        <img src={hero} alt="Luxury Jewelry Maison" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/20 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gold mb-6 shadow-sm">
              Maison Member
            </p>
            <h2 className="font-display text-5xl md:text-7xl text-white leading-[1.1] mb-6">
              Step inside<br />the Atelier.
            </h2>
            <p className="text-white/70 text-lg max-w-sm leading-relaxed font-medium italic">
              "Heirloom pieces handcrafted by master artisans, made for the women who carry stories on their wrists."
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
