import React, { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Phone, Mail, Tag } from 'lucide-react';
import { User, Tenant, Language, Contact, ContactStatus } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId, getInitials, formatDate } from '../utils/helpers';

interface ContactsProps { currentUser: User; currentOrg: Tenant; lang: Language; searchQuery: string; }

type ContactForm = { id?:string; name:string; email:string; phone:string; company:string; tags:string; notes:string; status:ContactStatus; };
const EMPTY: ContactForm = { name:'', email:'', phone:'', company:'', tags:'', notes:'', status:'lead' };

const STATUS_COLORS: Record<ContactStatus,string> = { lead:'badge-info', prospect:'badge-warning', customer:'badge-success', churned:'badge-error' };

export const Contacts: React.FC<ContactsProps> = ({ currentUser, currentOrg, lang, searchQuery }) => {
  const t = useT(lang);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filter, setFilter] = useState<'all'|ContactStatus>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ContactForm>({ ...EMPTY });
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [currentOrg?.id]);

  async function load() {
    if (!currentOrg?.id) return;
    setLoading(true);
    const rows = await window.tasklet.sqlQuery(
      `SELECT * FROM crm_contacts WHERE organization_id='${esc(currentOrg.id)}' ORDER BY created_at DESC`
    ) as unknown as Contact[];
    setContacts(rows);
    setLoading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const orgId = esc(currentOrg.id);
    if (form.id) {
      await window.tasklet.sqlExec(
        `UPDATE crm_contacts SET name='${esc(form.name)}',email='${esc(form.email)}',phone='${esc(form.phone)}',company='${esc(form.company)}',tags='${esc(form.tags)}',notes='${esc(form.notes)}',status='${form.status}' WHERE id='${esc(form.id)}'`
      );
    } else {
      const id = genId();
      await window.tasklet.sqlExec(
        `INSERT INTO crm_contacts (id,name,email,phone,company,tags,notes,status,owner_id,organization_id) VALUES ('${id}','${esc(form.name)}','${esc(form.email)}','${esc(form.phone)}','${esc(form.company)}','${esc(form.tags)}','${esc(form.notes)}','${form.status}','${esc(currentUser.id)}','${orgId}')`
      );
    }
    setShowModal(false); setForm({ ...EMPTY });
    load();
  }

  async function del(id: string) {
    await window.tasklet.sqlExec(`DELETE FROM crm_contacts WHERE id='${esc(id)}'`);
    setContacts(prev => prev.filter(c => c.id !== id));
  }

  async function convertToCustomer(id: string) {
    await window.tasklet.sqlExec(`UPDATE crm_contacts SET status='customer' WHERE id='${esc(id)}'`);
    setContacts(prev => prev.map(c => c.id === id ? {...c, status:'customer'} : c));
  }

  function openEdit(c: Contact) {
    setForm({ id:c.id, name:c.name, email:c.email||'', phone:c.phone||'', company:c.company||'', tags:c.tags||'', notes:c.notes||'', status:c.status });
    setShowModal(true);
  }

  const filtered = contacts.filter(c => {
    const matchStatus = filter === 'all' || c.status === filter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || c.name.toLowerCase().includes(q) || (c.email||'').toLowerCase().includes(q) || (c.company||'').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const statuses: ('all'|ContactStatus)[] = ['all','lead','prospect','customer','churned'];

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-base-content">{t('contacts.title')}</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({...EMPTY}); setShowModal(true); }}>
          <Plus size={14}/> {t('contacts.newContact')}
        </button>
      </div>

      {/* Filter tabs */}
      <div className="tabs tabs-boxed mb-4 w-fit">
        {statuses.map(s => (
          <button key={s} className={`tab tab-sm ${filter===s?'tab-active':''}`} onClick={()=>setFilter(s)}>
            {s === 'all' ? t('common.all') : t(`contacts.${s}`)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-base-300">
        <table className="table table-zebra table-sm w-full">
          <thead>
            <tr>
              <th>{t('common.name')}</th>
              <th>{t('common.email')}</th>
              <th>{t('common.phone')}</th>
              <th>{t('common.company')}</th>
              <th>{t('common.status')}</th>
              <th>{t('common.tags')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-base-content/40">—</td></tr>
            )}
            {filtered.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar placeholder">
                      <div className="bg-primary text-primary-content rounded-full w-7 h-7 text-xs flex items-center justify-center font-bold">
                        {getInitials(c.name)}
                      </div>
                    </div>
                    <span className="font-medium text-base-content text-xs">{c.name}</span>
                  </div>
                </td>
                <td>
                  {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-xs text-primary"><Mail size={11}/>{c.email}</a>}
                </td>
                <td>
                  {c.phone && <span className="flex items-center gap-1 text-xs text-base-content/70"><Phone size={11}/>{c.phone}</span>}
                </td>
                <td><span className="text-xs text-base-content/70">{c.company}</span></td>
                <td><span className={`badge badge-xs ${STATUS_COLORS[c.status]}`}>{t(`contacts.${c.status}`)}</span></td>
                <td>
                  {c.tags && c.tags.split(',').map((tag,i) => (
                    <span key={i} className="badge badge-ghost badge-xs mr-0.5"><Tag size={8}/>{tag.trim()}</span>
                  ))}
                </td>
                <td>
                  <div className="flex gap-1">
                    {c.status !== 'customer' && (
                      <button className="btn btn-xs btn-success btn-outline" onClick={()=>convertToCustomer(c.id)} title={t('contacts.convertToCustomer')}>→</button>
                    )}
                    <button className="btn btn-ghost btn-xs" onClick={()=>openEdit(c)}><Pencil size={12}/></button>
                    <button className="btn btn-ghost btn-xs text-error" onClick={()=>del(c.id)}><Trash2 size={12}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={()=>setShowModal(false)}>✕</button>
            <h3 className="font-bold text-base mb-4">{form.id ? t('common.edit') : t('contacts.newContact')}</h3>
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.name')} *</label>
                  <input className="input input-bordered input-sm" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required />
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.status')}</label>
                  <select className="select select-bordered select-sm" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value as ContactStatus}))}>
                    {(['lead','prospect','customer','churned'] as ContactStatus[]).map(s => <option key={s} value={s}>{t(`contacts.${s}`)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.email')}</label>
                  <input type="email" className="input input-bordered input-sm" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.phone')}</label>
                  <input className="input input-bordered input-sm" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} />
                </div>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.company')}</label>
                <input className="input input-bordered input-sm" value={form.company} onChange={e=>setForm(f=>({...f,company:e.target.value}))} />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.tags')} (comma-separated)</label>
                <input className="input input-bordered input-sm" value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="sales, vip, ..." />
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
