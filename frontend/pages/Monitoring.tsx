import React, { useState, useEffect } from "react";
import { useData } from "@/frontend/lib/DataContext";
import { Activity, Server, Smartphone, Globe, Wifi, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { AreaChart, Area, ResponsiveContainer, YAxis } from "recharts";

export function Monitoring() {
  const { equipments } = useData();
  const [pings, setPings] = useState<Record<string, number>>({});
  const [dataPoints, setDataPoints] = useState<any[]>(Array(20).fill({ cpu: 30, ram: 40 }));

  // Simulate live pings
  useEffect(() => {
    const interval = setInterval(() => {
      const newPings: Record<string, number> = {};
      equipments.forEach(eq => {
        if (eq.status === 'Fonctionnel') {
          newPings[eq.id] = Math.floor(Math.random() * 50) + 10; // 10-60ms
        } else {
          newPings[eq.id] = -1; // Offline
        }
      });
      setPings(newPings);

      setDataPoints(prev => {
        const next = [...prev.slice(1)];
        next.push({
          cpu: Math.floor(Math.random() * 40) + 20,
          ram: Math.floor(Math.random() * 10) + 60,
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [equipments]);

  const networkEquipments = equipments.filter(e => e.type === 'Réseau' || e.type === 'Serveur');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            Surveillance en Temps Réel
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">État de santé des serveurs et équipements réseau</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md overflow-hidden">
          <div className="p-5 border-b border-neutral-100 dark:border-[#2A2A2A] flex justify-between items-center bg-neutral-50/50 dark:bg-[#1A1A1A]">
            <h3 className="font-bold text-neutral-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wider">
              <Activity className="w-4 h-4 text-neutral-400" /> Charge Système (Moyenne Globale)
            </h3>
          </div>
          <div className="p-6">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">CPU Usage</span>
              <span className="text-sm font-bold text-neutral-400 dark:text-neutral-400">{dataPoints[dataPoints.length - 1].cpu}%</span>
            </div>
            <div className="h-24 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dataPoints}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis domain={[0, 100]} hide />
                  <Area type="monotone" dataKey="cpu" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">RAM Usage</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{dataPoints[dataPoints.length - 1].ram}%</span>
            </div>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dataPoints}>
                  <defs>
                    <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis domain={[0, 100]} hide />
                  <Area type="monotone" dataKey="ram" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#121212] border border-[#E5E5E5] dark:border-[#2A2A2A] rounded-md overflow-hidden flex flex-col">
          <div className="p-5 border-b border-neutral-100 dark:border-[#2A2A2A] bg-neutral-50/50 dark:bg-[#1A1A1A]">
            <h3 className="font-bold text-neutral-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wider">
              <Globe className="w-4 h-4 text-emerald-500" /> Ping des Équipements Critiques
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            {networkEquipments.length === 0 ? (
              <div className="p-6 text-center text-neutral-500 text-sm">Aucun équipement réseau ou serveur suivi.</div>
            ) : (
              <div className="space-y-1">
                {networkEquipments.map(eq => {
                  const ping = pings[eq.id] || 0;
                  const isOffline = ping === -1;
                  const isSlow = ping > 40;
                  
                  return (
                    <div key={eq.id} className="flex items-center justify-between p-3 rounded-md hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-2 h-2 rounded-full", isOffline ? "bg-red-500" : isSlow ? "bg-amber-500" : "bg-emerald-500")} />
                        <div>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white">{eq.name}</p>
                          <p className="text-xs text-neutral-500 font-mono">{eq.id} • {eq.type}</p>
                        </div>
                      </div>
                      <div className={cn("text-xs font-mono font-bold px-2 py-1 rounded-md", 
                        isOffline ? "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400" : 
                        isSlow ? "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" : 
                        "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                      )}>
                        {isOffline ? "OFFLINE" : `${ping} ms`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}