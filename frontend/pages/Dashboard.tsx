import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  MonitorX,
  Activity,
} from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { useData } from "@/frontend/lib/DataContext";
import { useTheme } from "@/frontend/lib/ThemeContext";
import { useAuth } from "@/frontend/lib/AuthContext";

export function Dashboard() {
  const { tickets, equipments } = useData();
  const { theme } = useTheme();
  const { user } = useAuth();

  const isTechnician = user?.role === "Admin" || user?.role === "Technician";
  const visibleTickets = isTechnician
    ? tickets
    : tickets.filter((tk) => tk.author === user?.name);

  const openTicketsCount = visibleTickets.filter(
    (t) => t.status === "Ouvert" || t.status === "En Cours",
  ).length;
  const brokenEqCount = equipments.filter(
    (e) => e.status === "En panne" || e.status === "En réparation",
  ).length;

  // Fake trend data
  const ticketTrends = [
    { name: "Lun", tickets: 12 },
    { name: "Mar", tickets: 19 },
    { name: "Mer", tickets: 15 },
    { name: "Jeu", tickets: 22 },
    { name: "Ven", tickets: 30 },
    { name: "Sam", tickets: Math.max(5, openTicketsCount) },
    { name: "Dim", tickets: openTicketsCount },
  ];

  const recentTickets = visibleTickets.slice(0, 5);

  const tooltipBg = theme === "dark" ? "#1e293b" : "#ffffff";
  const tooltipBorder = theme === "dark" ? "#334155" : "#e2e8f0";
  const tooltipColor = theme === "dark" ? "#f8fafc" : "#0f172a";
  const gridColor = theme === "dark" ? "#334155" : "#e2e8f0";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Tickets Ouverts/En cours"
          value={openTicketsCount}
          icon={AlertTriangle}
          trend={isTechnician ? "Impact utilisateur" : "Vos demandes"}
          intent="warning"
        />
        {isTechnician && (
          <>
            <StatCard
              title="Actifs en Panne/Réparation"
              value={brokenEqCount}
              icon={MonitorX}
              trend="Priorité critique"
              intent="danger"
            />
            <StatCard
              title="Total Actifs Suivis"
              value={equipments.length}
              icon={CheckCircle2}
              trend="Inventaire complet"
              intent="success"
            />
          </>
        )}
        <StatCard
          title={isTechnician ? "Techniciens Actifs" : "Techniciens en Ligne"}
          value={4}
          icon={ShieldAlert}
          trend="En ligne"
          intent="info"
        />
        {!isTechnician && (
           <StatCard
             title="Tickets Résolus"
             value={visibleTickets.filter(t => t.status === "Fermé" || t.status === "Résolu").length}
             icon={CheckCircle2}
             trend="Dernier mois"
             intent="success"
           />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={cn("bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6 flex flex-col", isTechnician ? "lg:col-span-2" : "lg:col-span-3")}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-blue-500" />
              <h2 className="text-[11px] uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-mono font-semibold">
                Tendances des Incidents
              </h2>
            </div>
            <div className="flex gap-2 hidden sm:flex">
              <button className="px-3 py-1 bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 rounded-md text-[10px] uppercase font-bold tracking-widest border border-[#E5E5E5] dark:border-[#333] transition-colors hover:text-neutral-900 dark:hover:text-white">
                Hebdo
              </button>
              <button className="px-3 py-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-md text-[10px] uppercase font-bold tracking-widest transition-colors hover:bg-neutral-800 dark:hover:bg-neutral-200">
                Mensuel
              </button>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={ticketTrends}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: theme === 'dark' ? '#737373' : '#a3a3a3', fontSize: 10, fontFamily: 'monospace' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: theme === 'dark' ? '#737373' : '#a3a3a3', fontSize: 10, fontFamily: 'monospace' }}
                />
                <CartesianGrid
                  vertical={false}
                  stroke={theme === 'dark' ? '#2A2A2A' : '#E5E5E5'}
                  strokeDasharray="4 4"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#121212' : '#ffffff',
                    borderRadius: "8px",
                    border: `1px solid ${theme === 'dark' ? '#333' : '#E5E5E5'}`,
                    color: theme === 'dark' ? '#ffffff' : '#000000',
                    fontSize: '12px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="tickets"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorTickets)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {isTechnician && (
          <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md p-6 flex flex-col">
            <h2 className="text-[11px] uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-mono font-semibold mb-6">
              Derniers Tickets
            </h2>
            <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-2">
              {recentTickets.length === 0 ? (
                <p className="text-neutral-500 dark:text-neutral-500 text-sm italic">
                  Aucun ticket récent.
                </p>
              ) : (
                recentTickets.map((ticket) => (
                  <div key={ticket.id} className="flex gap-3">
                    <div
                      className={cn(
                        "w-1 rounded-sm",
                        ticket.status === "Ouvert"
                          ? "bg-red-500"
                          : ticket.status === "En Cours"
                            ? "bg-amber-500"
                            : "bg-emerald-500",
                      )}
                    ></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium tracking-tight text-neutral-900 dark:text-white truncate">
                        {ticket.title}
                      </p>
                      <div className="flex justify-between items-center mt-1 text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
                        <p className="truncate mr-2">
                          Par {ticket.author} • {ticket.id}
                        </p>
                        <span
                          className={cn(
                            "px-2 py-[2px] uppercase font-bold tracking-widest rounded flex-shrink-0 border",
                            ticket.status === "Ouvert"
                              ? "bg-red-50/50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-500"
                              : ticket.status === "En Cours"
                                ? "bg-amber-50/50 border-amber-200 text-amber-600 dark:bg-amber-500/10 dark:border-[#121212]mber-500/20 dark:text-amber-500"
                                : "bg-emerald-50/50 border-emerald-200 text-emerald-600 dark:bg-emerald-500/10 dark:border-[#121212]merald-500/20 dark:text-emerald-500",
                          )}
                        >
                          {ticket.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {isTechnician && (
        <div className="bg-white dark:bg-[#121212] border border-amber-200 dark:border-amber-500/30 rounded-md p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
          <div className="flex items-center gap-3 mb-4 pl-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500" />
            <h2 className="text-[11px] uppercase tracking-widest text-neutral-900 dark:text-white font-mono font-semibold">
              Alertes & Notifications (Garanties, Obsolescence)
            </h2>
          </div>
          <div className="space-y-3 pl-2">
            <div className="p-4 bg-neutral-50 dark:bg-[#1A1A1A] rounded-md flex items-start gap-4 border border-[#E5E5E5] dark:border-[#333]">
              <div className="p-2 bg-white dark:bg-[#222] border border-[#E5E5E5] dark:border-[#444] text-red-600 dark:text-red-400 rounded-md">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
                  Garantie expirée (PC-004)
                </p>
                <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-1">
                  L'équipement Lenovo ThinkPad T14 a vu sa garantie expirer il y a
                  2 jours. Vérifiez les contrats d'extension de garantie.
                </p>
              </div>
            </div>
            <div className="p-4 bg-neutral-50 dark:bg-[#1A1A1A] rounded-md flex items-start gap-4 border border-[#E5E5E5] dark:border-[#333]">
              <div className="p-2 bg-white dark:bg-[#222] border border-[#E5E5E5] dark:border-[#444] text-amber-600 dark:text-amber-400 rounded-md">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
                  Maintenance préventive requise (SRV-001)
                </p>
                <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-1">
                  Le serveur Dell PowerEdge R740 nécessite une intervention de
                  routine (nettoyage filtres et vérification disques) ce mois-ci.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  intent,
}: {
  title: string;
  value: number;
  icon: any;
  trend: string;
  intent: "warning" | "danger" | "success" | "info" | "neutral";
}) {
  const trendStyles = {
    warning:
      "text-amber-700 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-[#121212]mber-500/20",
    danger: "text-red-700 dark:text-red-500 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20",
    success:
      "text-emerald-700 dark:text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-[#121212]merald-500/20",
    info: "text-blue-700 dark:text-blue-500 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20",
    neutral: "text-neutral-700 dark:text-neutral-400 bg-neutral-100 dark:bg-[#1A1A1A] border border-[#E5E5E5] dark:border-[#333]",
  };

  const valueColor =
    intent === "danger"
      ? "text-red-600 dark:text-red-500"
      : "text-neutral-900 dark:text-white";

  return (
    <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] p-5 flex flex-col justify-between rounded-md">
      <div className="flex justify-between items-start">
        <p className="text-neutral-500 dark:text-neutral-400 text-xs font-semibold tracking-wide uppercase">
          {title}
        </p>
        <div className={cn("p-1.5 rounded-md", trendStyles[intent])}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-end justify-between mt-6">
        <span className={cn("text-3xl font-mono tracking-tight", valueColor)}>{value}</span>
        <span
          className={cn(
            "text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded",
            trendStyles[intent],
          )}
        >
          {trend}
        </span>
      </div>
    </div>
  );
}
