import React, { useState } from 'react';
import { Avatar } from './ui.jsx';

export default function TopBar({ title, user, onMenu, onLogout, onNew, query, setQuery }) {
  const [menu, setMenu] = useState(false);
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>
      <h1 className="page-title">{title}</h1>

      <div className="topbar-search">
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tickets…  ⌘K"
          aria-label="Search tickets"
        />
      </div>

      <div className="topbar-right">
        <button className="icon-btn" aria-label="Notifications" title="Notifications">🔔<span className="dot" /></button>
        <button className="btn btn-primary topbar-new" onClick={onNew}>+ New</button>
        <div className="user-menu-wrap">
          <button className="user-chip" onClick={() => setMenu((m) => !m)}>
            <Avatar name={user.name} size={30} />
            <span className="user-name">{user.name}</span>
          </button>
          {menu && (
            <div className="menu">
              <div className="menu-head">{user.name}<div className="menu-sub">{user.email}</div></div>
              <button className="menu-item" onClick={onLogout}>Log out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
