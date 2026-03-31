export async function initDB(): Promise<void> {
  const x = window.tasklet.sqlExec;

  await x(`CREATE TABLE IF NOT EXISTS crm_tenants (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, domain TEXT,
    plan TEXT DEFAULT 'free', active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_users (
    id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT,
    password TEXT NOT NULL, organization_id TEXT,
    role TEXT DEFAULT 'employee', active INTEGER DEFAULT 1,
    avatar_color TEXT DEFAULT 'primary',
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_session (
    id TEXT PRIMARY KEY, user_id TEXT, org_id TEXT)`);

  await x(`CREATE TABLE IF NOT EXISTS crm_pipelines (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_stages (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    pipeline_id TEXT NOT NULL, organization_id TEXT NOT NULL,
    order_idx INTEGER DEFAULT 0, probability INTEGER DEFAULT 50,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_contacts (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT,
    company TEXT, tags TEXT, notes TEXT, status TEXT DEFAULT 'lead',
    owner_id TEXT, organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_companies (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, domain TEXT,
    industry TEXT, size TEXT, notes TEXT, owner_id TEXT,
    organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_deals (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, value REAL DEFAULT 0,
    stage_id TEXT, pipeline_id TEXT, contact_id TEXT, company_id TEXT,
    owner_id TEXT, organization_id TEXT NOT NULL,
    probability INTEGER DEFAULT 50, close_date TEXT, notes TEXT,
    status TEXT DEFAULT 'open',
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_activities (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL,
    due_date TEXT, status TEXT DEFAULT 'pending',
    deal_id TEXT, contact_id TEXT, owner_id TEXT,
    organization_id TEXT NOT NULL, notes TEXT,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_automations (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    trigger_event TEXT NOT NULL, condition_field TEXT,
    condition_value TEXT, action_type TEXT NOT NULL,
    action_value TEXT, active INTEGER DEFAULT 1,
    organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_messages (
    id TEXT PRIMARY KEY, content TEXT NOT NULL,
    sender_id TEXT NOT NULL, sender_name TEXT,
    recipient_id TEXT, room TEXT DEFAULT 'general',
    organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_notifications (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, message TEXT,
    type TEXT DEFAULT 'info', read INTEGER DEFAULT 0,
    user_id TEXT NOT NULL, organization_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')))`);

  await x(`CREATE TABLE IF NOT EXISTS crm_invitations (
    id TEXT PRIMARY KEY, email TEXT NOT NULL,
    role TEXT DEFAULT 'employee', organization_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')))`);
}
