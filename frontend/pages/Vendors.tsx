import React, { useState } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { useAuth } from "@/frontend/lib/AuthContext";
import { Search, Plus, Building, FileText, FileSpreadsheet, Mail, Phone, Edit, Trash2, X } from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";

export function Vendors() {
  const { vendors, createVendor, updateVendor, deleteVendor } = useData();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous les statuts");
  const [showModal, setShowModal] = useState(false);
  
  const [editingVendor, setEditingVendor] = useState<any>(null);
  
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<"Actif" | "Inactif">("Actif");

  const isAdmin = user?.role === "Admin";
  
  const filtered = vendors.filter(v => {
    const matchSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || v.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "Tous les statuts" || v.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleExportPDF = () => {
    const headers = ["ID", "Nom", "Contact", "Email", "Téléphone", "Catégorie", "Statut"];
    const data = filtered.map((v) => [
      v.id,
      v.name,
      v.contactName,
      v.email,
      v.phone,
      v.category,
      v.status,
    ]);
    exportToPDF(headers, data, "fournisseurs", "Liste des Fournisseurs");
  };

  const handleExportExcel = () => {
    const data = filtered.map((v) => ({
      ID: v.id,
      Nom: v.name,
      Contact: v.contactName,
      Email: v.email,
      Téléphone: v.phone,
      Catégorie: v.category,
      Statut: v.status,
    }));
    exportToExcel(data, "fournisseurs");
  };

  const resetForm = () => {
    setName("");
    setContactName("");
    setEmail("");
    setPhone("");
    setCategory("");
    setStatus("Actif");
    setEditingVendor(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVendor) {
      updateVendor(editingVendor.id, { name, contactName, email, phone, category, status });
    } else {
      createVendor({ name, contactName, email, phone, category, status });
    }
    setShowModal(false);
    resetForm();
  };

  const openEdit = (v: any) => {
    setEditingVendor(v);
    setName(v.name);
    setContactName(v.contactName);
    setEmail(v.email);
    setPhone(v.phone);
    setCategory(v.category);
    setStatus(v.status);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Annuaire des Fournisseurs</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Gérez les contacts de vos partenaires et prestataires</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-neutral-600 dark:text-neutral-300 rounded-md font-medium text-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-emerald-600 dark:text-emerald-500 rounded-md font-medium text-sm transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Excel
          </button>
          {isAdmin && (
            <button 
              onClick={() => { resetForm(); setShowModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
            >
              <Plus className="w-4 h-4" /> Nouveau
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative w-full sm:w-64">
           <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
           <input
             type="text"
             placeholder="Rechercher..."
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md pl-9 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
           />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white text-sm rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
        >
          <option value="Tous les statuts">Tous les statuts</option>
          <option value="Actif">Actif</option>
          <option value="Inactif">Inactif</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(v => (
          <div key={v.id} className="bg-white dark:bg-[#121212] rounded-md p-6 border border-[#E5E5E5] dark:border-[#2A2A2A] flex flex-col justify-between hover:border-neutral-400 dark:hover:border-[#444] transition-colors relative group">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-600 dark:text-neutral-400 flex items-center justify-center">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">{v.name}</h3>
                    <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400 mt-1">{v.category}</p>
                  </div>
                </div>
                <span className={cn("text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border", v.status === 'Actif' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#121212]merald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400' : 'border-[#E5E5E5] bg-neutral-50 text-neutral-600 dark:border-[#333] dark:bg-[#1A1A1A] dark:text-neutral-400')}>{v.status}</span>
              </div>
              
              <div className="space-y-3 mt-6">
                <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                  <div className="w-6 flex justify-center text-neutral-400 dark:text-neutral-500"><Building className="w-4 h-4" /></div>
                  <span className="truncate">{v.contactName}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                  <div className="w-6 flex justify-center text-neutral-400 dark:text-neutral-500"><Mail className="w-4 h-4" /></div>
                  <a href={`mailto:${v.email}`} className="truncate hover:text-neutral-400 dark:hover:text-neutral-400 transition-colors">{v.email}</a>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                  <div className="w-6 flex justify-center text-neutral-400 dark:text-neutral-500"><Phone className="w-4 h-4" /></div>
                  <a href={`tel:${v.phone}`} className="truncate hover:text-neutral-400 dark:hover:text-neutral-400 transition-colors">{v.phone}</a>
                </div>
              </div>
            </div>
            
            {isAdmin && (
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-white dark:bg-[#1A1A1A] p-1 rounded-md border border-[#E5E5E5] dark:border-[#333]">
                <button onClick={() => openEdit(v)} className="p-1.5 text-neutral-500 hover:text-neutral-400 dark:text-neutral-400 dark:hover:text-neutral-400 transition-colors rounded">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => { deleteVendor(v.id); }} className="p-1.5 text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-500 transition-colors rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full p-12 text-center bg-neutral-50 dark:bg-[#121212] rounded-md border border-[#E5E5E5] dark:border-[#333] border-dashed">
            <Building className="w-8 h-8 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
            <p className="text-neutral-500 dark:text-neutral-400">Aucun fournisseur trouvé.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] w-full max-w-md rounded-md p-6 border border-[#E5E5E5] dark:border-[#333]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white">{editingVendor ? 'Modifier Fournisseur' : 'Nouveau Fournisseur'}</h3>
              <button onClick={() => setShowModal(false)} className="text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Nom de l'entreprise</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Catégorie</label>
                  <input required type="text" value={category} placeholder="ex: Matériel..." onChange={e => setCategory(e.target.value)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Statut</label>
                  <select value={status} onChange={e => setStatus(e.target.value as any)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors">
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Contact (Nom)</label>
                <input required type="text" value={contactName} onChange={e => setContactName(e.target.value)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Email</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">Téléphone</label>
                <input required type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors" />
              </div>
              <div className="pt-4 flex gap-3 justify-end mt-2">
                 <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-300 rounded-md font-medium transition-colors text-sm">
                  Annuler
                 </button>
                 <button type="submit" className="px-5 py-2.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm">
                  {editingVendor ? 'Enregistrer' : 'Créer'}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
