import React, { useState } from "react";
import { useAuth, Role, User as UserType } from "@/frontend/lib/AuthContext";
import {
  Mail,
  Phone,
  ShieldCheck,
  Wrench,
  User,
  Plus,
  X,
  Edit,
  Trash2,
  Building,
  FileText,
  FileSpreadsheet,
  Search
} from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";

export function Employees() {
  const {
    allUsers,
    user: currentUser,
    createUser,
    updateUser,
    deleteUser,
  } = useAuth();
  const isAdmin = currentUser?.role === "Admin";

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("Tous les rôles");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<Role>("Employee");

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Admin":
        return <ShieldCheck className="w-4 h-4 text-emerald-500" />;
      case "Technician":
        return <Wrench className="w-4 h-4 text-amber-500" />;
      default:
        return <User className="w-4 h-4 text-[#6366f1]" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-[#121212]merald-500/20";
      case "Technician":
        return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-[#121212]mber-500/20";
      default:
        return "bg-indigo-100 text-[#6366f1] dark:bg-[#6366f1]/10 dark:text-[#6366f1] border-indigo-200 dark:border-[#6366f1]/20";
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setDepartment("");
    setRole("Employee");
    setShowModal(true);
  };

  const openUserModal = (u: UserType) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setPassword(""); // don't show existing password
    setPhone(u.phone || "");
    setDepartment(u.department || "");
    setRole(u.role);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return; // double check

    if (editingUser) {
      const updates: Partial<UserType> = {
        name,
        email,
        phone,
        department,
        role,
      };
      if (password) updates.password = password;
      updateUser(editingUser.id, updates);
    } else {
      if (name && email) {
        createUser({
          name,
          email,
          password: password || "fujikura123",
          phone,
          role,
          department,
        });
      }
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (editingUser && isAdmin) {
      deleteUser(editingUser.id);
      setShowModal(false);
    }
  };

  const filteredUsers = allUsers.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase()) || (u.department && u.department.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchRole = roleFilter === "Tous les rôles" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleExportPDF = () => {
    const headers = ["Nom", "Email", "Téléphone", "Département", "Rôle"];
    const data = filteredUsers.map((u) => [
      u.name,
      u.email,
      u.phone || "N/A",
      u.department || "N/A",
      u.role,
    ]);
    exportToPDF(headers, data, "annuaire_employes", "Annuaire des Employés");
  };

  const handleExportExcel = () => {
    const data = filteredUsers.map((u) => ({
      Nom: u.name,
      Email: u.email,
      Téléphone: u.phone || "N/A",
      Département: u.department || "N/A",
      Rôle: u.role,
    }));
    exportToExcel(data, "annuaire_employes");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Annuaire des Employés
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">
            Consultez les informations de contact de tous les employés.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              onClick={handleExportPDF}
              className="p-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1A1A1A] dark:hover:bg-slate-700 text-neutral-600 dark:text-neutral-300 rounded-md transition-colors"
              title="Exporter en PDF"
            >
              <FileText className="w-4 h-4" />
            </button>
          )}
          {isAdmin && (
            <button
              onClick={handleExportExcel}
              className="p-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1A1A1A] dark:hover:bg-slate-700 text-emerald-600 dark:text-emerald-400 rounded-md transition-colors"
              title="Exporter en Excel"
            >
              <FileSpreadsheet className="w-4 h-4" />
            </button>
          )}
          {isAdmin && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Ajouter
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="relative w-full sm:w-64">
           <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
           <input
             type="text"
             placeholder="Rechercher..."
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
             className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
           />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white text-sm rounded-md px-4 py-2.5 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
        >
          <option value="Tous les rôles">Tous les rôles</option>
          <option value="Admin">Admin</option>
          <option value="Technician">Technician</option>
          <option value="Employee">Employee</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((u) => (
          <div
            key={u.id}
            onClick={() => openUserModal(u)}
            className="bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#2A2A2A] p-6 rounded-md hover:border-neutral-400 dark:hover:border-[#555] cursor-pointer transition-colors group relative"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-md bg-neutral-100 dark:bg-slate-700 flex items-center justify-center text-lg font-bold text-neutral-600 dark:text-neutral-300 group-hover:bg-[#6366f1] group-hover:text-white transition-colors">
                {u.name.charAt(0)}
              </div>
              <span
                className={cn(
                  "px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border flex items-center gap-1.5",
                  getRoleColor(u.role),
                )}
              >
                {getRoleIcon(u.role)}
                {u.role}
              </span>
            </div>

            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
              {u.name}
            </h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                <div className="w-8 h-8 rounded-md bg-neutral-50 dark:bg-[#1A1A1A] flex items-center justify-center border border-neutral-100 dark:border-[#333]">
                  <Mail className="w-4 h-4 text-neutral-400 dark:text-neutral-400" />
                </div>
                {u.email}
              </div>
              <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-300">
                <div className="w-8 h-8 rounded-md bg-neutral-50 dark:bg-[#1A1A1A] flex items-center justify-center border border-neutral-100 dark:border-[#333]">
                  <Building className="w-4 h-4 text-neutral-400 dark:text-neutral-400" />
                </div>
                {u.department || (
                  <span className="text-neutral-400 dark:text-neutral-500 italic">
                    Département non renseigné
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#1A1A1A] w-full max-w-md rounded-md p-6 border border-[#E5E5E5] dark:border-[#333] my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                {editingUser
                  ? isAdmin
                    ? "Modifier l'Employé"
                    : "Détails de l'Employé"
                  : "Ajouter un Employé"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-neutral-200 dark:hover:bg-slate-700 rounded-full text-neutral-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Nom Complet
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Adresse Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>
              {isAdmin && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                    {editingUser
                      ? "Nouveau mot de passe"
                      : "Mot de passe provisoire"}
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                    placeholder={
                      editingUser
                        ? "Laissez vide pour conserver"
                        : "Si vide, 'fujikura123'"
                    }
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Numéro de téléphone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Département / Service
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Rôle d'accès au système
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  disabled={!isAdmin}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  <option value="Employee">
                    Employé Standard (Peut créer des tickets)
                  </option>
                  <option value="Technician">Technicien Support</option>
                  <option value="Admin">Administrateur Système</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3 justify-end border-t border-slate-700/50 mt-6 pt-6">
                {isAdmin && editingUser && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="mr-auto px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-400 rounded-md font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-md font-medium transition-colors"
                >
                  {isAdmin ? "Annuler" : "Fermer"}
                </button>
                {isAdmin && (
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors"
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
