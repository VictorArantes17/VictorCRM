import React, { useEffect, useState } from 'react';
import { UserPlus, Shield, Trash2 } from 'lucide-react';
import { User, Tenant, Language } from '../types';
import { useT } from '../utils/i18n';
import { esc, getInitials } from '../utils/helpers';

interface UserManagementProps { currentUser: User; currentOrg: Tenant; lang: Language; }

export const UserManagement: React.FC<UserManagementProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [currentOrg?.id]);

  async function load() {
    if (!currentOrg?.id) return;
    setLoading(true);
    const rows = await window.tasklet.sqlQuery(
      `SELECT id,name,email,role,active,created_at,avatar_color FROM crm_users WHERE organization_id='${esc(currentOrg.id)}' ORDER BY created_at`
    ) as unknown as User[];
    setUsers(rows);
    setLoading(false);
  }

  async function changeRole(id: string, role: string) {
    if (currentUser.role !== 'owner') return;
    await window.tasklet.sqlExec(`UPDATE crm_users SET role='${role}' WHERE id='${esc(id)}'`);
    setUsers(prev => prev.map(u => u.id === id ? {...u, role} : u));
  }

  async function toggleActive(u: User) {
    if (u.id === currentUser.id || currentUser.role !== 'owner') return;
    const newActive = u.active ? 0 : 1;
    await window.tasklet.sqlExec(`UPDATE crm_users SET active=${newActive} WHERE id='${esc(u.id)}'`);
    setUsers(prev => prev.map(x => x.id === u.id ? {...x, active: newActive} : x));
  }

  const isOwner = currentUser.role === 'owner';

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-base-content">{t('users.title')}</h2>
          <p className="text-xs text-base-content/50">{t('users.shareLink')}</p>
        </div>
      </div>

      <div className="card bg-base-200 mb-4">
        <div className="card-body p-4">
          <p className="text-sm font-medium text-base-content">{lang==='pt'?'Como adicionar membros':'How to add members'}</p>
          <p className="text-xs text-base-content/60 mt-1">
            {lang==='pt'
              ? `Partilhe o app com colegas e diga-lhes para se registarem com o email corporativo da empresa "${currentOrg?.name}". Serão adicionados automaticamente à equipa.`
              : `Share the app with colleagues and ask them to sign up using a "${currentOrg?.name}" company email. They'll be added automatically to your team.`}
          </p>
          <div className="badge badge-info badge-sm mt-2">{lang==='pt'?'Domínio da organização':'Org domain'}: {currentOrg?.domain || '—'}</div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-base-300">
        <table className="table table-zebra table-sm w-full">
          <thead>
            <tr>
              <th>{t('common.name')}</th>
              <th>{t('common.email')}</th>
              <th>{t('users.role')}</th>
              <th>{t('common.status')}</th>
              {isOwner && <th></th>}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full bg-${u.avatar_color||'primary'} text-${u.avatar_color||'primary'}-content flex items-center justify-center text-xs font-bold`}>
                      {getInitials(u.name || u.email)}
                    </div>
                    <span className="text-xs font-medium text-base-content">{u.name || '—'}</span>
                    {u.id === currentUser.id && <span className="badge badge-ghost badge-xs">{t('users.you')}</span>}
                  </div>
                </td>
                <td><span className="text-xs text-base-content/70">{u.email}</span></td>
                <td>
                  {isOwner && u.id !== currentUser.id ? (
                    <select className="select select-bordered select-xs" value={u.role} onChange={e=>changeRole(u.id, e.target.value)}>
                      <option value="employee">{t('users.employee')}</option>
                      <option value="manager">{t('users.manager')}</option>
                      <option value="owner">{t('users.owner')}</option>
                    </select>
                  ) : (
                    <span className="flex items-center gap-1 text-xs">
                      {u.role === 'owner' && <Shield size={12} className="text-primary"/>}
                      <span className="capitalize">{t(`users.${u.role}`) || u.role}</span>
                    </span>
                  )}
                </td>
                <td>
                  <span className={`badge badge-xs ${u.active?'badge-success':'badge-error'}`}>
                    {u.active ? t('common.active') : t('common.inactive')}
                  </span>
                </td>
                {isOwner && (
                  <td>
                    {u.id !== currentUser.id && (
                      <button className="btn btn-ghost btn-xs" onClick={()=>toggleActive(u)}>
                        {u.active ? (lang==='pt'?'Desativar':'Deactivate') : (lang==='pt'?'Ativar':'Activate')}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Roles explanation */}
      <div className="card bg-base-200 mt-4">
        <div className="card-body p-4">
          <h3 className="font-semibold text-sm text-base-content mb-2">{lang==='pt'?'Permissões por Cargo':'Role Permissions'}</h3>
          <div className="space-y-1 text-xs text-base-content/70">
            <p><span className="font-medium text-primary">Owner:</span> {lang==='pt'?'Acesso total, gestão de equipa, pode apagar dados':'Full access, team management, can delete data'}</p>
            <p><span className="font-medium text-secondary">Manager:</span> {lang==='pt'?'Acesso total a registos, relatórios':'Full record access, reports'}</p>
            <p><span className="font-medium text-base-content">Employee:</span> {lang==='pt'?'Acesso aos seus registos e pipeline partilhado':'Access to own records and shared pipeline'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
