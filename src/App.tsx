import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './components/auth/LoginPage';
import { EmployeeLayout } from './components/employee/EmployeeLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ToastContainer } from './components/common/Toast';

const AppRouter: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  return currentUser.role === 'admin' ? <AdminLayout /> : <EmployeeLayout />;
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
}
