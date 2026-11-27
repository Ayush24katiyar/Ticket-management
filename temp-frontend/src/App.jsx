import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tickets from './pages/Tickets.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import TicketFormPage from './pages/TicketFormPage.jsx';
import Settings from './pages/Settings.jsx';
import { TicketStoreProvider, useStore } from './store.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState({ name: 'login' });
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const navigate = useCallback((name, params = {}) => {
    setRoute({ name, ...params });
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, []);

  // ⌘K / Ctrl+K focuses global search
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.querySelector('.topbar-search input')?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!user) {
    return <Auth mode={route.name === 'register' ? 'register' : 'login'} onAuthed={(u) => { setUser(u); navigate('dashboard'); }} navigate={navigate} />;
  }

  return (
    <TicketStoreProvider currentUser={user}>
      <Shell route={route} navigate={navigate} user={user} menuOpen={menuOpen} setMenuOpen={setMenuOpen} query={query} setQuery={setQuery} onLogout={() => { setUser(null); navigate('login'); }} />
    </TicketStoreProvider>
  );
}

const TITLES = { dashboard: 'Dashboard', tickets: 'Tickets', mine: 'My Tickets', unassigned: 'Unassigned', ticket: 'Ticket', new: 'New Ticket', edit: 'Edit Ticket', settings: 'Status & Priority' };

function Shell({ route, navigate, user, menuOpen, setMenuOpen, query, setQuery, onLogout }) {
  const store = useStore();
  const { tickets } = store;

  const counts = {
    total: tickets.length,
    unassigned: tickets.filter((t) => !t.assigneeId && !['closed', 'resolved'].includes(t.status)).length,
    mine: tickets.filter((t) => t.assigneeId === 'ag_1').length,
  };

  // map pseudo-routes to Tickets with presets
  const ticketsPreset =
    route.name === 'unassigned' ? { assignee: 'unassigned' } :
    route.name === 'mine' ? { assignee: 'ag_1' } : undefined;

  const title = TITLES[route.name] || 'TicketOps';

  return (
    <div className="app">
      <Sidebar route={route} navigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} counts={counts} />
      <div className="main">
        <TopBar title={title} user={user} onMenu={() => setMenuOpen(true)} onLogout={onLogout} onNew={() => navigate('new')} query={query} setQuery={setQuery} />
        <div className="content">
          {route.name === 'dashboard' && <Dashboard navigate={navigate} currentUser={user} query={query} />}
          {(route.name === 'tickets' || route.name === 'mine' || route.name === 'unassigned') && (
            <Tickets key={route.name} navigate={navigate} preset={ticketsPreset} query={query} />
          )}
          {route.name === 'ticket' && <TicketDetail id={route.id} navigate={navigate} />}
          {route.name === 'new' && <TicketFormPage navigate={navigate} currentUser={user} />}
          {route.name === 'edit' && <TicketFormPage id={route.id} navigate={navigate} currentUser={user} />}
          {route.name === 'settings' && <Settings />}
        </div>
      </div>
    </div>
  );
}

