import React from 'react';
import { Avatar, Timestamp } from './ui.jsx';

const ICONS = {
  created: '●', status: '⇄', priority: '▲', assigned: '☺', comment: '💬',
  note: '📝', sla: '⏱', attachment: '📎', mention: '@',
};

export default function ActivityTimeline({ ticket }) {
  const comments = ticket.comments.map((c) => ({ kind: 'comment', at: c.at, ...c }));
  const events = ticket.activity.map((a) => ({ kind: 'event', ...a }));
  const items = [...comments, ...events].sort((a, b) => new Date(a.at) - new Date(b.at));

  if (items.length === 0) return <div className="muted">No activity yet.</div>;

  return (
    <ol className="timeline">
      {items.map((it) => {
        if (it.kind === 'comment') {
          return (
            <li key={`c_${it.id}`} className={`tl-item tl-comment ${it.internal ? 'internal' : ''}`}>
              <span className="tl-marker" aria-hidden>{it.internal ? '📝' : '💬'}</span>
              <div className="tl-body">
                <div className="tl-head">
                  <Avatar name={it.author} size={22} />
                  <strong>{it.author}</strong>
                  <span className="role-badge">{it.authorRole}</span>
                  {it.internal && <span className="role-badge internal-badge">internal</span>}
                  <span className="muted"><Timestamp iso={it.at} /></span>
                </div>
                <div className="tl-text">{it.body}</div>
              </div>
            </li>
          );
        }
        return (
          <li key={`e_${it.id}`} className="tl-item tl-event">
            <span className="tl-marker small" aria-hidden>{ICONS[it.type] || '•'}</span>
            <div className="tl-body">
              <span className="tl-text muted">{it.message}</span>
              <span className="muted"> · {it.actor} · <Timestamp iso={it.at} /></span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
