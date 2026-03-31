import React, { useEffect, useState, useRef } from 'react';
import { Plus, X, DollarSign, Calendar, Pencil, Trash2 } from 'lucide-react';
import { User, Tenant, Language, Deal, Pipeline as IPipeline, PipelineStage } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId, formatCurrency, formatDate, getInitials, isOverdue } from '../utils/helpers';

interface PipelineProps { currentUser: User; currentOrg: Tenant; lang: Language; }

interface DealForm {
  id?: string; title: string; value: string; probability: string;
  close_date: string; notes: string; stage_id: string; pipeline_id: string;
  contact_id: string; company_id: string;
}

const EMPTY_FORM: DealForm = { title:'', value:'', probability:'50', close_date:'', notes:'', stage_id:'', pipeline_id:'', contact_id:'', company_id:'' };

export const Pipeline: React.FC<PipelineProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [pipelines, setPipelines] = useState<IPipeline[]>([]);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [selectedPipeline, setSelectedPipeline] = useState<string>('');
  const [showDealModal, setShowDealModal] = useState(false);
  const [dealForm, setDealForm] = useState<DealForm>({ ...EMPTY_FORM });
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [showNewStage, setShowNewStage] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [showNewPipeline, setShowNewPipeline] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState('');
  const [loading, setLoading] = useState(true);
  const dragDealRef = useRef<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  useEffect(() => { loadAll(); }, [currentOrg?.id]);

  async function loadAll() {
    if (!currentOrg?.id) return;
    setLoading(true);
    try {
      const orgId = esc(currentOrg.id);
      const [pipes, stgs, dls] = await Promise.all([
        window.tasklet.sqlQuery(`SELECT * FROM crm_pipelines WHERE organization_id='${orgId}' ORDER BY created_at`) as unknown as Promise<IPipeline[]>,
        window.tasklet.sqlQuery(`SELECT * FROM crm_stages WHERE organization_id='${orgId}' ORDER BY order_idx`) as unknown as Promise<PipelineStage[]>,
        window.tasklet.sqlQuery(`SELECT * FROM crm_deals WHERE organization_id='${orgId}' AND status='open' ORDER BY created_at DESC`) as unknown as Promise<Deal[]>,
      ]);
      setPipelines(pipes as IPipeline[]);
      setStages(stgs as PipelineStage[]);
      setDeals(dls as Deal[]);
      if ((pipes as IPipeline[]).length && !selectedPipeline) setSelectedPipeline((pipes as IPipeline[])[0].id);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  const currentStages = stages.filter(s => s.pipeline_id === selectedPipeline).sort((a,b)=>a.order_idx-b.order_idx);

  async function saveDeal(e: React.FormEvent) {
    e.preventDefault();
    const orgId = esc(currentOrg.id);
    const stageId = dealForm.stage_id || currentStages[0]?.id || '';
    if (editingDeal) {
      await window.tasklet.sqlExec(
        `UPDATE crm_deals SET title='${esc(dealForm.title)}',value=${parseFloat(dealForm.value)||0},probability=${parseInt(dealForm.probability)||50},close_date='${esc(dealForm.close_date)}',notes='${esc(dealForm.notes)}',stage_id='${esc(stageId)}' WHERE id='${esc(editingDeal.id)}'`
      );
    } else {
      const id = genId();
      await window.tasklet.sqlExec(
        `INSERT INTO crm_deals (id,title,value,stage_id,pipeline_id,owner_id,organization_id,probability,close_date,notes) VALUES ('${id}','${esc(dealForm.title)}',${parseFloat(dealForm.value)||0},'${esc(stageId)}','${esc(selectedPipeline)}','${esc(currentUser.id)}','${orgId}',${parseInt(dealForm.probability)||50},'${esc(dealForm.close_date)}','${esc(dealForm.notes)}')`
      );
      // Trigger automations
      triggerAutomations('deal_created', orgId);
    }
    setShowDealModal(false); setEditingDeal(null); setDealForm({...EMPTY_FORM});
    loadAll();
  }

  async function triggerAutomations(event: string, orgId: string) {
    try {
      const autos = await window.tasklet.sqlQuery(
        `SELECT * FROM crm_automations WHERE trigger_event='${esc(event)}' AND organization_id='${orgId}' AND active=1`
      ) as {id:string;action_type:string;action_value:string}[];
      for (const auto of autos as {id:string;action_type:string;action_value:string}[]) {
        if (auto.action_type === 'notification') {
          await window.tasklet.sqlExec(
            `INSERT INTO crm_notifications (id,title,message,user_id,organization_id) VALUES ('${genId()}','Automation: ${esc(auto.action_value)}','','${esc(currentUser.id)}','${orgId}')`
          );
        }
      }
    } catch(e) { /* silent */ }
  }

  async function moveDeal(dealId: string, toStageId: string) {
    await window.tasklet.sqlExec(
      `UPDATE crm_deals SET stage_id='${esc(toStageId)}' WHERE id='${esc(dealId)}'`
    );
    triggerAutomations('deal_moved', esc(currentOrg.id));
    setDeals(prev => prev.map(d => d.id === dealId ? {...d, stage_id: toStageId} : d));
  }

  async function deleteDeal(id: string) {
    await window.tasklet.sqlExec(`DELETE FROM crm_deals WHERE id='${esc(id)}'`);
    setDeals(prev => prev.filter(d => d.id !== id));
  }

  async function markDealWon(id: string) {
    await window.tasklet.sqlExec(`UPDATE crm_deals SET status='won' WHERE id='${esc(id)}'`);
    triggerAutomations('deal_won', esc(currentOrg.id));
    setDeals(prev => prev.filter(d => d.id !== id));
  }

  async function markDealLost(id: string) {
    await window.tasklet.sqlExec(`UPDATE crm_deals SET status='lost' WHERE id='${esc(id)}'`);
    setDeals(prev => prev.filter(d => d.id !== id));
  }

  async function addStage() {
    if (!newStageName.trim()) return;
    const id = genId();
    const maxOrder = currentStages.length;
    await window.tasklet.sqlExec(
      `INSERT INTO crm_stages (id,name,pipeline_id,organization_id,order_idx) VALUES ('${id}','${esc(newStageName)}','${esc(selectedPipeline)}','${esc(currentOrg.id)}',${maxOrder})`
    );
    setNewStageName(''); setShowNewStage(false);
    loadAll();
  }

  async function addPipeline() {
    if (!newPipelineName.trim()) return;
    const id = genId();
    await window.tasklet.sqlExec(
      `INSERT INTO crm_pipelines (id,name,organization_id) VALUES ('${id}','${esc(newPipelineName)}','${esc(currentOrg.id)}')`
    );
    setNewPipelineName(''); setShowNewPipeline(false); setSelectedPipeline(id);
    loadAll();
  }

  function openNewDeal(stageId?: string) {
    setEditingDeal(null);
    setDealForm({...EMPTY_FORM, stage_id: stageId || currentStages[0]?.id || '', pipeline_id: selectedPipeline});
    setShowDealModal(true);
  }

  function openEditDeal(deal: Deal) {
    setEditingDeal(deal);
    setDealForm({ id: deal.id, title: deal.title, value: String(deal.value), probability: String(deal.probability), close_date: deal.close_date || '', notes: deal.notes || '', stage_id: deal.stage_id, pipeline_id: deal.pipeline_id, contact_id: deal.contact_id || '', company_id: deal.company_id || '' });
    setShowDealModal(true);
  }

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  const stageValues: Record<string, number> = {};
  currentStages.forEach(s => {
    stageValues[s.id] = deals.filter(d => d.stage_id === s.id).reduce((sum, d) => sum + ((d.value as number) || 0), 0);
  });

  const totalValue: number = Object.values(stageValues).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="flex flex-col h-full pb-10">
      {/* Header */}
      <div className="flex items-center flex-wrap gap-2 mb-4">
        <h2 className="text-lg font-bold text-base-content">{t('pipeline.title')}</h2>
        <div className="flex items-center gap-1 ml-2">
          {pipelines.map(p => (
            <button key={p.id} onClick={() => setSelectedPipeline(p.id)}
              className={`btn btn-xs ${selectedPipeline===p.id?'btn-primary':'btn-ghost'}`}>
              {p.name}
            </button>
          ))}
          {showNewPipeline ? (
            <div className="flex gap-1">
              <input className="input input-xs input-bordered w-32" value={newPipelineName} onChange={e=>setNewPipelineName(e.target.value)} placeholder={t('pipeline.newPipeline')} autoFocus onKeyDown={e=>{if(e.key==='Enter')addPipeline();}} />
              <button className="btn btn-xs btn-primary" onClick={addPipeline}>+</button>
              <button className="btn btn-xs btn-ghost" onClick={()=>setShowNewPipeline(false)}><X size={12}/></button>
            </div>
          ) : (
            <button className="btn btn-ghost btn-xs" onClick={()=>setShowNewPipeline(true)}>+ {t('pipeline.newPipeline')}</button>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-base-content/60 font-medium">{t('common.total')}: {formatCurrency(totalValue, lang)}</span>
          <button className="btn btn-primary btn-sm" onClick={() => openNewDeal()}>
            <Plus size={14}/> {t('pipeline.newDeal')}
          </button>
        </div>
      </div>

      {/* Hint */}
      <p className="text-xs text-base-content/40 mb-3">{t('pipeline.dragHint')}</p>

      {/* Kanban board */}
      <div className="flex gap-3 overflow-x-auto flex-1 pb-2" style={{alignItems:'flex-start'}}>
        {currentStages.map(stage => {
          const stageDeals = deals.filter(d => d.stage_id === stage.id);
          return (
            <div
              key={stage.id}
              className={`shrink-0 w-64 rounded-xl bg-base-200 flex flex-col transition-colors ${dragOverStage===stage.id?'ring-2 ring-primary':''}`}
              onDragOver={e => { e.preventDefault(); setDragOverStage(stage.id); }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={() => {
                if (dragDealRef.current) moveDeal(dragDealRef.current, stage.id);
                setDragOverStage(null);
              }}
            >
              <div className="px-3 pt-3 pb-2 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm text-base-content">{stage.name}</span>
                  <span className="ml-2 badge badge-neutral badge-xs">{stageDeals.length}</span>
                </div>
                <span className="text-xs text-base-content/50">{formatCurrency(stageValues[stage.id]||0, lang)}</span>
              </div>
              <div className="px-2 pb-2 space-y-2 min-h-10 flex-1">
                {stageDeals.map(deal => (
                  <div
                    key={deal.id}
                    draggable
                    onDragStart={() => { dragDealRef.current = deal.id; }}
                    onDragEnd={() => { dragDealRef.current = null; setDragOverStage(null); }}
                    className="card bg-base-100 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                  >
                    <div className="card-body p-3">
                      <div className="flex items-start justify-between gap-1">
                        <p className="font-medium text-xs text-base-content flex-1">{deal.title}</p>
                        <div className="flex gap-0.5 shrink-0">
                          <button className="btn btn-ghost btn-xs p-0 h-5 w-5 min-h-0" onClick={()=>openEditDeal(deal)}><Pencil size={11}/></button>
                          <button className="btn btn-ghost btn-xs p-0 h-5 w-5 min-h-0 text-error" onClick={()=>deleteDeal(deal.id)}><Trash2 size={11}/></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-semibold text-success flex items-center gap-0.5">
                          <DollarSign size={11}/>{formatCurrency(deal.value, lang)}
                        </span>
                        <span className="text-xs text-base-content/50">{deal.probability}%</span>
                      </div>
                      {deal.close_date && (
                        <div className={`flex items-center gap-1 text-xs ${isOverdue(deal.close_date)?'text-error':'text-base-content/50'}`}>
                          <Calendar size={11}/>{formatDate(deal.close_date, lang)}
                        </div>
                      )}
                      <div className="flex gap-1 mt-2">
                        <button className="btn btn-xs btn-success btn-outline flex-1" onClick={()=>markDealWon(deal.id)}>{t('common.won')}</button>
                        <button className="btn btn-xs btn-error btn-outline flex-1" onClick={()=>markDealLost(deal.id)}>{t('common.lost')}</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button className="w-full btn btn-ghost btn-xs text-base-content/40 hover:text-base-content" onClick={()=>openNewDeal(stage.id)}>
                  <Plus size={12}/> {t('common.add')}
                </button>
              </div>
            </div>
          );
        })}

        {/* Add stage */}
        <div className="shrink-0">
          {showNewStage ? (
            <div className="w-48 bg-base-200 rounded-xl p-3 space-y-2">
              <input className="input input-sm input-bordered w-full" value={newStageName} onChange={e=>setNewStageName(e.target.value)} placeholder={t('pipeline.addStage')} autoFocus onKeyDown={e=>{if(e.key==='Enter')addStage();}} />
              <div className="flex gap-1">
                <button className="btn btn-sm btn-primary flex-1" onClick={addStage}>{t('common.add')}</button>
                <button className="btn btn-sm btn-ghost" onClick={()=>setShowNewStage(false)}><X size={14}/></button>
              </div>
            </div>
          ) : (
            <button className="btn btn-ghost btn-sm text-base-content/50 hover:text-base-content" onClick={()=>setShowNewStage(true)}>
              <Plus size={14}/> {t('pipeline.addStage')}
            </button>
          )}
        </div>
      </div>

      {/* Deal Modal */}
      {showDealModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={()=>{setShowDealModal(false);setEditingDeal(null);}}>✕</button>
            <h3 className="font-bold text-base mb-4">{editingDeal ? t('common.edit') : t('common.new')} {t('pipeline.newDeal')}</h3>
            <form onSubmit={saveDeal} className="space-y-3">
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.name')} *</label>
                <input className="input input-bordered input-sm" value={dealForm.title} onChange={e=>setDealForm(f=>({...f,title:e.target.value}))} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="form-control">
                  <label className="label label-text text-xs">{t('pipeline.dealValue')}</label>
                  <input type="number" className="input input-bordered input-sm" value={dealForm.value} onChange={e=>setDealForm(f=>({...f,value:e.target.value}))} />
                </div>
                <div className="form-control">
                  <label className="label label-text text-xs">{t('common.probability')} %</label>
                  <input type="number" min="0" max="100" className="input input-bordered input-sm" value={dealForm.probability} onChange={e=>setDealForm(f=>({...f,probability:e.target.value}))} />
                </div>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('pipeline.stage')}</label>
                <select className="select select-bordered select-sm" value={dealForm.stage_id} onChange={e=>setDealForm(f=>({...f,stage_id:e.target.value}))}>
                  {currentStages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('pipeline.closeDate')}</label>
                <input type="date" className="input input-bordered input-sm" value={dealForm.close_date} onChange={e=>setDealForm(f=>({...f,close_date:e.target.value}))} />
              </div>
              <div className="form-control">
                <label className="label label-text text-xs">{t('common.notes')}</label>
                <textarea className="textarea textarea-bordered textarea-sm" rows={2} value={dealForm.notes} onChange={e=>setDealForm(f=>({...f,notes:e.target.value}))}/>
              </div>
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={()=>{setShowDealModal(false);setEditingDeal(null);}}>{t('common.cancel')}</button>
                <button type="submit" className="btn btn-primary btn-sm">{editingDeal?t('common.save'):t('common.create')}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={()=>{setShowDealModal(false);setEditingDeal(null);}}/>
        </div>
      )}
    </div>
  );
};
