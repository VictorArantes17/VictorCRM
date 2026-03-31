import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { Pipeline } from './components/Pipeline';
import { Contacts } from './components/Contacts';
import { CrmOrgs } from './components/CrmOrgs';
import { Activities } from './components/Activities';
import { Automations } from './components/Automations';
import { Reports } from './components/Reports';
import { UserManagement } from './components/UserManagement';
import { Settings } from './components/Settings';
import { ImportPage } from './components/ImportPage';
import { AboutPage } from './components/AboutPage';
import { LegalPage } from './components/LegalPage';
import { User, Tenant, Language, AppNotification, Page } from './types';
import { initDB } from './utils/db';
import { esc } from './utils/helpers';

export default function App() {
  const [ready, setReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentOrg, setCurrentOrg] = useState<Tenant | null>(null);
  const [language, setLanguage] = useState<Language>((localStorage.getItem('crm_lang') as unknown as Language) || 'pt');
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Apply saved theme
  useEffect(() => {
    const theme = localStorage.getItem('crm_theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, []);

  // Initialize DB
  useEffect(() => {
    async function init() {
      await initDB();
      // Try restore session
      try {
        const sessions = await window.tasklet.sqlQuery(
          `SELECT * FROM crm_session WHERE id='current'`
        ) as {user_id:string; org_id:string}[];
        if (sessions.length) {
          const s = sessions[0];
          const users = await window.tasklet.sqlQuery(`SELECT * FROM crm_users WHERE id='${esc(s.user_id)}' AND active=1`) as unknown as User[];
          const orgs = await window.tasklet.sqlQuery(`SELECT * FROM crm_tenants WHERE id='${esc(s.org_id)}'`) as unknown as Tenant[];
          if (users.length && orgs.length) {
            setCurrentUser(users[0]); setCurrentOrg(orgs[0]);
          }
        }
      } catch(e) { /* no session */ }
      setReady(true);
    }
    init();
  }, []);

  // Load notifications when org is set
  useEffect(() => {
    if (currentOrg?.id && currentUser?.id) loadNotifications();
  }, [currentOrg?.id, currentUser?.id]);

  async function loadNotifications() {
    try {
      const rows = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_notifications WHERE organization_id='${esc(currentOrg!.id)}' AND user_id='${esc(currentUser!.id)}' ORDER BY created_at DESC LIMIT 20`
      ) as unknown as AppNotification[];
      setNotifications(rows);
    } catch(e) { /* silent */ }
  }

  function handleLogin(user: User, org: Tenant) {
    setCurrentUser(user); setCurrentOrg(org); setPage('dashboard');
  }

  async function handleLogout() {
    await window.tasklet.sqlExec(`DELETE FROM crm_session WHERE id='current'`);
    setCurrentUser(null); setCurrentOrg(null); setPage('dashboard');
  }

  function handleLanguageChange(l: Language) {
    setLanguage(l); localStorage.setItem('crm_lang', l);
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-100">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-primary"/>
          <p className="text-sm text-base-content/60 mt-3">VictorCRM</p>
        </div>
      </div>
    );
  }

  if (!currentUser || !currentOrg) {
    return <AuthScreen onLogin={handleLogin} language={language} onLanguageChange={handleLanguageChange} />;
  }

  function renderPage() {
    const props = { currentUser: currentUser!, currentOrg: currentOrg!, lang: language };
    switch(page) {
      case 'dashboard': return <Dashboard {...props}/>;
      case 'pipeline': return <Pipeline {...props}/>;
      case 'contacts': return <Contacts {...props} searchQuery={searchQuery}/>;
      case 'crm-orgs': return <CrmOrgs {...props} searchQuery={searchQuery}/>;
      case 'activities': return <Activities {...props} searchQuery={searchQuery}/>;
      case 'automations': return <Automations {...props}/>;
      case 'reports': return <Reports {...props}/>;
      case 'users': return <UserManagement {...props}/>;
      case 'settings': return (
        <Settings
          {...props}
          onUserUpdate={setCurrentUser}
          onOrgUpdate={setCurrentOrg}
          onLogout={handleLogout}
          onLanguageChange={handleLanguageChange}
        />
      );
      case 'import': return <ImportPage {...props}/>;
      case 'about': return <AboutPage lang={language}/>;
      case 'legal': return <LegalPage lang={language}/>;
      default: return <Dashboard {...props}/>;
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-base-100">
      <Sidebar
        currentPage={page}
        onNavigate={(p) => { setPage(p); setSearchQuery(''); }}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        language={language}
        currentUser={currentUser}
        currentOrg={currentOrg}
      />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar
          currentUser={currentUser}
          currentOrg={currentOrg}
          onLogout={handleLogout}
          language={language}
          onLanguageChange={handleLanguageChange}
          notifications={notifications}
          onMarkAllRead={loadNotifications}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
