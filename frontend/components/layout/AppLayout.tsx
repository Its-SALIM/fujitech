import { useState, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Ticket, 
  Server, 
  Plus, 
  Wrench, 
  Smartphone, 
  History, 
  Bell, 
  Menu,
  BarChart2,
  Users,
  User as UserIcon,
  Activity,
  DollarSign,
  ChevronRight,
  LogOut,
  Sun,
  Moon,
  Settings
} from "lucide-react";
import { cn } from "@/frontend/lib/utils";
import { io } from "socket.io-client";
import { useAuth, Role } from "@/frontend/lib/AuthContext";
import { useTheme } from "@/frontend/lib/ThemeContext";
import { useData } from "@/frontend/lib/DataContext";

type NavItem = {
  name: string;
  path: string;
  icon: any;
  allowedRoles?: Role[];
};

const navItems: NavItem[] = [
  { name: "Tableau de Bord", path: "/", icon: LayoutDashboard },
  { name: "Parc Informatique", path: "/inventory", icon: Server, allowedRoles: ['Admin', 'Technician'] },
  { name: "Support & Tickets", path: "/tickets", icon: Ticket },
  { name: "Maintenances", path: "/maintenance", icon: Wrench, allowedRoles: ['Admin', 'Technician'] },
  { name: "Surveillance (Live)", path: "/monitoring", icon: Activity, allowedRoles: ['Admin', 'Technician'] },
  { name: "Employés", path: "/employees", icon: Users, allowedRoles: ['Admin', 'Technician', 'Employee'] }, // Employees visible so they find contacts
  { name: "Fournisseurs", path: "/vendors", icon: UserIcon, allowedRoles: ['Admin'] },
  { name: "Gestion des Achats", path: "/procurement", icon: Plus, allowedRoles: ['Admin'] },
  { name: "Gestion Financière", path: "/financials", icon: DollarSign, allowedRoles: ['Admin'] },
  { name: "Journal d'Audit", path: "/audit-logs", icon: History, allowedRoles: ['Admin'] },
  { name: "Rapports", path: "/reports", icon: BarChart2, allowedRoles: ['Admin', 'Technician'] },
  { name: "Base de Connaissances", path: "/kb", icon: Smartphone },
  { name: "Mon Profil", path: "/profile", icon: Settings },
];

export function AppLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { equipments } = useData();
  const [notifications, setNotifications] = useState<{id: number, message: string, type?: string}[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Generate warranty notifications
    const today = new Date();
    const newNotifications: {id: number, message: string, type: string}[] = [];
    
    equipments.forEach(eq => {
      if (eq.warrantyExpiry) {
        const expiryDate = new Date(eq.warrantyExpiry);
        const daysLeft = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (daysLeft < 0) {
          newNotifications.push({
            id: Date.now() + Math.random(),
            message: `Garantie expirée: ${eq.name} (${eq.id})`,
            type: 'error'
          });
        } else if (daysLeft <= 30) {
          newNotifications.push({
            id: Date.now() + Math.random(),
            message: `Garantie expire bientôt (${daysLeft}j): ${eq.name}`,
            type: 'warning'
          });
        }
      }
    });

    setNotifications(prev => {
      const filtered = prev.filter(n => !n.message.startsWith('Garantie'));
      return [...newNotifications, ...filtered];
    });
  }, [equipments]);

  useEffect(() => {
    const socket = io(); 

    socket.on("notification", (data) => {
      setNotifications(prev => [data, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const filteredNavItems = navItems.filter(item => 
    !item.allowedRoles || (user && item.allowedRoles.includes(user.role))
  );

  return (
    <div className="flex h-screen bg-[#F5F5F5] dark:bg-[#0A0A0A] text-neutral-900 dark:text-neutral-100 font-sans overflow-hidden transition-colors duration-200">
      {/* Sidebar */}
      <aside className="w-[280px] flex-shrink-0 bg-white dark:bg-[#121212] border-r border-[#E5E5E5] dark:border-[#2A2A2A] hidden md:flex flex-col transition-colors duration-200">
        <div className="p-8 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center font-bold text-white dark:text-neutral-900">FT</div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">FujiTech <span className="text-neutral-500 font-mono text-xs uppercase ml-1">ITRP</span></h1>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 pb-6 custom-scrollbar">
          <div className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 tracking-widest uppercase mb-4 px-2">
            Menu Principal
          </div>
          <ul className="space-y-1">
            {filteredNavItems.map((item) => {
              const active = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={cn(
                      "flex items-center px-4 py-2.5 rounded-md gap-3 text-sm font-medium border relative group transition-all",
                      active
                        ? "bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-900 dark:text-white border-neutral-200 dark:border-[#333]"
                        : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-[#1A1A1A]"
                    )}
                  >
                    <item.icon className={cn("w-4 h-4 flex-shrink-0 transition-colors", active ? "text-neutral-900 dark:text-white" : "text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300")} strokeWidth={2} />
                    <span className="flex-1 tracking-tight">{item.name}</span>
                    {active && <ChevronRight className="w-4 h-4 text-neutral-300 dark:text-neutral-600" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="p-6 border-t border-[#E5E5E5] dark:border-[#2A2A2A]">
          <div className="flex justify-between items-center bg-[#F5F5F5] dark:bg-[#1A1A1A] p-3 rounded-md border border-[#E5E5E5] dark:border-[#333]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 font-bold text-sm">
                {user?.name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-neutral-900 dark:text-white whitespace-nowrap overflow-hidden text-ellipsis w-24">{user?.name}</span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono mt-0.5">{user?.role}</span>
              </div>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-neutral-400 dark:text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors"
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-[#E5E5E5] dark:border-[#2A2A2A] flex items-center justify-between px-8 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md sticky top-0 z-10 transition-all duration-200">
          <div className="flex items-center md:hidden">
            <button className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors">
              <Menu className="w-6 h-6" />
            </button>
            <span className="ml-3 text-lg font-bold text-neutral-900 dark:text-white">FujiTech</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white">
              {navItems.find(i => i.path === location.pathname)?.name || "Système ITRP"}
            </h2>
            <span className="px-2 py-0.5 bg-neutral-100 dark:bg-[#1A1A1A] rounded text-[10px] uppercase font-bold tracking-widest text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-[#333]">v2.1.0-STABLE</span>
          </div>

          <div className="flex items-center space-x-4 sm:space-x-6">
            
            <button 
              onClick={toggleTheme}
              className="p-2 border border-transparent hover:border-neutral-200 dark:hover:border-[#333] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#1A1A1A] rounded-md transition-all"
              title="Changer le thème"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative border border-transparent hover:border-neutral-200 dark:hover:border-[#333] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#1A1A1A] transition-all p-2 rounded-md"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-[#121212]"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-4 w-80 bg-white dark:bg-[#121212] shadow-2xl rounded-md border border-neutral-200 dark:border-[#333] py-2 z-50 text-neutral-900 dark:text-neutral-200 ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2">
                  <div className="px-5 py-3 border-b border-neutral-100 dark:border-[#2A2A2A] flex justify-between items-center">
                    <span className="font-semibold text-sm tracking-tight text-neutral-900 dark:text-white">Notifications</span>
                    <span className="text-xs bg-neutral-100 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#333] font-mono text-neutral-600 dark:text-neutral-400 px-2 py-0.5 rounded-md">{notifications.length}</span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="px-5 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400 flex flex-col items-center">
                        <Bell className="w-6 h-6 text-neutral-300 dark:text-neutral-600 mb-3" />
                        Aucune nouvelle notification
                      </div>
                    ) : (
                      notifications.map((n, i) => (
                        <div 
                           key={i} 
                           onClick={() => {
                             setNotifications(notifications.filter((_, index) => index !== i));
                           }}
                           className="px-5 py-3 border-b border-neutral-50 dark:border-[#1A1A1A] text-sm hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] transition-colors flex gap-3 cursor-pointer"
                        >
                          <div className={cn("w-2 h-2 rounded-full mt-1.5 flex-shrink-0", 
                            n.type === 'info' ? 'bg-blue-500' : 
                            n.type === 'warning' ? 'bg-amber-500' : 
                            n.type === 'error' ? 'bg-red-500' : 'bg-emerald-500')} />
                          <div>
                            <span className="text-neutral-800 dark:text-neutral-200 block mb-0.5 tracking-tight">{n.message}</span>
                            <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono tracking-wider">{n.type || 'System'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="hidden md:flex items-center gap-3 border-l border-neutral-200 dark:border-[#333] pl-6">
              <div className="text-right">
                <p className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">{user?.name}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">{user?.role}</p>
              </div>
              <div className="w-9 h-9 rounded-md bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 font-bold text-sm">
                {user?.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl animate-in fade-in duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
