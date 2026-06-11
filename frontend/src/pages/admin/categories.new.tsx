import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { toast } from "sonner";
import { Save, ArrowLeft, LayoutGrid, Sparkles, Globe, ShieldCheck, Loader2 } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-white focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none";

function CategoriesNew() {
  const navigate = useNavigate();
  const { createCategory } = useCategories();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", icon: "✨", featured: false });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        slug: form.name.toLowerCase().replace(/ /g, '-'),
        is_featured: form.featured,
      };
      const success = await createCategory(payload);
      if (success) {
        toast.success("New collection launched successfully");
        navigate("/admin/categories");
      } else {
        toast.error("Failed to launch collection");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[800px] mx-auto animate-fade-in pb-20 font-body">
      <Link to="/admin/categories" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Collections
      </Link>
      
      <PageHeader
        title="New Collection"
        subtitle="Define a new artisanal category for the digital storefront."
        actions={
          <button 
            form="cat-new-form"
            type="submit"
            disabled={loading}
            className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            Launch Collection
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-10">
        <div className="bg-white rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
          <div className="flex items-center gap-3 pb-4 border-b border-border/20">
             <div className="w-10 h-10 rounded-2xl bg-cream flex items-center justify-center text-primary"><LayoutGrid className="w-5 h-5" /></div>
             <h3 className="font-display text-2xl font-bold text-foreground">Collection Identity</h3>
          </div>

          <form id="cat-new-form" onSubmit={onSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Collection Name</label>
              <input 
                autoFocus
                required 
                className={inputCls} 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
                placeholder="e.g. Maharani Signature Sets" 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Visual Symbol (Emoji)</label>
                <input 
                  className={`${inputCls} text-2xl`} 
                  value={form.icon} 
                  onChange={(e) => setForm({ ...form, icon: e.target.value })} 
                />
              </div>
              
              <div className="flex flex-col justify-end">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-cream/30 border border-transparent hover:border-gold/20 transition-all cursor-pointer group">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-gray-muted group-hover:text-foreground transition-colors">Featured on Home</span>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      checked={form.featured} 
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })} 
                      className="peer sr-only" 
                    />
                    <div className="w-10 h-5.5 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                    <div className="absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform peer-checked:translate-x-4.5" />
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>

        <div className="bg-cream/40 rounded-[2rem] border border-gold/10 p-8 flex items-center gap-6">
           <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-gold shadow-xs">
              <ShieldCheck className="w-6 h-6" />
           </div>
           <div>
              <p className="text-sm font-bold text-foreground leading-none">Curation Integrity</p>
              <p className="text-[11px] text-muted-foreground font-medium mt-1">New collections will undergo visual optimization before being propagated to Maison dispatch nodes.</p>
           </div>
        </div>
      </div>
    </div>
  );
}

export default CategoriesNew;
