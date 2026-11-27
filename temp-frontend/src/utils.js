export function initials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (!parts.length || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatRelative(iso) {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const abs = Math.abs(diff);
  const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const suffix = diff >= 0 ? 'ago' : 'from now';
  if (abs < MIN) return 'just now';
  if (abs < HOUR) return `${Math.round(abs / MIN)}m ${suffix}`;
  if (abs < DAY) return `${Math.round(abs / HOUR)}h ${suffix}`;
  if (abs < 30 * DAY) return `${Math.round(abs / DAY)}d ${suffix}`;
  return new Date(iso).toLocaleDateString();
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function isOverdue(iso) {
  return iso ? new Date(iso).getTime() < Date.now() : false;
}

// deterministic avatar color from name
export function avatarColor(name = '') {
  const colors = ['#5b5bd6', '#0d9488', '#d97706', '#dc2626', '#2563eb', '#7c3aed', '#16a34a', '#db2777'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return colors[h % colors.length];
}
