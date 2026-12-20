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
    href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap',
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
          content="#9AD0F4"
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content="#091320"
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
      <p className="text-sm font-medium text-[var(--accent)] mb-2">
        WeatherBericht
      </p>
      <h1 className="font-display text-3xl font-semibold text-[var(--ink)]">{message}</h1>
      <p className="mt-3 text-sm sm:text-base text-[var(--ink-muted)]">{details}</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
      >
        Return to Dashboard
      </Link>
      {stack && (
        <pre className="mt-6 w-full p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-left text-xs font-sans overflow-x-auto whitespace-pre-wrap">
          <code className="font-sans">{stack}</code>
        </pre>
      )}
    </main>
  );
}
