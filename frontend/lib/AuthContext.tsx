import React, { createContext, useContext, useState, useEffect } from 'react';

export type Role = 'Admin' | 'Technician' | 'Employee';

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone?: string;
  password?: string;
  department?: string;
}

interface AuthContextType {
  user: User | null;
  allUsers: User[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  createUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
}

const defaultUsers: User[] = [
  { id: 'u-1', name: 'Salim El', role: 'Admin', email: 'admin@fujitech.com', password: 'admin123', phone: '06 12 34 56 78' },
  { id: 'u-2', name: 'David', role: 'Technician', email: 'tech@fujitech.com', password: 'tech123', phone: '06 23 45 67 89' },
  { id: 'u-3', name: 'Marie', role: 'Employee', email: 'employe@fujitech.com', password: 'emp123' },
];

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(defaultUsers);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('fujitech_user');
    const storedUsers = localStorage.getItem('fujitech_all_users');
    
    if (storedUsers) {
      setAllUsers(JSON.parse(storedUsers));
    }
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const saveUsers = (newUsers: User[]) => {
    setAllUsers(newUsers);
    localStorage.setItem('fujitech_all_users', JSON.stringify(newUsers));
  };

  const login = (email: string, password: string): boolean => {
    const foundUser = allUsers.find(u => u.email === email && u.password === password);
    if (!foundUser) return false;

    setUser(foundUser);
    localStorage.setItem('fujitech_user', JSON.stringify(foundUser));
    return true;
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('fujitech_user', JSON.stringify(updatedUser));
    
    const newUsers = allUsers.map(u => u.id === user.id ? updatedUser : u);
    saveUsers(newUsers);
  };

  const createUser = (newUser: Omit<User, 'id'>) => {
    const id = `u-${Date.now()}`;
    const userWithId = { ...newUser, id } as User;
    const newUsers = [...allUsers, userWithId];
    saveUsers(newUsers);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    const newUsers = allUsers.map(u => u.id === id ? { ...u, ...updates } : u);
    saveUsers(newUsers);
    if (user?.id === id) {
      setUser({ ...user, ...updates });
      localStorage.setItem('fujitech_user', JSON.stringify({ ...user, ...updates }));
    }
  };

  const deleteUser = (id: string) => {
    const newUsers = allUsers.filter(u => u.id !== id);
    saveUsers(newUsers);
    if (user?.id === id) {
      logout();
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fujitech_user');
  };

  if (isLoading) return null;

  return (
    <AuthContext.Provider value={{ user, allUsers, login, logout, updateProfile, createUser, updateUser, deleteUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
