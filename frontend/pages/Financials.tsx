import React, { useMemo } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { DollarSign, TrendingDown, ArrowUpRight, Server, Wrench, ShoppingCart, FileText, FileSpreadsheet } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/frontend/lib/exportUtils";
import { cn } from "@/frontend/lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useTheme } from "@/frontend/lib/ThemeContext";

export function Financials() {
  const { equipments, maintenances, purchases } = useData();
  const { theme } = useTheme();

  const totalAssetsValue = useMemo(() => {
    return equipments.reduce((sum, eq) => sum + (eq.purchasePrice || 0), 0);
  }, [equipments]);

  const totalMaintenanceCost = useMemo(() => {
    return maintenances.reduce((sum, m) => sum + (m.estimatedCost || 0), 0);
  }, [maintenances]);

  const totalPurchasesCost = useMemo(() => {
    return purchases
      .filter(p => p.status === 'Reçu')
      .reduce((sum, p) => sum + (p.price || 0), 0);
  }, [purchases]);

  const totalPendingPurchases = useMemo(() => {
    return purchases
      .filter(p => p.status === 'En attente')
      .reduce((sum, p) => sum + (p.price || 0), 0);
  }, [purchases]);

  const handleExportPDF = () => {
    const headers = ["Catégorie", "Description", "Montant (€)"];
    const data = [
      ["Actifs (Parc Informatique)", "Valeur totale d'achat", totalAssetsValue],
      ["Maintenances", "Coût total des interventions", totalMaintenanceCost],
      ["Achats (Validés)", "Dépenses achats récents", totalPurchasesCost],
      ["Achats (En attente)", "Budget prévisionnel", totalPendingPurchases],
    ];
    exportToPDF(headers, data, "rapport_financier", "Rapport Financier - Synthèse");
  };

  const handleExportExcel = () => {
    const data = [
      { Catégorie: "Actifs (Parc Informatique)", Description: "Valeur totale d'achat", 'Montant (€)': totalAssetsValue },
      { Catégorie: "Maintenances", Description: "Coût total des interventions", 'Montant (€)': totalMaintenanceCost },
      { Catégorie: "Achats (Validés)", Description: "Dépenses achats récents", 'Montant (€)': totalPurchasesCost },
      { Catégorie: "Achats (En attente)", Description: "Budget prévisionnel", 'Montant (€)': totalPendingPurchases },
    ];
    exportToExcel(data, "rapport_financier");
  };

  // Fake chart data
  const chartData = [
    { month: 'Jan', maintenances: 1200, achats: 3000 },
    { month: 'Fév', maintenances: 900, achats: 500 },
    { month: 'Mar', maintenances: 2100, achats: 12000 },
    { month: 'Avr', maintenances: 1500, achats: 2000 },
    { month: 'Mai', maintenances: totalMaintenanceCost, achats: totalPurchasesCost },
  ];

  const tooltipBg = theme === "dark" ? "#1e293b" : "#ffffff";
  const tooltipBorder = theme === "dark" ? "#334155" : "#e2e8f0";
  const tooltipColor = theme === "dark" ? "#f8fafc" : "#0f172a";
  const gridColor = theme === "dark" ? "#334155" : "#e2e8f0";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Gestion Financière</h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">Suivi des coûts du parc informatique et des interventions</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-300 rounded-md text-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            Rapport PDF
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-transparent border border-[#E5E5E5] dark:border-[#333] hover:bg-neutral-100 dark:hover:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-300 rounded-md text-sm transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Valeur du Parc" value={totalAssetsValue} icon={Server} trend="+5.2%" intent="info" />
        <StatCard title="Coûts de Maintenance" value={totalMaintenanceCost} icon={Wrench} trend="-2.1%" intent="warning" />
        <StatCard title="Dépenses d'Achats" value={totalPurchasesCost} icon={ShoppingCart} trend="+12.4%" intent="danger" />
        <StatCard title="Budget Prévisionnel" value={totalPendingPurchases} icon={TrendingDown} trend="En attente" intent="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <DollarSign className="w-5 h-5 text-neutral-400" />
            <h2 className="text-sm uppercase tracking-widest text-neutral-500 dark:text-neutral-500 font-bold">
              Évolution des Dépenses (€)
            </h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAchats" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorMain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="4 4" />
                <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderRadius: "8px", border: `1px solid ${tooltipBorder}`, color: tooltipColor }} />
                <Area type="monotone" dataKey="achats" name="Achats" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAchats)" />
                <Area type="monotone" dataKey="maintenances" name="Maintenances" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorMain)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <TrendingDown className="w-5 h-5 text-emerald-500" />
            <h2 className="text-sm uppercase tracking-widest text-neutral-500 dark:text-neutral-500 font-bold">
              Répartition Budget Achats vs Maintenances
            </h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="4 4" />
                <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderRadius: "8px", border: `1px solid ${tooltipBorder}`, color: tooltipColor }} cursor={{ fill: theme === 'dark' ? '#334155' : '#f1f5f9' }} />
                <Bar dataKey="achats" name="Achats" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="maintenances" name="Maintenances" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, intent }: { title: string; value: number; icon: any; trend: string; intent: "warning" | "danger" | "success" | "info"; }) {
  const trendStyles = {
    warning: "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-400/10",
    danger: "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-400/10",
    success: "text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-400/10",
    info: "text-neutral-400 dark:text-neutral-400 bg-indigo-100 dark:bg-indigo-400/10",
  };

  return (
    <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] p-5 rounded-md transition-shadow hover:shadow-md">
      <div className="flex justify-between items-start">
        <p className="text-neutral-500 dark:text-neutral-500 text-sm font-medium">
          {title}
        </p>
        <div className={cn("p-2 rounded-md", trendStyles[intent])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-end justify-between mt-4">
        <span className="text-3xl font-bold text-neutral-900 dark:text-white">
          {value.toLocaleString()} <span className="text-xl text-neutral-400">€</span>
        </span>
        <span className={cn("text-xs px-2 py-1 font-bold rounded-md", trendStyles[intent])}>
          {trend}
        </span>
      </div>
    </div>
  );
}
