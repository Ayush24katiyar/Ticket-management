import React from 'react';
import { StatusChip, PriorityChip, Avatar, Timestamp } from '../components/ui.jsx';
import ActivityTimeline from '../components/ActivityTimeline.jsx';
import CommentComposer from '../components/CommentComposer.jsx';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../components/ui.jsx';
import { agentById, agents } from '../data/agents.js';
import { useStore } from '../store.jsx';
import { formatDate, isOverdue } from '../utils.js';

export default function TicketDetail({ id, navigate }) {
  const store = useStore();
  const t = store.tickets.find((x) => x.id === id);

  if (!t) {
    return <div className="page"><div className="card"><h2>Ticket not found</h2><p className="muted">{id}</p><button className="btn btn-primary" onClick={() => navigate('tickets')}>Back to tickets</button></div></div>;
  }

  const agent = agentById(t.assigneeId);
  const breached = isOverdue(t.slaDueAt) && !['closed', 'resolved'].includes(t.status);

  return (
    <div className="page">
      <div className="detail-top">
        <button className="btn btn-ghost" onClick={() => navigate('tickets')}>← Back</button>
        <div className="spacer" />
        <button className="btn btn-ghost" onClick={() => navigate('edit', { id: t.id })}>Edit</button>
        <button className="btn btn-ghost" onClick={() => store.assign(t.id, currentAgentId(), 'You')}>Assign to me</button>
        {!['closed'].includes(t.status) && <button className="btn btn-primary" onClick={() => store.setStatus(t.id, 'closed')}>Close ticket</button>}
      </div>

      <div className="detail-grid">
        <main className="detail-main">
          <div className="card">
            <div className="detail-header">
              <div className="mono muted">{t.id} · {t.type}</div>
              <h2>{t.subject}</h2>
              <div className="chips-row">
                <StatusChip status={t.status} onChange={(v) => store.setStatus(t.id, v)} />
                <PriorityChip priority={t.priority} onChange={(v) => store.setPriority(t.id, v)} />
                {breached && <span className="sla-breach">SLA breached</span>}
              </div>
            </div>

            <div className="requester">
              <Avatar name={t.requester?.name} size={36} />
              <div>
                <div><strong>{t.requester?.name}</strong></div>
                <div className="muted small">{t.requester?.email}</div>
              </div>
            </div>

            <div className="desc">{t.description}</div>

            {t.attachments.length > 0 && (
              <div className="attachments">
                <div className="filter-label">Attachments</div>
                <div className="tag-list">
                  {t.attachments.map((a, i) => <span key={i} className="tag">📎 {a.name} <span className="muted">{a.size}</span></span>)}
                </div>
              </div>
            )}

            {t.tags.length > 0 && (
              <div className="attachments">
                <div className="filter-label">Tags</div>
                <div className="tag-list">{t.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
              </div>
            )}
          </div>

          <section className="card">
            <h3>Comments &amp; activity</h3>
            <ActivityTimeline ticket={t} />
            <CommentComposer onSubmit={(body, opts) => store.addComment(t.id, body, opts)} />
          </section>
        </main>

        <aside className="detail-side">
          <section className="card">
            <h4>Details</h4>
            <dl className="meta">
              <Row label="Status">
                <select value={t.status} onChange={(e) => store.setStatus(t.id, e.target.value)} aria-label="Status">
                  {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </Row>
              <Row label="Priority">
                <select value={t.priority} onChange={(e) => store.setPriority(t.id, e.target.value)} aria-label="Priority">
                  {PRIORITY_OPTIONS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </Row>
              <Row label="Assignee">
                <div className="assignee-row">
                  {agent ? <><Avatar name={agent.name} size={22} /> {agent.name}</> : <span className="muted">Unassigned</span>}
                </div>
                <select value={t.assigneeId || ''} onChange={(e) => { const id = e.target.value || null; store.assign(t.id, id, agents.find((a) => a.id === id)?.name); }} aria-label="Assign agent">
                  <option value="">Unassigned</option>
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                {agent && <span className="muted small">{agent.role} · {agent.team} · {agent.activeTickets} active</span>}
              </Row>
              <Row label="Requester">{t.requester?.name}</Row>
              <Row label="Created"><Timestamp iso={t.createdAt} /></Row>
              <Row label="Updated"><Timestamp iso={t.updatedAt} /></Row>
              <Row label="Due">{t.dueDate ? formatDate(t.dueDate) : '—'}</Row>
              <Row label="SLA due">{t.slaDueAt ? formatDate(t.slaDueAt) : '—'}</Row>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return <div className="meta-row"><dt>{label}</dt><dd>{children}</dd></div>;
}

// demo: pretend the logged-in agent is ag_1
function currentAgentId() { return 'ag_1'; }

