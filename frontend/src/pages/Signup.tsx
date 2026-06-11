import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import hero from "@/assets/bangle-bridal.jpg";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApp } from "@/context/AppContext";
import { Loader2, Eye, EyeOff, Mail, Phone, CheckCircle2, ArrowLeft } from "lucide-react";
import { useState, useRef } from "react";

const DUMMY_OTP = "2005";

const schema = z.object({
  firstName: z.string().min(2, "Min 2 characters"),
  lastName: z.string().min(2, "Min 2 characters"),
  username: z.string().min(3, "Min 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers & underscore only"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Min 6 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof schema>;

const inputCls = (err: boolean) =>
  `w-full h-11 px-4 rounded-xl border bg-white text-sm font-bold text-charcoal outline-none transition-all focus:border-gold shadow-sm ${
    err ? "border-rose" : "border-[#EFE7DD]"
  }`;

const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="text-[10px] font-black text-charcoal/80 uppercase tracking-[0.2em] block mb-2 px-1">
    {children}
  </label>
);

// OTP input — 4 boxes
function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !refs[i].current?.value && i > 0) {
      refs[i - 1].current?.focus();
    }
  };

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const arr = value.split("");
    arr[i] = digit;
    const next = arr.join("").padEnd(4, " ").slice(0, 4);
    onChange(next.trimEnd());
    if (digit && i < 3) refs[i + 1].current?.focus();
  };

  return (
    <div className="flex gap-3 justify-center">
      {[0, 1, 2, 3].map((i) => (
        <input
          key={i}
          ref={refs[i]}
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          className="w-14 h-14 text-center text-2xl font-bold text-charcoal border-2 border-[#EFE7DD] rounded-2xl bg-white outline-none focus:border-gold focus:ring-4 focus:ring-gold/10 transition-all shadow-sm"
        />
      ))}
    </div>
  );
}

type VerifyStep = "email" | "phone" | "done";

const Signup = () => {
  const navigate = useNavigate();
  const { signup, loading } = useApp();
  const [showPass, setShowPass] = useState(false);

  // step: "form" | "verify"
  const [step, setStep] = useState<"form" | "verify">("form");
  const [formValues, setFormValues] = useState<SignupFormData | null>(null);
  const [verifyStep, setVerifyStep] = useState<VerifyStep>("email");
  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(schema),
  });

  const onSignup = async (data: SignupFormData) => {
    setFormValues(data);
    setStep("verify");
    setVerifyStep("email");
    setEmailOtp("");
    setPhoneOtp("");
    setOtpError("");
  };

  const handleVerifyEmail = async () => {
    setOtpError("");
    if (emailOtp !== DUMMY_OTP) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 600)); // simulate API
    setEmailVerified(true);
    setVerifying(false);
    // If no phone, skip phone step
    if (!formValues?.phone) {
      await finishSignup();
    } else {
      setVerifyStep("phone");
      setPhoneOtp("");
      setOtpError("");
    }
  };

  const handleVerifyPhone = async () => {
    setOtpError("");
    if (phoneOtp !== DUMMY_OTP) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 600));
    setVerifying(false);
    await finishSignup();
  };

  const finishSignup = async () => {
    if (!formValues) return;
    try {
      await signup({
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        username: formValues.username,
        email: formValues.email,
        phone: formValues.phone,
        password: formValues.password,
      });
      toast.success("Welcome to the Maison circle!");
      navigate("/");
    } catch (err: any) {
      const d = err?.response?.data;
      const msg = d?.username?.[0] || d?.email?.[0] || d?.non_field_errors?.[0] || "Registration failed.";
      toast.error(msg);
      setStep("form");
    }
  };

  return (
    <div className="h-screen overflow-hidden grid lg:grid-cols-2 bg-[#FFF8F2]">
      {/* Left — Image */}
      <div className="hidden lg:block relative overflow-hidden order-1 h-full">
        <img src={hero} alt="Luxury Jewelry Maison" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/40 via-charcoal/10 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-12 xl:p-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gold mb-4">A New Chapter</p>
            <h2 className="font-display text-4xl xl:text-7xl text-white leading-[1.1] mb-4">
              Heirlooms,<br /><em className="text-gold italic">written for you.</em>
            </h2>
            <p className="text-white text-base xl:text-lg max-w-sm leading-relaxed font-medium italic">
              "Join our circle of collectors and wear pieces that tell your unique story."
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center justify-center p-6 lg:p-8 order-2 h-full overflow-y-auto">
        <AnimatePresence mode="wait">

          {/* ── STEP 1: Signup Form ── */}
          {step === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm flex flex-col justify-center"
            >
              <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
                <span className="font-display text-2xl xl:text-3xl font-bold tracking-tight text-charcoal">Vrindā<span className="text-gold">.</span></span>
              </Link>

              <h1 className="font-display text-2xl xl:text-4xl text-charcoal mb-1 tracking-tight">Become a Member</h1>
              <p className="text-charcoal/80 text-xs mb-6 font-bold uppercase tracking-widest">
                Already have an account?{" "}
                <Link to="/login" className="text-gold hover:text-charcoal transition-colors underline underline-offset-4">Sign in</Link>
              </p>

              <form onSubmit={handleSubmit(onSignup)} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>First name</Label>
                    <input {...register("firstName")} className={inputCls(!!errors.firstName)} />
                    {errors.firstName && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <Label>Last name</Label>
                    <input {...register("lastName")} className={inputCls(!!errors.lastName)} />
                    {errors.lastName && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.lastName.message}</p>}
                  </div>
                </div>

                <div>
                  <Label>Username</Label>
                  <input {...register("username")} placeholder="e.g. priya_sharma" className={inputCls(!!errors.username)} />
                  {errors.username && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.username.message}</p>}
                </div>

                <div>
                  <Label>Email Address</Label>
                  <input type="email" {...register("email")} className={inputCls(!!errors.email)} />
                  {errors.email && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.email.message}</p>}
                </div>

                <div>
                  <Label>Phone <span className="normal-case font-medium opacity-70 ml-1">(Optional)</span></Label>
                  <input type="tel" {...register("phone")} placeholder="+91 98765 43210" className={inputCls(false)} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Password</Label>
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} {...register("password")} className={`${inputCls(!!errors.password)} pr-10`} />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.password.message}</p>}
                  </div>
                  <div>
                    <Label>Confirm</Label>
                    <input type={showPass ? "text" : "password"} {...register("confirmPassword")} className={inputCls(!!errors.confirmPassword)} />
                    {errors.confirmPassword && <p className="text-[9px] font-bold text-rose mt-1 px-1">{errors.confirmPassword.message}</p>}
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 mt-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? "CREATING..." : "Create account"}
                </button>
              </form>

              <p className="text-[9px] font-bold text-charcoal/70 text-center mt-6 leading-relaxed uppercase tracking-widest">
                By creating an account, you agree to our{" "}
                <a href="#" className="text-charcoal/90 hover:text-gold">Terms</a> &{" "}
                <a href="#" className="text-charcoal/90 hover:text-gold">Privacy Policy</a>
              </p>
            </motion.div>
          )}

          {/* ── STEP 2: Verification ── */}
          {step === "verify" && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm"
            >
              <Link to="/" className="inline-flex items-center gap-3 mb-8 group">
                <span className="font-display text-2xl font-bold tracking-tight text-charcoal">Vrindā<span className="text-gold">.</span></span>
              </Link>

              {/* Progress indicators */}
              <div className="flex items-center gap-3 mb-8">
                {/* Email step */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
                  emailVerified ? "bg-green-100 text-green-700" : verifyStep === "email" ? "bg-gold/15 text-gold" : "bg-muted text-muted-foreground"
                }`}>
                  {emailVerified
                    ? <CheckCircle2 className="w-3.5 h-3.5" />
                    : <Mail className="w-3.5 h-3.5" />}
                  Email
                </div>
                <div className="flex-1 h-px bg-[#EFE7DD]" />
                {/* Phone step — only if phone provided */}
                {formValues?.phone && (
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
                    verifyStep === "done" ? "bg-green-100 text-green-700" : verifyStep === "phone" ? "bg-gold/15 text-gold" : "bg-muted text-muted-foreground"
                  }`}>
                    <Phone className="w-3.5 h-3.5" />
                    Phone
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait">

                {/* Email OTP */}
                {verifyStep === "email" && (
                  <motion.div key="email-otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                    <div>
                      <h2 className="font-display text-3xl font-bold text-charcoal mb-1">Verify Email</h2>
                      <p className="text-sm text-charcoal/60 font-medium">
                        We sent a 4-digit code to{" "}
                        <span className="font-bold text-charcoal">{formValues?.email}</span>
                      </p>
                    </div>

                    <OtpInput value={emailOtp} onChange={setEmailOtp} />

                    {otpError && (
                      <p className="text-center text-[11px] font-bold text-rose">{otpError}</p>
                    )}

                    <button
                      onClick={handleVerifyEmail}
                      disabled={emailOtp.length < 4 || verifying}
                      className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-40"
                    >
                      {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                      {verifying ? "Verifying..." : "Verify Email"}
                    </button>

                    <p className="text-center text-[10px] text-charcoal/50 font-bold uppercase tracking-widest">
                      Didn't receive?{" "}
                      <button onClick={() => toast.info("OTP resent!")} className="text-gold hover:underline">Resend OTP</button>
                    </p>

                    <button onClick={() => setStep("form")} className="flex items-center gap-1.5 text-[10px] font-bold text-charcoal/50 uppercase tracking-widest hover:text-charcoal transition-colors">
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to form
                    </button>
                  </motion.div>
                )}

                {/* Phone OTP */}
                {verifyStep === "phone" && formValues?.phone && (
                  <motion.div key="phone-otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                    <div>
                      <h2 className="font-display text-3xl font-bold text-charcoal mb-1">Verify Phone</h2>
                      <p className="text-sm text-charcoal/60 font-medium">
                        We sent a 4-digit code to{" "}
                        <span className="font-bold text-charcoal">{formValues.phone}</span>
                      </p>
                    </div>

                    <OtpInput value={phoneOtp} onChange={setPhoneOtp} />

                    {otpError && (
                      <p className="text-center text-[11px] font-bold text-rose">{otpError}</p>
                    )}

                    <button
                      onClick={handleVerifyPhone}
                      disabled={phoneOtp.length < 4 || verifying || loading}
                      className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-40"
                    >
                      {verifying || loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                      {verifying || loading ? "Creating account..." : "Verify Phone"}
                    </button>

                    <p className="text-center text-[10px] text-charcoal/50 font-bold uppercase tracking-widest">
                      Didn't receive?{" "}
                      <button onClick={() => toast.info("OTP resent!")} className="text-gold hover:underline">Resend OTP</button>
                    </p>
                  </motion.div>
                )}

              </AnimatePresence>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default Signup;
