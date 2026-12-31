import type { Content } from '@labspace/content';
import { createBrowserRouter, redirect } from 'react-router';
import { api, ApiError, type Me } from './api';
import Home from './pages/Home';
import Layout from './pages/Layout';
import Login from './pages/Login';
import RouteError from './pages/RouteError';

// Shown on the login form. The API never says which of email or password was
// wrong, and neither does this.
const LOGIN_ERRORS: Partial<Record<number, string>> = {
  400: 'Enter a valid email and a password.',
  401: 'Wrong email or password.',
  429: 'Too many attempts. Try again in 15 minutes.',
};

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
    // Already signed in: skip the form.
    loader: async () => {
      try {
        await api<Me>('/auth/me');
      } catch {
        return null;
      }
      return redirect('/');
    },
    action: async ({ request }) => {
      const form = await request.formData();
      try {
        await api('/auth/login', {
          method: 'POST',
          body: { email: form.get('email'), password: form.get('password') },
        });
      } catch (error) {
        const message = error instanceof ApiError ? LOGIN_ERRORS[error.status] : undefined;
        if (message) return { error: message };
        throw error;
      }
      return redirect('/');
    },
  },
  {
    path: '/logout',
    action: async () => {
      await api('/auth/logout', { method: 'POST' });
      return redirect('/login');
    },
  },
  {
    // Everything below needs a session. A 401 from any loader or action in
    // here ends up in RouteError, which sends the browser back to /login.
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteError,
    loader: () => api<Me>('/auth/me'),
    children: [
      { index: true, Component: Home, loader: () => api<Content>('/content') },
    ],
  },
]);
