import React, { useMemo, useState } from 'react';
import TicketTable from '../components/TicketTable.jsx';
import FilterBar, { emptyFilters } from '../components/FilterBar.jsx';
import { StatusChip, PriorityChip, EmptyState, STATUS_OPTIONS } from '../components/ui.jsx';
import { useStore } from '../store.jsx';
import { agentById, agents } from '../data/agents.js';
import { priorityById } from '../data/config.js';
import { isOverdue } from '../utils.js';

export default function Tickets({ navigate, preset, query }) {
  const store = useStore();
  const { tickets } = store;

  const [filters, setFilters] = useState(() => ({ ...emptyFilters, ...(preset || {}) }));
  const [view, setView] = useState('list'); // 'list' | 'kanban'
  const [selected, setSelected] = useState(new Set());
  const [localQuery, setLocalQuery] = useState('');

  const allTags = useMemo(() => Array.from(new Set(tickets.flatMap((t) => t.tags))).sort(), [tickets]);
  const effectiveQuery = (query + ' ' + localQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    let out = tickets.filter((t) => {
      if (filters.status.length && !filters.status.includes(t.status)) return false;
      if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
      if (filters.assignee === 'unassigned' && t.assigneeId) return false;
      if (filters.assignee && filters.assignee !== 'unassigned' && t.assigneeId !== filters.assignee) return false;
      if (filters.type && t.type !== filters.type) return false;
      if (filters.tag && !t.tags.includes(filters.tag)) return false;
      if (filters.sla === 'breached' && !(isOverdue(t.slaDueAt) && !['closed','resolved'].includes(t.status))) return false;
      if (filters.sla === 'due24') {
        const d = t.slaDueAt ? new Date(t.slaDueAt).getTime() - Date.now() : Infinity;
        if (!(d >= 0 && d < 24 * 3600 * 1000)) return false;
      }
      if (effectiveQuery) {
        const hay = `${t.id} ${t.subject} ${t.description} ${t.requester?.name} ${t.requester?.email} ${t.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(effectiveQuery)) return false;
      }
      return true;
    });

    const rank = (p) => priorityById(p).rank;
    out.sort((a, b) => {
      switch (filters.sort) {
        case 'created_desc': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'created_asc': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'priority_desc': return rank(b.priority) - rank(a.priority);
        case 'sla_asc': return new Date(a.slaDueAt || Infinity) - new Date(b.slaDueAt || Infinity);
        default: return new Date(b.updatedAt) - new Date(a.updatedAt);
      }
    });
    return out;
  }, [tickets, filters, effectiveQuery]);

  const toggle = (id, checked) => setSelected((s) => { const n = new Set(s); checked ? n.add(id) : n.delete(id); return n; });
  const toggleAll = (checked) => setSelected(checked ? new Set(filtered.map((t) => t.id)) : new Set());

  function bulk(fn) { selected.forEach((id) => fn(id)); setSelected(new Set()); }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Tickets</h2>
          <p className="muted">{filtered.length} matching · inline edit status, priority, assignee</p>
        </div>
        <div className="seg" role="tablist">
          <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>List</button>
          <button className={view === 'kanban' ? 'active' : ''} onClick={() => setView('kanban')}>Board</button>
        </div>
      </div>

      <div className="list-toolbar">
        <div className="search-local">
          <span aria-hidden>⌕</span>
          <input value={localQuery} onChange={(e) => setLocalQuery(e.target.value)} placeholder="Filter in list…" aria-label="Filter in list" />
        </div>
      </div>

      <FilterBar filters={filters} setFilters={setFilters} allTags={allTags} shown={filtered.length} total={tickets.length} />

      {selected.size > 0 && (
        <div className="bulk-bar">
          <strong>{selected.size} selected</strong>
          <select onChange={(e) => { if (e.target.value) { bulk((id) => store.setStatus(id, e.target.value)); e.target.value = ''; } }} defaultValue="">
            <option value="" disabled>Set status…</option>
            {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <select onChange={(e) => { if (e.target.value) { bulk((id) => store.setPriority(id, e.target.value)); e.target.value = ''; } }} defaultValue="">
            <option value="" disabled>Set priority…</option>
            {['low','medium','high','urgent'].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select onChange={(e) => { const id = e.target.value || null; const name = agents.find((a) => a.id === id)?.name; bulk((tid) => store.assign(tid, id, name)); e.target.value = ''; }} defaultValue="__noop">
            <option value="__noop" disabled>Assign…</option>
            <option value="">Unassigned</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <button className="btn btn-ghost" onClick={() => bulk((id) => store.setStatus(id, 'closed'))}>Close</button>
          <button className="link-btn" onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState title="No tickets match" subtitle="Try clearing filters or search." action={<button className="btn btn-primary" onClick={() => navigate('new')}>+ New Ticket</button>} />
      ) : view === 'kanban' ? (
        <Kanban tickets={filtered} store={store} onOpen={(id) => navigate('ticket', { id })} />
      ) : (
        <TicketTable tickets={filtered} onOpen={(id) => navigate('ticket', { id })} selected={selected} onToggle={toggle} onToggleAll={toggleAll} store={store} />
      )}
    </div>
  );
}

function Kanban({ tickets, store, onOpen }) {
  return (
    <div className="kanban">
      {STATUS_OPTIONS.map((col) => {
        const items = tickets.filter((t) => t.status === col.id);
        return (
          <div key={col.id} className="kanban-col">
            <div className="kanban-head">{col.label}<span className="nav-count">{items.length}</span></div>
            <div className="kanban-body">
              {items.map((t) => {
                const agent = agentById(t.assigneeId);
                return (
                  <div key={t.id} className="kanban-card" onClick={() => onOpen(t.id)}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/id', t.id)}
                  >
                    <div className="kc-top"><span className="mono muted">{t.id}</span><PriorityChip priority={t.priority} /></div>
                    <div className="kc-subject">{t.subject}</div>
                    <div className="kc-bottom">
                      {agent ? <span className="assignee">{agent.name}</span> : <span className="muted">Unassigned</span>}
                      <StatusChip status={t.status} />
                    </div>
                  </div>
                );
              })}
              {items.length === 0 && <div className="muted small">No tickets</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

