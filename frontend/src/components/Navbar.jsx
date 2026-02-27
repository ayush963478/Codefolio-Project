import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { username } = useParams();

  const isAuthed = Boolean(window.localStorage.getItem('codefolio_token'));

  const handleLogout = () => {
    window.localStorage.removeItem('codefolio_token');
    window.localStorage.removeItem('codefolio_username');
    navigate('/');
  };

  const currentUsername =
    window.localStorage.getItem('codefolio_username') || username;

  const onDashboard = location.pathname.startsWith('/dashboard');

  return (
    <header className="navbar-root">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">⌘</span>
          <span className="brand-text">
            Code<span>Folio</span>
          </span>
        </Link>

        <div className="navbar-right">
          {currentUsername && (
            <Link className="pill" to={`/${currentUsername}`}>
              <span>View my link</span>
            </Link>
          )}

          {isAuthed ? (
            <>
              {!onDashboard && (
                <Link to="/dashboard" className="secondary-btn">
                  Open dashboard
                </Link>
              )}
              <button type="button" className="ghost-btn" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="ghost-btn">
                Log in
              </Link>
              <Link to="/register" className="primary-btn">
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

