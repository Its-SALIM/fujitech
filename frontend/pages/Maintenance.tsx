import React, { useState } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { useAuth } from "@/frontend/lib/AuthContext";
import { Plus, Search, Filter, X, FileText, FileSpreadsheet } from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";

export function Maintenance() {
  const {
    maintenances,
    updateMaintenanceStatus,
    equipments,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
  } = useData();
  const { user, allUsers } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<any>(null);

  const [equipmentId, setEquipmentId] = useState("");
  const [type, setType] = useState("Préventive (Routine)");
  const [scheduledDate, setScheduledDate] = useState("");
  const [technician, setTechnician] = useState("Non assigné");
  const [notes, setNotes] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("0");
  const [coveredByWarranty, setCoveredByWarranty] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous les statuts");

  const isTechnician = user?.role === "Admin" || user?.role === "Technician";

  const openCreateModal = () => {
    setEditingMaintenance(null);
    setEquipmentId("");
    setType("Préventive (Routine)");
    setScheduledDate("");
    setTechnician("Non assigné");
    setNotes("");
    setEstimatedCost("0");
    setCoveredByWarranty(false);
    setShowModal(true);
  };

  const openEditModal = (m: any) => {
    if (!isTechnician) return;
    setEditingMaintenance(m);
    setEquipmentId(m.equipmentId || "");
    setType(m.type || "Préventive (Routine)");
    setScheduledDate(m.scheduledDate || "");
    setTechnician(m.technician || "Non assigné");
    setNotes(m.notes || "");
    setEstimatedCost(m.estimatedCost?.toString() || "0");
    setCoveredByWarranty(m.coveredByWarranty || false);
    setShowModal(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMaintenance) {
      updateMaintenance(editingMaintenance.id, {
        equipmentId,
        type,
        scheduledDate,
        technician: technician === "Non assigné" ? "" : technician,
        notes,
        estimatedCost: Number(estimatedCost),
        coveredByWarranty,
      });
    } else {
      createMaintenance({
        equipmentId,
        type,
        scheduledDate,
        technician: technician === "Non assigné" ? "" : technician,
        notes,
        estimatedCost: Number(estimatedCost),
        coveredByWarranty,
      });
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (editingMaintenance) {
      deleteMaintenance(editingMaintenance.id);
      setShowModal(false);
    }
  };

  const filteredMaintenances = maintenances.filter((m) => {
    const eq = equipments.find((e) => e.id === m.equipmentId);
    const searchString =
      `${eq?.name} ${m.id} ${m.technician} ${m.type}`.toLowerCase();
    const matchSearch = searchString.includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "Tous les statuts" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleExportPDF = () => {
    const headers = ["Équipement", "Type", "Date Planifiée", "Technicien", "Statut", "Coût", "Garantie"];
    const data = filteredMaintenances.map((m) => {
      const eq = equipments.find((e) => e.id === m.equipmentId);
      return [
        eq?.name || "Inconnu",
        m.type || "N/A",
        m.scheduledDate || "N/A",
        m.technician || "N/A",
        m.status,
        m.estimatedCost ? `${m.estimatedCost} €` : "0 €",
        m.coveredByWarranty ? "Oui" : "Non",
      ];
    });
    exportToPDF(headers, data, "maintenances", "Liste des Maintenances");
  };

  const handleExportExcel = () => {
    const data = filteredMaintenances.map((m) => {
      const eq = equipments.find((e) => e.id === m.equipmentId);
      return {
        Équipement: eq?.name || "Inconnu",
        Type: m.type || "N/A",
        "Date Planifiée": m.scheduledDate || "N/A",
        Technicien: m.technician || "N/A",
        Statut: m.status,
        Coût: m.estimatedCost ? `${m.estimatedCost} €` : "0 €",
        Garantie: m.coveredByWarranty ? "Oui" : "Non",
      };
    });
    exportToExcel(data, "maintenances");
  };

  const countPlanifiees = maintenances.filter(
    (m) => m.status === "Planifiée" || m.status === "À faire",
  ).length;
  const countEnCours = maintenances.filter(
    (m) => m.status === "En cours",
  ).length;
  const countTerminees = maintenances.filter(
    (m) => m.status === "Terminée" || m.status === "Terminé",
  ).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Terminée":
      case "Terminé":
        return "bg-emerald-100 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-[#121212]merald-500/20 dark:text-emerald-400";
      case "En cours":
        return "bg-amber-100 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-[#121212]mber-500/20 dark:text-amber-400";
      case "Planifiée":
      case "À faire":
        return "bg-neutral-100 border-[#E5E5E5] text-neutral-700 dark:bg-[#1A1A1A] dark:border-[#333] dark:text-neutral-400";
      default:
        return "bg-neutral-100 border-[#E5E5E5] text-neutral-700 dark:bg-[#1A1A1A] dark:border-[#333] dark:text-neutral-400";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Maintenances Préventives <span className="text-neutral-500 font-mono text-xs uppercase ml-2 tracking-widest">Interventions</span>
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
            Planifiez et suivez les interventions techniques sur le parc
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isTechnician && (
            <button
              onClick={handleExportPDF}
              className="p-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-neutral-600 dark:text-neutral-300 rounded-md transition-colors"
              title="Exporter en PDF"
            >
              <FileText className="w-4 h-4" />
            </button>
          )}
          {isTechnician && (
            <button
              onClick={handleExportExcel}
              className="p-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-emerald-600 dark:text-emerald-500 rounded-md transition-colors"
              title="Exporter en Excel"
            >
              <FileSpreadsheet className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Planifier...
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#121212] p-6 rounded-md border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-2">
            Total Planifiées
          </p>
          <p className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">{countPlanifiees}</p>
        </div>
        <div className="bg-white dark:bg-[#121212] p-6 rounded-md border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#d97706] dark:text-[#f59e0b] mb-2">
            En Cours
          </p>
          <p className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">{countEnCours}</p>
        </div>
        <div className="bg-white dark:bg-[#121212] p-6 rounded-md border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#059669] dark:text-[#10b981] mb-2">
            Terminées
          </p>
          <p className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {countTerminees}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md overflow-hidden print:hidden">
        <div className="p-4 border-b border-[#E5E5E5] dark:border-[#2A2A2A] flex flex-col sm:flex-row gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Rechercher une intervention..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md pl-9 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
          >
            <option value="Tous les statuts">Tous les statuts</option>
            <option value="À faire">À faire / Planifiée</option>
            <option value="En cours">En cours</option>
            <option value="Terminée">Terminée</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A1A] border-b border-[#E5E5E5] dark:border-[#2A2A2A] text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400">
                <th className="p-4">Équipement</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date Planifiée</th>
                <th className="p-4">Technicien</th>
                <th className="p-4">Statut</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-[#2A2A2A] text-sm">
              {filteredMaintenances.map((m) => {
                const eq = equipments.find((e) => e.id === m.equipmentId);
                return (
                  <tr
                    key={m.id}
                    onClick={() => openEditModal(m)}
                    className={cn(
                      "transition-colors",
                      isTechnician
                        ? "hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] cursor-pointer"
                        : "",
                    )}
                  >
                    <td className="p-4">
                      <p className="font-medium text-[13px] text-neutral-900 dark:text-white">
                        {eq?.name || m.equipmentId}
                      </p>
                      <p className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400">
                        {m.id}
                      </p>
                    </td>
                    <td className="p-4 text-[13px] text-neutral-600 dark:text-neutral-300">
                      {m.type || "Préventive"}
                    </td>
                    <td className="p-4 text-[13px] text-neutral-600 dark:text-neutral-300">
                      {m.scheduledDate || m.date}
                    </td>
                    <td className="p-4 text-[13px] text-neutral-600 dark:text-neutral-300">
                      {m.technician || "Non assigné"}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2 py-1 text-[10px] font-bold uppercase tracking-widest rounded inline-flex border",
                          getStatusColor(m.status),
                        )}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                      {isTechnician &&
                        (m.status === "Planifiée" ||
                                       <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateMaintenanceStatus(m.id, "En cours");
                            }}
                            className="text-xs px-3 py-1.5 font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-[#121212]mber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded-md transition-colors"
                          >
                            Démarrer
                          </button>
                        )}
                      {isTechnician && m.status === "En cours" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateMaintenanceStatus(m.id, "Terminée");
                          }}
                          className="text-xs px-3 py-1.5 font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-[#121212]merald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-md transition-colors"
                        >
                          Terminer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredMaintenances.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-[13px] text-neutral-500 dark:text-neutral-400"
                  >
                    Aucune maintenance planifiée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#121212] w-full max-w-md rounded-md p-6 border border-[#E5E5E5] dark:border-[#333] my-8 content-start h-fit">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {editingMaintenance
                  ? "Modifier l'intervention"
                  : "Nouvelle Intervention"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-neutral-200 dark:hover:bg-[#222] rounded-md text-neutral-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Équipement
                </label>
                <select
                  required
                  value={equipmentId}
                  onChange={(e) => setEquipmentId(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                >
                  <option value="">Sélectionner un équipement...</option>
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name} ({eq.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Type de maintenance
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                >
                  <option value="Préventive (Routine)">
                    Préventive (Routine)
                  </option>
                  <option value="Corrective">Corrective</option>
                  <option value="Mise à niveau">Mise à niveau</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Date d'intervention
                </label>
                <input
                  required
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Technicien assigné
                </label>
                <select
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                >
                  <option value="Non assigné">
                    Non assigné (ou à définir plus tard)
                  </option>
                  {allUsers
                    .filter(
                      (u) => u.role === "Admin" || u.role === "Technician",
                    )
                    .map((tech) => (
                      <option key={tech.id} value={tech.name}>
                        {tech.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Notes / Instructions
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors resize-none"
                />
              </div>

              <div className="flex gap-4 items-center">
                <div className="flex-1">
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Coût estimé (€)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                  />
                </div>
                <div className="flex items-center gap-2 mt-5">
                  <input
                    type="checkbox"
                    id="warranty"
                    checked={coveredByWarranty}
                    onChange={(e) => setCoveredByWarranty(e.target.checked)}
                    className="w-4 h-4 rounded border-[#333] text-neutral-400 focus:ring-indigo-600 focus:ring-offset-[#121212] bg-[#1A1A1A]"
                  />
                  <label
                    htmlFor="warranty"
                    className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 cursor-pointer"
                  >
                    Couvert par garantie
                  </label>
                </div>
              </div>

              <div className="pt-4 flex gap-3 justify-end mt-6">
                {editingMaintenance && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="mr-auto px-6 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 rounded-md font-medium transition-colors"
                  >
                    Supprimer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-300 rounded-md font-medium transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors"
                >
                  {editingMaintenance ? "Enregistrer" : "Planifier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
