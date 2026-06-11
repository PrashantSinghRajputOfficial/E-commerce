import { useParams, useNavigate, Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save, ArrowLeft, LayoutGrid, Sparkles, Globe, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { useCategory, useCategories } from "@/hooks/useCategories";

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-white focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none";

function CategoriesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: category, loading, error } = useCategory(id);
  const { updateCategory } = useCategories();
  
  const [form, setForm] = useState({ name: "", icon: "🏷️", featured: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        icon: "🏷️", // icon is frontend-only or can be mapped if stored
        featured: !!category.is_featured,
      });
    }
  }, [category]);

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (error || !category) {
    return (
      <div className="text-center py-32 font-body">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <p className="text-gray-muted font-display text-2xl italic">Collection not found in the Maison records.</p>
        <Link to="/admin/categories" className="mt-8 inline-flex items-center gap-2 text-primary hover:underline text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="w-4 h-4" /> Back to Collections
        </Link>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.name.toLowerCase().replace(/ /g, '-'),
        is_featured: form.featured,
      };
      const success = await updateCategory(id!, payload);
      if (success) {
        toast.success("Collection records updated");
        navigate("/admin/categories");
      } else {
        toast.error("Failed to update records");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[800px] mx-auto animate-fade-in pb-20 font-body">
      <Link to="/admin/categories" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Collections
      </Link>
      
      <PageHeader
        title="Refine Collection"
        subtitle={`Modifying the artisanal parameters of the ${category.name} category.`}
        actions={
          <button 
            form="cat-edit-form"
            type="submit"
            disabled={saving}
            className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Curation
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-10">
        <div className="bg-white rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
          <div className="flex items-center gap-3 pb-4 border-b border-border/20">
             <div className="w-10 h-10 rounded-2xl bg-cream flex items-center justify-center text-primary"><LayoutGrid className="w-5 h-5" /></div>
             <h3 className="font-display text-2xl font-bold text-foreground">Core Parameters</h3>
          </div>

          <form id="cat-edit-form" onSubmit={onSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Collection Name</label>
              <input 
                required 
                className={inputCls} 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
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
                  <span className="text-[11px] font-bold uppercase tracking-widest text-gray-muted group-hover:text-foreground transition-colors">Spotlight Status</span>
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

        <div className="bg-gold/5 rounded-[2rem] border border-gold/10 p-8 flex items-center gap-6">
           <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-gold shadow-xs">
              <Sparkles className="w-6 h-6" />
           </div>
           <div>
              <p className="text-sm font-bold text-foreground leading-none">Visual Propagation</p>
              <p className="text-[11px] text-muted-foreground font-medium mt-1">Changes to collection attributes will instantly reflect on the Maison storefront.</p>
           </div>
        </div>
      </div>
    </div>
  );
}

export default CategoriesEdit;
