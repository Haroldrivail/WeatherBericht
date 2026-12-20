import { useLocation } from 'react-router';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const isDashboard = pathname === '/';

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {!isDashboard && <Header />}
      <main id="main-content" className="flex-1 flex flex-col">
        {children}
      </main>
      {!isDashboard && <Footer />}
    </div>
  );
}
