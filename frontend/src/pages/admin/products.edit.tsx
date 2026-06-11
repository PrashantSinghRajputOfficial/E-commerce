import { useParams, useNavigate, Link } from "react-router-dom";
import { PageHeader } from "@/components/admin/PageHeader";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Save, ArrowLeft, Tag, IndianRupee, Boxes, ShieldCheck, ChevronRight, Loader2, AlertCircle } from "lucide-react";
import { useProduct, useProducts, useCategories } from "@/hooks/useProducts";
import { productsApi } from "@/lib/api";

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-white focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none";

function ProductsEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, loading, error } = useProduct(id);
  const { data: categories } = useCategories();
  const { updateProduct } = useProducts();

  const [form, setForm] = useState({
    name: "",
    price: "",
    discount_price: "",
    stock: "",
    category_id: "",
    description: "",
    is_featured: false,
    display_section: "all",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        price: product.price.toString(),
        discount_price: product.discount_price?.toString() || "",
        stock: product.stock.toString(),
        category_id: product.category?.id?.toString() || "",
        description: product.description,
        is_featured: product.is_featured,
        display_section: (product as any).display_section || "all",
      });
    }
  }, [product]);

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (error || !product) {
    return (
      <div className="text-center py-32 font-body">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <p className="text-gray-muted font-display text-2xl italic">Masterpiece not found in the Maison records.</p>
        <Link to="/admin/products" className="mt-8 inline-flex items-center gap-2 text-primary hover:underline text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        discount_price: form.discount_price ? parseFloat(form.discount_price) : null,
        stock: parseInt(form.stock),
      };
      const success = await updateProduct(id!, payload);
      if (success) {
        toast.success("Artisanal records archived successfully");
        navigate("/admin/products");
      } else {
        toast.error("Failed to update records");
      }
    } catch {
      toast.error("An error occurred while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto animate-fade-in pb-20 font-body">
       <Link to="/admin/products" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Catalog
      </Link>
      
      <PageHeader
        title="Refine Bangle"
        subtitle={`Modifying the digital presence of ${product.name}.`}
        actions={
          <button 
            form="product-edit-form"
            type="submit"
            disabled={saving}
            className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Update Records
          </button>
        }
      />

      <form id="product-edit-form" onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
           <div className="bg-white rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-8">
              <div className="flex items-center gap-3 pb-4 border-b border-border/20">
                 <div className="w-10 h-10 rounded-2xl bg-cream flex items-center justify-center text-primary"><Tag className="w-5 h-5" /></div>
                 <h3 className="font-display text-2xl font-bold text-foreground">Core Parameters</h3>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Collection Identity</label>
                  <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Narrative</label>
                  <textarea 
                    className={`${inputCls} h-32 py-4 resize-none`} 
                    value={form.description} 
                    onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Collection (Category)</label>
                    <select 
                      className={inputCls} 
                      value={form.category_id} 
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    >
                      <option value="">Select a collection</option>
                      {categories.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Display Section</label>
                    <select
                      className={inputCls}
                      value={form.display_section}
                      onChange={(e) => setForm({ ...form, display_section: e.target.value })}
                    >
                      <option value="all">All (Collections)</option>
                      <option value="heritage">Heritage</option>
                      <option value="everyday">Everyday</option>
                      <option value="bridal">Bridal</option>
                      <option value="solid-gold">Solid Gold</option>
                    </select>
                  </div>

                   <div className="flex flex-col justify-end">
                    <label className="flex items-center justify-between p-4 rounded-2xl bg-cream/30 border border-transparent hover:border-gold/20 transition-all cursor-pointer group">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-muted group-hover:text-foreground transition-colors">Spotlight Status</span>
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          checked={form.is_featured} 
                          onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} 
                          className="peer sr-only" 
                        />
                        <div className="w-10 h-5.5 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                        <div className="absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform peer-checked:translate-x-4.5" />
                      </div>
                    </label>
                  </div>
                </div>
              </div>
           </div>

           <div className="bg-cream/30 rounded-[2rem] border border-border/30 p-8 flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-white border border-border/60 flex items-center justify-center text-gold shadow-xs">
                    <ShieldCheck className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="text-sm font-bold text-foreground leading-none">Integrity Lock</p>
                    <p className="text-[11px] text-muted-foreground font-medium mt-1">Changes are monitored for catalogue consistency.</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="space-y-10">
          <div className="bg-white rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-2">
               <IndianRupee className="w-5 h-5 text-gold" />
               <h3 className="font-display text-xl font-bold text-foreground">Value Matrix</h3>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Current Price (₹)</label>
              <input type="number" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Discount Price (₹)</label>
              <input type="number" className={inputCls} value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} />
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-2">
               <Boxes className="w-5 h-5 text-gold" />
               <h3 className="font-display text-xl font-bold text-foreground">Logistics Node</h3>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 ml-1">Available Units</label>
              <input type="number" className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProductsEdit;
