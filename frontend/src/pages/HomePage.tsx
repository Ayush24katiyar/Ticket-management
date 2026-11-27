import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  return (
    <section className="page">
      <h1>Welcome back, {user?.name}</h1>
      <p>You are signed in as {user?.role}.</p>
    </section>
  );
}
