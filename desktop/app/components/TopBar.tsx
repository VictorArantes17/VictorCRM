import React, { useState } from 'react';
import { Bell, Search, LogOut, Menu, Languages } from 'lucide-react';
import { User, Tenant, AppNotification, Language } from '../types';
import { useT } from '../utils/i18n';
import { esc } from '../utils/helpers';

interface TopBarProps {
  currentUser: User;
  currentOrg: Tenant;
  onLogout: () => void;
  language: Language;
  onLanguageChange: (l: Language) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onToggleSidebar: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentUser, currentOrg, onLogout, language, onLanguageChange,
  notifications, onMarkAllRead, onToggleSidebar, searchQuery, onSearchChange
}) => {
  const t = useT(language);
  const [showNotifs, setShowNotifs] = useState(false);
  const unread = notifications.filter(n => n.read === 0).length;

  async function handleMarkAll() {
    await window.tasklet.sqlExec(
      `UPDATE crm_notifications SET read=1 WHERE organization_id='${esc(currentOrg?.id)}' AND user_id='${esc(currentUser?.id)}'`
    );
    onMarkAllRead();
  }

  return (
    <div className="navbar bg-base-200 border-b border-base-300 px-3 py-1 shrink-0 z-30">
      <div className="navbar-start gap-2">
        <button className="btn btn-ghost btn-sm" onClick={onToggleSidebar}>
          <Menu size={18}/>
        </button>
        <label className="input input-bordered input-sm flex items-center gap-2 w-56">
          <Search size={14} className="opacity-50"/>
          <input
            type="search"
            className="grow text-sm"
            placeholder={t('common.search')}
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
          />
        </label>
      </div>

      <div className="navbar-end gap-1">
        {/* Language toggle */}
        <div className="flex gap-0.5">
          <button
            className={`btn btn-xs ${language==='pt'?'btn-primary':'btn-ghost'}`}
            onClick={() => onLanguageChange('pt')}
          >PT</button>
          <button
            className={`btn btn-xs ${language==='en'?'btn-primary':'btn-ghost'}`}
            onClick={() => onLanguageChange('en')}
          >EN</button>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={18}/>
            {unread > 0 && (
              <span className="badge badge-error badge-xs absolute -top-1 -right-1">{unread}</span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-10 w-72 bg-base-200 border border-base-300 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-base-300">
                <span className="font-semibold text-sm text-base-content">{t('notifications.title')}</span>
                {unread > 0 && (
                  <button className="btn btn-ghost btn-xs" onClick={handleMarkAll}>
                    {t('notifications.markAll')}
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-center py-4 text-xs text-base-content/50">{t('notifications.empty')}</p>
                ) : notifications.slice(0, 10).map(n => (
                  <div key={n.id} className={`px-3 py-2 border-b border-base-300 last:border-0 ${n.read?'opacity-50':''}`}>
                    <p className="text-xs font-medium text-base-content">{n.title}</p>
                    {n.message && <p className="text-xs text-base-content/60 mt-0.5">{n.message}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <button className="btn btn-ghost btn-sm" onClick={onLogout} title="Logout">
          <LogOut size={18}/>
        </button>
      </div>
    </div>
  );
};
