import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, Phone, Mail, Video, ClipboardList, Bell } from 'lucide-react';
import { User, Tenant, Language, Activity, ActivityType, ActivityStatus } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId, formatDate, isOverdue } from '../utils/helpers';

interface ActivitiesProps { currentUser: User; currentOrg: Tenant; lang: Language; searchQuery: string; }

type ActivityForm = { id?:string; type:ActivityType; title:string; due_date:string; notes:string; deal_id:string; contact_id:string; };
const EMPTY: ActivityForm = { type:'task', title:'', due_date:'', notes:'', deal_id:'', contact_id:'' };

const TYPE_ICONS: Record<ActivityType, React.ReactNode> = {
  call: <Phone size={14}/>, meeting: <Video size={14}/>,
  task: <ClipboardList size={14}/>, email: <Mail size={14}/>, followup: <Bell size={14}/>
};
const TYPE_COLORS: Record<ActivityType,string> = { call:'text-info', meeting:'text-secondary', task:'text-primary', email:'text-warning', followup:'text-accent' };

export const Activities: React.FC<ActivitiesProps> = ({ currentUser, currentOrg, lang, searchQuery }) => {
  const t = useT(lang);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filter, setFilter] = useState<'all'|ActivityStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all'|ActivityType>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ActivityForm>({ ...EMPTY });
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [currentOrg?.id]);

  async function load() {
    if (!currentOrg?.id) return;
    setLoading(true);
    const rows = await window.tasklet.sqlQuery(
      `SELECT * FROM crm_activities WHERE organization_id='${esc(currentOrg.id)}' ORDER BY due_date ASC, created_at DESC`
    ) as unknown as Activity[];
    setActivities(rows);
    setLoading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await window.tasklet.sqlExec(
        `UPDATE crm_activities SET type='${form.type}',title='${esc(form.title)}',due_date='${esc(form.due_date)}',notes='${esc(form.notes)}' WHERE id='${esc(form.id)}'`
      );
    } else {
      await window.tasklet.sqlExec(
        `INSERT INTO crm_activities (id,type,title,due_date,notes,deal_id,contact_id,owner_id,organization_id) VALUES ('${genId()}','${form.type}','${esc(form.title)}','${esc(form.due_date)}','${esc(form.notes)}','${esc(form.deal_id)}','${esc(form.contact_id)}','${esc(currentUser.id)}','${esc(currentOrg.id)}')`
      );
    }
    setShowModal(false); setForm({ ...EMPTY }); load();
  }

  async function toggleDone(activity: Activity) {
    const newStatus: ActivityStatus = activity.status === 'done' ? 'pending' : 'done';
    await window.tasklet.sqlExec(
      `UPDATE crm_activities SET status='${newStatus}' WHERE id='${esc(activity.id)}'`
    );
    setActivities(prev => prev.map(a => a.id === activity.id ? {...a, status: newStatus} : a));
  }

  async function del(id: string) {
    await window.tasklet.sqlExec(`DELETE FROM crm_activities WHERE id='${esc(id)}'`);
    setActivities(prev => prev.filter(a => a.id !== id));
  }

  const activityTypes: ActivityType[] = ['call','meeting','task','email','followup'];

  const filtered = activities.filter(a => {
    const matchStatus = filter === 'all' || a.status === filter;
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || a.title.toLowerCase().includes(q);
    return matchStatus && matchType && matchSearch;
  });

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-base-content">{t('activities.title')}</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({...EMPTY}); setShowModal(true); }}>
          <Plus size={14}/> {t('activities.new')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="tabs tabs-boxed">
          {(['all','pending','done'] as ('all'|ActivityStatus)[]).map(s => (
            <button key={s} className={`tab tab-sm ${filter===s?'tab-active':''}`} onClick={()=>setFilter(s)}>
              {s==='all'?t('common.all'):t(`common.${s}`)}
            </button>
          ))}
        </div>
        <div className="tabs tabs-boxed">
          <button className={`tab tab-sm ${typeFilter==='all'?'tab-active':''}`} onClick={()=>setTypeFilter('all')}>{t('common.all')}</button>
          {activityTypes.map(type => (
            <button key={type} className={`tab tab-sm ${typeFilter===type?'tab-active':''}`} onClick={()=>setTypeFilter(type)}>
              {t(`activities.${type}`)}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-base-content/40">—</div>
        )}
        {filtered.map(a => (
          <div key={a.id} className={`card bg-base-200 shadow-sm transition-opacity ${a.status==='done'?'opacity-60':''}`}>
            <div className="card-body p-3 flex flex-row items-center gap-3">
              <button onClick={()=>toggleDone(a)} className={`btn btn-ghost btn-xs p-0 h-6 w-6 min-h-0 ${a.status==='done'?'text-success':'text-base-content/40'}`}>
                {a.status==='done' ? <CheckCircle2 size={18}/> : <Circle size={18}/>}
              </button>
              <span className={TYPE_COLORS[a.type]}>{TYPE_ICONS[a.type]}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium text-base-content ${a.status==='done'?'line-through':''}`}>{a.title}</p>
                {a.notes && <p className="text-xs text-base-content/50 truncate">{a.notes}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`badge badge-xs font-medium ${isOverdue(a.due_date) && a.status!=='done' ? 'badge-error' : 'badge-ghost'}`}>
                  {a.due_date ? formatDate(a.due_date, lang) : '—'}
                </span>
                <span className={`badge badge-xs capitalize ${a.status==='done'?'badge-success':'badge-warning'}`}>
                  {t(`activities.${a.type}`)}
                </span>
                <button className="btn btn-ghost btn-xs text-error" onClick={()=>del(a.id)}><Trash2 size={12}/></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={()=>setShowModal(false)}>✕</button>
            <h3 className="font-bold text-base mb-4">{t('activities.new')}</h3>
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.type')}</label>
                  <select className="select select-bordered select-sm" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value as ActivityType}))}>
                    {activityTypes.map(type => <option key={type} value={type}>{t(`activities.${type}`)}</option>)}
                  </select>
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{t('activities.dueDate')}</label>
                  <input type="date" className="input input-bordered input-sm" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))} />
                </div>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.name')} *</label>
                <input className="input input-bordered input-sm" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.notes')}</label>
                <textarea className="textarea textarea-bordered textarea-sm" rows={2} value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
              </div>
              <div className="modal-action">
                <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowModal(false)}>{t('common.cancel')}</button>
                <button type="submit" className="btn btn-primary btn-sm">{t('common.create')}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={()=>setShowModal(false)}/>
        </div>
      )}
    </div>
  );
};
