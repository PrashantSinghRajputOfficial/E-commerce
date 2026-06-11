import { CreditCard, Plus, Trash2, ShieldCheck, Landmark } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const PaymentMethods = () => {
  const [methods, setMethods] = useState([
    { id: 1, type: "Visa", last4: "4242", expiry: "12/26", isDefault: true, holder: "PRASHANT KUMAR" },
    { id: 2, type: "Mastercard", last4: "8888", expiry: "08/25", isDefault: false, holder: "PRASHANT KUMAR" },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Payment Methods</h1>
          <p className="text-[#6B7280] text-sm mt-1">Securely manage your saved payment options.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#1F2937] text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-all shadow-soft">
          <Plus className="w-4 h-4" /> Add New Card
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {methods.map((method) => (
          <motion.div 
            key={method.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-3xl p-8 shadow-luxe relative overflow-hidden group transition-all ${
              method.isDefault ? "bg-[#1F2937] text-white" : "bg-white border border-[#EFE7DD] text-[#1F2937]"
            }`}
          >
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-12">
                <div className="w-12 h-8 bg-white/10 rounded flex items-center justify-center backdrop-blur-sm border border-white/20">
                  <CreditCard className={`w-6 h-6 ${method.isDefault ? "text-[#D4AF37]" : "text-[#6B7280]"}`} />
                </div>
                <div className="flex gap-2">
                  <button className={`p-2 rounded-lg transition-colors ${
                    method.isDefault ? "text-gray-400 hover:text-white hover:bg-white/10" : "text-[#6B7280] hover:text-red-400 hover:bg-red-50"
                  }`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-xl font-medium tracking-[0.2em]">•••• •••• •••• {method.last4}</span>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${method.isDefault ? "text-gray-400" : "text-[#6B7280]"}`}>Card Holder</p>
                    <p className="text-sm font-semibold">{method.holder}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${method.isDefault ? "text-gray-400" : "text-[#6B7280]"}`}>Expires</p>
                    <p className="text-sm font-semibold">{method.expiry}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Background pattern for the dark card */}
            {method.isDefault && (
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37] opacity-10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            )}
          </motion.div>
        ))}

        <div className="bg-[#F8F6F2] rounded-3xl p-8 border border-[#EFE7DD] flex items-center gap-6">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
          </div>
          <div>
            <h4 className="font-bold text-[#1F2937]">Secure Payments</h4>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
              Your payment information is encrypted and stored securely. We never share your full card details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethods;
