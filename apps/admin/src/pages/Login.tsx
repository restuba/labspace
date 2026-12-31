import { Form, useActionData, useNavigation } from 'react-router';

const field = 'mt-2 block w-full border-0 border-b-2 border-ink/20 bg-transparent px-0 py-2 text-base outline-none transition-colors focus:border-accent';

export default function Login() {
  const result = useActionData<{ error: string }>();
  const busy = useNavigation().state !== 'idle';

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <p className="eyebrow text-accent">Admin</p>
        <h1 className="mt-2 text-5xl font-bold tracking-[-0.03em]">labspace</h1>

        <Form method="post" className="mt-12 space-y-6 border-t border-ink pt-8">
          <label htmlFor="email" className="block">
            <span className="eyebrow text-muted">Email</span>
            <input id="email" name="email" type="email" autoComplete="username" required className={field} />
          </label>
          <label htmlFor="password" className="block">
            <span className="eyebrow text-muted">Password</span>
            <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
          </label>
          {result?.error && (
            <p role="alert" className="border-l-2 border-accent pl-3 text-sm">{result.error}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-between bg-ink px-4 py-3 text-sm font-semibold text-paper transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Sign in'}
            <span aria-hidden="true">→</span>
          </button>
        </Form>
      </div>
    </main>
  );
}
