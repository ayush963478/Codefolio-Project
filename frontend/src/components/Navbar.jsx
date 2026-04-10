import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

function Navbar({ theme, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { username } = useParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthed = Boolean(window.localStorage.getItem('codefolio_token'));

  const handleLogout = () => {
    window.localStorage.removeItem('codefolio_token');
    window.localStorage.removeItem('codefolio_username');
    navigate('/');
  };

  const currentUsername =
    window.localStorage.getItem('codefolio_username') || username;

  const onDashboard = location.pathname.startsWith('/dashboard');

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar-root">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="brand" onClick={closeMobile}>
            <span className="brand-mark">⌘</span>
            <span className="brand-text">
              Code<span>Folio</span>
            </span>
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>

        <div className={`navbar-right${mobileOpen ? ' open' : ''}`}>
          {currentUsername && (
            <Link className="pill" to={`/${currentUsername}`} onClick={closeMobile}>
              <span>🔗</span>
              <span>My portfolio</span>
            </Link>
          )}

          {isAuthed ? (
            <>
              {!onDashboard && (
                <Link to="/dashboard" className="secondary-btn" onClick={closeMobile}>
                  Dashboard
                </Link>
              )}
              <button type="button" className="ghost-btn" onClick={() => { handleLogout(); closeMobile(); }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="ghost-btn" onClick={closeMobile}>
                Log in
              </Link>
              <Link to="/register" className="primary-btn" onClick={closeMobile}>
                Create portfolio
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
