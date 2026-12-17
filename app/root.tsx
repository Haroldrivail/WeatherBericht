import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import type { Route } from './+types/root';
import { Layout as AppLayout } from './Layouts/Layout';
import './app.css';

export const links: Route.LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Fira+Sans:wght@400;500;600;700&display=swap',
  },
];

const colorSchemeScript = `(function(){try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]')?.setAttribute("content",s);}}catch(e){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content="#F2F7FB"
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content="#0B131E"
        />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = 'Weather Station Unavailable';
  let details = 'An unexpected application error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? '404 — Page Not Found' : `Error ${error.status}`;
    details =
      error.status === 404
        ? 'The requested WeatherBericht page could not be found.'
        : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-16 text-center">
      <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] mb-2">
        WeatherBericht
      </p>
      <h1 className="text-3xl font-bold text-[var(--ink)]">{message}</h1>
      <p className="mt-3 text-sm sm:text-base text-[var(--ink-muted)]">{details}</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
      >
        Return to Dashboard
      </Link>
      {stack && (
        <pre className="mt-6 w-full p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-left text-xs overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
