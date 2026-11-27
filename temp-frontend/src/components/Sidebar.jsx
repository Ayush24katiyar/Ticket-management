import React from 'react';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'tickets', label: 'Tickets', icon: '☰' },
  { id: 'mine', label: 'My Tickets', icon: '☺' },
  { id: 'unassigned', label: 'Unassigned', icon: '◌' },
  { id: 'settings', label: 'Status & Priority', icon: '⚙' },
];

export default function Sidebar({ route, navigate, open, onClose, counts }) {
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand" onClick={() => navigate('dashboard')} role="button" tabIndex={0}>
          <span className="brand-mark">◆</span>
          <span className="brand-name">TicketOps</span>
        </div>

        <button className="new-btn" onClick={() => navigate('new')}>+ New Ticket</button>

        <nav className="nav">
          {NAV.map((n) => {
            const active =
              route.name === n.id ||
              (n.id === 'tickets' && ['ticket', 'edit'].includes(route.name)) ||
              (n.id === 'dashboard' && route.name === 'dashboard');
            const count =
              n.id === 'tickets' ? counts.total :
              n.id === 'unassigned' ? counts.unassigned :
              n.id === 'mine' ? counts.mine : null;
            return (
              <button key={n.id} className={`nav-item ${active ? 'active' : ''}`} onClick={() => { navigate(n.id); onClose(); }}>
                <span className="nav-icon" aria-hidden="true">{n.icon}</span>
                <span className="nav-label">{n.label}</span>
                {count != null && count > 0 && <span className="nav-count">{count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="hint">Demo build · fake data · no backend</div>
        </div>
      </aside>
    </>
  );
}
