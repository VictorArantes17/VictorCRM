import React, { useEffect, useState } from 'react';
import { Plus, Zap, Trash2, ToggleLeft, ToggleRight, ArrowRight } from 'lucide-react';
import { User, Tenant, Language, Automation } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId } from '../utils/helpers';

interface AutomationsProps { currentUser: User; currentOrg: Tenant; lang: Language; }

type AutoForm = { name:string; trigger_event:string; action_type:string; action_value:string; };
const EMPTY: AutoForm = { name:'', trigger_event:'deal_created', action_type:'notification', action_value:'' };

const TRIGGERS = ['deal_created','deal_moved','deal_won','contact_created'];
const ACTIONS = ['notification','create_activity','assign_owner'];

export const Automations: React.FC<AutomationsProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<AutoForm>({ ...EMPTY });
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [currentOrg?.id]);

  async function load() {
    if (!currentOrg?.id) return;
    setLoading(true);
    const rows = await window.tasklet.sqlQuery(
      `SELECT * FROM crm_automations WHERE organization_id='${esc(currentOrg.id)}' ORDER BY created_at DESC`
    ) as unknown as Automation[];
    setAutomations(rows);
    setLoading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await window.tasklet.sqlExec(
      `INSERT INTO crm_automations (id,name,trigger_event,action_type,action_value,organization_id) VALUES ('${genId()}','${esc(form.name)}','${form.trigger_event}','${form.action_type}','${esc(form.action_value)}','${esc(currentOrg.id)}')`
    );
    setShowModal(false); setForm({ ...EMPTY }); load();
  }

  async function toggle(a: Automation) {
    const newActive = a.active ? 0 : 1;
    await window.tasklet.sqlExec(`UPDATE crm_automations SET active=${newActive} WHERE id='${esc(a.id)}'`);
    setAutomations(prev => prev.map(x => x.id === a.id ? {...x, active: newActive} : x));
  }

  async function del(id: string) {
    await window.tasklet.sqlExec(`DELETE FROM crm_automations WHERE id='${esc(id)}'`);
    setAutomations(prev => prev.filter(a => a.id !== id));
  }

  const triggerLabel = (t: string, trans: (k:string)=>string) => {
    const map: Record<string,string> = {
      deal_created: trans('automations.ifDealCreated'),
      deal_moved: trans('automations.ifDealMoved'),
      deal_won: trans('automations.ifDealWon'),
      contact_created: trans('automations.ifContactCreated'),
    };
    return map[t] || t;
  };

  const actionLabel = (a: string, trans: (k:string)=>string) => {
    const map: Record<string,string> = {
      notification: trans('automations.actSendNotification'),
      create_activity: trans('automations.actCreateActivity'),
      assign_owner: trans('automations.actAssignOwner'),
    };
    return map[a] || a;
  };

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-base-content">{t('automations.title')}</h2>
          <p className="text-xs text-base-content/50">IF / THEN automation rules</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={()=>{setForm({...EMPTY});setShowModal(true);}}>
          <Plus size={14}/> {t('automations.new')}
        </button>
      </div>

      {automations.length === 0 && (
        <div className="card bg-base-200 p-8 text-center">
          <Zap size={32} className="mx-auto opacity-30 mb-2"/>
          <p className="text-sm text-base-content/50">{lang==='pt'?'Crie a sua primeira automação':'Create your first automation'}</p>
        </div>
      )}

      <div className="space-y-3">
        {automations.map(a => (
          <div key={a.id} className={`card bg-base-200 shadow-sm ${!a.active?'opacity-60':''}`}>
            <div className="card-body p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap size={16} className="text-warning"/>
                    <span className="font-semibold text-sm text-base-content">{a.name}</span>
                    <span className={`badge badge-xs ${a.active?'badge-success':'badge-ghost'}`}>
                      {a.active ? t('common.active') : t('common.inactive')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-base-content/70 flex-wrap">
                    <span className="badge badge-outline badge-sm">{t('automations.trigger')}</span>
                    <span className="font-medium">{triggerLabel(a.trigger_event, t)}</span>
                    <ArrowRight size={12} className="text-primary"/>
                    <span className="badge badge-primary badge-sm">{t('automations.action')}</span>
                    <span className="font-medium">{actionLabel(a.action_type, t)}</span>
                    {a.action_value && <span className="text-base-content/50">"{a.action_value}"</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button className="btn btn-ghost btn-xs" onClick={()=>toggle(a)}>
                    {a.active ? <ToggleRight size={18} className="text-success"/> : <ToggleLeft size={18} className="text-base-content/40"/>}
                  </button>
                  <button className="btn btn-ghost btn-xs text-error" onClick={()=>del(a.id)}><Trash2 size={14}/></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={()=>setShowModal(false)}>✕</button>
            <h3 className="font-bold text-base mb-4">{t('automations.new')}</h3>
            <form onSubmit={save} className="space-y-3">
              <div className="form-control">
                <label className="label label-text text-xs">{lang==='pt'?'Nome da Automação':'Automation Name'} *</label>
                <input className="input input-bordered input-sm" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required placeholder={lang==='pt'?'Ex: Notificar ao ganhar negócio':'Ex: Notify when deal won'} />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('automations.trigger')}</label>
                <select className="select select-bordered select-sm" value={form.trigger_event} onChange={e=>setForm(f=>({...f,trigger_event:e.target.value}))}>
                  {TRIGGERS.map(tr => <option key={tr} value={tr}>{triggerLabel(tr, t)}</option>)}
                </select>
              </div>
              <div className="divider text-xs my-1"><ArrowRight size={12}/></div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('automations.action')}</label>
                <select className="select select-bordered select-sm" value={form.action_type} onChange={e=>setForm(f=>({...f,action_type:e.target.value}))}>
                  {ACTIONS.map(ac => <option key={ac} value={ac}>{actionLabel(ac, t)}</option>)}
                </select>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{lang==='pt'?'Valor da Ação':'Action Value'}</label>
                <input className="input input-bordered input-sm" value={form.action_value} onChange={e=>setForm(f=>({...f,action_value:e.target.value}))} placeholder={lang==='pt'?'Ex: Negócio ganho!':'Ex: Deal won!'} />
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
