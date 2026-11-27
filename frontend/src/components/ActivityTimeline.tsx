import { useState, type FormEvent } from 'react';
import { addComment } from '../api/activity';
import type { ActivityEntry } from '../types/activity';
import { getErrorMessage } from '../utils/errors';

interface ActivityTimelineProps {
  ticketId: string;
  entries: ActivityEntry[];
  onAdded: (entry: ActivityEntry) => void;
}

export function ActivityTimeline({ ticketId, entries, onAdded }: ActivityTimelineProps) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (message.trim().length === 0) {
      setError('Comment cannot be empty.');
      return;
    }

    setSubmitting(true);
    try {
      const entry = await addComment(ticketId, message);
      onAdded(entry);
      setMessage('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="timeline-section">
      <h2>Comments &amp; activity</h2>

      <form className="comment-form" onSubmit={handleSubmit}>
        <label htmlFor="new-comment">Add a comment</label>
        <textarea
          id="new-comment"
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        {error && <p className="error-message" role="alert">{error}</p>}
        <button type="submit" className="button primary" disabled={submitting}>
          {submitting ? 'Posting…' : 'Post comment'}
        </button>
      </form>

      {entries.length === 0 ? (
        <p className="empty-state">No activity recorded yet.</p>
      ) : (
        <ol className="timeline">
          {entries.map((entry) => (
            <li key={entry.id} className="timeline-item">
              <div className="timeline-meta">
                <strong>{entry.actorName}</strong>
                <span className="badge">{entry.type}</span>
                <time>{new Date(entry.createdAt).toLocaleString()}</time>
              </div>
              <p>{entry.message}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
