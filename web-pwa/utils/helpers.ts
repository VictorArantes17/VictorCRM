export function genId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

export function esc(str: string | undefined | null): string {
  if (str === undefined || str === null) return '';
  return String(str).replace(/'/g, "''");
}

export function formatCurrency(value: number, lang = 'pt'): string {
  return new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : 'en-US', {
    style: 'currency',
    currency: lang === 'pt' ? 'EUR' : 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatDate(dateStr: string, lang = 'pt'): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString(lang === 'pt' ? 'pt-PT' : 'en-US');
  } catch { return dateStr; }
}

export function getInitials(name: string): string {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

export function timeAgo(dateStr: string, lang = 'pt'): string {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (lang === 'pt') {
    if (diff < 60) return `${diff}s atrás`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
    return `${Math.floor(diff / 86400)}d atrás`;
  } else {
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

export const AVATAR_COLORS = ['primary', 'secondary', 'accent', 'success', 'warning', 'info'];

export function randomAvatarColor(): string {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

export function isOverdue(dateStr: string): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}
