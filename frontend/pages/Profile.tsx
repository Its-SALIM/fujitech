import React, { useState } from "react";
import { useAuth } from "@/frontend/lib/AuthContext";
import { User, Phone, Lock, Save, CheckCircle2 } from "lucide-react";

export function Profile() {
  const { user, updateProfile } = useAuth();

  const [phone, setPhone] = useState(user?.phone || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password && password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    const updates: any = { phone };
    if (password) {
      updates.password = password;
    }

    updateProfile(updates);

    setSaved(true);
    setPassword("");
    setConfirmPassword("");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Mon Profil
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">
          Gérez vos informations personnelles et vos paramètres de sécurité.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-8">
        <div className="flex items-center gap-6 mb-8 border-b border-[#E5E5E5] dark:border-[#2A2A2A] pb-8">
          <div className="w-20 h-20 rounded-md bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 text-3xl font-bold">
            {user?.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              {user?.name}
            </h3>
            <p className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400 uppercase mt-1">
              {user?.role}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
              {user?.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-md text-red-600 dark:text-red-400 text-sm font-medium">
              {error}
            </div>
          )}
          {saved && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-[#121212]merald-500/20 rounded-md text-emerald-600 dark:text-emerald-400 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Profil mis à jour avec succès!
            </div>
          )}

          <div className="space-y-4">
            <h4 className="text-[10px] font-mono font-bold text-neutral-900 dark:text-white flex items-center gap-2 uppercase tracking-widest">
              <User className="w-4 h-4 text-neutral-400" />
              Informations Personnelles
            </h4>

            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-2">
                <Phone className="w-4 h-4 text-neutral-400" />
                Numéro de Téléphone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33 6 ... ou 06 ..."
                className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
              />
              <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1.5">
                Ce numéro sera visible par les administrateurs pour vous
                contacter en cas d'urgence.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#E5E5E5] dark:border-[#2A2A2A]">
            <h4 className="text-[10px] font-mono font-bold text-neutral-900 dark:text-white flex items-center gap-2 uppercase tracking-widest">
              <Lock className="w-4 h-4 text-neutral-400" />
              Sécurité
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Laisser vide pour ne pas changer"
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Confirmer le mot de passe
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Laisser vide pour ne pas changer"
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              className="px-6 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors flex items-center gap-2 text-sm"
            >
              <Save className="w-4 h-4" />
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
