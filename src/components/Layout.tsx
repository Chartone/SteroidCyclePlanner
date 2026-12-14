import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/plot', label: 'Plotter' },
  { to: '/testosterone-conversion-tool', label: 'Testosterone Unit Conversion Tool' },
  { to: '/free-testosterone-calculator', label: 'Free & Bioavailable Testosterone Calculator' },
  { to: '/deficit-calculator', label: 'TDEE Deficit Calculator for Fat Loss' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <nav id="main-nav" className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Primary">
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className="nav-link" onClick={closeMenu}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>
      </div>
    </header>
  );
}

export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="container" id="content">
        {children}
      </main>
    </>
  );
}
