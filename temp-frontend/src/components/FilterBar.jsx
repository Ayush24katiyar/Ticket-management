import React from 'react';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from './ui.jsx';
import { agents } from '../data/agents.js';
import { TICKET_TYPES } from '../data/config.js';

export const emptyFilters = {
  status: [], priority: [], assignee: '', tag: '', type: '', sla: '', sort: 'updated_desc',
};

export default function FilterBar({ filters, setFilters, allTags, shown, total }) {
  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const toggle = (key, value) =>
    setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  const activeChips = [];
  filters.status.forEach((s) => activeChips.push({ key: `status:${s}`, label: `Status: ${s}`, clear: () => toggle('status', s) }));
  filters.priority.forEach((p) => activeChips.push({ key: `prio:${p}`, label: `Priority: ${p}`, clear: () => toggle('priority', p) }));
  if (filters.assignee) activeChips.push({ key: 'assignee', label: `Assignee: ${filters.assignee === 'unassigned' ? 'Unassigned' : agents.find((a) => a.id === filters.assignee)?.name}`, clear: () => set('assignee', '') });
  if (filters.tag) activeChips.push({ key: 'tag', label: `Tag: ${filters.tag}`, clear: () => set('tag', '') });
  if (filters.type) activeChips.push({ key: 'type', label: `Type: ${filters.type}`, clear: () => set('type', '') });
  if (filters.sla) activeChips.push({ key: 'sla', label: filters.sla === 'breached' ? 'SLA breached' : 'SLA due < 24h', clear: () => set('sla', '') });

  return (
    <div className="filterbar">
      <div className="filter-row">
        <div className="multiselect">
          <span className="filter-label">Status</span>
          <div className="ms-options">
            {STATUS_OPTIONS.map((s) => (
              <label key={s.id} className={`ms-chip ${filters.status.includes(s.id) ? 'on' : ''}`}>
                <input type="checkbox" checked={filters.status.includes(s.id)} onChange={() => toggle('status', s.id)} />
                {s.label}
              </label>
            ))}
          </div>
        </div>

        <div className="multiselect">
          <span className="filter-label">Priority</span>
          <div className="ms-options">
            {PRIORITY_OPTIONS.map((p) => (
              <label key={p.id} className={`ms-chip ${filters.priority.includes(p.id) ? 'on' : ''}`}>
                <input type="checkbox" checked={filters.priority.includes(p.id)} onChange={() => toggle('priority', p.id)} />
                {p.label}
              </label>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="filter-label">Assignee</span>
          <select value={filters.assignee} onChange={(e) => set('assignee', e.target.value)}>
            <option value="">Anyone</option>
            <option value="unassigned">Unassigned</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>

        <label className="field">
          <span className="filter-label">Type</span>
          <select value={filters.type} onChange={(e) => set('type', e.target.value)}>
            <option value="">Any type</option>
            {TICKET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <label className="field">
          <span className="filter-label">Tag</span>
          <select value={filters.tag} onChange={(e) => set('tag', e.target.value)}>
            <option value="">Any tag</option>
            {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <label className="field">
          <span className="filter-label">SLA</span>
          <select value={filters.sla} onChange={(e) => set('sla', e.target.value)}>
            <option value="">Any</option>
            <option value="breached">Breached</option>
            <option value="due24">Due within 24h</option>
          </select>
        </label>

        <label className="field">
          <span className="filter-label">Sort</span>
          <select value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
            <option value="updated_desc">Recently updated</option>
            <option value="created_desc">Newest</option>
            <option value="created_asc">Oldest</option>
            <option value="priority_desc">Priority ↑</option>
            <option value="sla_asc">SLA due</option>
          </select>
        </label>
      </div>

      {activeChips.length > 0 && (
        <div className="active-filters">
          {activeChips.map((c) => (
            <button key={c.key} className="tag removable" onClick={c.clear}>{c.label} <span aria-hidden>×</span></button>
          ))}
          <button className="link-btn" onClick={() => setFilters({ ...emptyFilters })}>Clear all</button>
        </div>
      )}

      <div className="filter-meta muted">Showing {shown} of {total}</div>
    </div>
  );
}
