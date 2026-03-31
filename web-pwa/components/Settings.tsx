import React, { useEffect, useState } from 'react';
import { Save, User as UserIcon, Building2, Palette, Trash2 } from 'lucide-react';
import { User, Tenant, Language } from '../types';
import { useT } from '../utils/i18n';
import { esc, hashPassword } from '../utils/helpers';

interface SettingsProps {
  currentUser: User; currentOrg: Tenant; lang: Language;
  onUserUpdate: (u: User) => void; onOrgUpdate: (o: Tenant) => void;
  onLogout: () => void; onLanguageChange: (l: Language) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  currentUser, currentOrg, lang, onUserUpdate, onOrgUpdate, onLogout, onLanguageChange
}) => {
  const t = useT(lang);
  const [tab, setTab] = useState<'profile'|'org'|'display'|'data'>('profile');
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [newPwd, setNewPwd] = useState('');
  const [orgName, setOrgName] = useState(currentOrg?.name || '');
  const [orgDomain, setOrgDomain] = useState(currentOrg?.domain || '');
  const [theme, setTheme] = useState(localStorage.getItem('crm_theme') || 'light');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    let query = `UPDATE crm_users SET name='${esc(name)}' WHERE id='${esc(currentUser.id)}'`;
    await window.tasklet.sqlExec(query);
    if (newPwd.trim().length >= 6) {
      const hashed = await hashPassword(newPwd);
      await window.tasklet.sqlExec(`UPDATE crm_users SET password='${esc(hashed)}' WHERE id='${esc(currentUser.id)}'`);
    }
    const updated = await window.tasklet.sqlQuery(`SELECT * FROM crm_users WHERE id='${esc(currentUser.id)}'`) as unknown as User[];
    if (updated[0]) onUserUpdate(updated[0]);
    showSaved();
  }

  async function saveOrg(e: React.FormEvent) {
    e.preventDefault();
    if (currentUser.role !== 'owner') return;
    await window.tasklet.sqlExec(
      `UPDATE crm_tenants SET name='${esc(orgName)}',domain='${esc(orgDomain)}' WHERE id='${esc(currentOrg.id)}'`
    );
    const updated = await window.tasklet.sqlQuery(`SELECT * FROM crm_tenants WHERE id='${esc(currentOrg.id)}'`) as unknown as Tenant[];
    if (updated[0]) onOrgUpdate(updated[0]);
    showSaved();
  }

  async function applyTheme(newTheme: string) {
    setTheme(newTheme);
    localStorage.setItem('crm_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }

  async function deleteAllData() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    const orgId = esc(currentOrg.id);
    await window.tasklet.sqlExec(`DELETE FROM crm_deals WHERE organization_id='${orgId}'`);
    await window.tasklet.sqlExec(`DELETE FROM crm_contacts WHERE organization_id='${orgId}'`);
    await window.tasklet.sqlExec(`DELETE FROM crm_companies WHERE organization_id='${orgId}'`);
    await window.tasklet.sqlExec(`DELETE FROM crm_activities WHERE organization_id='${orgId}'`);
    await window.tasklet.sqlExec(`DELETE FROM crm_automations WHERE organization_id='${orgId}'`);
    setConfirmDelete(false);
    showSaved();
  }

  function showSaved() {
    setSavedMsg(t('settings.saved'));
    setTimeout(() => setSavedMsg(''), 3000);
  }

  const themes = ['light','dark','cupcake','corporate','synthwave','cyberpunk','night','forest'];

  return (
    <div className="pb-10">
      <h2 className="text-lg font-bold text-base-content mb-4">{t('settings.title')}</h2>

      {savedMsg && <div className="alert alert-success text-sm mb-4"><span>{savedMsg}</span></div>}

      {/* Tabs */}
      <div className="tabs tabs-boxed mb-4 w-fit">
        {(['profile','org','display','data'] as const).map(tab_ => (
          <button key={tab_} className={`tab ${tab===tab_?'tab-active':''}`} onClick={()=>setTab(tab_)}>
            {t(`settings.${tab_}`)}
          </button>
        ))}
      </div>

      {/* Profile */}
      {tab === 'profile' && (
        <div className="card bg-base-200 max-w-md">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-4">
              <UserIcon size={20} className="text-primary"/>
              <h3 className="font-semibold">{t('settings.profile')}</h3>
            </div>
            <form onSubmit={saveProfile} className="space-y-3">
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.name')}</label>
                <input className="input input-bordered input-sm" value={name} onChange={e=>setName(e.target.value)} />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.email')}</label>
                <input className="input input-bordered input-sm" value={email} disabled />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{lang==='pt'?'Nova senha (mín. 6 chars)':'New password (min. 6 chars)'}</label>
                <input type="password" className="input input-bordered input-sm" value={newPwd} onChange={e=>setNewPwd(e.target.value)} placeholder={lang==='pt'?'Deixar em branco para manter':'Leave blank to keep current'} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm"><Save size={14}/> {t('common.save')}</button>
            </form>
          </div>
        </div>
      )}

      {/* Org */}
      {tab === 'org' && (
        <div className="card bg-base-200 max-w-md">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-4">
              <Building2 size={20} className="text-primary"/>
              <h3 className="font-semibold">{t('settings.org')}</h3>
            </div>
            {currentUser.role !== 'owner' ? (
              <div className="alert alert-warning text-sm"><span>{lang==='pt'?'Apenas o owner pode editar a organização':'Only owners can edit the organization'}</span></div>
            ) : (
              <form onSubmit={saveOrg} className="space-y-3">
                <div className="form-control">
                  <label className="label label-text text-xs">{lang==='pt'?'Nome da Organização':'Organization Name'}</label>
                  <input className="input input-bordered input-sm" value={orgName} onChange={e=>setOrgName(e.target.value)} />
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{lang==='pt'?'Domínio de email':'Email Domain'}</label>
                  <input className="input input-bordered input-sm" value={orgDomain} onChange={e=>setOrgDomain(e.target.value)} placeholder="company.com"/>
                </div>
                <button type="submit" className="btn btn-primary btn-sm"><Save size={14}/> {t('common.save')}</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Display */}
      {tab === 'display' && (
        <div className="card bg-base-200 max-w-md">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-4">
              <Palette size={20} className="text-primary"/>
              <h3 className="font-semibold">{t('settings.display')}</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="label label-text text-xs">{lang==='pt'?'Idioma':'Language'}</label>
                <div className="flex gap-2">
                  <button className={`btn btn-sm ${lang==='pt'?'btn-primary':'btn-ghost'}`} onClick={()=>onLanguageChange('pt')}>🇵🇹 Português</button>
                  <button className={`btn btn-sm ${lang==='en'?'btn-primary':'btn-ghost'}`} onClick={()=>onLanguageChange('en')}>🇺🇸 English</button>
                </div>
              </div>
              <div>
                <label className="label label-text text-xs">{lang==='pt'?'Tema':'Theme'}</label>
                <div className="grid grid-cols-4 gap-2">
                  {themes.map(th => (
                    <button key={th} className={`btn btn-xs ${theme===th?'btn-primary':'btn-ghost'}`} onClick={()=>applyTheme(th)}>
                      {th}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data */}
      {tab === 'data' && (
        <div className="card bg-base-200 max-w-md">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 size={20} className="text-error"/>
              <h3 className="font-semibold text-error">{lang==='pt'?'Gestão de Dados':'Data Management'}</h3>
            </div>
            <div className="space-y-3">
              <div className="alert alert-warning text-xs">
                <span>{lang==='pt'?'Estas ações são irreversíveis. Tenha cuidado.':'These actions are irreversible. Be careful.'}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-base-content mb-1">{lang==='pt'?'Apagar todos os dados da organização':'Delete all organization data'}</p>
                <p className="text-xs text-base-content/60 mb-2">{lang==='pt'?'Remove todos os negócios, contactos, empresas e atividades.':'Removes all deals, contacts, companies and activities.'}</p>
                {confirmDelete && <div className="alert alert-error text-xs mb-2"><span>{lang==='pt'?'Clique novamente para confirmar':'Click again to confirm'}</span></div>}
                <button className="btn btn-error btn-sm" onClick={deleteAllData}>
                  <Trash2 size={14}/> {confirmDelete ? (lang==='pt'?'Confirmar':'Confirm') : (lang==='pt'?'Apagar Tudo':'Delete All Data')}
                </button>
                {confirmDelete && <button className="btn btn-ghost btn-sm ml-2" onClick={()=>setConfirmDelete(false)}>{t('common.cancel')}</button>}
              </div>
              <div className="divider"/>
              <button className="btn btn-outline btn-sm" onClick={onLogout}>
                {lang==='pt'?'Terminar Sessão':'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
