import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { listTickets } from '../api/tickets';
import { Pagination } from '../components/Pagination';
import { PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { getErrorMessage } from '../utils/errors';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY_VALUES,
  TICKET_SORT_VALUES,
  TICKET_STATUS_VALUES,
  type TicketCategory,
  type TicketListResponse,
  type TicketPriority,
  type TicketQuery,
  type TicketSort,
  type TicketStatus,
} from '../types/ticket';

interface Filters {
  q: string;
  status: TicketStatus | '';
  priority: TicketPriority | '';
  category: TicketCategory | '';
  page: number;
  sort: TicketSort;
}

const initialFilters: Filters = {
  q: '',
  status: '',
  priority: '',
  category: '',
  page: 1,
  sort: 'createdAt:desc',
};

export function TicketsPage() {
  const [draftSearch, setDraftSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [result, setResult] = useState<TicketListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const query: TicketQuery = {
      ...(filters.q ? { q: filters.q } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      page: filters.page,
      limit: 10,
      sort: filters.sort,
    };

    setLoading(true);
    setError('');
    listTickets(query)
      .then((data) => {
        if (!cancelled) setResult(data);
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
  }, [filters]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters((current) => ({ ...current, q: draftSearch.trim(), page: 1 }));
  }

  function handleFilterChange<K extends 'status' | 'priority' | 'category' | 'sort'>(
    key: K,
    value: Filters[K],
  ) {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Tickets</h1>
        <Link to="/tickets/new" className="button primary">New ticket</Link>
      </div>

      <form className="filters" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search title or description"
          value={draftSearch}
          onChange={(event) => setDraftSearch(event.target.value)}
          aria-label="Search tickets"
        />
        <select
          value={filters.status}
          onChange={(event) => handleFilterChange('status', event.target.value as Filters['status'])}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {TICKET_STATUS_VALUES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(event) => handleFilterChange('priority', event.target.value as Filters['priority'])}
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          {TICKET_PRIORITY_VALUES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <select
          value={filters.category}
          onChange={(event) => handleFilterChange('category', event.target.value as Filters['category'])}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {TICKET_CATEGORY_VALUES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(event) => handleFilterChange('sort', event.target.value as TicketSort)}
          aria-label="Sort tickets"
        >
          {TICKET_SORT_VALUES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <button type="submit" className="button secondary">Search</button>
      </form>

      {loading && <p className="loading-state">Loading tickets…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && result?.data.length === 0 && (
        <p className="empty-state">No tickets found. Try changing your filters or create a new ticket.</p>
      )}

      {!loading && !error && result && result.data.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.map((ticket) => (
                  <tr key={ticket.id}>
                    <td><Link to={`/tickets/${ticket.id}`}>{ticket.title}</Link></td>
                    <td>{ticket.category}</td>
                    <td><PriorityBadge priority={ticket.priority} /></td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                    <td><Link to={`/tickets/${ticket.id}/edit`}>Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="result-count">{result.total} ticket{result.total === 1 ? '' : 's'}</p>
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
          />
        </>
      )}
    </section>
  );
}
