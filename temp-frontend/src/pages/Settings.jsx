import React from 'react';
import { STATUSES, PRIORITIES, SLA_HOURS } from '../data/config.js';
import { useStore } from '../store.jsx';
import { agents } from '../data/agents.js';
import { Avatar } from '../components/ui.jsx';

export default function Settings() {
  const { tickets } = useStore();

  return (
    <div className="page">
      <div className="page-head">
        <div><h2>Status &amp; Priority</h2><p className="muted">Configure workflow states, priority levels, SLA targets, and the agent directory.</p></div>
      </div>

      <div className="settings-grid">
        <section className="card">
          <h3>Statuses</h3>
          <p className="muted small">Color + label used on chips; “type” drives dashboards &amp; closed filtering.</p>
          <table className="cfg-table">
            <thead><tr><th>Label</th><th>Type</th><th>Color</th><th>Tickets</th></tr></thead>
            <tbody>
              {STATUSES.map((s) => (
                <tr key={s.id}>
                  <td><span className="chip" style={{ '--chip': s.color }}><span className="chip-dot" />{s.label}</span></td>
                  <td className="muted">{s.type}</td>
                  <td><code>{s.color}</code></td>
                  <td>{tickets.filter((t) => t.status === s.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-ghost" disabled title="Demo">+ Add status</button>
        </section>

        <section className="card">
          <h3>Priorities</h3>
          <p className="muted small">Ranking + SLA target hours per level.</p>
          <table className="cfg-table">
            <thead><tr><th>Label</th><th>Rank</th><th>SLA target</th><th>Tickets</th></tr></thead>
            <tbody>
              {PRIORITIES.map((p) => (
                <tr key={p.id}>
                  <td><span className="chip" style={{ '--chip': p.color }}><span className="chip-dot" />{p.label}</span></td>
                  <td className="muted">{p.rank}</td>
                  <td>{SLA_HOURS[p.id]}h</td>
                  <td>{tickets.filter((t) => t.priority === p.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-ghost" disabled title="Demo">+ Add priority</button>
        </section>

        <section className="card span-2">
          <h3>Agents</h3>
          <p className="muted small">Directory used for assignment. Availability + current load shown.</p>
          <table className="cfg-table">
            <thead><tr><th>Agent</th><th>Role</th><th>Team</th><th>Availability</th><th>Active</th></tr></thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a.id}>
                  <td><span className="assignee"><Avatar name={a.name} size={24} /> {a.name}</span></td>
                  <td className="muted">{a.role}</td>
                  <td className="muted">{a.team}</td>
                  <td><span className={`avail ${a.availability}`} />{a.availability}</td>
                  <td>{a.activeTickets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

