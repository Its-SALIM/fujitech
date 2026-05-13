import React, { useState } from "react";
import { useAuth } from "@/frontend/lib/AuthContext";

export function Settings() {
  const { user, updateProfile } = useAuth();

  const [phone, setPhone] = useState(user?.phone || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    const updates: any = { phone };
    if (password) {
      updates.password = password;
    }

    updateProfile(updates);
    setMessage("Profil mis à jour avec succès.");
    setPassword("");
    setConfirmPassword("");

    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pt-4">
      <div>
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Paramètres du profil
        </h2>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
          Mettez à jour vos informations personnelles et votre mot de passe.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121212] rounded-md p-6 border border-[#E5E5E5] dark:border-[#2A2A2A]">
        {message && (
          <div className="mb-4 p-4 rounded-md bg-neutral-50 dark:bg-[#1A1A1A] text-neutral-800 dark:text-neutral-300 text-sm font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
              Nom Complet
            </label>
            <input
              type="text"
              value={user?.name || ""}
              disabled
              className="w-full bg-neutral-100 dark:bg-[#1A1A1A] border-transparent rounded-md px-4 py-3 text-sm text-neutral-500 dark:text-neutral-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
              Adresse Email
            </label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full bg-neutral-100 dark:bg-[#1A1A1A] border-transparent rounded-md px-4 py-3 text-sm text-neutral-500 dark:text-neutral-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
              Numéro de téléphone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
            />
            <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">
              Sera visible par les administrateurs pour vous contacter.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E5E5] dark:border-[#2A2A2A] mt-6">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-4">
              Changer de mot de passe
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                  placeholder="Laissez vide pour ne pas modifier"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Confirmer le mot de passe
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-3 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                  placeholder="Confirmez le nouveau mot de passe"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 mt-6">
            <button
              type="submit"
              className="w-full px-6 py-3 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors"
            >
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
