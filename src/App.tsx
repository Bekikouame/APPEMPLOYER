import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/auth/Login';

// Manager Pages
import { ManagerDashboard } from './pages/manager/Dashboard';
import { ManagerEmployees } from './pages/manager/Employees';
import { ManagerClients } from './pages/manager/Clients';
import { ManagerDocuments } from './pages/manager/Documents';
import { ManagerMessages } from './pages/manager/Messages';

// Employee Pages
import { EmployeeDashboard } from './pages/employee/Dashboard';
import { EmployeeDocuments } from './pages/employee/MyDocuments';
import { EmployeeMessages } from './pages/employee/MyMessages';
import { EmployeeProfile } from './pages/employee/Profile';

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRole?: 'manager' | 'employee';
}> = ({ children, allowedRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard'} replace />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  const initAuth = useAuthStore((state) => state.initAuth);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#374151',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            },
            success: {
              iconTheme: {
                primary: '#f97316',
                secondary: '#fff',
              },
            },
          }}
        />
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Manager Routes */}
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/clients"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerClients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/employees"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerEmployees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/documents"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerDocuments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/messages"
            element={
              <ProtectedRoute allowedRole="manager">
                <ManagerMessages />
              </ProtectedRoute>
            }
          />

          {/* Employee Routes */}
          <Route
            path="/employee/dashboard"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/documents"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeDocuments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/messages"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeMessages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/profile"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeProfile />
              </ProtectedRoute>
            }
          />

          {/* Redirect root to appropriate dashboard */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;