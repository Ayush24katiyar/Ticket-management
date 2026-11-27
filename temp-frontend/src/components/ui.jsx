import React from 'react';
import { statusById, priorityById } from '../data/config.js';
import { initials, avatarColor, formatRelative } from '../utils.js';

export function StatusChip({ status, onChange }) {
  const s = statusById(status);
  if (onChange) {
    return (
      <select
        className="chip chip-select"
        style={{ '--chip': s.color }}
        value={status}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Change status"
        onClick={(e) => e.stopPropagation()}
      >
        {STATUS_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    );
  }
  return <span className="chip" style={{ '--chip': s.color }}><span className="chip-dot" />{s.label}</span>;
}

export function PriorityChip({ priority, onChange }) {
  const p = priorityById(priority);
  if (onChange) {
    return (
      <select
        className="chip chip-select prio"
        style={{ '--chip': p.color }}
        value={priority}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Change priority"
        onClick={(e) => e.stopPropagation()}
      >
        {PRIORITY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    );
  }
  return (
    <span className="chip prio" style={{ '--chip': p.color }}>
      <PriorityBars rank={p.rank} />{p.label}
    </span>
  );
}

function PriorityBars({ rank }) {
  return (
    <span className="prio-bars" aria-hidden="true">
      {[0, 1, 2].map((i) => <span key={i} className={i <= rank ? 'on' : ''} style={{ height: 4 + i * 3 }} />)}
    </span>
  );
}

export function Avatar({ name, size = 28, title }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: avatarColor(name), fontSize: Math.round(size * 0.4) }} title={title || name}>
      {initials(name)}
    </span>
  );
}

export function KpiCard({ label, value, delta, tone }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {delta != null && <div className={`kpi-delta ${tone || ''}`}>{delta}</div>}
    </div>
  );
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <div className="empty">
      <div className="empty-title">{title}</div>
      {subtitle && <div className="empty-sub">{subtitle}</div>}
      {action}
    </div>
  );
}

export function Timestamp({ iso }) {
  return <time title={new Date(iso).toLocaleString()}>{formatRelative(iso)}</time>;
}

export const STATUS_OPTIONS = [
  { id: 'open', label: 'Open' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'pending', label: 'Pending' },
  { id: 'escalated', label: 'Escalated' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'closed', label: 'Closed' },
];

export const PRIORITY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
  { id: 'urgent', label: 'Urgent' },
];
