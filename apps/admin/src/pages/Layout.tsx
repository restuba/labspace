import {
  Form, Link, Outlet, useLoaderData,
} from 'react-router';
import type { Me } from '../api';

// The frame around every signed-in page.
export default function Layout() {
  const me = useLoaderData<Me>();

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink">
        <div className="mx-auto flex max-w-5xl items-baseline gap-3 px-6 py-4">
          <Link to="/" className="text-lg font-bold tracking-[-0.02em]">labspace</Link>
          <span className="eyebrow text-accent">Admin</span>
          <div className="ml-auto flex items-baseline gap-6">
            <span className="text-sm text-muted">{me.email}</span>
            <Form method="post" action="/logout">
              <button type="submit" className="eyebrow transition-colors hover:text-accent">Sign out</button>
            </Form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-12">
        <Outlet />
      </main>
    </div>
  );
}
