import React from 'react';
import { KpiCard } from '../components/ui.jsx';
import TicketTable from '../components/TicketTable.jsx';
import { useStore } from '../store.jsx';
import { isOverdue } from '../utils.js';

const PRIO_RANK = { low: 0, medium: 1, high: 2, urgent: 3 };

export default function Dashboard({ navigate, currentUser, query }) {
  const store = useStore();
  const { tickets } = store;
  const q = query.trim().toLowerCase();

  const open = tickets.filter((t) => !['closed', 'resolved'].includes(t.status));
  const myId = null; // demo: no agent identity mapping
  const stats = {
    open: open.length,
    unassigned: tickets.filter((t) => !t.assigneeId && !['closed', 'resolved'].includes(t.status)).length,
    urgent: tickets.filter((t) => t.priority === 'urgent' && !['closed', 'resolved'].includes(t.status)).length,
    breached: tickets.filter((t) => isOverdue(t.slaDueAt) && !['closed', 'resolved'].includes(t.status)).length,
    resolvedToday: tickets.filter((t) => t.status === 'resolved').length,
    total: tickets.length,
  };

  const recent = [...tickets].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);
  const needsAttention = [...open].sort((a, b) => (PRIO_RANK[b.priority] - PRIO_RANK[a.priority]) || (new Date(a.slaDueAt || 0) - new Date(b.slaDueAt || 0))).slice(0, 5);

  const statusCounts = ['open', 'in_progress', 'pending', 'escalated', 'resolved', 'closed'].map((s) => ({ s, n: tickets.filter((t) => t.status === s).length }));

  const filteredRecent = q ? recent.filter((t) => match(t, q)) : recent;

  return (
    <div className="page">
      <div className="welcome">
        <div>
          <h2>Good to see you, {currentUser.name.split(' ')[0]} 👋</h2>
          <p className="muted">Here's what's happening across your support queue.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-ghost" onClick={() => navigate('unassigned')}>View unassigned</button>
          <button className="btn btn-primary" onClick={() => navigate('new')}>+ New Ticket</button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Open tickets" value={stats.open} delta={`${stats.total} total`} />
        <KpiCard label="Unassigned" value={stats.unassigned} tone={stats.unassigned ? 'warn' : ''} />
        <KpiCard label="Urgent" value={stats.urgent} tone={stats.urgent ? 'danger' : ''} />
        <KpiCard label="SLA breaching" value={stats.breached} tone={stats.breached ? 'danger' : ''} />
        <KpiCard label="Resolved" value={stats.resolvedToday} tone="ok" />
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head"><h3>Needs attention</h3><button className="link-btn" onClick={() => navigate('tickets')}>View all</button></div>
          <ul className="attn-list">
            {needsAttention.map((t) => (
              <li key={t.id} onClick={() => navigate('ticket', { id: t.id })}>
                <span className={`prio-dot p-${t.priority}`} />
                <span className="attn-subject">{t.subject}</span>
                <span className="muted mono">{t.id}</span>
                {isOverdue(t.slaDueAt) && !['closed','resolved'].includes(t.status) && <span className="sla-breach">SLA</span>}
              </li>
            ))}
            {needsAttention.length === 0 && <li className="muted">Nothing needs attention. 🎉</li>}
          </ul>
        </section>

        <section className="card">
          <div className="card-head"><h3>Status breakdown</h3></div>
          <div className="status-bars">
            {statusCounts.map(({ s, n }) => (
              <div key={s} className="sb-row">
                <span className="sb-label">{s.replace('_', ' ')}</span>
                <span className="sb-track"><span className="sb-fill" style={{ width: `${(n / Math.max(stats.total,1)) * 100}%`, background: STATUS_COLOR[s] }} /></span>
                <span className="sb-num">{n}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-head"><h3>Recently updated</h3><button className="link-btn" onClick={() => navigate('tickets')}>View all</button></div>
        <TicketTable
          tickets={filteredRecent}
          onOpen={(id) => navigate('ticket', { id })}
          selected={new Set()}
          onToggle={() => {}}
          onToggleAll={() => {}}
          store={store}
        />
      </section>
    </div>
  );
}

const STATUS_COLOR = { open: '#2563eb', in_progress: '#d97706', pending: '#7c3aed', escalated: '#dc2626', resolved: '#16a34a', closed: '#6b7280' };
function match(t, q) {
  return (t.id + ' ' + t.subject + ' ' + t.requester?.name + ' ' + t.tags.join(' ')).toLowerCase().includes(q);
}

