import React, { useState } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { useAuth } from "@/frontend/lib/AuthContext";
import { Ticket as TicketIcon, Plus, X, Search, Paperclip, FileText, FileSpreadsheet } from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";

export function Tickets() {
  const {
    tickets,
    updateTicketStatus,
    equipments,
    createTicket,
    updateTicket,
    deleteTicket,
    addCommentToTicket,
  } = useData();
  const { user, allUsers } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<any>(null);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [priority, setPriority] = useState("Moyenne");
  const [assignee, setAssignee] = useState("Non assigné");
  const [status, setStatus] = useState("Ouvert");
  
  const [newComment, setNewComment] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState("Toutes priorités");
  const [filterStatus, setFilterStatus] = useState("Tous les statuts");

  const isTechnician = user?.role === "Admin" || user?.role === "Technician";

  const currentTicket = editingTicket ? tickets.find(t => t.id === editingTicket.id) || editingTicket : null;

  const visibleTickets = isTechnician
    ? tickets
    : tickets.filter((tk) => tk.author === user?.name);

  const filteredTickets = visibleTickets.filter((tk) => {
    const matchesSearch =
      tk.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tk.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority =
      filterPriority === "Toutes priorités" || tk.priority === filterPriority;
    const matchesStatus =
      filterStatus === "Tous les statuts" || tk.status === filterStatus;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const handleExportPDF = () => {
    const headers = ["ID", "Titre", "Auteur", "Assigné", "Date", "Priorité", "Statut"];
    const data = filteredTickets.map((tk) => [
      tk.id,
      tk.title,
      tk.author,
      tk.assignee,
      tk.date,
      tk.priority || "N/A",
      tk.status,
    ]);
    exportToPDF(headers, data, "tickets", "Liste des Tickets");
  };

  const handleExportExcel = () => {
    const data = filteredTickets.map((tk) => ({
      ID: tk.id,
      Titre: tk.title,
      Auteur: tk.author,
      Assigné: tk.assignee,
      Date: tk.date,
      Priorité: tk.priority || "N/A",
      Statut: tk.status,
    }));
    exportToExcel(data, "tickets");
  };

  const countNouveaux = visibleTickets.filter(
    (t) => t.status === "Ouvert",
  ).length;
  const countEnCours = visibleTickets.filter(
    (t) => t.status === "En Cours",
  ).length;
  const countResolus = visibleTickets.filter(
    (t) => t.status === "Résolu",
  ).length;
  const countClotures = visibleTickets.filter(
    (t) => t.status === "Clôturé" || t.status === "Fermé",
  ).length;

  const openCreateModal = () => {
    setEditingTicket(null);
    setTitle("");
    setDepartment("");
    setDescription("");
    setEquipmentId("");
    setPriority("Moyenne");
    setAssignee("Non assigné");
    setStatus("Ouvert");
    setNewComment("");
    setShowModal(true);
  };

  const openEditModal = (tk: any) => {
    setEditingTicket(tk);
    setTitle(tk.title || "");
    setDepartment(tk.department || "");
    setDescription(tk.description || "");
    setEquipmentId(tk.equipmentId || "");
    setPriority(tk.priority || "Moyenne");
    setAssignee(tk.assignee || "Non assigné");
    setStatus(tk.status || "Ouvert");
    setNewComment("");
    setShowModal(true);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTicket) {
      if (isTechnician) {
        updateTicket(editingTicket.id, {
          title,
          description,
          equipmentId,
          department,
          priority,
          assignee,
          status: status as any,
        });
      }
    } else {
      if (title && description) {
        createTicket({
          title,
          description,
          equipmentId,
          department,
          priority,
          assignee,
        });
      }
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (editingTicket && isTechnician) {
      deleteTicket(editingTicket.id);
      setShowModal(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Résolu":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
      case "Fermé":
      case "Clôturé":
        return "bg-neutral-100 text-neutral-700 dark:bg-slate-700 text-slate-300";
      case "En Cours":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";
      case "Ouvert":
        return "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400";
      default:
        return "bg-neutral-100 text-neutral-700 dark:bg-slate-700 text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Support Technique <span className="text-neutral-500 font-mono text-xs uppercase ml-2 tracking-widest">Helpdesk</span>
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
            Cliquez sur un ticket pour voir les détails et ajouter des commentaires
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="p-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-neutral-600 dark:text-neutral-300 rounded-md transition-colors"
            title="Exporter en PDF"
          >
            <FileText className="w-4 h-4" />
          </button>
          <button
            onClick={handleExportExcel}
            className="p-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-emerald-600 dark:text-emerald-500 rounded-md transition-colors"
            title="Exporter en Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Nouveau Ticket
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Rechercher un ticket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md pl-9 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
        >
          <option value="Toutes priorités">Toutes priorités</option>
          <option value="Basse">Basse</option>
          <option value="Moyenne">Moyenne</option>
          <option value="Haute">Haute</option>
          <option value="Critique">Critique</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
        >
          <option value="Tous les statuts">Tous les statuts</option>
          <option value="Ouvert">Ouvert</option>
          <option value="En Cours">En Cours</option>
          <option value="Résolu">Résolu</option>
          <option value="Clôturé">Clôturé / Fermé</option>
        </select>
        <span className="text-neutral-500 text-sm font-mono tracking-tight">
          {filteredTickets.length} / {tickets.length} ticket(s)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Nouveaux */}
        <div className="bg-white dark:bg-[#121212] rounded-md p-5 border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-neutral-900 dark:text-white font-semibold flex items-center gap-2 text-sm uppercase tracking-widest font-mono">
              <span className="w-2 h-2 rounded-sm bg-orange-500"></span>
              Nouveaux
            </h3>
            <span className="bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 border border-[#E5E5E5] dark:border-[#333] text-xs py-0.5 px-2 rounded font-mono font-bold">
              {countNouveaux}
            </span>
          </div>
          <div className="border border-dashed border-[#E5E5E5] dark:border-[#333] rounded-md p-6 flex items-center justify-center text-neutral-500 dark:text-neutral-500 text-sm">
            {countNouveaux === 0
              ? "Aucun ticket"
              : `${countNouveaux} ticket(s)`}
          </div>
        </div>

        {/* En Cours */}
        <div className="bg-white dark:bg-[#121212] rounded-md p-5 border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-neutral-900 dark:text-white font-semibold flex items-center gap-2 text-sm uppercase tracking-widest font-mono">
              <span className="w-2 h-2 rounded-sm bg-amber-500"></span> En
              Cours
            </h3>
            <span className="bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 border border-[#E5E5E5] dark:border-[#333] text-xs py-0.5 px-2 rounded font-mono font-bold">
              {countEnCours}
            </span>
          </div>
          <div className="border border-dashed border-[#E5E5E5] dark:border-[#333] rounded-md p-6 flex items-center justify-center text-neutral-500 dark:text-neutral-500 text-sm">
            {countEnCours === 0 ? "Aucun ticket" : `${countEnCours} ticket(s)`}
          </div>
        </div>

        {/* Résolus */}
        <div className="bg-white dark:bg-[#121212] rounded-md p-5 border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-neutral-900 dark:text-white font-semibold flex items-center gap-2 text-sm uppercase tracking-widest font-mono">
              <span className="w-2 h-2 rounded-sm bg-emerald-500"></span>
              Résolus
            </h3>
            <span className="bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 border border-[#E5E5E5] dark:border-[#333] text-xs py-0.5 px-2 rounded font-mono font-bold">
              {countResolus}
            </span>
          </div>
          <div className="border border-dashed border-[#E5E5E5] dark:border-[#333] rounded-md p-6 flex items-center justify-center text-neutral-500 dark:text-neutral-500 text-sm">
            {countResolus === 0 ? "Aucun ticket" : `${countResolus} ticket(s)`}
          </div>
        </div>

        {/* Clôturés */}
        <div className="bg-white dark:bg-[#121212] rounded-md p-5 border border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-neutral-900 dark:text-white font-semibold flex items-center gap-2 text-sm uppercase tracking-widest font-mono">
              <span className="w-2 h-2 rounded-sm bg-neutral-400"></span>
              Clôturés
            </h3>
            <span className="bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 border border-[#E5E5E5] dark:border-[#333] text-xs py-0.5 px-2 rounded font-mono font-bold">
              {countClotures}
            </span>
          </div>
          <div className="border border-dashed border-[#E5E5E5] dark:border-[#333] rounded-md p-6 flex items-center justify-center text-neutral-500 dark:text-neutral-500 text-sm">
            {countClotures === 0
              ? "Aucun ticket"
              : `${countClotures} ticket(s)`}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A1A] border-b border-[#E5E5E5] dark:border-[#2A2A2A] text-sm font-medium text-neutral-500 dark:text-neutral-400">
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  ID
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Ticket
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Priorité
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Auteur
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Assigné à
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Statut
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#2A2A2A] text-sm">
              {filteredTickets.map((tk) => {
                return (
                  <tr
                    key={tk.id}
                    onClick={() => openEditModal(tk)}
                    className="hover:bg-neutral-50 dark:hover:bg-[#121212]/50 transition-colors cursor-pointer"
                  >
                    <td className="p-4 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {tk.id}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] rounded-md border border-[#E5E5E5] dark:border-[#333]">
                          <TicketIcon className="w-4 h-4 text-neutral-900 dark:text-white" />
                        </div>
                        <div>
                          <p className="font-medium tracking-tight text-neutral-900 dark:text-white">
                            {tk.title}
                          </p>
                          <p className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400">
                            {tk.date}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-neutral-600 dark:text-neutral-300">
                      {tk.priority || "Moyenne"}
                    </td>
                    <td className="p-4 text-neutral-600 dark:text-neutral-300">
                      {tk.author}
                    </td>
                    <td className="p-4 text-neutral-600 dark:text-neutral-300">
                      {tk.assignee || "Non assigné"}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold rounded flex-shrink-0 border inline-flex",
                          getStatusColor(tk.status),
                        )}
                      >
                        {tk.status}
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                      {isTechnician && tk.status === "Ouvert" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(tk.id, "En Cours");
                          }}
                          className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-[#121212]mber-500/20 rounded-md transition-colors"
                        >
                          Traiter
                        </button>
                      )}
                      {isTechnician && tk.status === "En Cours" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(tk.id, "Résolu");
                          }}
                          className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 text-emerald-600 dark:text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-[#121212]merald-500/20 rounded-md transition-colors"
                        >
                          Résoudre
                        </button>
                      )}
                      {!isTechnician && tk.status === "Résolu" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(tk.id, "Clôturé");
                          }}
                          className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-neutral-200 dark:hover:bg-[#222] border border-[#E5E5E5] dark:border-[#333] rounded-md transition-colors"
                        >
                          Fermer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredTickets.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-neutral-500 dark:text-neutral-500"
                  >
                    Aucun ticket trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#121212] w-full max-w-lg rounded-md p-6 border border-[#E5E5E5] dark:border-[#333] my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2">
                <span className="text-amber-500">🎫</span>{" "}
                {editingTicket
                  ? isTechnician
                    ? "Modifier le Ticket"
                    : "Détails du Ticket"
                  : "Nouveau Ticket"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-neutral-200 dark:hover:bg-[#222] rounded-md text-neutral-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Titre du problème
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={editingTicket && !isTechnician}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Département concerné
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={editingTicket && !isTechnician}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Équipement concerné (Optionnel)
                </label>
                <select
                  value={equipmentId}
                  onChange={(e) => setEquipmentId(e.target.value)}
                  disabled={editingTicket && !isTechnician}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Sélectionner un matériel...</option>
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name} ({eq.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Description détaillée
                </label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  disabled={editingTicket && !isTechnician}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Priorité
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    disabled={editingTicket && !isTechnician}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="Basse">🔵 Basse</option>
                    <option value="Moyenne">🔵 Moyenne</option>
                    <option value="Haute">🔴 Haute</option>
                    <option value="Critique">🔴 Critique</option>
                  </select>
                </div>
                {isTechnician && (
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                      Assigné à
                    </label>
                    <select
                      value={assignee}
                      onChange={(e) => setAssignee(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                    >
                      <option value="Non assigné">Non assigné</option>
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
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Pièces jointes (Images, PDF)
                </label>
                <div className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-dashed border-neutral-300 dark:border-[#444] rounded-md px-4 py-3 text-sm text-neutral-500 dark:text-neutral-400 flex items-center gap-2 transition-colors cursor-pointer hover:bg-neutral-100 dark:hover:bg-[#222]">
                  <Paperclip className="w-4 h-4" />
                  Choisir des fichiers...
                </div>
              </div>

              {currentTicket && (
                <div className="pt-4 mt-6 border-t border-[#E5E5E5] dark:border-[#333]">
                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-4">
                    Commentaires
                  </h4>
                  <div className="space-y-3 mb-4 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                    {currentTicket.comments && currentTicket.comments.length > 0 ? (
                      currentTicket.comments.map((comment: any) => (
                        <div key={comment.id} className="bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-100 dark:border-[#222] rounded-md p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-[13px] text-neutral-900 dark:text-white">{comment.author}</span>
                            <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-500">{new Date(comment.date).toLocaleString()}</span>
                          </div>
                          <p className="text-[13px] text-neutral-700 dark:text-neutral-300 whitespace-pre-line">{comment.text}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[13px] text-neutral-500 dark:text-neutral-500 italic">Aucun commentaire pour le moment.</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Ajouter un commentaire..."
                        rows={2}
                        className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-3 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-[13px] text-neutral-900 dark:text-white transition-colors resize-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (newComment.trim()) {
                          addCommentToTicket(currentTicket.id, newComment);
                          setNewComment("");
                        }
                      }}
                      disabled={!newComment.trim()}
                      className="px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors disabled:opacity-50 h-[38px] mb-[2px]"
                    >
                      Envoyer
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-end border-t border-[#E5E5E5] dark:border-[#333] mt-6 pt-6">
                {editingTicket && isTechnician && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="mr-auto px-6 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-500 dark:hover:bg-red-500/20 rounded-md text-sm font-medium transition-colors"
                  >
                    Supprimer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 bg-white dark:bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-300 rounded-md text-sm font-medium transition-colors"
                >
                  {editingTicket && !isTechnician ? "Fermer" : "Annuler"}
                </button>
                {(!editingTicket || isTechnician) && (
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors"
                  >
                    Enregistrer
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
