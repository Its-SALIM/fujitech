import React from "react";
import { useData } from "@/frontend/lib/DataContext";
import { useTheme } from "@/frontend/lib/ThemeContext";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { FileText, FileSpreadsheet, Download, Activity, Server, AlertTriangle } from "lucide-react";
import { exportToPDF, exportToExcel } from "@/frontend/lib/exportUtils";

export function Reports() {
  const { equipments, tickets, maintenances } = useData();
  const { theme } = useTheme();

  const eqByType = equipments.reduce((acc, eq) => {
    acc[eq.type] = (acc[eq.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const eqStatusData = [
    { name: 'Fonctionnels', value: equipments.filter(e => e.status === 'Fonctionnel').length, color: '#10b981' }, // emerald
    { name: 'En Panne', value: equipments.filter(e => e.status === 'En panne').length, color: '#ef4444' }, // red
    { name: 'En Réparation', value: equipments.filter(e => e.status === 'En réparation').length, color: '#f59e0b' }, // amber
  ];

  const typeData = Object.entries(eqByType).map(([name, value]) => ({ name, value }));
  const COLORS = ['#6366f1', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b'];

  const ticketData = [
    { name: 'Jan', ouverts: 4, resolus: 3 },
    { name: 'Fév', ouverts: 7, resolus: 5 },
    { name: 'Mar', ouverts: 2, resolus: 6 },
    { name: 'Avr', ouverts: 8, resolus: 8 },
    { name: 'Mai', ouverts: tickets.filter(t => t.status === 'Ouvert' || t.status === 'En Cours').length, resolus: tickets.filter(t => t.status === 'Résolu' || t.status === 'Clôturé').length },
  ];

  const handleExportPDF = () => {
    const headers = ["Catégorie", "Indicateur", "Valeur"];
    const data = [
      ["Parc", "Total Équipements", equipments.length],
      ["Parc", "Équipements en Panne", eqStatusData.find(d => d.name === 'En Panne')?.value || 0],
      ["Support", "Tickets Ouverts", tickets.filter(t => t.status === 'Ouvert').length],
      ["Support", "Tickets Résolus", tickets.filter(t => t.status === 'Résolu').length],
      ["Maintenance", "Maintenances Planifiées", maintenances.filter(m => m.status === 'Planifiée').length],
    ];
    exportToPDF(headers, data, "rapport_activite", "Rapport d'Activité Global");
  };

  const tooltipBg = theme === "dark" ? "#1A1A1A" : "#FFFFFF";
  const tooltipBorder = theme === "dark" ? "#333333" : "#E5E5E5";
  const tooltipColor = theme === "dark" ? "#FFFFFF" : "#171717";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Rapports & Analytics</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">Vue d'ensemble des performances du parc et du support IT</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-md font-medium transition-colors text-sm"
          >
            <Download className="w-4 h-4" /> Export Complet (PDF)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] p-6 rounded-md hover:border-neutral-400 dark:hover:border-[#444] transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400">Taux de Résolution</h3>
            <Activity className="w-5 h-5 text-neutral-400" />
          </div>
          <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-2 font-mono">92%</p>
          <p className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-[#121212]merald-500/20 inline-block px-2 py-0.5 rounded mb-1 uppercase">+4% ce mois</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">Moyenne de résolution sous 48h</p>
        </div>
        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] p-6 rounded-md hover:border-neutral-400 dark:hover:border-[#444] transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400">Garanties Critiques</h3>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-2 font-mono">12</p>
          <p className="text-[10px] font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-[#121212]mber-500/20 inline-block px-2 py-0.5 rounded mb-1 uppercase">Équipements concernés</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">Expiration dans moins de 30 jours</p>
        </div>
        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] p-6 rounded-md hover:border-neutral-400 dark:hover:border-[#444] transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 dark:text-neutral-400">Taux d'Activité</h3>
            <Server className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-4xl font-bold text-neutral-900 dark:text-white mb-2 font-mono">
            {Math.round((eqStatusData.find(d => d.name === 'Fonctionnels')?.value || 0) / (equipments.length || 1) * 100)}%
          </p>
          <p className="text-[10px] font-mono text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333] inline-block px-2 py-0.5 rounded mb-1 uppercase">Parc sain</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">Équipements fonctionnels vs total</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6">
          <h3 className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 dark:text-neutral-400 font-bold mb-6">
            Répartition par type
          </h3>
          <div className="h-64 flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={typeData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                   {typeData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                 </Pie>
                 <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderRadius: "8px", border: `1px solid ${tooltipBorder}`, color: tooltipColor }} />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6">
          <h3 className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 dark:text-neutral-400 font-bold mb-6">
            État de Santé du Parc
          </h3>
          <div className="h-64 flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={eqStatusData} innerRadius={0} outerRadius={80} paddingAngle={2} dataKey="value">
                   {eqStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                 </Pie>
                 <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderRadius: "8px", border: `1px solid ${tooltipBorder}`, color: tooltipColor }} />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>
        
        <div className="lg:col-span-2 bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6">
          <h3 className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 dark:text-neutral-400 font-bold mb-6">
            Volume de Tickets (Support)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#A3A3A3", fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#A3A3A3", fontSize: 12 }} />
                <CartesianGrid vertical={false} stroke={theme === 'dark' ? '#2A2A2A' : '#E5E5E5'} strokeDasharray="4 4" />
                <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderRadius: "8px", border: `1px solid ${tooltipBorder}`, color: tooltipColor }} cursor={{ fill: theme === 'dark' ? '#1A1A1A' : '#F5F5F5' }} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="ouverts" name="Nouveaux Tickets" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolus" name="Tickets Résolus" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
