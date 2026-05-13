import React, { useMemo } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { History, FileText, Search } from "lucide-react";
import { exportToPDF } from "@/frontend/lib/exportUtils";

export function AuditLogs() {
  const { tickets, maintenances, purchases } = useData();
  const [searchTerm, setSearchTerm] = React.useState("");

  const logs = useMemo(() => {
    let allLogs: any[] = [];
    
    tickets.forEach(t => {
      allLogs.push({ id: `LOG-T-${t.id}`, type: 'Support', action: `Création du ticket ${t.id} - ${t.title}`, date: t.date, user: t.author, status: t.status });
    });
    
    maintenances.forEach(m => {
      allLogs.push({ id: `LOG-M-${m.id}`, type: 'Maintenance', action: `Génération maintenance ${m.id} sur équipement ${m.equipmentId}`, date: m.date || m.scheduledDate || 'N/A', user: m.technician || 'Système', status: m.status });
    });
    
    purchases.forEach(p => {
      allLogs.push({ id: `LOG-P-${p.id}`, type: 'Achats', action: `Prévision / Achat: ${p.title} (${p.price}€)`, date: p.date, user: p.author, status: p.status });
    });

    // fake sorting
    allLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return allLogs;
  }, [tickets, maintenances, purchases]);

  const filtered = logs.filter(l => 
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    const headers = ["ID", "Type", "Action", "Utilisateur", "Date", "Statut/Résultat"];
    const data = filtered.map(l => [l.id, l.type, l.action, l.user, l.date, l.status]);
    exportToPDF(headers, data, "audit_logs", "Journal d'Audit Système");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Journal d'Audit</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">Traçabilité des opérations sur la plateforme</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm w-max"
        >
          <FileText className="w-4 h-4" /> Exporter le Log
        </button>
      </div>

      <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500" />
            <input
              type="text"
              placeholder="Rechercher par action, utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] rounded-md pl-9 pr-4 py-2 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 outline-none focus:border-neutral-400 dark:focus:border-[#555] transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-500 dark:text-neutral-400">
            <thead className="text-xs uppercase bg-neutral-50 dark:bg-[#1A1A1A] text-neutral-700 dark:text-neutral-300">
              <tr>
                <th className="px-4 py-3 font-medium rounded-l-lg">ID</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Utilisateur</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium rounded-r-lg">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, idx) => (
                <tr key={idx} className="border-b border-neutral-100 dark:border-[#333] hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs">{log.id}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-neutral-100 dark:bg-[#1A1A1A] rounded font-medium text-neutral-600 dark:text-neutral-300 text-xs">
                      {log.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-900 dark:text-white">{log.action}</td>
                  <td className="px-4 py-3">{log.user}</td>
                  <td className="px-4 py-3">{log.status}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{log.date}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500 dark:text-neutral-500">
                    <History className="w-8 h-8 text-neutral-300 dark:text-slate-600 mx-auto mb-2" />
                    Aucun événement trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
