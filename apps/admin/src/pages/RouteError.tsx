import { isRouteErrorResponse, Navigate, useRouteError } from 'react-router';
import { ApiError } from '../api';

// The error boundary for every page that needs a session.
export default function RouteError() {
  const error = useRouteError();

  // No session: never signed in, expired after 7 days, or signed out elsewhere.
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/login" replace />;

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  let detail = String(error);
  if (notFound) detail = 'There is nothing at this address.';
  else if (error instanceof Error) detail = error.message;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow text-accent">{notFound ? '404' : 'Error'}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em]">{notFound ? 'Not found' : 'Something went wrong'}</h1>
      <p className="mt-6 border-l-2 border-accent pl-3 text-sm text-muted">{detail}</p>
    </div>
  );
}
