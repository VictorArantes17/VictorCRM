import React, { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, Users, CalendarDays, Award, Activity } from 'lucide-react';
import { User, Tenant, Language, Deal, Contact, Activity as IActivity } from '../types';
import { useT } from '../utils/i18n';
import { esc, formatCurrency, formatDate } from '../utils/helpers';

interface DashboardProps { currentUser: User; currentOrg: Tenant; lang: Language; }

interface Stats {
  totalDeals: number; wonDeals: number; lostDeals: number;
  revenue: number; pendingActivities: number; totalContacts: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [stats, setStats] = useState<Stats>({ totalDeals:0, wonDeals:0, lostDeals:0, revenue:0, pendingActivities:0, totalContacts:0 });
  const [recentDeals, setRecentDeals] = useState<Deal[]>([]);
  const [upcomingActivities, setUpcomingActivities] = useState<IActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, [currentOrg?.id]);

  async function loadData() {
    if (!currentOrg?.id) return;
    setLoading(true);
    try {
      const orgId = esc(currentOrg.id);
      const [deals, contacts, activities] = await Promise.all([
        window.tasklet.sqlQuery(`SELECT * FROM crm_deals WHERE organization_id='${orgId}' ORDER BY created_at DESC`) as unknown as Promise<Deal[]>,
        window.tasklet.sqlQuery(`SELECT id FROM crm_contacts WHERE organization_id='${orgId}'`) as unknown as Promise<Contact[]>,
        window.tasklet.sqlQuery(`SELECT * FROM crm_activities WHERE organization_id='${orgId}' AND status='pending' ORDER BY due_date ASC LIMIT 5`) as unknown as Promise<IActivity[]>,
      ]);
      const wonDeals = (deals as Deal[]).filter(d => d.status === 'won');
      const lostDeals = (deals as Deal[]).filter(d => d.status === 'lost');
      const revenue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0);
      setStats({
        totalDeals: (deals as Deal[]).length,
        wonDeals: wonDeals.length,
        lostDeals: lostDeals.length,
        revenue,
        pendingActivities: (activities as IActivity[]).length,
        totalContacts: (contacts as Contact[]).length,
      });
      setRecentDeals((deals as Deal[]).slice(0, 5));
      setUpcomingActivities(activities as IActivity[]);
    } catch(err) { console.error(err); }
    setLoading(false);
  }

  const conversion = stats.totalDeals > 0 ? Math.round((stats.wonDeals / stats.totalDeals) * 100) : 0;

  const statCards = [
    { label: t('dashboard.totalDeals'), value: stats.totalDeals, icon: <TrendingUp size={20}/>, color: 'text-primary' },
    { label: t('dashboard.wonDeals'), value: stats.wonDeals, icon: <Award size={20}/>, color: 'text-success' },
    { label: t('dashboard.revenue'), value: formatCurrency(stats.revenue, lang), icon: <DollarSign size={20}/>, color: 'text-success' },
    { label: t('dashboard.activities'), value: stats.pendingActivities, icon: <CalendarDays size={20}/>, color: 'text-warning' },
    { label: t('dashboard.contacts'), value: stats.totalContacts, icon: <Users size={20}/>, color: 'text-info' },
    { label: t('dashboard.conversion'), value: `${conversion}%`, icon: <Activity size={20}/>, color: 'text-secondary' },
  ];

  const activityIcons: Record<string, string> = { call:'📞', meeting:'🤝', task:'✅', email:'📧', followup:'🔔' };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <span className="loading loading-spinner loading-lg text-primary"/>
    </div>
  );

  return (
    <div className="space-y-5 pb-10">
      <div>
        <h2 className="text-xl font-bold text-base-content">{t('dashboard.welcome')}, {currentUser?.name || currentUser?.email}! 👋</h2>
        <p className="text-sm text-base-content/60">{currentOrg?.name}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {statCards.map((card, i) => (
          <div key={i} className="card bg-base-200 shadow-sm">
            <div className="card-body p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-base-content/60">{card.label}</p>
                  <p className="text-2xl font-bold text-base-content mt-1">{card.value}</p>
                </div>
                <span className={card.color}>{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress bar: won vs lost */}
      {stats.totalDeals > 0 && (
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <p className="text-sm font-semibold text-base-content mb-2">{t('reports.wonLost')}</p>
            <div className="w-full bg-base-300 rounded-full h-3 flex overflow-hidden">
              <div className="bg-success h-full transition-all" style={{width:`${conversion}%`}}/>
              <div className="bg-error h-full transition-all" style={{width:`${stats.totalDeals>0?Math.round((stats.lostDeals/stats.totalDeals)*100):0}%`}}/>
            </div>
            <div className="flex gap-4 mt-2 text-xs text-base-content/60">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success inline-block"/> {t('common.won')}: {stats.wonDeals}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-error inline-block"/> {t('common.lost')}: {stats.lostDeals}</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-base-content/20 inline-block"/> {t('common.open')}: {stats.totalDeals - stats.wonDeals - stats.lostDeals}</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Recent deals */}
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold text-sm text-base-content mb-3">{t('dashboard.recentDeals')}</h3>
            {recentDeals.length === 0 ? (
              <p className="text-xs text-base-content/50 text-center py-4">—</p>
            ) : (
              <div className="space-y-2">
                {recentDeals.map(deal => (
                  <div key={deal.id} className="flex items-center justify-between py-1 border-b border-base-300 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-base-content truncate">{deal.title}</p>
                      <p className="text-xs text-base-content/50">{formatDate(deal.created_at, lang)}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <span className="text-xs font-semibold text-success">{formatCurrency(deal.value, lang)}</span>
                      <span className={`badge badge-xs ${deal.status==='won'?'badge-success':deal.status==='lost'?'badge-error':'badge-ghost'}`}>
                        {t(`common.${deal.status}`)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming activities */}
        <div className="card bg-base-200 shadow-sm">
          <div className="card-body p-4">
            <h3 className="font-semibold text-sm text-base-content mb-3">{t('dashboard.upcomingActivities')}</h3>
            {upcomingActivities.length === 0 ? (
              <p className="text-xs text-base-content/50 text-center py-4">—</p>
            ) : (
              <div className="space-y-2">
                {upcomingActivities.map(act => (
                  <div key={act.id} className="flex items-center gap-2 py-1 border-b border-base-300 last:border-0">
                    <span className="text-base">{activityIcons[act.type] || '📋'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-base-content truncate">{act.title}</p>
                      <p className="text-xs text-base-content/50">{formatDate(act.due_date, lang)}</p>
                    </div>
                    <span className="badge badge-warning badge-xs">{t('common.pending')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
