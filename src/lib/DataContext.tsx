import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import axios from 'axios';

export type EquipmentStatus = 'Fonctionnel' | 'En panne' | 'En réparation' | 'Hors ligne' | 'Actif' | string;
export type TicketStatus = 'Ouvert' | 'En Cours' | 'Résolu' | 'Clôturé' | 'Fermé';
export type MaintenanceStatus = 'Planifiée' | 'En cours' | 'Terminée' | 'Annulée' | 'À faire' | 'Terminé';
export type PurchaseStatus = 'En attente' | 'Reçu' | 'Rejeté';

export interface Vendor {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  status: 'Actif' | 'Inactif';
}

export interface Purchase {
  id: string;
  title: string;
  description: string;
  price: number;
  author: string;
  date: string;
  status: PurchaseStatus;
}
export interface Equipment {
  id: string;
  name: string;
  type: string;
  status: EquipmentStatus;
  location: string;
  assignedTo?: string;
  serialNumber?: string;
  brand?: string;
  model?: string;
  purchaseDate?: string;
  purchasePrice?: number;
  department?: string;
  warrantyExpiry?: string;
}

export interface TicketComment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  equipmentId?: string;
  department?: string;
  priority?: string;
  assignee?: string;
  status: TicketStatus;
  author: string;
  date: string;
  comments?: TicketComment[];
}

export interface MaintenanceTask {
  id: string;
  equipmentId: string;
  type?: string;
  scheduledDate?: string;
  ticketId?: string;
  description?: string;
  notes?: string;
  estimatedCost?: number;
  coveredByWarranty?: boolean;
  status: MaintenanceStatus;
  date?: string;
  technician?: string;
}

interface DataContextType {
  equipments: Equipment[];
  tickets: Ticket[];
  maintenances: MaintenanceTask[];
  purchases: Purchase[];
  vendors: Vendor[];
  setEquipments: React.Dispatch<React.SetStateAction<Equipment[]>>;
  reportIssue: (equipmentId: string, title: string, description: string) => void;
  createTicket: (data: Partial<Ticket>) => void;
  updateTicket: (ticketId: string, data: Partial<Ticket>) => void;
  deleteTicket: (ticketId: string) => void;
  addCommentToTicket: (ticketId: string, text: string) => void;
  createMaintenance: (data: Partial<MaintenanceTask>) => void;
  updateMaintenance: (maintenanceId: string, data: Partial<MaintenanceTask>) => void;
  deleteMaintenance: (maintenanceId: string) => void;
  updateMaintenanceStatus: (maintenanceId: string, status: MaintenanceStatus) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  resolveEquipmentIssues: (equipmentId: string) => void;
  createPurchase: (data: Partial<Purchase>) => void;
  updatePurchaseStatus: (purchaseId: string, status: PurchaseStatus) => void;
  createVendor: (data: Partial<Vendor>) => void;
  updateVendor: (vendorId: string, data: Partial<Vendor>) => void;
  deleteVendor: (vendorId: string) => void;
}

const getThirtyDaysFromNow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 20);
  return d.toISOString().split('T')[0];
};

const getThirtyDaysAgo = () => {
  const d = new Date();
  d.setDate(d.getDate() - 20);
  return d.toISOString().split('T')[0];
};

const getOneYearFromNow = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().split('T')[0];
};

const mockEquipments: Equipment[] = [
  { id: 'EQ-001', name: 'Serveur Principal Web', type: 'Serveur', status: 'Fonctionnel', location: 'Salle Serveur 1', warrantyExpiry: getOneYearFromNow() },
  { id: 'EQ-002', name: 'Routeur Cisco', type: 'Réseau', status: 'Fonctionnel', location: 'Salle Réseau A', warrantyExpiry: getThirtyDaysFromNow() },
  { id: 'EQ-003', name: 'Imprimante HP LaserJet', type: 'Périphérique', status: 'Fonctionnel', location: 'Étage 2', warrantyExpiry: getThirtyDaysAgo() },
  { id: 'EQ-004', name: 'PC Portable Dell XPS', type: 'Ordinateur', status: 'Fonctionnel', location: 'Bureau 102', warrantyExpiry: getOneYearFromNow() },
];

const mockTickets: Ticket[] = [];
const mockMaintenances: MaintenanceTask[] = [];
const mockPurchases: Purchase[] = [
  {
    id: 'PRC-001',
    title: 'hp (x20)',
    description: 'test',
    price: 20000,
    author: 'test',
    date: '2026-05-06',
    status: 'En attente'
  },
  {
    id: 'PRC-002',
    title: 'Licences Adobe CC (x5)',
    description: 'Besoins équipe Design.',
    price: 1500,
    author: 'Sofia Marketing',
    date: '2026-05-06',
    status: 'Reçu'
  },
  {
    id: 'PRC-003',
    title: '20x Dell Latitude 5540 (x20)',
    description: 'Renouvellement du parc informatique pour les nouveaux arrivants Q3.',
    price: 24000,
    author: 'Admin Fujikura',
    date: '2026-05-06',
    status: 'Rejeté'
  }
];

const mockVendors: Vendor[] = [
  {
    id: 'VND-001',
    name: 'Dell Technologies',
    contactName: 'Marie Dubois',
    email: 'marie.dubois@dell.com',
    phone: '+33 1 23 45 67 89',
    category: 'Matériel Informatique',
    status: 'Actif'
  },
  {
    id: 'VND-002',
    name: 'Microsoft',
    contactName: 'Paul Martin',
    email: 'paul.martin@microsoft.com',
    phone: '+33 1 98 76 54 32',
    category: 'Logiciels',
    status: 'Actif'
  }
];

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [equipments, setEquipments] = useState<Equipment[]>(() => {
    const saved = localStorage.getItem('fujitech_eq');
    return saved ? JSON.parse(saved) : mockEquipments;
  });
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem('fujitech_tk');
    return saved ? JSON.parse(saved) : mockTickets;
  });
  const [maintenances, setMaintenances] = useState<MaintenanceTask[]>(() => {
    const saved = localStorage.getItem('fujitech_mn');
    return saved ? JSON.parse(saved) : mockMaintenances;
  });
  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    const saved = localStorage.getItem('fujitech_pr');
    return saved ? JSON.parse(saved) : mockPurchases;
  });
  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const saved = localStorage.getItem('fujitech_vn');
    return saved ? JSON.parse(saved) : mockVendors;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('fujitech_eq', JSON.stringify(equipments));
    localStorage.setItem('fujitech_tk', JSON.stringify(tickets));
    localStorage.setItem('fujitech_mn', JSON.stringify(maintenances));
    localStorage.setItem('fujitech_pr', JSON.stringify(purchases));
    localStorage.setItem('fujitech_vn', JSON.stringify(vendors));
  }, [equipments, tickets, maintenances, purchases, vendors]);

  // LOGICAL SYNCHRONIZATION 1: Reporting an Issue
  const reportIssue = (equipmentId: string, title: string, description: string) => {
    const newTicketId = `TKT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    
    // 1. Create Ticket
    const newTicket: Ticket = {
      id: newTicketId,
      title,
      description,
      equipmentId,
      status: 'Ouvert',
      author: user?.name || 'Inconnu',
      date: new Date().toISOString().split('T')[0],
    };
    setTickets(prev => [newTicket, ...prev]);

    // 2. Change Equipment Status
    setEquipments(prev => prev.map(eq => 
      eq.id === equipmentId ? { ...eq, status: 'En panne' } : eq
    ));

    // 3. Create Maintenance Task
    const newMaintenance: MaintenanceTask = {
      id: `MN-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      equipmentId,
      ticketId: newTicketId,
      description: `Rapport de panne: ${title}`,
      status: 'À faire',
      date: new Date().toISOString().split('T')[0],
    };
    setMaintenances(prev => [newMaintenance, ...prev]);
  };

  const createTicket = (data: Partial<Ticket>) => {
    const newTicketId = `TKT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    const newTicket: Ticket = {
      id: newTicketId,
      title: data.title || '',
      description: data.description || '',
      equipmentId: data.equipmentId,
      department: data.department,
      priority: data.priority,
      assignee: data.assignee,
      status: 'Ouvert',
      author: user?.name || 'Inconnu',
      date: new Date().toISOString().split('T')[0],
      ...data
    };
    setTickets(prev => [newTicket, ...prev]);
  };

  const createMaintenance = (data: Partial<MaintenanceTask>) => {
    const newMaint: MaintenanceTask = {
      id: `MN-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      equipmentId: data.equipmentId || '',
      type: data.type || 'Préventive',
      scheduledDate: data.scheduledDate || new Date().toISOString().split('T')[0],
      technician: data.technician,
      notes: data.notes,
      estimatedCost: data.estimatedCost,
      coveredByWarranty: data.coveredByWarranty,
      status: data.status || 'Planifiée',
      date: new Date().toISOString().split('T')[0]
    };
    setMaintenances(prev => [newMaint, ...prev]);
  };

  // LOGICAL SYNCHRONIZATION 2: Technician Updates Maintenance
  const updateMaintenanceStatus = (maintenanceId: string, status: MaintenanceStatus) => {
    setMaintenances(prev => prev.map(m => {
      if (m.id !== maintenanceId) return m;

      // Sync cascaded states
      if (status === 'En cours') {
        setEquipments(eqs => eqs.map(eq => eq.id === m.equipmentId ? { ...eq, status: 'En réparation' } : eq));
        setTickets(tks => tks.map(tk => tk.id === m.ticketId ? { ...tk, status: 'En Cours' } : tk));
      } else if (status === 'Terminé' || status === 'Terminée') {
        setEquipments(eqs => eqs.map(eq => eq.id === m.equipmentId ? { ...eq, status: eq.assignedTo && eq.assignedTo.trim() !== '' ? 'Actif' : 'Fonctionnel' } : eq));
        setTickets(tks => tks.map(tk => tk.id === m.ticketId ? { ...tk, status: 'Résolu' } : tk));
      }

      return { ...m, status, technician: user?.name };
    }));
  };

  // LOGICAL SYNCHRONIZATION 3: Ticket Status Update
  const updateTicketStatus = (ticketId: string, status: TicketStatus) => {
    setTickets(prev => prev.map(tk => {
      if (tk.id !== ticketId) return tk;

      // Sync cascaded states
      if (status === 'En Cours') {
        if (tk.equipmentId) {
          setEquipments(eqs => eqs.map(eq => eq.id === tk.equipmentId ? { ...eq, status: 'En réparation' } : eq));
        }
        setMaintenances(mns => mns.map(mn => mn.ticketId === tk.id ? { ...mn, status: 'En cours' } : mn));
      } else if (status === 'Résolu' || status === 'Clôturé' || status === 'Fermé') {
        if (tk.equipmentId) {
          setEquipments(eqs => eqs.map(eq => eq.id === tk.equipmentId ? { ...eq, status: eq.assignedTo && eq.assignedTo.trim() !== '' ? 'Actif' : 'Fonctionnel' } : eq));
        }
        setMaintenances(mns => mns.map(mn => mn.ticketId === tk.id ? { ...mn, status: 'Terminé' } : mn));
      }

      return { ...tk, status };
    }));
  };

  // LOGICAL SYNCHRONIZATION 4: Equipment Manually Resolved
  const resolveEquipmentIssues = (equipmentId: string) => {
    setTickets(tks => tks.map(tk => 
      (tk.equipmentId === equipmentId && (tk.status === 'Ouvert' || tk.status === 'En Cours')) 
        ? { ...tk, status: 'Résolu' } 
        : tk
    ));
    setMaintenances(mns => mns.map(mn => 
      (mn.equipmentId === equipmentId && (mn.status === 'À faire' || mn.status === 'Planifiée' || mn.status === 'En cours')) 
        ? { ...mn, status: 'Terminé' } 
        : mn
    ));
  };

  const updateTicket = (ticketId: string, data: Partial<Ticket>) => {
    setTickets(prev => prev.map(tk => tk.id === ticketId ? { ...tk, ...data } : tk));
  };
  const deleteTicket = (ticketId: string) => {
    setTickets(prev => prev.filter(tk => tk.id !== ticketId));
  };

  const addCommentToTicket = (ticketId: string, text: string) => {
    const newComment: TicketComment = {
      id: `CMT-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
      author: user?.name || 'Inconnu',
      text,
      date: new Date().toISOString(),
    };
    
    setTickets(prev => prev.map(tk => {
      if (tk.id === ticketId) {
        return {
          ...tk,
          comments: [...(tk.comments || []), newComment]
        };
      }
      return tk;
    }));
  };

  const updateMaintenance = (maintenanceId: string, data: Partial<MaintenanceTask>) => {
    setMaintenances(prev => prev.map(m => m.id === maintenanceId ? { ...m, ...data } : m));
  };
  const deleteMaintenance = (maintenanceId: string) => {
    setMaintenances(prev => prev.filter(m => m.id !== maintenanceId));
  };

  const createPurchase = (data: Partial<Purchase>) => {
    const newPurchase: Purchase = {
      id: `PRC-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      title: data.title || '',
      description: data.description || '',
      price: data.price || 0,
      author: user?.name || 'Inconnu',
      date: new Date().toISOString().split('T')[0],
      status: 'En attente',
      ...data
    }; 
    setPurchases(prev => [newPurchase, ...prev]);
  };

  const updatePurchaseStatus = (purchaseId: string, status: PurchaseStatus) => {
    setPurchases(prev => prev.map(p => p.id === purchaseId ? { ...p, status } : p));
  };

  const createVendor = (data: Partial<Vendor>) => {
    const newVendor: Vendor = {
      id: `VND-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      name: data.name || '',
      contactName: data.contactName || '',
      email: data.email || '',
      phone: data.phone || '',
      category: data.category || '',
      status: 'Actif',
      ...data
    };
    setVendors(prev => [newVendor, ...prev]);
  };

  const updateVendor = (vendorId: string, data: Partial<Vendor>) => {
    setVendors(prev => prev.map(v => v.id === vendorId ? { ...v, ...data } : v));
  };

  const deleteVendor = (vendorId: string) => {
    setVendors(prev => prev.filter(v => v.id !== vendorId));
  };

  return (
    <DataContext.Provider value={{
      equipments, tickets, maintenances, purchases, vendors, setEquipments, reportIssue, createTicket, updateTicket, deleteTicket, addCommentToTicket, createMaintenance, updateMaintenance, deleteMaintenance, updateMaintenanceStatus, updateTicketStatus, resolveEquipmentIssues, createPurchase, updatePurchaseStatus, createVendor, updateVendor, deleteVendor
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
