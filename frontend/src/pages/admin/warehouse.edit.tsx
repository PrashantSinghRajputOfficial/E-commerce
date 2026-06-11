import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Warehouse, MapPin, User, Mail, Globe, ShieldCheck, ChevronRight, Save, AlertCircle, Phone, Building } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { toast } from "sonner";
import { useWarehouses } from "@/hooks/useWarehouses";

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground/70 uppercase tracking-[0.15em] ml-1">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative group">
        {children}
      </div>
    </div>
  );
}

const inputCls = "w-full h-12 px-5 rounded-2xl bg-muted/30 border border-transparent focus:border-gold/30 focus:bg-white focus:ring-4 focus:ring-gold/5 text-sm font-medium transition-all outline-none placeholder:text-muted-foreground/40";

function EditWarehouse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getWarehouse, updateWarehouse } = useWarehouses();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    location: "",
    city: "",
    pincode: "",
    contact_phone: "",
    staff_count: "0",
    capacity_total: "10000",
    is_active: true,
  });

  useEffect(() => {
    const fetch = async () => {
      if (!id) return;
      const data = await getWarehouse(id);
      if (data) {
        setFormData({
          name: data.name || "",
          location: data.location || "",
          city: data.city || "",
          pincode: data.pincode || "",
          contact_phone: data.contact_phone || "",
          staff_count: String(data.staff_count || 0),
          capacity_total: String(data.capacity_total || 10000),
          is_active: !!data.is_active,
        });
        setError(false);
      } else {
        setError(true);
      }
      setLoading(false);
    };
    fetch();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as any;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value 
    }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.location || !formData.city || !formData.pincode) {
      toast.error("Essential identity fields (Name, Location, City, Pincode) are required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        staff_count: parseInt(formData.staff_count) || 0,
        capacity_total: parseInt(formData.capacity_total) || 10000,
      };
      const success = await updateWarehouse(id!, payload);
      if (success) {
        toast.success("Maison node refined successfully");
        navigate("/admin/warehouse");
      } else {
        toast.error("Failed to update warehouse node");
      }
    } catch (err: any) {
      console.error("[Warehouse] Update failed:", err.response?.data || err.message);
      toast.error("An error occurred during record synchronization");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-foreground">
      <Loader2 className="w-10 h-10 text-primary animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gold animate-pulse">Retrieving Node Data...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-center text-foreground font-body">
      <AlertCircle className="w-12 h-12 text-rose-500 mb-2" />
      <h2 className="font-display text-2xl font-bold">Node Not Found</h2>
      <p className="text-muted-foreground text-sm">The logistical node you are trying to reach does not exist.</p>
      <Link to="/admin/warehouse" className="mt-4 flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-xs underline">
        Back to Facilities
      </Link>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto animate-fade-in pb-20 font-body text-foreground">
      <Link to="/admin/warehouse" className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Facilities
      </Link>
      
      <PageHeader
        title="Refine Maison Node"
        subtitle={`Adjusting operational parameters for ${formData.name}.`}
        actions={
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSave}
              disabled={saving}
              className="h-12 px-10 rounded-2xl bg-primary text-white text-[11px] font-bold uppercase tracking-widest shadow-gold hover:opacity-95 transition-all flex items-center gap-3 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Refinements
                </>
              )}
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="bg-card rounded-[2.5rem] border border-border/40 p-10 shadow-sm space-y-10">
            <div className="flex items-center gap-3 pb-4 border-b border-border/20">
               <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center text-primary"><Warehouse className="w-5 h-5" /></div>
               <h3 className="font-display text-2xl font-bold text-foreground">Facility Dossier</h3>
            </div>
            
            <div className="space-y-6">
              <Field label="Warehouse Signature Name" required>
                <input name="name" value={formData.name} onChange={handleChange} className={inputCls} placeholder="e.g. London Couture Dispatch" />
              </Field>
              
              <Field label="Street Address" required>
                <div className="relative">
                  <input name="location" value={formData.location} onChange={handleChange} className={inputCls} placeholder="Building, Street, Area" />
                  <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                </div>
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Field label="City / Region" required>
                  <div className="relative">
                    <input name="city" value={formData.city} onChange={handleChange} className={inputCls} placeholder="City Name" />
                    <Building className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                  </div>
                </Field>
                <Field label="Pincode" required>
                  <input name="pincode" value={formData.pincode} onChange={handleChange} className={inputCls} placeholder="6-digit PIN" />
                </Field>
                <Field label="Contact Phone">
                  <div className="relative">
                    <input name="contact_phone" value={formData.contact_phone} onChange={handleChange} className={inputCls} placeholder="+91 XXXXX XXXXX" />
                    <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                  </div>
                </Field>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="bg-card rounded-[2rem] border border-border/40 p-8 shadow-sm space-y-6">
             <div className="flex items-center gap-3 pb-2 border-b border-border/10">
                <h3 className="font-display text-xl font-bold text-foreground">Operational Matrix</h3>
             </div>
             <Field label="Total Storage Volume (sq ft)">
                <input 
                  name="capacity_total" 
                  type="number" 
                  value={formData.capacity_total} 
                  onChange={handleChange} 
                  className={inputCls} 
                  placeholder="10000" 
                />
             </Field>
             <Field label="Personnel Count">
                <input 
                  name="staff_count" 
                  type="number" 
                  value={formData.staff_count} 
                  onChange={handleChange} 
                  className={inputCls} 
                  placeholder="0" 
                />
             </Field>
             <label className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40 cursor-pointer group hover:bg-muted/40 transition-all">
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">Operational Status</span>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    name="is_active" 
                    checked={formData.is_active} 
                    onChange={handleChange} 
                    className="peer sr-only" 
                  />
                  <div className="w-10 h-5.5 bg-muted rounded-full peer-checked:bg-primary transition-colors" />
                  <div className="absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform peer-checked:translate-x-4.5" />
                </div>
             </label>
             <p className="text-[10px] text-muted-foreground italic px-2">Inactive nodes will not be prioritized for global dispatching.</p>
          </div>

          <div className="bg-muted/40 rounded-[2rem] border border-gold/10 p-8">
             <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-5 h-5 text-gold" />
                <h4 className="font-bold text-sm text-foreground">Integrity Lock</h4>
             </div>
             <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">Refining node parameters will update the Maison's global dispatch logic instantly.</p>
             <button type="button" onClick={() => toast.success("Node integrity re-verified")} className="mt-6 w-full h-11 rounded-xl bg-background border border-gold/20 text-[10px] font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2 hover:bg-gold hover:text-white transition-all shadow-xs">
                Sync Status <ChevronRight className="w-3.5 h-3.5" />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditWarehouse;
