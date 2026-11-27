import React from 'react';
import { StatusChip, PriorityChip, Avatar, Timestamp } from './ui.jsx';
import { agentById, agents as agentList } from '../data/agents.js';
import { isOverdue } from '../utils.js';

export default function TicketTable({ tickets, onOpen, selected, onToggle, onToggleAll, store }) {
  const allChecked = tickets.length > 0 && tickets.every((t) => selected.has(t.id));

  return (
    <div className="table-wrap">
      <table className="ticket-table">
        <thead>
          <tr>
            <th className="col-check">
              <input type="checkbox" checked={allChecked} onChange={(e) => onToggleAll(e.target.checked)} aria-label="Select all" />
            </th>
            <th>ID</th>
            <th>Subject</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Assignee</th>
            <th>Requester</th>
            <th>Tags</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => {
            const agent = agentById(t.assigneeId);
            return (
              <tr key={t.id} className={selected.has(t.id) ? 'selected' : ''} onClick={() => onOpen(t.id)}>
                <td className="col-check" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(t.id)} onChange={(e) => onToggle(t.id, e.target.checked)} aria-label={`Select ${t.id}`} />
                </td>
                <td className="mono muted">{t.id}</td>
                <td className="cell-subject">
                  <div className="subject-line">{t.subject}</div>
                  <div className="subject-meta">{t.type}{t.slaDueAt && isOverdue(t.slaDueAt) && !['closed','resolved'].includes(t.status) ? <span className="sla-breach"> · SLA breached</span> : null}</div>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <StatusChip status={t.status} onChange={(v) => store.setStatus(t.id, v)} />
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <PriorityChip priority={t.priority} onChange={(v) => store.setPriority(t.id, v)} />
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <AssigneeCell ticket={t} agent={agent} store={store} />
                </td>
                <td className="muted">{t.requester?.name}</td>
                <td>
                  <div className="tag-list">
                    {t.tags.slice(0, 2).map((tag) => <span key={tag} className="tag">{tag}</span>)}
                    {t.tags.length > 2 && <span className="tag muted">+{t.tags.length - 2}</span>}
                  </div>
                </td>
                <td className="muted nowrap"><Timestamp iso={t.updatedAt} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Mobile card list */}
      <div className="card-list">
        {tickets.map((t) => {
          const agent = agentById(t.assigneeId);
          return (
            <div key={t.id} className="ticket-card" onClick={() => onOpen(t.id)}>
              <div className="tc-top">
                <span className="mono muted">{t.id}</span>
                <span className="muted"><Timestamp iso={t.updatedAt} /></span>
              </div>
              <div className="tc-subject">{t.subject}</div>
              <div className="tc-chips">
                <StatusChip status={t.status} />
                <PriorityChip priority={t.priority} />
              </div>
              <div className="tc-bottom">
                {agent ? <span className="assignee"><Avatar name={agent.name} size={22} /> {agent.name}</span> : <span className="muted">Unassigned</span>}
                <span className="muted">{t.requester?.name}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AssigneeCell({ ticket, store }) {
  // simple assignee picker
  return (
    <select
      className="assignee-select"
      value={ticket.assigneeId || ''}
      onChange={(e) => {
        const id = e.target.value || null;
        const name = agentList.find((a) => a.id === id)?.name;
        store.assign(ticket.id, id, name);
      }}
      aria-label="Assignee"
    >
      <option value="">Unassigned</option>
      {agentList.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
    </select>
  );
}
