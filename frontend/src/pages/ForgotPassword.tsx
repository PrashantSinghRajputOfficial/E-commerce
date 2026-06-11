import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import hero from "@/assets/hero-bangles.jpg";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { Loader2, ArrowLeft, Mail, Phone, Eye, EyeOff, CheckCircle2, KeyRound } from "lucide-react";
import { useState, useRef } from "react";

const DUMMY_OTP = "2000";

type Step = "identify" | "choose" | "otp" | "reset" | "done";

const inputCls = "w-full h-12 px-4 rounded-xl border border-[#EFE7DD] bg-white text-sm font-bold text-charcoal outline-none transition-all focus:border-gold shadow-sm";

// 4-box OTP input
function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !refs[i].current?.value && i > 0) refs[i - 1].current?.focus();
  };

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const arr = (value + "    ").split("").slice(0, 4);
    arr[i] = digit;
    onChange(arr.join("").trimEnd());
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

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("identify");
  const [identifier, setIdentifier] = useState("");
  const [channels, setChannels] = useState<{ email: string; phone: string; list: string[] }>({ email: "", phone: "", list: [] });
  const [chosenChannel, setChosenChannel] = useState<"email" | "phone">("email");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passError, setPassError] = useState("");

  // Step 1 — find account
  const handleIdentify = async () => {
    if (!identifier.trim()) { toast.error("Enter your username or email"); return; }
    setLoading(true);
    try {
      const { data } = await authApi.forgotPasswordRequest(identifier.trim());
      if (data.channels?.length === 0) {
        // User not found — don't reveal, just show channel select with dummy
        setChannels({ email: identifier.includes("@") ? identifier : "", phone: "", list: ["email"] });
      } else {
        setChannels({ email: data.email, phone: data.phone, list: data.channels });
      }
      setChosenChannel(data.channels?.includes("email") ? "email" : "phone");
      setStep("choose");
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — choose channel & send OTP
  const handleSendOtp = () => {
    toast.success(`OTP sent to your ${chosenChannel === "email" ? "email address" : "phone number"}`);
    setOtp("");
    setOtpError("");
    setStep("otp");
  };

  // Step 3 — verify OTP
  const handleVerifyOtp = () => {
    setOtpError("");
    if (otp !== DUMMY_OTP) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }
    setStep("reset");
  };

  // Step 4 — reset password
  const handleReset = async () => {
    setPassError("");
    if (newPassword.length < 6) { setPassError("Minimum 6 characters"); return; }
    if (newPassword !== confirmPassword) { setPassError("Passwords do not match"); return; }
    setLoading(true);
    try {
      await authApi.forgotPasswordReset(identifier.trim(), newPassword);
      setStep("done");
    } catch {
      toast.error("Reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const maskedEmail = (e: string) => {
    const [local, domain] = e.split("@");
    return `${local.slice(0, 2)}${"*".repeat(Math.max(local.length - 2, 2))}@${domain}`;
  };

  const maskedPhone = (p: string) => `${p.slice(0, 3)}${"*".repeat(Math.max(p.length - 6, 3))}${p.slice(-3)}`;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FFF8F2]">
      {/* Left form */}
      <div className="flex items-center justify-center p-8 lg:p-16 order-2 lg:order-1">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2 mb-10 group">
            <span className="font-display text-3xl font-bold tracking-tight text-charcoal">Vrindā<span className="text-gold">.</span></span>
          </Link>

          <AnimatePresence mode="wait">

            {/* ── STEP 1: Identify ── */}
            {step === "identify" && (
              <motion.div key="identify" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
                <div>
                  <h1 className="font-display text-3xl font-bold text-charcoal mb-1">Forgot Password?</h1>
                  <p className="text-sm text-charcoal/60 font-medium">Enter your username or email to get started.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em] block px-1">Username or Email</label>
                  <input
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleIdentify()}
                    className={inputCls}
                    placeholder="priya@example.com or priya_sharma"
                  />
                </div>

                <button onClick={handleIdentify} disabled={loading}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {loading ? "Looking up..." : "Continue"}
                </button>

                <Link to="/login" className="flex items-center gap-1.5 text-[10px] font-bold text-charcoal/50 uppercase tracking-widest hover:text-charcoal transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to login
                </Link>
              </motion.div>
            )}

            {/* ── STEP 2: Choose channel ── */}
            {step === "choose" && (
              <motion.div key="choose" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
                <div>
                  <h1 className="font-display text-3xl font-bold text-charcoal mb-1">Send OTP Via</h1>
                  <p className="text-sm text-charcoal/60 font-medium">Choose where you'd like to receive your verification code.</p>
                </div>

                <div className="space-y-3">
                  {channels.list.includes("email") && (
                    <button
                      onClick={() => setChosenChannel("email")}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                        chosenChannel === "email" ? "border-gold bg-gold/5" : "border-[#EFE7DD] bg-white hover:border-gold/40"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${chosenChannel === "email" ? "bg-gold/20" : "bg-[#F8F6F2]"}`}>
                        <Mail className={`w-5 h-5 ${chosenChannel === "email" ? "text-gold" : "text-charcoal/40"}`} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-charcoal/60 mb-0.5">Email</p>
                        <p className="text-sm font-bold text-charcoal">
                          {channels.email ? maskedEmail(channels.email) : "Your registered email"}
                        </p>
                      </div>
                      {chosenChannel === "email" && <CheckCircle2 className="w-5 h-5 text-gold ml-auto" />}
                    </button>
                  )}

                  {channels.list.includes("phone") && channels.phone && (
                    <button
                      onClick={() => setChosenChannel("phone")}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                        chosenChannel === "phone" ? "border-gold bg-gold/5" : "border-[#EFE7DD] bg-white hover:border-gold/40"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${chosenChannel === "phone" ? "bg-gold/20" : "bg-[#F8F6F2]"}`}>
                        <Phone className={`w-5 h-5 ${chosenChannel === "phone" ? "text-gold" : "text-charcoal/40"}`} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-charcoal/60 mb-0.5">Phone</p>
                        <p className="text-sm font-bold text-charcoal">{maskedPhone(channels.phone)}</p>
                      </div>
                      {chosenChannel === "phone" && <CheckCircle2 className="w-5 h-5 text-gold ml-auto" />}
                    </button>
                  )}
                </div>

                <button onClick={handleSendOtp}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98]"
                >
                  Send OTP
                </button>

                <button onClick={() => setStep("identify")} className="flex items-center gap-1.5 text-[10px] font-bold text-charcoal/50 uppercase tracking-widest hover:text-charcoal transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              </motion.div>
            )}

            {/* ── STEP 3: OTP ── */}
            {step === "otp" && (
              <motion.div key="otp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
                <div>
                  <h1 className="font-display text-3xl font-bold text-charcoal mb-1">Enter OTP</h1>
                  <p className="text-sm text-charcoal/60 font-medium">
                    We sent a 4-digit code to your {chosenChannel === "email" ? "email" : "phone"}.
                  </p>
                </div>

                <OtpInput value={otp} onChange={setOtp} />

                {otpError && <p className="text-center text-[11px] font-bold text-rose-500">{otpError}</p>}

                <button onClick={handleVerifyOtp} disabled={otp.length < 4}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] disabled:opacity-40"
                >
                  Verify OTP
                </button>

                <div className="flex items-center justify-between">
                  <button onClick={() => setStep("choose")} className="flex items-center gap-1.5 text-[10px] font-bold text-charcoal/50 uppercase tracking-widest hover:text-charcoal transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button onClick={() => { setOtp(""); toast.info("OTP resent!"); }} className="text-[10px] font-bold text-gold uppercase tracking-widest hover:underline">
                    Resend OTP
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── STEP 4: New Password ── */}
            {step === "reset" && (
              <motion.div key="reset" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
                <div>
                  <h1 className="font-display text-3xl font-bold text-charcoal mb-1">New Password</h1>
                  <p className="text-sm text-charcoal/60 font-medium">Choose a strong new password for your account.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em] block px-1">New Password</label>
                    <div className="relative">
                      <input
                        type={showPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={`${inputCls} pr-12`}
                        placeholder="Min 6 characters"
                      />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em] block px-1">Confirm Password</label>
                    <input
                      type={showPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={inputCls}
                      placeholder="Repeat password"
                    />
                  </div>

                  {passError && <p className="text-[11px] font-bold text-rose-500 px-1">{passError}</p>}
                </div>

                <button onClick={handleReset} disabled={loading}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {step === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <div>
                  <h1 className="font-display text-3xl font-bold text-charcoal mb-2">Password Reset!</h1>
                  <p className="text-sm text-charcoal/60 font-medium">Your password has been updated successfully.</p>
                </div>
                <button onClick={() => navigate("/login")}
                  className="w-full h-12 rounded-2xl bg-charcoal text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98]"
                >
                  Back to Login
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Right image */}
      <div className="hidden lg:block relative overflow-hidden order-1 lg:order-2">
        <img src={hero} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/20 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gold mb-6">Maison Support</p>
            <h2 className="font-display text-5xl md:text-7xl text-white leading-[1.1] mb-6">
              We've got<br />your back.
            </h2>
            <p className="text-white/70 text-lg max-w-sm leading-relaxed font-medium italic">
              "Regain access to your Vrindā Maison account in just a few steps."
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
