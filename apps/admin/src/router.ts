import type { Content } from '@labspace/content';
import { createBrowserRouter, redirect } from 'react-router';
import { api, ApiError, type Me } from './api';
import Home from './pages/Home';
import Layout from './pages/Layout';
import Loading from './pages/Loading';
import Login from './pages/Login';
import RouteError from './pages/RouteError';
import ProjectEditor from './pages/ProjectEditor';
import Projects from './pages/Projects';
import SectionEditor from './pages/SectionEditor';
import Sections from './pages/Sections';
import { isSectionName } from './sections';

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
    HydrateFallback: Loading,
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
    // Rendered until the first loaders finish, so no page renders without its data.
    HydrateFallback: Loading,
    ErrorBoundary: RouteError,
    loader: () => api<Me>('/auth/me'),
    // Each child has its own error boundary too, so the header stays on screen.
    children: [
      {
        index: true, Component: Home, ErrorBoundary: RouteError, loader: () => api<Content>('/content'),
      },
      { path: 'sections', Component: Sections, ErrorBoundary: RouteError },
      {
        path: 'sections/:name',
        Component: SectionEditor,
        ErrorBoundary: RouteError,
        loader: async ({ params }) => {
          const name = params.name ?? '';
          // eslint-disable-next-line @typescript-eslint/only-throw-error -- React Router expects a thrown Response for HTTP errors
          if (!isSectionName(name)) throw new Response('Not found', { status: 404 });
          const content = await api<Content>('/content');
          return { name, value: content[name] };
        },
      },
      {
        path: 'projects', Component: Projects, ErrorBoundary: RouteError, loader: () => api<Content>('/content'),
      },
      // A static segment wins over :slug, which is why the form reserves 'new'.
      { path: 'projects/new', Component: ProjectEditor, ErrorBoundary: RouteError },
      {
        path: 'projects/:slug',
        Component: ProjectEditor,
        ErrorBoundary: RouteError,
        loader: async ({ params }) => {
          const { projects } = await api<Content>('/content');
          const project = projects.find(({ slug }) => slug === params.slug);
          // eslint-disable-next-line @typescript-eslint/only-throw-error -- React Router expects a thrown Response for HTTP errors
          if (!project) throw new Response('Not found', { status: 404 });
          return { project };
        },
      },
    ],
  },
]);
