import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { AppDataProvider } from './context/AppDataContext.jsx';
import { AppShell } from './layouts/AppShell.jsx';
import AuthPage from './pages/AuthPage.jsx';
import HomePage from './pages/HomePage.jsx';
import DsaPage from './pages/DsaPage.jsx';
import ExpensesPage from './pages/ExpensesPage.jsx';
import AcademicsPage from './pages/AcademicsPage.jsx';
import AttendancePage from './pages/AttendancePage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function Workspace() {
  const { user, isDemoMode } = useAuth();
  const [activeTab, setActiveTab] = useState('home');

  if (!user && !isDemoMode) {
    return <AuthPage />;
  }

  return (
    <AppShell activeTab={activeTab} onChangeTab={setActiveTab}>
      {activeTab === 'home' ? <HomePage onNavigate={setActiveTab} /> : null}
      {activeTab === 'dsa' ? <DsaPage /> : null}
      {activeTab === 'expenses' ? <ExpensesPage /> : null}
      {activeTab === 'academics' ? <AcademicsPage /> : null}
      {activeTab === 'attendance' ? <AttendancePage /> : null}
      {activeTab === 'tasks' ? <TasksPage /> : null}
      {activeTab === 'settings' ? <SettingsPage /> : null}
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppDataProvider>
          <Workspace />
        </AppDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
