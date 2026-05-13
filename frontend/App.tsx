/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/frontend/lib/AuthContext";
import { ThemeProvider } from "@/frontend/lib/ThemeContext";
import { DataProvider } from "@/frontend/lib/DataContext";
import { AppLayout } from "@/frontend/components/layout/AppLayout";
import { Login } from "@/frontend/pages/Login";
import { Dashboard } from "@/frontend/pages/Dashboard";
import { Tickets } from "@/frontend/pages/Tickets";
import { Inventory } from "@/frontend/pages/Inventory";
import { Procurement } from "@/frontend/pages/Procurement";
import { Maintenance } from "@/frontend/pages/Maintenance";
import { KnowledgeBase } from "@/frontend/pages/KnowledgeBase";
import { AuditLogs } from "@/frontend/pages/AuditLogs";
import { Reports } from "@/frontend/pages/Reports";
import { Employees } from "@/frontend/pages/Employees";
import { Vendors } from "@/frontend/pages/Vendors";
import { Monitoring } from "@/frontend/pages/Monitoring";
import { Financials } from "@/frontend/pages/Financials";
import { Profile } from "@/frontend/pages/Profile";

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="kb" element={<KnowledgeBase />} />
        <Route path="profile" element={<Profile />} />
        <Route path="employees" element={<Employees />} />

        {/* Technician and Admin Only */}
        <Route path="inventory" element={
          <ProtectedRoute allowedRoles={['Admin', 'Technician']}><Inventory /></ProtectedRoute>
        } />
        <Route path="maintenance" element={
          <ProtectedRoute allowedRoles={['Admin', 'Technician']}><Maintenance /></ProtectedRoute>
        } />
        <Route path="reports" element={
          <ProtectedRoute allowedRoles={['Admin', 'Technician']}><Reports /></ProtectedRoute>
        } />
        <Route path="monitoring" element={
          <ProtectedRoute allowedRoles={['Admin', 'Technician']}><Monitoring /></ProtectedRoute>
        } />

        {/* Admin Only */}
        <Route path="procurement" element={
          <ProtectedRoute allowedRoles={['Admin']}><Procurement /></ProtectedRoute>
        } />
        <Route path="audit-logs" element={
          <ProtectedRoute allowedRoles={['Admin']}><AuditLogs /></ProtectedRoute>
        } />
        <Route path="vendors" element={
          <ProtectedRoute allowedRoles={['Admin']}><Vendors /></ProtectedRoute>
        } />
        <Route path="financials" element={
          <ProtectedRoute allowedRoles={['Admin']}><Financials /></ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <Router>
            <AppRoutes />
          </Router>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
