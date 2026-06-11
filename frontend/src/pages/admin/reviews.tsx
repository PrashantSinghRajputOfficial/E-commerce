import { PageHeader } from "@/components/admin/PageHeader";
import { Star, Check, X, Flag, MessageSquare, ShieldCheck, ThumbsUp, MoreHorizontal, Clock, Loader2, AlertCircle, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReviews } from "@/hooks/useReviews";
import { useKPIs } from "@/hooks/useAnalytics";
import { useProducts } from "@/hooks/useProducts";

function ReviewsPage() {
  const { data: reviews, loading, error, createReview, updateReviewStatus, deleteReview, refresh } = useReviews();
  const { data: kpis, loading: kpiLoading } = useKPIs();
  const { data: products } = useProducts();

  const [showAddModal, setShowAddModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [newReview, setNewReview] = useState({ product: "", rating: 5, comment: "" });

  const handleAction = async (id: number | string, action: string) => {
    // action is "approved" or "rejected"
    const targetStatus = action.toLowerCase();
    console.log(`[ReviewsPage] Initializing transition to ${targetStatus} for whisper ${id}...`);
    
    // We now use updateReviewStatus for both approved and rejected
    const res = await updateReviewStatus(id, targetStatus);
    
    if (res.success) {
      toast.success(`Whisper ${targetStatus} successfully in the Maison vault`);
      refresh(); // Force refresh to sync stats and move item to correct section
    } else {
      console.error(`[ReviewsPage] Failed to sync ${targetStatus} action:`, res.error);
      toast.error(`Workflow Failed: ${res.error || "Vault synchronization error."}`);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.product || !newReview.comment) return;
    
    setModalLoading(true);
    try {
      const res = await createReview({
        product: Number(newReview.product),
        rating: Number(newReview.rating),
        comment: newReview.comment,
        status: "approved" // Admin reviews are auto-approved
      });
      
      if (res.success) {
        toast.success("Artisanal whisper established in the vault");
        setShowAddModal(false);
        setNewReview({ product: "", rating: 5, comment: "" });
        refresh();
      } else {
        toast.error(`Establishment failed: ${res.error}`);
      }
    } finally {
      setModalLoading(false);
    }
  };

  const { approved, rejected } = useMemo(() => {
    const list = Array.isArray(reviews) ? reviews : [];
    return {
      approved: list.filter(r => r.status?.toLowerCase() !== 'rejected'),
      rejected: list.filter(r => r.status?.toLowerCase() === 'rejected')
    };
  }, [reviews]);

  const stats = useMemo(() => {
    const total = kpis?.reviews?.total ?? (reviews || []).length;
    const pendingCount = kpis?.reviews?.pending ?? approved.filter(r => r.status?.toLowerCase() === 'pending').length;
    
    // Only calculate average based on verified (approved) masterpieces
    const verifiedReviews = approved.filter(r => r.status?.toLowerCase() === 'approved');
    const verifiedTotal = verifiedReviews.length;
    const avg = verifiedTotal > 0 
      ? (verifiedReviews.reduce((s: any, r: any) => s + r.rating, 0) / verifiedTotal).toFixed(1) 
      : "0.0";
    
    let verifiedPct = kpis?.reviews?.verified_percentage;
    if (verifiedPct === undefined && total > 0) {
      verifiedPct = Math.round(((approved.length - pendingCount) / total) * 100);
    }
    
    return [
      { label: "Public Sentiment", value: avg, sub: "Verified Average", icon: Star, color: "text-gold" },
      { label: "Voices Heard", value: total.toLocaleString(), sub: "Authentic stories", icon: MessageSquare, color: "text-primary" },
      { label: "Pending Curation", value: pendingCount, sub: "Action required", icon: Clock, color: "text-amber-600" },
      { label: "Verified Mastery", value: `${verifiedPct || 0}%`, sub: "Confirmed patrons", icon: ShieldCheck, color: "text-emerald-600" },
    ];
  }, [reviews, kpis, approved]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Whisper Node Offline</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Reconnect</button>
      </div>
    );
  }

  const handlePurge = async () => {
    if (!confirm("CRITICAL ACTION: Are you certain you want to purge all whisper records? This will permanently delete every patron story from the Maison vault.")) return;
    
    try {
      console.log("[ReviewsPage] Initializing vault purge protocol...");
      for (const r of reviews) {
        await deleteReview(r.id);
      }
      toast.success("Maison vault has been purged of all whispers");
      refresh();
    } catch (err) {
      toast.error("Purge protocol failed. Some records may remain.");
    }
  };

  const ReviewCard = ({ r, i }: { r: any, i: number }) => {
    const isApproved = r.status?.toLowerCase() === 'approved';
    const isRejected = r.status?.toLowerCase() === 'rejected';
    const isPending  = !isApproved && !isRejected;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ delay: i * 0.05 }}
        className={`bg-card rounded-[2rem] border shadow-sm transition-all relative group
          ${isRejected ? "opacity-55 border-border/30 bg-muted/20" : "border-border/50 hover:border-gold/30 hover:shadow-md"}`}
      >
        <div className="p-6 flex flex-col sm:flex-row gap-5">

          {/* Product thumbnail */}
          {r.product_image && (
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-muted shrink-0 border border-border/40">
              <img src={r.product_image} alt={r.product_name} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-2">

            {/* Top row: stars + product + status badge */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className={`w-3.5 h-3.5 ${idx < r.rating ? "text-gold fill-gold" : "text-muted-foreground/30"}`} />
                ))}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                {r.product_name || `Product #${r.product}`}
              </span>
              {isApproved && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Approved
                </span>
              )}
              {isPending && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Pending
                </span>
              )}
              {isRejected && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[8px] font-black uppercase tracking-widest">Rejected</span>
              )}
            </div>

            {/* Review comment */}
            <p className="text-sm font-medium italic text-foreground/80 leading-relaxed">"{r.comment}"</p>

            {/* Bottom row: user + date */}
            <div className="flex items-center gap-3 pt-1">
              <div className="w-7 h-7 rounded-xl bg-muted border border-border/60 flex items-center justify-center text-[11px] font-bold text-primary shrink-0">
                {(r.user_initial || r.username?.[0] || "P").toUpperCase()}
              </div>
              <div>
                <p className="text-[11px] font-bold text-foreground leading-none">
                  {r.user_full_name && r.user_full_name !== r.username ? r.user_full_name : r.username || "Patron"}
                  {r.username && r.user_full_name && r.user_full_name !== r.username &&
                    <span className="text-muted-foreground font-normal ml-1">@{r.username}</span>
                  }
                </p>
                <p className="text-[9px] text-muted-foreground mt-0.5 uppercase tracking-widest">
                  {new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex sm:flex-col gap-2 shrink-0">
            {!isApproved && (
              <button
                onClick={() => handleAction(r.id, "approved")}
                className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-xs active:scale-95"
                title="Approve"
              >
                <Check className="w-4 h-4" />
              </button>
            )}
            {!isRejected && (
              <button
                onClick={() => handleAction(r.id, "rejected")}
                className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-xs active:scale-95"
                title="Reject"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {isApproved && (
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center" title="Approved">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in pb-12 text-foreground">
      <PageHeader 
        title="Patron Whispers" 
        subtitle="Moderating the shared stories and experiences of our collection." 
        actions={
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePurge}
              className="h-10 px-4 rounded-xl bg-background border border-rose-500/20 text-rose-500 text-[10px] font-bold uppercase tracking-widest hover:bg-rose-500/10 transition-colors flex items-center gap-2"
              title="Delete all records"
            >
              Purge Vault
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Whisper
            </button>
          </div>
        }
      />
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
        {stats.map((s, i) => (
          <motion.div 
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card rounded-3xl p-6 border border-border/60 shadow-sm flex flex-col justify-between group hover:shadow-elegant transition-all duration-500"
          >
             <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{s.label}</p>
                <s.icon className={`w-4 h-4 ${s.color}`} />
             </div>
             <div>
                <div className="font-display text-3xl font-bold text-foreground">
                  {kpiLoading ? "..." : s.value}
                </div>
                <p className="text-[10px] font-semibold text-muted-foreground mt-2">
                  {kpiLoading ? "Analyzing..." : s.sub}
                </p>
             </div>
          </motion.div>
        ))}
      </div>

      <div className="space-y-20">
        {/* APPROVED SECTION */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h3 className="font-display text-2xl font-bold text-foreground">Verified Masterpieces</h3>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest">{approved.length} Live</span>
            <div className="h-px flex-1 bg-border/40" />
          </div>
          <div className="space-y-6">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
            ) : approved.length === 0 ? (
              <p className="text-muted-foreground italic text-sm py-4">No verified or pending whispers available.</p>
            ) : (
              <AnimatePresence mode="popLayout">
                {approved.map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
              </AnimatePresence>
            )}
          </div>
        </section>

        {/* REJECTED SECTION */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h3 className="font-display text-2xl font-bold text-foreground text-muted-foreground/60">Archived Whispers</h3>
            <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-black uppercase tracking-widest">{rejected.length} Hidden</span>
            <div className="h-px flex-1 bg-border/40" />
          </div>
          <div className="space-y-6">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-8 h-8 text-primary/50 animate-spin" />
              </div>
            ) : rejected.length === 0 ? (
              <p className="text-muted-foreground italic text-sm py-4">No archived whispers found.</p>
            ) : (
              <AnimatePresence mode="popLayout">
                {rejected.map((r, i) => <ReviewCard key={r.id} r={r} i={i} />)}
              </AnimatePresence>
            )}
          </div>
        </section>
      </div>

      {/* Add Whisper Modal ... same as before ... */}

      {/* Add Whisper Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] w-full max-w-lg overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-border/40 flex justify-between items-center bg-muted/10">
                <div>
                  <h2 className="font-display text-3xl font-bold text-foreground">Record Whisper</h2>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">Establish a new artisanal story in the Maison vault.</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleAddReview} className="p-8 space-y-6">
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Select Masterpiece</span>
                    <select 
                      required
                      value={newReview.product}
                      onChange={(e) => setNewReview({...newReview, product: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2 appearance-none"
                    >
                      <option value="">Select a product...</option>
                      {products?.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Artisanal Rating</span>
                    <div className="flex gap-2 mt-2">
                       {[1,2,3,4,5].map(i => (
                         <button 
                          key={i} type="button" 
                          onClick={() => setNewReview({...newReview, rating: i})}
                          className="hover:scale-110 transition-transform"
                         >
                           <Star className={`w-8 h-8 ${i <= newReview.rating ? "text-gold fill-gold" : "text-muted"}`} />
                         </button>
                       ))}
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">The Narrative</span>
                    <textarea 
                      required
                      value={newReview.comment}
                      onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                      className="w-full h-32 px-5 py-4 rounded-2xl bg-muted/30 border border-transparent focus:border-primary/30 focus:bg-background transition-all outline-none text-sm font-medium mt-2 resize-none" 
                      placeholder="Share the story of this acquisition..."
                    />
                  </label>
                </div>

                <button 
                  disabled={modalLoading}
                  className="w-full h-14 bg-primary text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-gold active:scale-[0.98] disabled:opacity-50 mt-4"
                >
                  {modalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Archive Whisper
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReviewsPage;
