import React, { useState, useRef, useEffect } from "react";
import { useData, Equipment } from "@/frontend/lib/DataContext";
import {
  Search,
  AlertTriangle,
  Monitor,
  Server,
  Router,
  CheckCircle2,
  Wrench,
  Download,
  Upload,
  FileText,
  FileSpreadsheet,
  FileBadge,
  Plus,
  X,
  QrCode,
  Pen,
  Trash2,
  History
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/frontend/lib/utils";
import {
  exportToPDF,
  exportToExcel,
  importFromExcel,
} from "@/frontend/lib/exportUtils";
import { useAuth } from "@/frontend/lib/AuthContext";
import jsPDF from "jspdf";

export function Inventory() {
  const { equipments, reportIssue, setEquipments, createMaintenance, maintenances, resolveEquipmentIssues } = useData();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous les types");
  const [statusFilter, setStatusFilter] = useState("Tous les statuts");
  const [selectedEq, setSelectedEq] = useState<Equipment | null>(null);
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDesc, setIssueDesc] = useState("");
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiverName, setReceiverName] = useState("");
  const [viewPanelEq, setViewPanelEq] = useState<Equipment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === "Admin";
  const isTech = user?.role === "Technician";

  const filtered = equipments.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) || e.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = typeFilter === "Tous les types" || e.type === typeFilter;
    const matchStatus = statusFilter === "Tous les statuts" || e.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEq && issueTitle && issueDesc) {
      reportIssue(selectedEq.id, issueTitle, issueDesc);
      setSelectedEq(null);
      setIssueTitle("");
      setIssueDesc("");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Fonctionnel":
      case "Actif":
      case "En service":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
      case "En panne":
        return "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400";
      case "En réparation":
        return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
      default:
        return "bg-neutral-100 text-neutral-700 dark:bg-slate-700 text-slate-300";
    }
  };

  const getIcon = (type: string) => {
    if (type === "Serveur")
      return <Server className="w-5 h-5 text-neutral-400" />;
    if (type === "Réseau")
      return <Router className="w-5 h-5 text-emerald-500" />;
    return <Monitor className="w-5 h-5 text-blue-500" />;
  };

  const handleExportPDF = () => {
    const headers = ["ID", "Nom", "Type", "Statut", "Emplacement"];
    const data = filtered.map((e) => [
      e.id,
      e.name,
      e.type,
      e.status,
      e.location,
    ]);
    exportToPDF(
      headers,
      data,
      "inventaire_equipements",
      "Inventaire des Équipements",
    );
  };

  const handleExportExcel = () => {
    const data = filtered.map((e) => ({
      ID: e.id,
      Nom: e.name,
      Type: e.type,
      Statut: e.status,
      Emplacement: e.location,
      "Expiration Garantie": e.warrantyExpiry || "N/A",
    }));
    exportToExcel(data, "inventaire_equipements");
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEq, setEditingEq] = useState<Equipment | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrEq, setQrEq] = useState<Equipment | null>(null);

  const [newEqName, setNewEqName] = useState("");
  const [newEqSerial, setNewEqSerial] = useState("");
  const [newEqType, setNewEqType] = useState("Ordinateur");
  const [newEqBrand, setNewEqBrand] = useState("");
  const [newEqModel, setNewEqModel] = useState("");
  const [newEqDate, setNewEqDate] = useState("");
  const [newEqWarranty, setNewEqWarranty] = useState("");
  const [newEqPrice, setNewEqPrice] = useState("0");
  const [newEqStatus, setNewEqStatus] = useState("Actif");
  const [newEqDept, setNewEqDept] = useState("");
  const [newEqLocation, setNewEqLocation] = useState("");
  const [newEqAssignedTo, setNewEqAssignedTo] = useState("");

  // Update status automatically when assigning/unassigning
  useEffect(() => {
    if (newEqAssignedTo.trim() !== "") {
      if (newEqStatus === "Fonctionnel") {
        setNewEqStatus("Actif");
      }
    } else {
      if (newEqStatus === "Actif" || newEqStatus === "En Service") {
        setNewEqStatus("Fonctionnel");
      }
    }
  }, [newEqAssignedTo]);

  const openCreateModal = () => {
    setEditingEq(null);
    setNewEqName("");
    setNewEqSerial("");
    setNewEqType("Ordinateur");
    setNewEqBrand("");
    setNewEqModel("");
    setNewEqDate("");
    setNewEqWarranty("");
    setNewEqPrice("0");
    setNewEqStatus("Actif");
    setNewEqDept("");
    setNewEqLocation("");
    setNewEqAssignedTo("");
    setShowAddModal(true);
  };

  const openEditModal = (eq: Equipment) => {
    setEditingEq(eq);
    setNewEqName(eq.name || "");
    setNewEqSerial(eq.serialNumber || "");
    setNewEqType(eq.type || "Ordinateur");
    setNewEqBrand(eq.brand || "");
    setNewEqModel(eq.model || "");
    setNewEqDate(eq.purchaseDate || "");
    setNewEqWarranty(eq.warrantyExpiry || "");
    setNewEqPrice(eq.purchasePrice ? eq.purchasePrice.toString() : "0");
    setNewEqStatus(eq.status || "Actif");
    setNewEqDept(eq.department || "");
    setNewEqLocation(eq.location || "");
    setNewEqAssignedTo(eq.assignedTo || "");
    setShowAddModal(true);
  };

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEqName && setEquipments) {
      if (editingEq) {
        const updatedEqs = equipments.map((eq) =>
          eq.id === editingEq.id
            ? {
                ...eq,
                name: newEqName,
                serialNumber: newEqSerial,
                type: newEqType,
                brand: newEqBrand,
                model: newEqModel,
                purchaseDate: newEqDate,
                warrantyExpiry: newEqWarranty,
                purchasePrice: Number(newEqPrice),
                status: newEqStatus as any,
                department: newEqDept,
                location: newEqLocation,
                assignedTo: newEqAssignedTo,
              }
            : eq,
        );
        setEquipments(updatedEqs);

        // LOGICAL SYNCHRONIZATION: Inventory Equipment Status Change
        if (editingEq.status !== "En panne" && newEqStatus === "En panne") {
          reportIssue(editingEq.id, `Panne détectée (mise à jour)`, `Panne d'équipement signalé par mise à jour`);
        } else if (editingEq.status !== "Actif" && editingEq.status !== "Fonctionnel" && (newEqStatus === "Actif" || newEqStatus === "Fonctionnel")) {
          // Resolve outstanding issues for this equipment
          resolveEquipmentIssues(editingEq.id);
        }
      } else {
        const newEq: Equipment = {
          id: `EQ-${Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, "0")}`,
          name: newEqName,
          serialNumber: newEqSerial,
          type: newEqType,
          brand: newEqBrand,
          model: newEqModel,
          purchaseDate: newEqDate,
          warrantyExpiry: newEqWarranty,
          purchasePrice: Number(newEqPrice),
          status: newEqStatus as any,
          department: newEqDept,
          location: newEqLocation,
          assignedTo: newEqAssignedTo,
        };
        setEquipments([newEq, ...equipments]);
      }
      setShowAddModal(false);
    }
  };

  const handleDeleteEquipment = () => {
    if (editingEq && (isAdmin || isTech) && setEquipments) {
      setEquipments(equipments.filter((eq) => eq.id !== editingEq.id));
      setShowAddModal(false);
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const data = await importFromExcel(file);
        const newEqs = data.map((row: any, i) => ({
          id: row.ID || `EQ-NEW-${Date.now()}-${i}`,
          name: row.Nom || "Unknown",
          type: row.Type || "Autre",
          status: row.Statut || "Fonctionnel",
          location: row.Emplacement || "Stock",
          warrantyExpiry:
            row["Expiration Garantie"] !== "N/A"
              ? row["Expiration Garantie"]
              : undefined,
        }));
        if (setEquipments) {
          setEquipments([...equipments, ...newEqs]);
        }
      } catch (err) {
        console.error("Erreur lors de l'import", err);
        alert("Erreur lors de l'import Excel.");
      }
    }
  };

  const handleGenerateReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEq || !receiverName) return;

    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("FujiTech - Reçu d'Attribution", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.text(`Date : ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`Cédé par : ${user?.name} (${user?.role})`, 20, 50);
    doc.text(`Bénéficiaire : ${receiverName}`, 20, 60);

    doc.rect(20, 70, 170, 40);
    doc.setFontSize(14);
    doc.text(`Détails de l'équipement :`, 25, 80);
    doc.setFontSize(12);
    doc.text(`Nom : ${selectedEq.name}`, 25, 90);
    doc.text(`ID : ${selectedEq.id}`, 25, 100);

    doc.text(`Signature du cédant :`, 20, 140);
    doc.text(`Signature du bénéficiaire :`, 120, 140);

    doc.save(`recu_${selectedEq.id}_${receiverName}.pdf`);
    
    // Update the assignedTo field
    if (setEquipments) {
        setEquipments(equipments.map(eq => 
            eq.id === selectedEq.id ? { ...eq, assignedTo: receiverName } : eq
        ));
    }

    setShowReceiptModal(false);
    setSelectedEq(null);
    setReceiverName("");
  };

  const handlePrintQr = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:m-0 print:space-y-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Parc Informatique
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">
            {filtered.length} équipement(s) affiché(s) sur {equipments.length}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(isAdmin || isTech) && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
                title="Exporter en PDF"
              >
                <FileText className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
                title="Exporter en Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Excel
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".xlsx, .xls"
                onChange={handleImportExcel}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
                title="Importer Excel"
              >
                <Upload className="w-4 h-4" />
                Importer
              </button>
              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md transition-colors text-sm font-medium"
                title="Ajouter un équipement"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4 print:hidden">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors placeholder:text-neutral-400"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white text-sm rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
        >
          <option value="Tous les types">Tous les types</option>
          <option value="Ordinateur">Ordinateur</option>
          <option value="Serveur">Serveur</option>
          <option value="Réseau">Réseau</option>
          <option value="Périphérique">Périphérique</option>
          <option value="Autre">Autre</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white text-sm rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
        >
          <option value="Tous les statuts">Tous les statuts</option>
          <option value="Actif">Actif</option>
          <option value="Fonctionnel">Fonctionnel</option>
          <option value="En panne">En panne</option>
          <option value="En réparation">En réparation</option>
        </select>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md overflow-hidden print:hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A1A] border-b border-[#E5E5E5] dark:border-[#2A2A2A] text-sm font-medium text-neutral-500 dark:text-neutral-400">
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  ID
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Équipement
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Emplacement
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px]">
                  Statut
                </th>
                <th className="p-4 font-mono font-semibold uppercase tracking-widest text-[10px] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#2A2A2A] text-sm">
              {filtered.map((eq) => (
                <tr
                  key={eq.id}
                  onClick={() => setViewPanelEq(eq)}
                  className="hover:bg-neutral-50 dark:hover:bg-[#121212]/50 transition-colors cursor-pointer relative group"
                >
                  <td className="p-4 font-mono text-[10px] tracking-widest text-neutral-500 dark:text-neutral-400">
                    {eq.id}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md">
                        {getIcon(eq.type)}
                      </div>
                      <div>
                        <p className="font-medium tracking-tight text-neutral-900 dark:text-white">
                          {eq.name}
                        </p>
                        <p className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400">
                          {eq.type} {eq.assignedTo ? `(Assigné à: ${eq.assignedTo})` : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-[13px] text-neutral-600 dark:text-neutral-300">
                    {eq.location}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold rounded flex-shrink-0 border inline-flex items-center gap-1.5",
                        getStatusColor(eq.status),
                      )}
                    >
                      {eq.status === "Fonctionnel" && (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {eq.status === "En panne" && (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {eq.status === "En réparation" && (
                        <Wrench className="w-3 h-3" />
                      )}
                      {eq.status}
                    </span>
                  </td>
                  <td className="p-4 text-right flex items-center justify-end gap-2 text-neutral-400">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQrEq(eq);
                        setShowQrModal(true);
                      }}
                      className="p-1.5 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#222] rounded-md transition-colors"
                      title="Générer QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    {(isAdmin || isTech) && eq.status === "Fonctionnel" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEq(eq);
                          setShowReceiptModal(true);
                        }}
                        className="p-1.5 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#222] rounded-md transition-colors"
                        title="Générer un reçu d'attribution"
                      >
                        <FileBadge className="w-4 h-4" />
                      </button>
                    )}
                    {(isAdmin || isTech) && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(eq);
                          }}
                          className="p-1.5 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#222] rounded-md transition-colors"
                        >
                          <Pen className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingEq(eq);
                            setEquipments?.(equipments.filter((x) => x.id !== eq.id));
                          }}
                          className="p-1.5 text-red-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-[13px] text-neutral-500 dark:text-neutral-500"
                  >
                    Aucun équipement trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedEq && !showReceiptModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] w-full max-w-md rounded-md p-6">
            <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white mb-2">
              Signaler une panne
            </h3>
            <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mb-6">
              Équipement:{" "}
              <span className="font-semibold font-mono text-neutral-700 dark:text-neutral-200">
                {selectedEq.name} ({selectedEq.id})
              </span>
            </p>

            <form onSubmit={handleReport} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Titre du problème
                </label>
                <input
                  type="text"
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-red-500 dark:focus:border-red-500 text-sm text-neutral-900 dark:text-white"
                  placeholder="Ex: L'imprimante bourre le papier"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Description (Optionnel)
                </label>
                <textarea
                  value={issueDesc}
                  onChange={(e) => setIssueDesc(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-red-500 dark:focus:border-red-500 text-[13px] min-h-[100px] text-neutral-900 dark:text-white resize-none"
                  placeholder="Détails du problème..."
                ></textarea>
              </div>
              <div className="flex gap-3 pt-4 border-t border-[#E5E5E5] dark:border-[#333] mt-4">
                <button
                  type="button"
                  onClick={() => setSelectedEq(null)}
                  className="flex-1 py-2.5 bg-white dark:bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-300 rounded-md text-sm font-medium transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white dark:text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedEq && showReceiptModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] w-full max-w-md rounded-md p-6">
            <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white mb-2">
              Générer un Reçu d'Attribution
            </h3>
            <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mb-6">
              Attribution de l'équipement :{" "}
              <span className="font-semibold font-mono text-neutral-700 dark:text-neutral-200">
                {selectedEq.name} ({selectedEq.id})
              </span>
            </p>

            <form onSubmit={handleGenerateReceipt} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Nom de l'Employé/Bénéficiaire
                </label>
                <input
                  type="text"
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white"
                  placeholder="Ex: Jean Dupont"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4 border-t border-[#E5E5E5] dark:border-[#333] mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEq(null);
                    setShowReceiptModal(false);
                  }}
                  className="flex-1 py-2.5 bg-white dark:bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-300 rounded-md text-sm font-medium transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <FileBadge className="w-4 h-4" />
                  Générer PDF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
          <div className="bg-white dark:bg-[#121212] w-full max-w-lg rounded-md p-6 border border-[#E5E5E5] dark:border-[#333] overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {editingEq
                  ? isAdmin || isTech
                    ? "Modifier l'équipement"
                    : "Détails de l'équipement"
                  : "Ajouter un équipement"}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] rounded-md text-neutral-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEquipment} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Nom de l'équipement
                  </label>
                  <input
                    required
                    type="text"
                    value={newEqName}
                    onChange={(e) => setNewEqName(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Numéro de série
                  </label>
                  <input
                    type="text"
                    value={newEqSerial}
                    onChange={(e) => setNewEqSerial(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Type
                  </label>
                  <select
                    value={newEqType}
                    onChange={(e) => setNewEqType(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="Ordinateur">Ordinateur</option>
                    <option value="Serveur">Serveur</option>
                    <option value="Réseau">Réseau</option>
                    <option value="Périphérique">Périphérique</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Marque
                  </label>
                  <input
                    type="text"
                    value={newEqBrand}
                    onChange={(e) => setNewEqBrand(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Modèle
                  </label>
                  <input
                    type="text"
                    value={newEqModel}
                    onChange={(e) => setNewEqModel(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Date d'achat
                  </label>
                  <input
                    type="date"
                    value={newEqDate}
                    onChange={(e) => setNewEqDate(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Garantie jusqu'au
                  </label>
                  <input
                    type="date"
                    value={newEqWarranty}
                    onChange={(e) => setNewEqWarranty(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Prix d'achat (€)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newEqPrice}
                    onChange={(e) => setNewEqPrice(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Statut
                  </label>
                  <select
                    value={newEqStatus}
                    onChange={(e) => setNewEqStatus(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Fonctionnel">Fonctionnel</option>
                    <option value="En panne">En panne</option>
                    <option value="En réparation">En réparation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Service (Département)
                  </label>
                  <input
                    type="text"
                    value={newEqDept}
                    onChange={(e) => setNewEqDept(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Assigné à
                  </label>
                  <input
                    type="text"
                    value={newEqAssignedTo}
                    onChange={(e) => setNewEqAssignedTo(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    placeholder="Nom de l'utilisateur"
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Localisation
                  </label>
                  <input
                    required
                    type="text"
                    value={newEqLocation}
                    onChange={(e) => setNewEqLocation(e.target.value)}
                    disabled={!isAdmin && !isTech}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
              
              {editingEq && (
                <div className="mt-4 p-4 bg-orange-50 dark:bg-[#1A1A1A] border border-orange-200 dark:border-[#333] rounded-md flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 dark:bg-[#222] text-orange-600 dark:text-orange-500 border border-orange-200 dark:border-transparent rounded-md">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-orange-900 dark:text-orange-500 text-sm">Historique de maintenance</p>
                      <p className="text-[10px] font-mono text-orange-700 dark:text-neutral-400 mt-0.5">
                        Cet équipement est apparu {maintenances.filter(m => m.equipmentId === editingEq.id).length} fois en maintenance.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-6 flex gap-3 justify-end border-t border-[#E5E5E5] dark:border-[#333] mt-6">
                {editingEq && (isAdmin || isTech) && (
                  <button
                    type="button"
                    onClick={handleDeleteEquipment}
                    className="mr-auto px-6 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 rounded-md font-medium transition-colors"
                  >
                    Supprimer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-2.5 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-300 rounded-md font-medium transition-colors"
                >
                  {isAdmin || isTech ? "Annuler" : "Fermer"}
                </button>
                {(isAdmin || isTech) && (
                  <button
                    type="submit"
                    className="px-6 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors"
                  >
                    Enregistrer
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {qrEq && showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print:bg-white print:p-0">
          <div className="bg-[#121212] border border-[#333] w-full max-w-sm rounded-md p-6 print:border-none print:shadow-none print:bg-white print:text-black">
            <div className="flex items-center justify-between mb-8 print:hidden">
              <h3 className="text-xl font-bold tracking-tight text-white">Étiquette QR Code</h3>
              <button
                onClick={() => {
                  setShowQrModal(false);
                  setQrEq(null);
                }}
                className="p-2 bg-[#1A1A1A] hover:bg-[#222] rounded-md text-neutral-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-6 rounded-md flex items-center justify-center w-64 h-64 mx-auto mb-6">
              <QRCodeSVG value={JSON.stringify({ id: qrEq.id, name: qrEq.name })} size={200} />
            </div>

            <div className="bg-[#1A1A1A] rounded-md p-5 border border-[#333] print:border-[#E5E5E5] print:bg-neutral-50 mb-6">
              <h4 className="text-xl font-bold tracking-tight text-white mb-2 print:text-black">{qrEq.name}</h4>
              <p className="text-[10px] uppercase tracking-widest font-mono text-neutral-400 mb-1 print:text-neutral-600">SN: {qrEq.serialNumber || 'N/A'}</p>
              <p className="text-[10px] uppercase tracking-widest font-mono text-neutral-400 print:text-neutral-600">Type: {qrEq.type}</p>
            </div>

            <button
              onClick={handlePrintQr}
              className="w-full py-3 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors flex items-center justify-center gap-2 print:hidden"
            >
              <Download className="w-5 h-5" />
              Imprimer l'étiquette
            </button>
          </div>
        </div>
      )}

      {/* Equipment View Side Panel */}
      {viewPanelEq && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm print:hidden">
          <div className="bg-white dark:bg-[#121212] w-full max-w-md h-full border-l border-[#E5E5E5] dark:border-[#333] flex flex-col animate-in slide-in-from-right">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] dark:border-[#333]">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">Détails de l'équipement</h3>
              <button onClick={() => setViewPanelEq(null)} className="p-2 text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] rounded-md transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-4 bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md flex-shrink-0">
                  {getIcon(viewPanelEq.type)}
                </div>
                <div>
                  <h4 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">{viewPanelEq.name}</h4>
                  <p className="text-[10px] mt-1 font-mono tracking-widest text-neutral-500 dark:text-neutral-400">{viewPanelEq.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 dark:bg-[#1A1A1A] p-4 rounded-md border border-[#E5E5E5] dark:border-[#333]">
                  <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400 mb-1.5">Statut</p>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded inline-flex border",
                    viewPanelEq.status === "Fonctionnel" || viewPanelEq.status === "Actif"
                      ? "bg-emerald-100 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-[#121212]merald-500/20 dark:text-emerald-400"
                      : viewPanelEq.status === "En panne" || viewPanelEq.status === "Hors ligne" || viewPanelEq.status === "Hors Service"
                        ? "bg-red-100 border-red-200 text-red-700 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400"
                        : "bg-amber-100 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-[#121212]mber-500/20 dark:text-amber-400",
                  )}>
                    {viewPanelEq.status}
                  </span>
                </div>
                <div className="bg-neutral-50 dark:bg-[#1A1A1A] p-4 rounded-md border border-[#E5E5E5] dark:border-[#333]">
                  <p className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400 mb-1.5">Assigné à</p>
                  <p className="font-medium text-[13px] text-neutral-900 dark:text-white truncate">{viewPanelEq.assignedTo || "Non assigné"}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-semibold text-[13px] uppercase tracking-wider text-neutral-900 dark:text-white">Informations Générales</h5>
                <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] rounded-md overflow-hidden text-[13px]">
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Type</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{viewPanelEq.type}</span>
                  </div>
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Marque</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{viewPanelEq.brand || "-"}</span>
                  </div>
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Modèle</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{viewPanelEq.model || "-"}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-neutral-500 dark:text-neutral-400">Numéro de Série</span>
                    <span className="font-medium font-mono text-[10px] text-neutral-900 dark:text-white">{viewPanelEq.serialNumber || "-"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-semibold text-[13px] uppercase tracking-wider text-neutral-900 dark:text-white">Achat & Garantie</h5>
                <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] rounded-md overflow-hidden text-[13px]">
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Prix d'Achat</span>
                    <span className="font-medium font-mono text-[10px] text-neutral-900 dark:text-white">{viewPanelEq.purchasePrice ? `${viewPanelEq.purchasePrice} €` : "-"}</span>
                  </div>
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Date d'Achat</span>
                    <span className="font-medium font-mono text-[10px] text-neutral-900 dark:text-white">{viewPanelEq.purchaseDate || "-"}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-neutral-500 dark:text-neutral-400">Fin de Garantie</span>
                    <span className="font-medium font-mono text-[10px] text-neutral-900 dark:text-white">{viewPanelEq.warrantyExpiry || "-"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="font-semibold text-[13px] uppercase tracking-wider text-neutral-900 dark:text-white">Localisation</h5>
                <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] rounded-md overflow-hidden text-[13px]">
                  <div className="flex justify-between p-3 border-b border-[#E5E5E5] dark:border-[#333]">
                    <span className="text-neutral-500 dark:text-neutral-400">Département</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{viewPanelEq.department || "-"}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-neutral-500 dark:text-neutral-400">Bureau/Emplacement</span>
                    <span className="font-medium text-neutral-900 dark:text-white">{viewPanelEq.location || "-"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-6 border-t border-[#E5E5E5] dark:border-[#333] bg-neutral-50 dark:bg-[#121212] flex gap-3 flex-wrap">
              <button
                onClick={() => {
                  setQrEq(viewPanelEq);
                  setShowQrModal(true);
                }}
                className="flex-[1_0_100%] mb-2 py-2.5 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-300 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                Générer QR Code
              </button>

              {(isAdmin || isTech) && (
                <>
                  <button
                    onClick={() => {
                      setViewPanelEq(null);
                      openEditModal(viewPanelEq);
                    }}
                    className="flex-1 py-2.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Pen className="w-4 h-4" />
                    Modifier
                  </button>
                  <button
                    onClick={() => {
                      setViewPanelEq(null);
                      setEditingEq(viewPanelEq);
                      setEquipments?.(equipments.filter((x) => x.id !== viewPanelEq.id));
                    }}
                    className="p-3 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-500 rounded-md transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
