import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, DollarSign, Award } from 'lucide-react';
import { User, Tenant, Language, Deal, PipelineStage } from '../types';
import { useT } from '../utils/i18n';
import { esc, formatCurrency } from '../utils/helpers';

interface ReportsProps { currentUser: User; currentOrg: Tenant; lang: Language; }

interface StageMetric { name:string; count:number; value:number; }
interface MonthMetric { month:string; won:number; lost:number; revenue:number; }

export const Reports: React.FC<ReportsProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [stageMetrics, setStageMetrics] = useState<StageMetric[]>([]);
  const [monthMetrics, setMonthMetrics] = useState<MonthMetric[]>([]);
  const [totals, setTotals] = useState({ total:0, won:0, lost:0, revenue:0, convRate:0, avgDealSize:0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReport(); }, [currentOrg?.id]);

  async function loadReport() {
    if (!currentOrg?.id) return;
    setLoading(true);
    try {
      const orgId = esc(currentOrg.id);
      const [allDeals, stages] = await Promise.all([
        window.tasklet.sqlQuery(`SELECT * FROM crm_deals WHERE organization_id='${orgId}'`) as unknown as Promise<Deal[]>,
        window.tasklet.sqlQuery(`SELECT * FROM crm_stages WHERE organization_id='${orgId}'`) as unknown as Promise<PipelineStage[]>,
      ]);
      const deals = allDeals as Deal[];
      const stageList = stages as PipelineStage[];

      // Stage metrics (open deals)
      const openDeals = deals.filter(d => d.status === 'open');
      const stageMets: StageMetric[] = stageList.map(s => ({
        name: s.name,
        count: openDeals.filter(d => d.stage_id === s.id).length,
        value: openDeals.filter(d => d.stage_id === s.id).reduce((sum, d) => sum + (d.value || 0), 0),
      })).filter(s => s.count > 0);
      setStageMetrics(stageMets);

      // Monthly metrics
      const monthly: Record<string, MonthMetric> = {};
      const closedDeals = deals.filter(d => d.status === 'won' || d.status === 'lost');
      for (const d of closedDeals) {
        const date = new Date(d.created_at);
        const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
        if (!monthly[key]) monthly[key] = { month: key, won: 0, lost: 0, revenue: 0 };
        if (d.status === 'won') { monthly[key].won++; monthly[key].revenue += d.value || 0; }
        else monthly[key].lost++;
      }
      const sorted = Object.values(monthly).sort((a,b) => a.month.localeCompare(b.month)).slice(-6);
      setMonthMetrics(sorted);

      // Totals
      const wonDeals = deals.filter(d => d.status === 'won');
      const lostDeals = deals.filter(d => d.status === 'lost');
      const revenue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0);
      const total = deals.length;
      const convRate = total > 0 ? Math.round((wonDeals.length / total) * 100) : 0;
      const avgDealSize = wonDeals.length > 0 ? revenue / wonDeals.length : 0;
      setTotals({ total, won: wonDeals.length, lost: lostDeals.length, revenue, convRate, avgDealSize });
    } catch(err) { console.error(err); }
    setLoading(false);
  }

  const maxStageVal = Math.max(...stageMetrics.map(s => s.value), 1);
  const maxMonthRev = Math.max(...monthMetrics.map(m => m.revenue), 1);
  const maxMonthCount = Math.max(...monthMetrics.map(m => m.won + m.lost), 1);

  if (loading) return <div className="flex items-center justify-center h-64"><span className="loading loading-spinner loading-lg text-primary"/></div>;

  return (
    <div className="pb-10 space-y-6">
      <h2 className="text-lg font-bold text-base-content">{t('reports.title')}</h2>

      {/* KPI summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: t('reports.totalDeals'), value: totals.total, icon: <BarChart3 size={18}/>, color: 'text-primary' },
          { label: t('reports.wonDeals'), value: totals.won, icon: <Award size={18}/>, color: 'text-success' },
          { label: t('reports.lostDeals'), value: totals.lost, icon: <TrendingUp size={18}/>, color: 'text-error' },
          { label: t('reports.revenue'), value: formatCurrency(totals.revenue, lang), icon: <DollarSign size={18}/>, color: 'text-success' },
          { label: t('reports.convRate'), value: `${totals.convRate}%`, icon: <TrendingUp size={18}/>, color: 'text-info' },
          { label: t('reports.avgDealSize'), value: formatCurrency(totals.avgDealSize, lang), icon: <DollarSign size={18}/>, color: 'text-secondary' },
        ].map((card, i) => (
          <div key={i} className="card bg-base-200 shadow-sm">
            <div className="card-body p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-base-content/60">{card.label}</p>
                  <p className="text-xl font-bold text-base-content mt-1">{card.value}</p>
                </div>
                <span className={card.color}>{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Won vs Lost by month */}
      {monthMetrics.length > 0 && (
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold text-sm text-base-content mb-4">{t('reports.wonLost')} ({lang==='pt'?'Últimos 6 meses':'Last 6 months'})</h3>
            <div className="flex items-end gap-3 h-32 overflow-x-auto">
              {monthMetrics.map((m, i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-1 min-w-12">
                  <div className="flex items-end gap-0.5 h-24 w-full justify-center">
                    <div
                      className="bg-success rounded-t w-4 transition-all"
                      style={{ height: `${Math.max((m.won / maxMonthCount) * 96, m.won > 0 ? 4 : 0)}px` }}
                      title={`Won: ${m.won}`}
                    />
                    <div
                      className="bg-error rounded-t w-4 transition-all"
                      style={{ height: `${Math.max((m.lost / maxMonthCount) * 96, m.lost > 0 ? 4 : 0)}px` }}
                      title={`Lost: ${m.lost}`}
                    />
                  </div>
                  <span className="text-xs text-base-content/50">{m.month.slice(5)}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-1 text-xs">
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-success rounded-sm inline-block"/> {t('common.won')}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-error rounded-sm inline-block"/> {t('common.lost')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Revenue by month */}
      {monthMetrics.length > 0 && (
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold text-sm text-base-content mb-4">{lang==='pt'?'Receita por Mês':'Revenue by Month'}</h3>
            <div className="flex items-end gap-3 h-32 overflow-x-auto">
              {monthMetrics.map((m, i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-1 min-w-12">
                  <div
                    className="bg-primary rounded-t w-8 transition-all"
                    style={{ height: `${Math.max((m.revenue / maxMonthRev) * 96, m.revenue > 0 ? 4 : 0)}px` }}
                    title={formatCurrency(m.revenue, lang)}
                  />
                  <span className="text-xs text-base-content/50">{m.month.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stage pipeline value */}
      {stageMetrics.length > 0 && (
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold text-sm text-base-content mb-4">{t('reports.pipelineByStage')}</h3>
            <div className="space-y-2">
              {stageMetrics.map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-base-content/70">{s.name} <span className="badge badge-xs badge-neutral ml-1">{s.count}</span></span>
                    <span className="font-medium text-base-content">{formatCurrency(s.value, lang)}</span>
                  </div>
                  <div className="w-full bg-base-300 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full transition-all" style={{width:`${(s.value / maxStageVal) * 100}%`}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {totals.total === 0 && stageMetrics.length === 0 && (
        <div className="text-center py-12 text-base-content/40">
          <BarChart3 size={48} className="mx-auto mb-2 opacity-30"/>
          <p>{lang==='pt'?'Crie negócios para ver os relatórios':'Create deals to see reports'}</p>
        </div>
      )}
    </div>
  );
};
