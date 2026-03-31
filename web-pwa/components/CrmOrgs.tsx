import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react';
import { User, Tenant, Language, CrmOrg } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId } from '../utils/helpers';

interface CrmOrgsProps { currentUser: User; currentOrg: Tenant; lang: Language; searchQuery: string; }
type OrgForm = { id?:string; name:string; domain:string; industry:string; size:string; notes:string; };
const EMPTY: OrgForm = { name:'', domain:'', industry:'', size:'', notes:'' };

export const CrmOrgs: React.FC<CrmOrgsProps> = ({ currentUser, currentOrg, lang, searchQuery }) => {
  const t = useT(lang);
  const [orgs, setOrgs] = useState<CrmOrg[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<OrgForm>({ ...EMPTY });
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [currentOrg?.id]);

  async function load() {
    if (!currentOrg?.id) return;
    setLoading(true);
    const rows = await window.tasklet.sqlQuery(
      `SELECT * FROM crm_companies WHERE organization_id='${esc(currentOrg.id)}' ORDER BY created_at DESC`
    ) as unknown as CrmOrg[];
    setOrgs(rows);
    setLoading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await window.tasklet.sqlExec(
        `UPDATE crm_companies SET name='${esc(form.name)}',domain='${esc(form.domain)}',industry='${esc(form.industry)}',size='${esc(form.size)}',notes='${esc(form.notes)}' WHERE id='${esc(form.id)}'`
      );
    } else {
      await window.tasklet.sqlExec(
        `INSERT INTO crm_companies (id,name,domain,industry,size,notes,owner_id,organization_id) VALUES ('${genId()}','${esc(form.name)}','${esc(form.domain)}','${esc(form.industry)}','${esc(form.size)}','${esc(form.notes)}','${esc(currentUser.id)}','${esc(currentOrg.id)}')`
      );
    }
    setShowModal(false); setForm({ ...EMPTY }); load();
  }

  async function del(id: string) {
    await window.tasklet.sqlExec(`DELETE FROM crm_companies WHERE id='${esc(id)}'`);
    setOrgs(prev => prev.filter(o => o.id !== id));
  }

  function openEdit(o: CrmOrg) {
    setForm({ id:o.id, name:o.name, domain:o.domain||'', industry:o.industry||'', size:o.size||'', notes:o.notes||'' });
    setShowModal(true);
  }

  const filtered = orgs.filter(o => {
    const q = searchQuery.toLowerCase();
    return !q || o.name.toLowerCase().includes(q) || (o.domain||'').toLowerCase().includes(q) || (o.industry||'').toLowerCase().includes(q);
  });

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-base-content">{t('orgs.title')}</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({...EMPTY}); setShowModal(true); }}>
          <Plus size={14}/> {t('orgs.new')}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-base-300">
        <table className="table table-zebra table-sm w-full">
          <thead>
            <tr>
              <th>{t('common.name')}</th>
              <th>{t('orgs.domain')}</th>
              <th>{t('orgs.industry')}</th>
              <th>{t('orgs.size')}</th>
              <th>{t('common.notes')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-base-content/40">—</td></tr>}
            {filtered.map(o => (
              <tr key={o.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-primary"/>
                    <span className="font-medium text-xs text-base-content">{o.name}</span>
                  </div>
                </td>
                <td><span className="text-xs text-base-content/70">{o.domain}</span></td>
                <td><span className="text-xs text-base-content/70">{o.industry}</span></td>
                <td><span className="text-xs text-base-content/70">{o.size}</span></td>
                <td><span className="text-xs text-base-content/50 truncate max-w-24 block">{o.notes}</span></td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-xs" onClick={()=>openEdit(o)}><Pencil size={12}/></button>
                    <button className="btn btn-ghost btn-xs text-error" onClick={()=>del(o.id)}><Trash2 size={12}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={()=>setShowModal(false)}>✕</button>
            <h3 className="font-bold text-base mb-4">{form.id ? t('common.edit') : t('orgs.new')}</h3>
            <form onSubmit={save} className="space-y-3">
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.name')} *</label>
                <input className="input input-bordered input-sm" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label label-text text-xs">{t('orgs.domain')}</label>
                  <input className="input input-bordered input-sm" value={form.domain} onChange={e=>setForm(f=>({...f,domain:e.target.value}))} placeholder="example.com"/>
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{t('orgs.industry')}</label>
                  <input className="input input-bordered input-sm" value={form.industry} onChange={e=>setForm(f=>({...f,industry:e.target.value}))} />
                </div>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('orgs.size')}</label>
                <select className="select select-bordered select-sm" value={form.size} onChange={e=>setForm(f=>({...f,size:e.target.value}))}>
                  <option value="">—</option>
                  {['1-10','11-50','51-200','201-500','500+'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.notes')}</label>
                <textarea className="textarea textarea-bordered textarea-sm" rows={2} value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
              </div>
              <div className="modal-action">
                <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowModal(false)}>{t('common.cancel')}</button>
                <button type="submit" className="btn btn-primary btn-sm">{form.id?t('common.save'):t('common.create')}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={()=>setShowModal(false)}/>
        </div>
      )}
    </div>
  );
};
