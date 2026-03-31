import React from 'react';
import {
  LayoutDashboard, Kanban, Users, Building2, CalendarDays,
  Zap, BarChart3, Settings, Info, FileText, Upload, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Page, Language, User, Tenant } from '../types';
import { useT } from '../utils/i18n';
import { getInitials } from '../utils/helpers';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (p: Page) => void;
  open: boolean;
  onToggle: () => void;
  language: Language;
  currentUser: User;
  currentOrg: Tenant;
}

interface NavItem { page: Page; icon: React.ReactNode; labelKey: string; }

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage, onNavigate, open, onToggle, language, currentUser, currentOrg
}) => {
  const t = useT(language);

  const navItems: NavItem[] = [
    { page: 'dashboard', icon: <LayoutDashboard size={18}/>, labelKey: 'nav.dashboard' },
    { page: 'pipeline', icon: <Kanban size={18}/>, labelKey: 'nav.pipeline' },
    { page: 'contacts', icon: <Users size={18}/>, labelKey: 'nav.contacts' },
    { page: 'crm-orgs', icon: <Building2 size={18}/>, labelKey: 'nav.organizations' },
    { page: 'activities', icon: <CalendarDays size={18}/>, labelKey: 'nav.activities' },
    { page: 'automations', icon: <Zap size={18}/>, labelKey: 'nav.automations' },
    { page: 'users', icon: <Users size={18}/>, labelKey: 'nav.team' },
    { page: 'reports', icon: <BarChart3 size={18}/>, labelKey: 'nav.reports' },
    { page: 'import', icon: <Upload size={18}/>, labelKey: 'nav.import' },
  ];

  const bottomItems: NavItem[] = [
    { page: 'settings', icon: <Settings size={18}/>, labelKey: 'nav.settings' },
    { page: 'about', icon: <Info size={18}/>, labelKey: 'nav.about' },
    { page: 'legal', icon: <FileText size={18}/>, labelKey: 'nav.legal' },
  ];

  return (
    <div className={`flex flex-col bg-base-200 border-r border-base-300 transition-all duration-200 ${open?'w-52':'w-14'} shrink-0`}>
      {/* Logo */}
      <div className="flex items-center justify-between p-3 border-b border-base-300">
        {open && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="bg-primary rounded-lg p-1">
              <BarChart3 size={16} className="text-primary-content"/>
            </div>
            <span className="font-bold text-sm text-base-content truncate">VictorCRM</span>
          </div>
        )}
        {!open && <div className="bg-primary rounded-lg p-1 mx-auto"><BarChart3 size={16} className="text-primary-content"/></div>}
        <button className="btn btn-ghost btn-xs ml-auto" onClick={onToggle}>
          {open ? <ChevronLeft size={14}/> : <ChevronRight size={14}/>}
        </button>
      </div>

      {/* Org badge */}
      {open && (
        <div className="px-3 py-2 border-b border-base-300">
          <div className="badge badge-primary badge-sm w-full truncate text-xs">{currentOrg?.name || '—'}</div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 space-y-0.5">
        {navItems.map(item => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mx-1 text-sm transition-colors
              ${currentPage===item.page
                ? 'bg-primary text-primary-content'
                : 'text-base-content hover:bg-base-300'}`}
            style={{width: open ? 'calc(100% - 8px)' : 'calc(100% - 8px)'}}
            title={!open ? t(item.labelKey) : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {open && <span className="truncate">{t(item.labelKey)}</span>}
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-base-300 py-2 space-y-0.5">
        {bottomItems.map(item => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mx-1 text-sm transition-colors
              ${currentPage===item.page
                ? 'bg-primary text-primary-content'
                : 'text-base-content hover:bg-base-300'}`}
            style={{width: open ? 'calc(100% - 8px)' : 'calc(100% - 8px)'}}
            title={!open ? t(item.labelKey) : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {open && <span className="truncate">{t(item.labelKey)}</span>}
          </button>
        ))}

        {/* User avatar */}
        <div className={`flex items-center gap-2 px-3 py-2 ${open?'':'justify-center'}`}>
          <div className={`avatar placeholder shrink-0`}>
            <div className={`bg-${currentUser?.avatar_color||'primary'} text-${currentUser?.avatar_color||'primary'}-content rounded-full w-7 h-7 text-xs flex items-center justify-center font-bold`}>
              {getInitials(currentUser?.name || currentUser?.email || '?')}
            </div>
          </div>
          {open && (
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-base-content truncate">{currentUser?.name || currentUser?.email}</p>
              <p className="text-xs text-base-content/50 truncate capitalize">{currentUser?.role}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
