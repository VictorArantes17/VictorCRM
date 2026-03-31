import React, { useState } from 'react';
import { Eye, EyeOff, BarChart3 } from 'lucide-react';
import { User, Tenant, Language } from '../types';
import { useT } from '../utils/i18n';
import { genId, esc, hashPassword, randomAvatarColor } from '../utils/helpers';

interface AuthScreenProps {
  onLogin: (user: User, org: Tenant) => void;
  language: Language;
  onLanguageChange: (l: Language) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, language, onLanguageChange }) => {
  const t = useT(language);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const hashed = await hashPassword(password);
      const rows = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_users WHERE email='${esc(email)}' AND password='${esc(hashed)}' AND active=1`
      ) as unknown as User[];
      if (!rows.length) { setError(t('auth.errorInvalid')); setLoading(false); return; }
      const user = rows[0];
      const orgs = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_tenants WHERE id='${esc(user.organization_id)}'`
      ) as unknown as Tenant[];
      const org = orgs[0];
      await window.tasklet.sqlExec(
        `INSERT OR REPLACE INTO crm_session (id, user_id, org_id) VALUES ('current','${esc(user.id)}','${esc(org.id)}')`
      );
      onLogin(user, org);
    } catch (err) {
      setError(String(err));
    }
    setLoading(false);
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    if (!accepted) { setError(t('auth.acceptTerms')); setLoading(false); return; }
    try {
      const existing = await window.tasklet.sqlQuery(
        `SELECT id FROM crm_users WHERE email='${esc(email)}'`
      ) as {id:string}[];
      if (existing.length) { setError(t('auth.errorExists')); setLoading(false); return; }

      const domain = email.split('@')[1] || '';
      let orgRows = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_tenants WHERE domain='${esc(domain)}'`
      ) as unknown as Tenant[];
      let org: Tenant;
      if (orgRows.length) {
        org = orgRows[0];
      } else {
        const orgId = genId();
        const orgName = company || domain;
        await window.tasklet.sqlExec(
          `INSERT INTO crm_tenants (id,name,domain) VALUES ('${esc(orgId)}','${esc(orgName)}','${esc(domain)}')`
        );
        const newOrg = await window.tasklet.sqlQuery(
          `SELECT * FROM crm_tenants WHERE id='${esc(orgId)}'`
        ) as unknown as Tenant[];
        org = newOrg[0];
        // Create default pipeline + stages
        const pipeId = genId();
        await window.tasklet.sqlExec(
          `INSERT INTO crm_pipelines (id,name,organization_id) VALUES ('${esc(pipeId)}','${language === 'pt' ? 'Pipeline Principal' : 'Main Pipeline'}','${esc(orgId)}')`
        );
        const stages = language === 'pt'
          ? ['Lead','Qualificado','Proposta','Negociação','Ganho']
          : ['Lead','Qualified','Proposal','Negotiation','Won'];
        for (let i = 0; i < stages.length; i++) {
          await window.tasklet.sqlExec(
            `INSERT INTO crm_stages (id,name,pipeline_id,organization_id,order_idx,probability) VALUES ('${genId()}','${esc(stages[i])}','${esc(pipeId)}','${esc(orgId)}',${i},${i*20+10})`
          );
        }
      }

      // Check if first user in org (becomes owner)
      const existingUsers = await window.tasklet.sqlQuery(
        `SELECT id FROM crm_users WHERE organization_id='${esc(org.id)}'`
      ) as {id:string}[];
      const role = existingUsers.length === 0 ? 'owner' : 'employee';

      const hashed = await hashPassword(password);
      const userId = genId();
      const color = randomAvatarColor();
      await window.tasklet.sqlExec(
        `INSERT INTO crm_users (id,email,name,password,organization_id,role,avatar_color) VALUES ('${esc(userId)}','${esc(email)}','${esc(name)}','${esc(hashed)}','${esc(org.id)}','${role}','${color}')`
      );
      const newUser = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_users WHERE id='${esc(userId)}'`
      ) as unknown as User[];
      await window.tasklet.sqlExec(
        `INSERT OR REPLACE INTO crm_session (id,user_id,org_id) VALUES ('current','${esc(userId)}','${esc(org.id)}')`
      );
      onLogin(newUser[0], org);
    } catch (err) {
      setError(String(err));
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-base-100 flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <button className={`btn btn-sm ${language==='pt'?'btn-primary':'btn-ghost'}`} onClick={()=>onLanguageChange('pt')}>PT</button>
        <button className={`btn btn-sm ml-1 ${language==='en'?'btn-primary':'btn-ghost'}`} onClick={()=>onLanguageChange('en')}>EN</button>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="bg-primary rounded-xl p-2">
          <BarChart3 className="text-primary-content" size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-base-content">VictorCRM</h1>
          <p className="text-xs text-base-content/60">{t('auth.tagline')}</p>
        </div>
      </div>

      <div className="card bg-base-200 w-full max-w-md shadow-xl">
        <div className="card-body">
          <div className="tabs tabs-boxed mb-4">
            <button className={`tab flex-1 ${mode==='login'?'tab-active':''}`} onClick={()=>setMode('login')}>{t('auth.login')}</button>
            <button className={`tab flex-1 ${mode==='signup'?'tab-active':''}`} onClick={()=>setMode('signup')}>{t('auth.signup')}</button>
          </div>

          {error && <div className="alert alert-error text-sm mb-3"><span>{error}</span></div>}

          <form onSubmit={mode==='login'?handleLogin:handleSignup} className="space-y-3">
            {mode==='signup' && (
              <>
                <div className="form-control">
                  <label className="label"><span className="label-text">{t('auth.name')}</span></label>
                  <input className="input input-bordered w-full" value={name} onChange={e=>setName(e.target.value)} required />
                </div>
                <div className="form-control">
                  <label className="label"><span className="label-text">{t('auth.company')}</span></label>
                  <input className="input input-bordered w-full" value={company} onChange={e=>setCompany(e.target.value)} placeholder={t('auth.company')} />
                </div>
              </>
            )}
            <div className="form-control">
              <label className="label"><span className="label-text">{t('auth.email')}</span></label>
              <input type="email" className="input input-bordered w-full" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">{t('auth.password')}</span></label>
              <label className="input input-bordered flex items-center gap-2">
                <input type={showPwd?'text':'password'} className="grow" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6} />
                <button type="button" onClick={()=>setShowPwd(!showPwd)} className="opacity-60 hover:opacity-100">
                  {showPwd?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </label>
            </div>
            {mode==='signup' && (
              <div className="flex items-start gap-2 mt-2">
                <input type="checkbox" className="checkbox checkbox-primary mt-1" checked={accepted} onChange={e=>setAccepted(e.target.checked)} />
                <span className="text-xs text-base-content/80">{t('auth.acceptTerms')}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary w-full mt-2" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm"/> : (mode==='login'?t('auth.loginBtn'):t('auth.signupBtn'))}
            </button>
          </form>

          <div className="text-center text-sm mt-2 text-base-content/60">
            {mode==='login' ? t('auth.noAccount') : t('auth.haveAccount')}
            <button className="btn btn-link btn-sm" onClick={()=>setMode(mode==='login'?'signup':'login')}>
              {mode==='login'?t('auth.signup'):t('auth.login')}
            </button>
          </div>
        </div>
      </div>

      <p className="text-xs text-base-content/40 mt-6">{t('footer.text')}</p>
    </div>
  );
};
