import { useState } from 'react';
import type { Agent } from '../api/users';
import { assignAgent, changePriority, changeStatus, deleteTicket } from '../api/tickets';
import {
  ALLOWED_STATUS_TRANSITIONS,
  TICKET_PRIORITY_VALUES,
  type TicketDetail,
} from '../types/ticket';
import { getErrorMessage } from '../utils/errors';

interface AgentControlsProps {
  ticket: TicketDetail;
  agents: Agent[];
  onChanged: () => void;
  onDeleted: () => void;
}

export function AgentControls({ ticket, agents, onChanged, onDeleted }: AgentControlsProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nextStatuses = ALLOWED_STATUS_TRANSITIONS[ticket.status];

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this ticket? It will be removed from all lists.')) return;
    await run(async () => {
      await deleteTicket(ticket.id);
      onDeleted();
    });
  }

  return (
    <section className="agent-controls">
      <h2>Agent controls</h2>
      {error && <p className="error-message" role="alert">{error}</p>}

      <div className="form-row">
        <div>
          <label htmlFor="assign-agent">Assigned agent</label>
          <select
            id="assign-agent"
            value={ticket.assignedAgent ?? ''}
            disabled={busy}
            onChange={(event) => {
              const agentId = event.target.value;
              if (agentId) void run(() => assignAgent(ticket.id, agentId));
            }}
          >
            {ticket.assignedAgent ? null : <option value="" disabled>Unassigned</option>}
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>{agent.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="change-status">Status</label>
          {nextStatuses.length === 0 ? (
            <p className="muted">No further status changes</p>
          ) : (
            <select
              id="change-status"
              value={ticket.status}
              disabled={busy}
              onChange={(event) => {
                const status = event.target.value as typeof ticket.status;
                void run(() => changeStatus(ticket.id, status));
              }}
            >
              <option value={ticket.status} disabled>{ticket.status}</option>
              {nextStatuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label htmlFor="change-priority">Priority</label>
          <select
            id="change-priority"
            value={ticket.priority}
            disabled={busy}
            onChange={(event) => {
              const priority = event.target.value as typeof ticket.priority;
              void run(() => changePriority(ticket.id, priority));
            }}
          >
            {TICKET_PRIORITY_VALUES.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </div>
      </div>

      <button type="button" className="button danger" disabled={busy} onClick={handleDelete}>
        Delete ticket
      </button>
    </section>
  );
}
