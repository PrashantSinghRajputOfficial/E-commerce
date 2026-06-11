import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Loader2, X, Tag, Globe, ShieldCheck, ChevronRight, IndianRupee, Boxes, FileText, Upload, Link2 as LinkIcon } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { toast } from "sonner";
import { productsApi, uploadApi } from "@/lib/api";
import { motion } from "framer-motion";
import { useCategories } from "@/hooks/useProducts";

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-[0.15em] ml-1">
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
      </span>
      <div className="mt-2 relative group">{children}</div>
    </label>
  );
}

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-background focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none placeholder:text-muted-foreground/40 dark:bg-muted/50 dark:focus:bg-muted/70";

function AddProduct() {
  const navigate = useNavigate();
  const { data: categories } = useCategories();
  const [loading, setLoading] = useState(false);
  const [draftLoading, setDraftLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    discount_price: "",
    stock: "",
    category_id: "",
    is_featured: false,
    material: "Gold Plated",
    color: "Gold",
    image: "",
    display_section: "all",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
      ...(name === "name" ? { slug: value.toLowerCase().replace(/ /g, '-') } : {})
    }));
  };
  
  const handlePublish = async () => {
    if (!formData.name || !formData.price || !formData.stock) {
      toast.error("Please define the essential parameters (Name, Price, Stock)");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        material: formData.material,
        color: formData.color,
        image: formData.image,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: parseInt(formData.stock),
        category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
        is_featured: formData.is_featured,
        status: "Active",
        display_section: formData.display_section,
      };
      
      await productsApi.create(payload);
      toast.success("Masterpiece published to Maison catalog");
      navigate("/admin/products");
    } catch (err: any) {
      console.error("[Products] Publication failed:", err.response?.data || err.message);
      const backendError = err.response?.data;
      const errorMsg = typeof backendError === 'object' 
        ? Object.entries(backendError).map(([k, v]) => `${k}: ${v}`).join(', ')
        : "Failed to publish masterpiece";
      
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!formData.name) {
      toast.error("At least a name is required to preserve a draft.");
      return;
    }

    setDraftLoading(true);
    try {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        material: formData.material,
        color: formData.color,
        image: formData.image,
        price: formData.price ? parseFloat(formData.price) : 0,
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: formData.stock ? parseInt(formData.stock) : 0,
        category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
        is_featured: formData.is_featured,
        status: "Draft",
        display_section: formData.display_section,
      };
      
      await productsApi.create(payload);
      toast.success("Artisanal draft preserved in the vault");
      navigate("/admin/products");
    } catch (err: any) {
      console.error("[Products] Draft save failed:", err.response?.data || err.message);
      const backendError = err.response?.data;
      const errorMsg = typeof backendError === 'object' 
        ? Object.entries(backendError).map(([k, v]) => `${k}: ${v}`).join(', ')
        : "Failed to preserve draft";

      toast.error(errorMsg);
    } finally {
      setDraftLoading(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in pb-20 font-body">
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Catalog
      </Link>
      
      <PageHeader
        title="Curate New Masterpiece"
        subtitle="Introduce a new handcrafted bangle to the Maison's digital vault."
        actions={
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSaveDraft}
              disabled={loading || draftLoading}
              className="h-12 px-8 rounded-2xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50 flex items-center gap-2 dark:hover:bg-muted/80"
            >
              {draftLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              Save Draft
            </button>
            <button 
              onClick={handlePublish}
              disabled={loading || draftLoading}
              className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Archiving...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" /> Publish Masterpiece
                </>
              )}
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Core Info */}
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
            <div className="flex items-center gap-3 pb-4 border-b border-border/20">
               <div className="w-10 h-10 rounded-2xl bg-cream flex items-center justify-center text-primary"><Tag className="w-5 h-5" /></div>
               <h3 className="font-display text-2xl font-bold text-foreground">Core Identity</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Field label="Collection Display Name" required>
                  <input name="name" value={formData.name} onChange={handleChange} className={inputCls} placeholder="e.g. Royal Kundan Heritage Kada" />
                </Field>
              </div>

              <Field label="Maison Collection (Category)" required>
                <select name="category_id" value={formData.category_id} onChange={handleChange} className={inputCls}>
                  <option value="">Select a collection</option>
                  {(categories || []).map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Display Section">
                <select name="display_section" value={formData.display_section} onChange={handleChange} className={inputCls}>
                  <option value="all">All (Collections)</option>
                  <option value="heritage">Heritage</option>
                  <option value="everyday">Everyday</option>
                  <option value="bridal">Bridal</option>
                  <option value="solid-gold">Solid Gold</option>
                </select>
              </Field>

              <Field label="Artisanal Material">
                 <input name="material" value={formData.material} onChange={handleChange} className={inputCls} placeholder="e.g. 24K Gold Plated" />
              </Field>

              <div className="md:col-span-2">
                <Field label="Artisan's Narrative (Description)">
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    className={`${inputCls} h-40 py-5 resize-none leading-relaxed`} 
                    placeholder="Describe the soul of this piece — the materials, the inspiration, and the craftsmanship..." 
                  />
                </Field>
              </div>
            </div>
          </div>

          {/* Media Vault */}
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-border/20">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cream flex items-center justify-center text-primary"><ImagePlus className="w-5 h-5" /></div>
                  <h3 className="font-display text-2xl font-bold text-foreground">Visual Asset</h3>
               </div>
               {imageUploading && (
                 <div className="flex items-center gap-2 text-[10px] font-bold text-gold uppercase tracking-widest">
                   <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                 </div>
               )}
            </div>

            <div className="space-y-6">
              {/* Direct Upload Zone */}
              <div
                onClick={() => !imageUploading && fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-3xl transition-all ${
                  imageUploading
                    ? "border-gold/40 bg-gold/5 cursor-not-allowed"
                    : "border-border hover:border-gold/50 hover:bg-cream/30 cursor-pointer"
                }`}
              >
                {formData.image ? (
                  <div className="relative aspect-video rounded-3xl overflow-hidden">
                    <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFormData(p => ({ ...p, image: "" })); }}
                      className="absolute top-3 right-3 w-8 h-8 bg-charcoal/80 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-14 gap-3 text-muted-foreground">
                    {imageUploading ? (
                      <Loader2 className="w-8 h-8 animate-spin text-gold" />
                    ) : (
                      <Upload className="w-8 h-8" />
                    )}
                    <p className="text-sm font-semibold">
                      {imageUploading ? "Uploading to Cloudinary..." : "Click to upload product image"}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest">JPG, PNG, WebP · Max 5MB</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error("File must be under 5MB");
                    return;
                  }
                  setImageUploading(true);
                  try {
                    const { data } = await uploadApi.productImage(file);
                    setFormData(p => ({ ...p, image: data.url }));
                    toast.success("Image uploaded successfully");
                  } catch {
                    toast.error("Image upload failed");
                  } finally {
                    setImageUploading(false);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }
                }}
              />

              {/* Manual URL fallback */}
              <div className="pt-4 border-t border-border/20">
                <Field label="Or paste image URL directly">
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold" />
                    <input
                      name="image"
                      value={formData.image}
                      onChange={handleChange}
                      className={`${inputCls} pl-12`}
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                  </div>
                </Field>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-10">
          {/* Pricing Node */}
          <div className="bg-card rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-2">
               <IndianRupee className="w-5 h-5 text-gold" />
               <h3 className="font-display text-xl font-bold text-foreground">Value Matrix</h3>
            </div>
            <Field label="Patron Price (₹)" required>
              <input name="price" value={formData.price} onChange={handleChange} className={inputCls} placeholder="12499" />
            </Field>
            <Field label="Member Discount (₹)">
              <input name="discount_price" value={formData.discount_price} onChange={handleChange} className={inputCls} placeholder="9999" />
            </Field>
          </div>

          {/* Logistics Node */}
          <div className="bg-card rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-2">
               <Boxes className="w-5 h-5 text-gold" />
               <h3 className="font-display text-xl font-bold text-foreground">Logistics Node</h3>
            </div>
            <Field label="Available Inventory" required>
              <input name="stock" value={formData.stock} onChange={handleChange} className={inputCls} placeholder="50" />
            </Field>
            
            <div className="space-y-3 mt-4">
              {[
                { name: "is_featured", label: "Feature in Maison Spotlight" },
              ].map((opt) => (
                <label key={opt.name} className="flex items-center justify-between py-1 group cursor-pointer">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{opt.label}</span>
                  <div className="relative">
                    <input type="checkbox" name={opt.name} checked={(formData as any)[opt.name]} onChange={handleChange} className="peer sr-only" />
                    <div className="w-10 h-5.5 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                    <div className="absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform peer-checked:translate-x-4.5" />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Visibility Info */}
          <div className="bg-cream/40 rounded-[2rem] border border-gold/10 p-8">
             <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-5 h-5 text-gold" />
                <h4 className="font-bold text-sm text-foreground">Publication Integrity</h4>
             </div>
             <p className="text-xs text-muted-foreground leading-relaxed font-medium">Once published, this piece will immediately appear in the digital catalog and become eligible for global orders.</p>
             <button onClick={() => toast.info("Storefront preview coming soon")} className="mt-5 w-full h-11 rounded-xl bg-card border border-gold/20 text-[10px] font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2 hover:bg-gold hover:text-white transition-all">
                Preview Storefront <ChevronRight className="w-3.5 h-3.5" />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddProduct;
