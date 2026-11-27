import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Link to="/" className="brand">Support Tickets</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/tickets">Tickets</Link>
        </div>
        <div className="topbar-right">
          <span className="user-info">
            {user?.name}
            <span className="role-badge">{user?.role}</span>
          </span>
          <button type="button" className="button secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
