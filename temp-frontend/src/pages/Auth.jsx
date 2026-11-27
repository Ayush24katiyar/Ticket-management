import React, { useState } from 'react';

export default function Auth({ mode, onAuthed, navigate }) {
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ name: '', email: '', password: '', org: '' });
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function submit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim()) { setError('Email and password are required.'); return; }
    if (!isLogin && !form.name.trim()) { setError('Name is required.'); return; }
    // Fake auth — no backend. Build a demo user.
    const user = {
      name: isLogin ? nameFromEmail(form.email) : form.name.trim(),
      email: form.email.trim(),
      org: form.org.trim() || 'Demo Org',
      role: 'Agent',
    };
    onAuthed(user);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark">◆</span> TicketOps</div>
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{isLogin ? 'Sign in to your support workspace.' : 'Spin up a demo workspace — no backend needed.'}</p>

        <form onSubmit={submit} noValidate>
          {!isLogin && (
            <label className="field">
              <span>Full name</span>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Alex Rivera" autoComplete="name" />
            </label>
          )}
          <label className="field">
            <span>Work email</span>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" autoComplete="email" />
          </label>
          {!isLogin && (
            <label className="field">
              <span>Organization</span>
              <input value={form.org} onChange={(e) => set('org', e.target.value)} placeholder="Acme Corp" />
            </label>
          )}
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••••" autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </label>

          {isLogin && <a className="link-btn right" href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a>}
          {error && <div className="field-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-block">{isLogin ? 'Sign in' : 'Create account'}</button>
        </form>

        <div className="auth-alt">
          {isLogin ? (
            <>New here? <button className="link-btn" onClick={() => navigate('register')}>Create an account</button></>
          ) : (
            <>Already have an account? <button className="link-btn" onClick={() => navigate('login')}>Sign in</button></>
          )}
        </div>

        <div className="auth-sso">
          <div className="sso-divider"><span>or continue with</span></div>
          <div className="sso-row">
            <button type="button" className="btn btn-ghost btn-block" onClick={() => onAuthed(demoUser())}>Google</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => onAuthed(demoUser())}>GitHub</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => onAuthed(demoUser())}>SSO</button>
          </div>
        </div>

        <p className="muted small center">Demo build · any credentials work · nothing is sent anywhere.</p>
      </div>
    </div>
  );
}

function nameFromEmail(email) {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return local ? local.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Demo User';
}
function demoUser() { return { name: 'Demo User', email: 'demo@example.com', org: 'Demo Org', role: 'Agent' }; }
