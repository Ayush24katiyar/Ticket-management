import { useState, type FormEvent } from 'react';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY_VALUES,
  type Ticket,
  type TicketCategory,
  type TicketFormValues,
  type TicketPriority,
} from '../types/ticket';

interface TicketFormProps {
  initial?: Ticket;
  submitLabel: string;
  onSubmit: (values: TicketFormValues) => Promise<void>;
}

export function TicketForm({ initial, submitLabel, onSubmit }: TicketFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<TicketCategory>(initial?.category ?? TICKET_CATEGORY_VALUES[0]);
  const [priority, setPriority] = useState<TicketPriority>(initial?.priority ?? TICKET_PRIORITY_VALUES[1]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (title.trim().length < 3 || title.trim().length > 100) {
      setError('Title must be between 3 and 100 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ title, description, category, priority });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the ticket.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit}>
      {error && <p className="error-message" role="alert">{error}</p>}

      <label htmlFor="ticket-title">Title</label>
      <input
        id="ticket-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />

      <label htmlFor="ticket-description">Description</label>
      <textarea
        id="ticket-description"
        rows={5}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        required
      />

      <div className="form-row">
        <div>
          <label htmlFor="ticket-category">Category</label>
          <select
            id="ticket-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as TicketCategory)}
          >
            {TICKET_CATEGORY_VALUES.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ticket-priority">Priority</label>
          <select
            id="ticket-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TicketPriority)}
          >
            {TICKET_PRIORITY_VALUES.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
      </div>

      <button type="submit" className="button primary" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
