import React, { useState } from 'react';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from './ui.jsx';
import { agents } from '../data/agents.js';
import { TICKET_TYPES } from '../data/config.js';

export default function TicketForm({ initial, onSubmit, onCancel, submitLabel, currentUser }) {
  const [form, setForm] = useState(() => ({
    subject: initial?.subject || '',
    description: initial?.description || '',
    status: initial?.status || 'open',
    priority: initial?.priority || 'medium',
    assigneeId: initial?.assigneeId || '',
    tags: (initial?.tags || []).join(', '),
    type: initial?.type || 'Question',
    dueDate: initial?.dueDate ? toLocalInput(initial.dueDate) : '',
    requesterName: initial?.requester?.name || currentUser?.name || '',
    requesterEmail: initial?.requester?.email || currentUser?.email || '',
  }));
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setSaved(false); };

  function validate() {
    const e = {};
    if (!form.subject.trim()) e.subject = 'Subject is required.';
    if (!form.description.trim()) e.description = 'Description is required.';
    if (!form.requesterEmail.trim()) e.requesterEmail = 'Requester email is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      assigneeId: form.assigneeId || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      requester: { name: form.requesterName || 'Unknown', email: form.requesterEmail },
    });
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className="field field-wide">
          <span>Subject *</span>
          <input value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="Short summary of the issue" />
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </label>

        <label className="field field-wide">
          <span>Description *</span>
          <textarea rows={6} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What happened? Steps to reproduce, expected vs actual…" />
          {errors.description && <span className="field-error">{errors.description}</span>}
          <span className="field-hint">Rich text + attachments would slot in here. Screenshot paste supported in the full build.</span>
        </label>

        <label className="field">
          <span>Type</span>
          <select value={form.type} onChange={(e) => set('type', e.target.value)}>
            {TICKET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Status</span>
          <select value={form.status} onChange={(e) => set('status', e.target.value)}>
            {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Priority</span>
          <select value={form.priority} onChange={(e) => set('priority', e.target.value)}>
            {PRIORITY_OPTIONS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Assignee</span>
          <select value={form.assigneeId} onChange={(e) => set('assigneeId', e.target.value)}>
            <option value="">Unassigned</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Due date</span>
          <input type="datetime-local" value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
        </label>

        <label className="field">
          <span>Tags</span>
          <input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="comma, separated, tags" />
        </label>

        <label className="field">
          <span>Requester name</span>
          <input value={form.requesterName} onChange={(e) => set('requesterName', e.target.value)} />
        </label>

        <label className="field">
          <span>Requester email *</span>
          <input type="email" value={form.requesterEmail} onChange={(e) => set('requesterEmail', e.target.value)} />
          {errors.requesterEmail && <span className="field-error">{errors.requesterEmail}</span>}
        </label>
      </div>

      <div className="form-actions">
        <span className="muted">{saved ? 'Draft autosaved' : ''}</span>
        <div className="spacer" />
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn btn-primary">{submitLabel || 'Save'}</button>
      </div>
    </form>
  );
}

function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
