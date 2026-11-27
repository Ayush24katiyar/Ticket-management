import React from 'react';
import TicketForm from '../components/TicketForm.jsx';
import { useStore } from '../store.jsx';

export default function TicketFormPage({ id, navigate, currentUser }) {
  const store = useStore();
  const editing = Boolean(id);
  const initial = editing ? store.tickets.find((t) => t.id === id) : null;

  if (editing && !initial) {
    return <div className="page"><div className="card"><h2>Ticket not found</h2><button className="btn btn-primary" onClick={() => navigate('tickets')}>Back</button></div></div>;
  }

  function handleSubmit(data) {
    if (editing) {
      store.updateTicket(id, {
        subject: data.subject,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId,
        tags: data.tags,
        type: data.type,
        dueDate: data.dueDate,
        requester: data.requester,
      });
      navigate('ticket', { id });
    } else {
      const newId = store.createTicket(data);
      navigate('ticket', { id: newId });
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>{editing ? `Edit ${id}` : 'New ticket'}</h2>
          <p className="muted">{editing ? 'Update fields, status, priority, assignment.' : 'Capture the issue. Defaults: Open · Medium.'}</p>
        </div>
      </div>
      <div className="card">
        <TicketForm
          initial={initial}
          currentUser={currentUser}
          onSubmit={handleSubmit}
          onCancel={() => (editing ? navigate('ticket', { id }) : navigate('tickets'))}
          submitLabel={editing ? 'Save changes' : 'Create ticket'}
        />
      </div>
    </div>
  );
}

