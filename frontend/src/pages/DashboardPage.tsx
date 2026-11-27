import { useEffect, useState } from 'react';
import { getStats } from '../api/dashboard';
import type { DashboardStats } from '../types/dashboard';
import { getErrorMessage } from '../utils/errors';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="page">
      <h1>Dashboard</h1>

      {loading && <p className="loading-state">Loading statistics…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}

      {!loading && !error && stats && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-label">Total tickets</span>
              <strong className="stat-value">{stats.total}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Unassigned</span>
              <strong className="stat-value">{stats.unassigned}</strong>
            </div>
          </div>

          <div className="stat-section">
            <h2>By status</h2>
            <div className="stat-grid">
              {Object.entries(stats.byStatus).map(([key, value]) => (
                <div className="stat-card" key={key}>
                  <span className="stat-label">{key}</span>
                  <strong className="stat-value">{value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="stat-section">
            <h2>By priority</h2>
            <div className="stat-grid">
              {Object.entries(stats.byPriority).map(([key, value]) => (
                <div className="stat-card" key={key}>
                  <span className="stat-label">{key}</span>
                  <strong className="stat-value">{value}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
