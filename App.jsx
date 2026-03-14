import { useState } from 'react';
import { HashRouter as BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthForms from './components/AuthForms';
import HomePage from './pages/HomePage';
import CarsPage from './pages/CarsPage';
import BookingsPage from './pages/BookingsPage';
import AboutPage from './pages/AboutPage';

function Header({ onAuthOpen }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header>
      <div className="nav-inner">
        <div className="logo" onClick={() => navigate('/')}>
          Drive<span>X</span>
        </div>
        <nav>
          <ul>
            {[
              { to: '/', label: 'Головна' },
              { to: '/cars', label: 'Автомобілі' },
              { to: '/bookings', label: 'Бронювання' },
              { to: '/about', label: 'Про нас' },
            ].map(link => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => isActive ? 'active' : ''}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: '#999' }}>
                👤 {user.displayName || user.email.split('@')[0]}
              </span>
              <button
                onClick={logout}
                style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #333', color: '#999', background: 'none', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'inherit' }}
              >
                Вийти
              </button>
            </div>
          ) : (
            <button className="btn btn-primary" style={{ padding: '0.5rem 1.2rem' }} onClick={onAuthOpen}>
              Увійти
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function AppInner() {
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();

  return (
    <div>
      <Header onAuthOpen={() => setShowAuth(true)} />

      <Routes>
        <Route path="/" element={<HomePage onNavigate={(p) => navigate('/' + (p === 'home' ? '' : p))} onAuthRequired={() => setShowAuth(true)} />} />
        <Route path="/cars" element={<CarsPage onAuthRequired={() => setShowAuth(true)} />} />
        <Route path="/bookings" element={<BookingsPage onNavigate={(p) => navigate('/' + (p === 'home' ? '' : p))} onAuthRequired={() => setShowAuth(true)} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<HomePage onNavigate={(p) => navigate('/' + (p === 'home' ? '' : p))} onAuthRequired={() => setShowAuth(true)} />} />
      </Routes>

      <footer>
        <div className="footer-inner">
          <div className="footer-logo">Drive<span>X</span></div>
          <div className="footer-contacts">
            <div className="footer-contact"><strong>Телефон</strong>+380 44 123-45-67</div>
            <div className="footer-contact"><strong>Email</strong>info@drivex.ua</div>
            <div className="footer-contact"><strong>Адреса</strong>вул. Хрещатик, 1, Київ</div>
          </div>
          <div className="footer-copy">© 2025 DriveX — Платформа для оренди автомобілів</div>
        </div>
      </footer>

      {showAuth && <AuthForms onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </AuthProvider>
  );
}
