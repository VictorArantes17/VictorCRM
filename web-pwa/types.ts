export type UserRole = 'owner' | 'admin' | 'manager' | 'employee';
export type DealStatus = 'open' | 'won' | 'lost';
export type ActivityType = 'call' | 'meeting' | 'task' | 'email' | 'followup';
export type ActivityStatus = 'pending' | 'done';
export type ContactStatus = 'lead' | 'prospect' | 'customer' | 'churned';
export type Language = 'en' | 'pt';
export type Page =
  | 'dashboard' | 'pipeline' | 'contacts' | 'crm-orgs'
  | 'activities' | 'automations' | 'users' | 'reports'
  | 'settings' | 'about' | 'legal' | 'import';

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  plan: string;
  active: number;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  organization_id: string;
  role: UserRole;
  active: number;
  avatar_color: string;
  created_at: string;
}

export interface Pipeline {
  id: string;
  name: string;
  organization_id: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  pipeline_id: string;
  organization_id: string;
  order_idx: number;
  probability: number;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage_id: string;
  pipeline_id: string;
  contact_id: string;
  company_id: string;
  owner_id: string;
  organization_id: string;
  probability: number;
  close_date: string;
  notes: string;
  status: DealStatus;
  created_at: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  tags: string;
  notes: string;
  status: ContactStatus;
  owner_id: string;
  organization_id: string;
  created_at: string;
}

export interface CrmOrg {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  notes: string;
  owner_id: string;
  organization_id: string;
  created_at: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  due_date: string;
  status: ActivityStatus;
  deal_id: string;
  contact_id: string;
  owner_id: string;
  organization_id: string;
  notes: string;
  created_at: string;
}

export interface Automation {
  id: string;
  name: string;
  trigger_event: string;
  condition_field: string;
  condition_value: string;
  action_type: string;
  action_value: string;
  active: number;
  organization_id: string;
  created_at: string;
}

export interface Message {
  id: string;
  content: string;
  sender_id: string;
  sender_name: string;
  recipient_id: string;
  room: string;
  organization_id: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: number;
  user_id: string;
  organization_id: string;
  created_at: string;
}

export interface Invitation {
  id: string;
  email: string;
  role: UserRole;
  organization_id: string;
  status: string;
  created_at: string;
}
