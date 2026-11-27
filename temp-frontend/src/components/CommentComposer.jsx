import React, { useState } from 'react';

export default function CommentComposer({ onSubmit }) {
  const [body, setBody] = useState('');
  const [internal, setInternal] = useState(false);

  function submit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    onSubmit(body.trim(), { internal });
    setBody('');
  }

  return (
    <form className={`composer ${internal ? 'internal' : ''}`} onSubmit={submit}>
      <div className="composer-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!internal} className={!internal ? 'active' : ''} onClick={() => setInternal(false)}>Reply</button>
        <button type="button" role="tab" aria-selected={internal} className={internal ? 'active' : ''} onClick={() => setInternal(true)}>Internal note</button>
      </div>
      <textarea
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={internal ? 'Add an internal note (not visible to requester)…  Use @ to mention' : 'Write a reply to the requester…  Use @ to mention'}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(e); }}
      />
      <div className="composer-actions">
        <span className="muted">{internal ? 'Only your team will see this' : 'Visible to requester'} · ⌘/Ctrl+Enter to send</span>
        <button type="submit" className="btn btn-primary" disabled={!body.trim()}>{internal ? 'Add note' : 'Reply'}</button>
      </div>
    </form>
  );
}
