import React, { useState } from "react";
import { useAuth } from "@/frontend/lib/AuthContext";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { cn } from "@/frontend/lib/utils";

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const success = login(email, password);
    if (!success) {
      setError("Email ou mot de passe incorrect.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0F172A] flex items-center justify-center p-4 transition-colors duration-200">
      <div className="max-w-md w-full bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#333] rounded-md p-8 dark:shadow-2xl relative overflow-hidden transition-colors duration-200">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-blue-600/10 dark:bg-blue-600/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-emerald-600/10 dark:bg-emerald-600/20 blur-3xl"></div>

        <div className="relative z-10">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 rounded-md bg-blue-600 flex items-center justify-center font-bold text-white text-2xl shadow-blue-600/30">
              FT
            </div>
          </div>

          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white text-center mb-2">
            FujiTech <span className="text-blue-500">ITRP</span>
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-center mb-8 text-sm">
            Identifiez-vous pour accéder au système ERP
          </p>

          {error && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-md flex items-center gap-3 text-red-600 dark:text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-neutral-500 dark:text-neutral-500" />
                  Adresse Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@fujitech.com"
                  className="w-full bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white dark:text-neutral-900 rounded-md px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-neutral-400 placeholder:text-neutral-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-neutral-500 dark:text-neutral-500" />
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-900 dark:text-white dark:text-neutral-900 rounded-md px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-neutral-400 placeholder:text-neutral-400"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white dark:text-neutral-900 rounded-md font-bold transition-all shadow-blue-600/20 active:scale-[0.98] mt-2"
            >
              Se Connecter
            </button>
          </form>

          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-100 dark:border-blue-800/50 text-xs text-blue-800 dark:text-blue-300">
            <p className="font-bold mb-2">Comptes de Démonstration :</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>
                <b>Admin:</b> admin@fujitech.com / admin123
              </li>
              <li>
                <b>Tech:</b> tech@fujitech.com / tech123
              </li>
              <li>
                <b>Emp:</b> employe@fujitech.com / emp123
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
