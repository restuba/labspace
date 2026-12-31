import { Navigate, useRouteError } from 'react-router';
import { ApiError } from '../api';

// The error boundary for every page that needs a session.
export default function RouteError() {
  const error = useRouteError();

  // No session: never signed in, expired after 7 days, or signed out elsewhere.
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow text-accent">Error</p>
      <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em]">Something went wrong</h1>
      <p className="mt-6 border-l-2 border-accent pl-3 text-sm text-muted">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </main>
  );
}
