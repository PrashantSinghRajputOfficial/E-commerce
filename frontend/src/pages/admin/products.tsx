import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Filter, Download, Pencil, Copy, Trash2, ArrowUpDown, MoreHorizontal, Loader2, AlertCircle, ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { toast } from "sonner";
import { useProducts, mapProduct, useCategories } from "@/hooks/useProducts";
import { exportToCSV } from "@/lib/export";

export default function ProductsPage() {
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("-created_at");
  const [category, setCategory] = useState("");
  const { data: catData } = useCategories();
  
  const { data, loading, error, deleteProduct, refresh } = useProducts({ 
    search: q, 
    ordering: sortBy,
    category__name: category || undefined
  });

  const products = useMemo(() => {
    return data.map(mapProduct);
  }, [data]);

  const handleAction = async (name: string, action: string, id?: string) => {
    if (action === "Delete" && id) {
      if (confirm(`Are you sure you want to archive "${name}"?`)) {
        const success = await deleteProduct(id);
        if (success) toast.success(`"${name}" archived successfully`);
        else toast.error(`Failed to archive "${name}"`);
      }
      return;
    }
    toast.success(`${action} action for "${name}" successful`);
  };

  const handleExport = () => {
    if (!products.length) return toast.error("No data to export");
    exportToCSV(products, "Maison_Catalog");
    toast.success("Catalog exported successfully");
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground">Catalog Unavailable</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button onClick={refresh} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto animate-fade-in pb-12">
      <PageHeader
        title="Bangle Catalog"
        subtitle={`Artisanal inventory curation · ${products.length} active listings`}
        actions={
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              className="h-10 px-4 rounded-xl bg-background border border-border text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-colors flex items-center gap-2 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
            <Link
              to="/admin/products/new"
              className="h-10 px-5 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Bangle
            </Link>
          </div>
        }
      />

      {/* Modern Toolbar */}
      <div className="bg-card rounded-2xl border border-border p-4 mb-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4 flex-1 min-w-[300px]">
          <div className="relative flex-1 group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, SKU or material..."
              className="w-full h-10 pl-11 pr-4 rounded-xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-background focus:ring-4 focus:ring-gold/5 transition-all shadow-xs text-foreground"
            />
          </div>
          
          <div className="h-6 w-px bg-border/60" />

          {/* Category Filter */}
          <div className="relative group/cat">
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="appearance-none h-10 pl-4 pr-10 rounded-xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-all cursor-pointer outline-none shadow-xs"
            >
              <option value="">All Collections</option>
              {catData?.map((c: any) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none group-hover/cat:text-primary transition-colors" />
          </div>
          
          <div className="h-6 w-px bg-border/60" />
          
          <div className="relative group/sort">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none h-10 pl-4 pr-10 rounded-xl bg-background border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted transition-all cursor-pointer outline-none shadow-xs min-w-[220px]"
            >
              <option value="-created_at">Sort by Date (Newest)</option>
              <option value="created_at">Sort by Date (Oldest)</option>
              <option value="price">Sort by Price (Low to High)</option>
              <option value="-price">Sort by Price (High to Low)</option>
              <option value="category__name">Sort by Category</option>
              <option value="display_section">Sort by Display Section</option>
              <option value="-stock">Sort by Stock (High to Low)</option>
              <option value="stock">Sort by Stock (Low to High)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none group-hover/sort:text-primary transition-colors" />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-2">
            Displaying <span className="text-foreground">{products.length}</span>
          </p>
        </div>
      </div>

      {/* Luxury Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
              ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center bg-card rounded-[2rem] border border-dashed border-border/60">
           <Search className="w-12 h-12 text-muted-foreground/30 mb-4" />
           <h3 className="text-lg font-bold text-foreground">No masterpieces found</h3>
           <p className="text-muted-foreground mt-1">Try adjusting your search query or filters.</p>
           <button onClick={() => { setQ(""); setCategory(""); }} className="mt-4 text-primary text-xs font-bold uppercase tracking-widest underline underline-offset-4">Clear All Filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence>
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="bg-card rounded-[2rem] p-5 border border-border shadow-sm hover:shadow-md transition-all duration-500 group relative"
              >
                <div className="aspect-square rounded-[1.5rem] bg-muted overflow-hidden flex items-center justify-center mb-5 relative group-hover:scale-[1.02] transition-transform duration-500 shadow-xs">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-[0.03] bg-primary transition-opacity duration-500" />
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="relative drop-shadow-elegant text-6xl">💍</span>
                  )}
                  <div className="absolute top-3 right-3 scale-90 origin-top-right group-hover:scale-100 transition-transform">
                    <StatusBadge status={p.stock > 0 ? "Active" : "Out of Stock"} />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60">{p.category}</p>
                  <h3 className="font-display text-lg font-bold text-foreground truncate group-hover:text-primary transition-colors">{p.name}</h3>
                  <p className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase mb-3">ID: {p.id}</p>
                </div>

                <div className="flex items-center justify-between mt-6 pt-5 border-t border-border/30">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-muted-foreground tracking-tighter">Current Price</p>
                    <div className="text-lg font-bold text-foreground">₹{Number(p.price).toLocaleString("en-IN")}</div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold uppercase text-muted-foreground tracking-tighter">Availability</p>
                    <div className={`text-sm font-bold ${p.stock < 10 ? 'text-rose-500' : 'text-foreground'}`}>{p.stock} units</div>
                  </div>
                </div>

                {/* Hover Actions */}
                <div className="flex gap-2 mt-6 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <Link
                    to={`/admin/products/${p.id}/edit`}
                    className="flex-1 h-10 rounded-xl bg-background border border-border flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-widest text-foreground hover:bg-muted transition-colors"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </Link>
                  <button 
                    onClick={() => handleAction(p.name, "Copy", p.id)}
                    className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                    title="Duplicate Listing"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleAction(p.name, "Delete", p.id)}
                    className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 hover:bg-rose-500/20 transition-colors"
                    title="Archieve Bangle"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
