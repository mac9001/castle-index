import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#17191e" stroke="#f59e0b" strokeWidth="1.5" />
              <path
                d="M7 6H29V18.2C29 25.6 24 29.8 18 31.8C12 29.8 7 25.6 7 18.2V6Z"
                fill="#20232a"
                stroke="#f59e0b"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M11 11.5H13.5V14.5H16V11.5H20V14.5H22.5V11.5H25V17.5H23.2V25.5H20V21.5C20 20.4 19.1 19.5 18 19.5C16.9 19.5 16 20.4 16 21.5V25.5H12.8V17.5H11V11.5Z"
                fill="#f3f1ed"
              />
              <path d="M11.6 18C13.2 20 12.8 22.8 13.7 24.7C11.9 24 10.8 21.9 11.6 18Z" fill="#84cc16" />
              <rect x="16.5" y="15.3" width="3" height="2.6" rx="0.6" fill="#f59e0b" />
            </svg>
            <span>Castle Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/castles/">Castles</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Castles &amp; Fortresses Index &middot; Open-data global atlas of historic strongholds &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/castles/">Castles</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
