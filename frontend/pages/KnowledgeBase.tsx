import React, { useState } from "react";
import { useAuth } from "@/frontend/lib/AuthContext";
import { BookOpen, FileText, Plus, Search, ShieldCheck, X } from "lucide-react";
import { cn } from "@/frontend/lib/utils";

interface Document {
  id: string;
  title: string;
  category: string;
  content: string;
}

const mockDocs: Document[] = [
  {
    id: "1",
    title: "Procédure: Réinitialisation mot de passe",
    category: "Support",
    content:
      "Guide pour réinitialiser les mots de passe utilisateurs via l'AD.",
  },
  {
    id: "2",
    title: "Guide d'installation VPN",
    category: "Réseau",
    content: "Configurations pour le client VPN standard, adresses serveur...",
  },
  {
    id: "3",
    title: "Dépannage Imprimante HP",
    category: "Matériel",
    content: "Bourrage papier, nettoyage des têtes, remplacement toners.",
  },
];

export function KnowledgeBase() {
  const { user } = useAuth();
  const [docs, setDocs] = useState(mockDocs);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");

  const canEdit = user?.role === "Admin" || user?.role === "Technician";

  const filteredDocs = docs.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleCreateDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && category && content) {
      const newDoc: Document = {
        id: Date.now().toString(),
        title,
        category,
        content,
      };
      setDocs([newDoc, ...docs]);
      setShowModal(false);
      setTitle("");
      setCategory("");
      setContent("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Base de Connaissances
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
            Documentation, guides et procédures pour la résolution technique.
          </p>
        </div>
        <div className="flex items-center gap-3">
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
          {canEdit && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-sm rounded-md transition-colors font-medium"
              title="Ajouter un document"
            >
              <Plus className="w-4 h-4" /> Nouveau
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] hover:border-neutral-400 dark:hover:border-[#444] p-6 rounded-md transition-colors group flex flex-col"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 border border-[#E5E5E5] dark:border-[#333] bg-neutral-50 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 rounded-md">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] text-neutral-600 dark:text-neutral-400 rounded">
                {doc.category}
              </span>
            </div>
            <h3 className="text-base font-bold tracking-tight text-neutral-900 dark:text-white mb-2">
              {doc.title}
            </h3>
            <p className="text-[13px] text-neutral-500 dark:text-neutral-400 line-clamp-3">
              {doc.content}
            </p>
          </div>
        ))}
        {filteredDocs.length === 0 && (
          <div className="col-span-full p-8 text-center bg-neutral-50 dark:bg-[#121212] rounded-md border border-dashed border-[#E5E5E5] dark:border-[#333]">
            <ShieldCheck className="w-8 h-8 mx-auto text-neutral-400 mb-2" />
            <p className="text-neutral-500 dark:text-neutral-400">
              Aucun document trouvé pour cette recherche.
            </p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121212] w-full max-w-md rounded-md p-6 border border-[#E5E5E5] dark:border-[#333]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Nouveau Document
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 bg-neutral-100 dark:bg-[#1A1A1A] hover:bg-neutral-200 dark:hover:bg-[#222] rounded-md text-neutral-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDoc} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-mono font-bold tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Titre
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                  placeholder="Ex: Configuration VPN"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono font-bold tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Catégorie
                </label>
                <input
                  required
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors"
                  placeholder="Ex: Réseau"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono font-bold tracking-widest text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Contenu
                </label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md px-4 py-2 outline-none focus:border-neutral-400 dark:focus:border-[#555] text-sm text-neutral-900 dark:text-white transition-colors resize-none"
                  placeholder="Description du processus..."
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 bg-white dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#222] text-neutral-900 dark:text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md text-sm font-medium transition-colors"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
