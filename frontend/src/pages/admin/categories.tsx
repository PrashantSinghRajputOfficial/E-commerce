import { useState, useMemo } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Plus, Eye, EyeOff, X, Loader2, Sparkles, LayoutGrid, MoreVertical, Edit2, AlertCircle, Check } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useCategories } from "@/hooks/useCategories";

function CategoriesPage() {
  const { data, loading, error, createCategory, updateCategory, deleteCategory, refresh } = useCategories();
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [catForm, setCatForm] = useState({ name: "", icon: "✨", featured: false });
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name) return;

    setModalLoading(true);
    try {
      const payload = {
        name: catForm.name,
        slug: catForm.name.toLowerCase().replace(/ /g, '-'),
        is_featured: catForm.featured,
        // icon can be stored in a custom field or image if backend supports it
        // for now let's just send name, slug, and is_featured
      };

      const success = editingId 
        ? await updateCategory(editingId, payload)
        : await createCategory(payload);

      if (success) {
        toast.success(editingId ? "Collection updated successfully" : "New collection introduced");
        setShowAddModal(false);
        setCatForm({ name: "", icon: "✨", featured: false });
        setEditingId(null);
      } else {
        toast.error("Failed to save collection");
      }
    } finally {
      setModalLoading(false);
    }
  };

  const startEdit = (c: any) => {
    setEditingId(c.id);
    setCatForm({ name: c.name, icon: c.icon || "✨", featured: !!c.is_featured });
    setShowAddModal(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to delete the "${name}" collection?`)) {
      const success = await deleteCategory(id);
      if (success) toast.success(`"${name}" deleted successfully`);
      else toast.error("Failed to delete collection");
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Categories Unavailable</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12">
      <PageHeader
        title="Collection Gallery"
        subtitle="Curate and organize the artisanal categories of Vrindā Maison."
        actions={
          <button 
            onClick={() => { setEditingId(null); setCatForm({ name: "", icon: "✨", featured: false }); setShowAddModal(true); }}
            className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Collection
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {data.map((c, i) => (
            <motion.div 
              key={c.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card rounded-[2rem] p-6 border border-border/60 hover:border-gold/30 shadow-sm hover:shadow-elegant transition-all duration-500 group relative"
            >
              <div className="w-16 h-16 rounded-3xl bg-muted flex items-center justify-center text-4xl mb-5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-xs group-hover:bg-card group-hover:shadow-elegant">
                {c.image ? <img src={c.image} alt="" className="w-8 h-8 object-contain" /> : (c as any).icon || "🏷️"}
              </div>

              <div className="space-y-1 pr-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-foreground truncate">{c.name}</h3>
                  {c.is_featured && (
                    <span title="Featured on Homepage">
                      <Sparkles className="w-3.5 h-3.5 text-gold animate-pulse" />
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.15em]">{c.product_count} artisanal pieces</p>
              </div>

              <div className="flex gap-2 mt-8">
                <button 
                  onClick={() => startEdit(c)}
                  className="flex-1 h-9 rounded-xl bg-background border border-border text-[10px] font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-colors flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
                <button 
                  onClick={() => handleDelete(c.id, c.name)}
                  className="w-9 h-9 rounded-xl border border-rose-100 bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
          
          <button 
            onClick={() => { setEditingId(null); setCatForm({ name: "", icon: "✨", featured: false }); setShowAddModal(true); }}
            className="rounded-[2rem] border-2 border-dashed border-border flex flex-col items-center justify-center p-6 text-muted-foreground/60 hover:border-gold/40 hover:text-primary hover:bg-muted/20 transition-all group min-h-[220px]"
          >
            <div className="w-12 h-12 rounded-full border border-current flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest">New Collection</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-card border border-border shadow-luxe rounded-[2.5rem] p-10 w-full max-w-lg overflow-hidden relative"
            >
              <div className="flex justify-between items-center mb-8 relative">
                <div>
                  <h2 className="font-display text-3xl font-bold text-foreground">{editingId ? "Refine Collection" : "New Collection"}</h2>
                  <p className="text-xs text-muted-foreground mt-1 font-medium italic">Define the essence of this category.</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>

              <form onSubmit={handleAddOrUpdate} className="space-y-6 relative">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Collection Identity</label>
                  <input 
                    autoFocus
                    required
                    value={catForm.name}
                    onChange={e => setCatForm({...catForm, name: e.target.value})}
                    className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all text-sm font-medium text-foreground outline-none"
                    placeholder="e.g. Maharani Signature Sets"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Visual Symbol</label>
                    <input 
                      value={catForm.icon}
                      onChange={e => setCatForm({...catForm, icon: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-muted/30 border border-border/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all text-2xl text-foreground outline-none"
                    />
                  </div>
                  
                  <div className="flex flex-col justify-end pb-1">
                    <label className="flex items-center gap-3 cursor-pointer group bg-muted/30 p-3 rounded-2xl border border-border/60 hover:border-gold/20 transition-all">
                      <input 
                        type="checkbox"
                        checked={catForm.featured}
                        onChange={() => setCatForm({...catForm, featured: !catForm.featured})}
                        className="hidden"
                      />

                      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${catForm.featured ? "bg-primary border-primary shadow-gold" : "bg-background border-border"}`}>
                        {catForm.featured && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">Featured</span>
                    </label>
                  </div>
                </div>

                <button 
                  disabled={modalLoading}
                  className="w-full h-14 rounded-2xl bg-primary text-white font-bold uppercase tracking-widest shadow-gold flex items-center justify-center gap-3 mt-6 hover:opacity-95 transition-all disabled:opacity-50"
                >
                  {modalLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {modalLoading ? "Processing..." : (editingId ? "Update Collection" : "Publish Collection")}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CategoriesPage;
