import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { seedTickets } from './data/tickets.js';

const StoreContext = createContext(null);
const iso = () => new Date().toISOString();
let seq = 2000;

function makeEvent(type, message, actor) {
  return { id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, type, message, at: iso(), actor };
}

export function TicketStoreProvider({ children, currentUser }) {
  const [tickets, setTickets] = useState(() => seedTickets.map((t) => ({ ...t })));

  const update = useCallback((id, updater) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? updater(t) : t)));
  }, []);

  const api = useMemo(() => {
    const actorName = currentUser?.name || 'You';

    return {
      tickets,

      createTicket(data) {
        const id = `TCK-${++seq}`;
        const ts = iso();
        const ticket = {
          id,
          subject: data.subject || 'Untitled',
          description: data.description || '',
          requester: data.requester || { name: actorName, email: currentUser?.email || '' },
          status: data.status || 'open',
          priority: data.priority || 'medium',
          assigneeId: data.assigneeId || null,
          tags: data.tags || [],
          type: data.type || 'Question',
          createdAt: ts,
          updatedAt: ts,
          dueDate: data.dueDate || null,
          slaDueAt: null,
          attachments: data.attachments || [],
          watchers: [],
          comments: [],
          activity: [makeEvent('created', 'Ticket created', actorName)],
        };
        setTickets((prev) => [ticket, ...prev]);
        return id;
      },

      updateTicket(id, patch) {
        update(id, (t) => {
          const events = [];
          if (patch.status && patch.status !== t.status) {
            events.push(makeEvent('status', `Status changed ${label(t.status)} → ${label(patch.status)}`, actorName));
          }
          if (patch.priority && patch.priority !== t.priority) {
            events.push(makeEvent('priority', `Priority changed ${t.priority} → ${patch.priority}`, actorName));
          }
          if (patch.assigneeId !== undefined && patch.assigneeId !== t.assigneeId) {
            events.push(makeEvent('assigned', patch.assigneeId ? `Assigned` : 'Unassigned', actorName));
          }
          return { ...t, ...patch, updatedAt: iso(), activity: [...t.activity, ...events] };
        });
      },

      setStatus(id, status) {
        update(id, (t) => ({
          ...t, status, updatedAt: iso(),
          activity: [...t.activity, makeEvent('status', `Status changed ${label(t.status)} → ${label(status)}`, actorName)],
        }));
      },

      setPriority(id, priority) {
        update(id, (t) => ({
          ...t, priority, updatedAt: iso(),
          activity: [...t.activity, makeEvent('priority', `Priority changed ${t.priority} → ${priority}`, actorName)],
        }));
      },

      assign(id, assigneeId, assigneeName) {
        update(id, (t) => ({
          ...t, assigneeId, updatedAt: iso(),
          activity: [...t.activity, makeEvent('assigned', assigneeId ? `Assigned to ${assigneeName || 'agent'}` : 'Unassigned', actorName)],
        }));
      },

      addComment(id, body, { internal = false } = {}) {
        const comment = { id: `cm_${Date.now()}`, author: actorName, authorRole: 'agent', body, at: iso(), internal };
        update(id, (t) => ({
          ...t,
          updatedAt: iso(),
          comments: [...t.comments, comment],
          activity: [...t.activity, makeEvent(internal ? 'note' : 'comment', internal ? 'Internal note added' : 'Comment added', actorName)],
        }));
      },
    };
  }, [tickets, update, currentUser]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

function label(status) {
  return status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within TicketStoreProvider');
  return ctx;
}
