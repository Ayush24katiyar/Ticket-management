import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getActivity } from '../api/activity';
import { getTicket } from '../api/tickets';
import { listAgents, type Agent } from '../api/users';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { AgentControls } from '../components/AgentControls';
import { PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { useAuth } from '../context/AuthContext';
import type { ActivityEntry } from '../types/activity';
import { ROLES } from '../types/auth';
import type { TicketDetail } from '../types/ticket';
import { getErrorMessage } from '../utils/errors';

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const [loadedTicket, activity, agentList] = await Promise.all([
        getTicket(id),
        getActivity(id),
        user?.role === ROLES.AGENT ? listAgents() : Promise.resolve([] as Agent[]),
      ]);
      setTicket(loadedTicket);
      setEntries(activity);
      setAgents(agentList);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="loading-state">Loading ticket…</p>;
  }

  if (error) {
    return <p className="error-message" role="alert">{error}</p>;
  }

  if (!ticket) {
    return <p className="empty-state">Ticket not found.</p>;
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>{ticket.title}</h1>
        <Link to="/tickets" className="button secondary">Back to tickets</Link>
      </div>

      <div className="detail-card">
        <dl className="detail-grid">
          <div><dt>Description</dt><dd>{ticket.description}</dd></div>
          <div><dt>Category</dt><dd>{ticket.category}</dd></div>
          <div><dt>Priority</dt><dd><PriorityBadge priority={ticket.priority} /></dd></div>
          <div><dt>Status</dt><dd><StatusBadge status={ticket.status} /></dd></div>
          <div><dt>Created by</dt><dd>{ticket.createdByName}</dd></div>
          <div><dt>Assigned agent</dt><dd>{ticket.assignedAgentName ?? 'Unassigned'}</dd></div>
          <div><dt>Created</dt><dd>{new Date(ticket.createdAt).toLocaleString()}</dd></div>
          <div><dt>Updated</dt><dd>{new Date(ticket.updatedAt).toLocaleString()}</dd></div>
        </dl>
      </div>

      {user?.role === ROLES.AGENT && (
        <AgentControls
          ticket={ticket}
          agents={agents}
          onChanged={() => { void load(); }}
          onDeleted={() => navigate('/tickets')}
        />
      )}

      <ActivityTimeline
        ticketId={ticket.id}
        entries={entries}
        onAdded={(entry) => setEntries((current) => [...current, entry])}
      />
    </section>
  );
}
