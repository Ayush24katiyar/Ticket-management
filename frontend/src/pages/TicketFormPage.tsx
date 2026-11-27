import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createTicket, getTicket, updateTicket } from '../api/tickets';
import { TicketForm } from '../components/TicketForm';
import type { Ticket, TicketFormValues } from '../types/ticket';
import { getErrorMessage } from '../utils/errors';

export function TicketFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [initial, setInitial] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    getTicket(id)
      .then((ticket) => {
        if (!cancelled) setInitial(ticket);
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
  }, [id]);

  async function handleSubmit(values: TicketFormValues) {
    if (id) {
      await updateTicket(id, values);
    } else {
      await createTicket(values);
    }
    navigate('/tickets');
  }

  if (loading) {
    return <p className="loading-state">Loading ticket…</p>;
  }

  if (error) {
    return <p className="error-message" role="alert">{error}</p>;
  }

  return (
    <section className="page narrow-page">
      <h1>{isEdit ? 'Edit ticket' : 'New ticket'}</h1>
      <TicketForm
        key={id ?? 'new'}
        initial={initial ?? undefined}
        submitLabel={isEdit ? 'Save changes' : 'Create ticket'}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
