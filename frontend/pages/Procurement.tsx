import React, { useState } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { useAuth } from "@/frontend/lib/AuthContext";
import { Search, Plus, Filter, FileText, FileSpreadsheet } from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";

export function Procurement() {
  const { purchases, createPurchase, updatePurchaseStatus } = useData();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous les statuts");
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");

  const isAdmin = user?.role === "Admin";
  
  const filtered = purchases.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "Tous les statuts" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleExportPDF = () => {
    const headers = ["ID", "Titre", "Auteur", "Date", "Prix", "Statut"];
    const data = filtered.map((p) => [
      p.id,
      p.title,
      p.author,
      p.date,
      `${p.price} €`,
      p.status,
    ]);
    exportToPDF(headers, data, "gestion_achats", "Gestion des Achats");
  };

  const handleExportExcel = () => {
    const data = filtered.map((p) => ({
      ID: p.id,
      Titre: p.title,
      Description: p.description,
      Auteur: p.author,
      Date: p.date,
      Prix: p.price,
      Statut: p.status,
    }));
    exportToExcel(data, "gestion_achats");
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPurchase({ title, description, price: Number(price) });
    setShowModal(false);
    setTitle("");
    setDescription("");
    setPrice("0");
  };

  const getBorderColor = (status: string) => {
    switch (status) {
      case "En attente": return "border-l-4 border-l-yellow-500";
      case "Reçu": return "border-l-4 border-l-neutral-400";
      case "Rejeté": return "border-l-4 border-l-red-500";
      default: return "";
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case "En attente": return "text-yellow-500";
      case "Reçu": return "text-neutral-400";
      case "Rejeté": return "text-red-500";
      default: return "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Gestion des Achats</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Suivez les acquisitions de nouveau matériel</p>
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
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
          >
            <Plus className="w-4 h-4" /> Nouvelle Demande
          </button>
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
          <option value="En attente">En attente</option>
          <option value="Reçu">Reçu</option>
          <option value="Rejeté">Rejeté</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(p => (
          <div key={p.id} className={cn("bg-white dark:bg-[#121212] rounded-md p-6 border border-[#E5E5E5] dark:border-[#2A2A2A] flex flex-col justify-between hover:border-neutral-400 dark:hover:border-[#444] transition-colors", getBorderColor(p.status))}>
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className={cn("text-[10px] font-mono font-bold tracking-widest uppercase border px-2 py-0.5 rounded", getStatusTextColor(p.status))}>{p.status}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400">{new Date(p.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric'})}</span>
                  <button onClick={() => {
                    exportToPDF(
                      ["ID", "Titre", "Description", "Auteur", "Date", "Prix", "Statut"],
                      [[p.id, p.title, p.description, p.author, p.date, `${p.price} €`, p.status]],
                      `achat_${p.id}`,
                      `Fiche d'achat : ${p.title}`
                    );
                  }} className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors" title="Exporter cet achat">
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white mb-2">{p.title}</h3>
              <p className="text-neutral-500 dark:text-neutral-400 text-[13px] mb-6">{p.description}</p>
            </div>
            
            <div>
              <div className="h-px w-full bg-[#E5E5E5] dark:bg-[#2A2A2A] mb-4"></div>
              <div className="flex justify-between items-center mb-6">
                <span className="text-neutral-900 dark:text-white font-mono font-medium text-sm">{p.price.toLocaleString()} €</span>
                <span className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400 uppercase">Par {p.author}</span>
              </div>
              
              {isAdmin && p.status === 'En attente' && (
                <div className="flex gap-3">
                  <button onClick={() => updatePurchaseStatus(p.id, 'Reçu')} className="flex-1 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors">
                    Approuver
                  </button>
                  <button onClick={() => updatePurchaseStatus(p.id, 'Rejeté')} className="flex-1 py-2 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-500 rounded-md text-sm font-medium transition-colors">
                    Rejeter
                  </button>
                </div>
              )}
              {p.status === 'Reçu' && (
                <div className="flex mt-2">
                  <button onClick={() => {
                    exportToPDF(
                      ["Date d'achat", "ID Transaction", "Bénéficiaire", "Montant", "Détail", "Statut"],
                      [[p.date, p.id, p.author, `${parseFloat(p.price.toString()).toLocaleString()} €`, p.title, "Validé / Payé"]],
                      `reçu_achat_${p.id}`,
                      `REÇU DE TRANSACTION FICTIF`
                    );
                  }} className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-[#121212]merald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-md text-sm font-medium transition-colors">
                    <FileText className="w-4 h-4" />
                    Télécharger le reçu
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500">
            Aucun achat trouvé.
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-[#1A1A1A] w-full max-w-md rounded-md p-6 border border-slate-800">
            <h3 className="text-xl font-bold text-white mb-6">Nouvelle Demande</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Titre</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-800/40 border border-slate-700 rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-white transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
                <textarea required value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full bg-slate-800/40 border border-slate-700 rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-white transition-colors resize-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Prix estimé (€)</label>
                <input required type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-slate-800/40 border border-slate-700 rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-white transition-colors" />
              </div>
              <div className="pt-4 flex gap-3 justify-end mt-2">
                 <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-md font-medium transition-colors">
                  Annuler
                 </button>
                 <button type="submit" className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white dark:text-neutral-900 rounded-md font-medium transition-colors">
                  Créer
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
