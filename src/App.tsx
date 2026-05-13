/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/src/lib/AuthContext";
import { ThemeProvider } from "@/src/lib/ThemeContext";
import { DataProvider } from "@/src/lib/DataContext";
import { AppLayout } from "@/src/components/layout/AppLayout";
import { Login } from "@/src/pages/Login";
import { Dashboard } from "@/src/pages/Dashboard";
import { Tickets } from "@/src/pages/Tickets";
import { Inventory } from "@/src/pages/Inventory";
import { Procurement } from "@/src/pages/Procurement";
import { Maintenance } from "@/src/pages/Maintenance";
import { KnowledgeBase } from "@/src/pages/KnowledgeBase";
import { AuditLogs } from "@/src/pages/AuditLogs";
import { Reports } from "@/src/pages/Reports";
import { Employees } from "@/src/pages/Employees";
import { Vendors } from "@/src/pages/Vendors";
import { Monitoring } from "@/src/pages/Monitoring";
import { Financials } from "@/src/pages/Financials";
import { Profile } from "@/src/pages/Profile";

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
