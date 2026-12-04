import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { AnnouncementBar, SiteHeader } from './components/SiteHeader'
import { Footer } from './components/SiteSections'
import { LanguageProvider } from './i18n/LanguageContext'
import './App.css'
import Home from './pages/Home'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import GuestDashboard from './pages/GuestDashboard'
import Rooms from './pages/Rooms'
import Contact from './pages/Contact'
import BookingFlow from './pages/BookingFlow'
import { SITE_MEDIA_DEFAULTS, siteMediaApi } from './services/siteMedia'

export interface AuthUser {
  id: number;
  role: 'admin' | 'super_admin' | 'sub_admin' | 'guest' | string;
  email: string;
  firstName?: string;
  lastName?: string;
  subAdminRole?: string;
}

// Protected Route: Admin Page is accessible to logged-in users with role === 'admin' | 'super_admin' | 'sub_admin'
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  const user: AuthUser | null = (() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  // 1. If not logged in, redirect to login page
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  }

  // 2. If logged in but role is guest, deny access
  const isAdminRole = ['admin', 'super_admin', 'sub_admin'].includes(user.role);
  if (!isAdminRole) {
    return (
      <div className="container" style={{ padding: '60px 20px', maxWidth: '520px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '36px', borderRadius: '12px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: '#ffebee',
            color: '#c62828',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: '26px'
          }}>
            🔒
          </div>
          <h2 style={{ color: '#c62828', margin: '0 0 10px', fontSize: '1.4rem' }}>
            Access Restricted to Administrators
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5, marginBottom: '22px' }}>
            You are currently logged in with a <strong>Guest account ({user.email})</strong>. The Admin Dashboard is confidential and restricted exclusively to hotel administrators.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/rooms" className="btn" style={{ padding: '10px 18px', fontSize: '13.5px' }}>
              Browse Rooms
            </Link>
            <Link to="/login" style={{ 
              padding: '10px 18px', 
              fontSize: '13.5px', 
              borderRadius: '4px',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              fontWeight: 500
            }}>
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

const AppContent: React.FC<{ isDarkMode: boolean; toggleTheme: () => void }> = ({ isDarkMode, toggleTheme }) => {
  const location = useLocation();
  const isAdminView = location.pathname.startsWith('/admin');

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const syncUser = () => {
      try {
        const stored = localStorage.getItem('user');
        setCurrentUser(stored ? JSON.parse(stored) : null);
      } catch {
        setCurrentUser(null);
      }
    };
    window.addEventListener('storage', syncUser);
    window.addEventListener('auth-change', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('auth-change', syncUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    window.dispatchEvent(new Event('auth-change'));
    window.location.href = '/login';
  };

  const isAdmin = ['admin', 'super_admin', 'sub_admin'].includes(currentUser?.role || '');

  // Dedicated full-screen layout for Admin Portal
  if (isAdminView) {
    return (
      <Routes>
        <Route 
          path="/admin/*" 
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } 
        />
      </Routes>
    );
  }

  // Customer facing public website layout
  return (
    <div className="App">
      <AnnouncementBar />
      <SiteHeader
        user={currentUser}
        isAdmin={isAdmin}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/room" element={<Navigate to="/rooms" replace />} />
          <Route path="/book/:roomId" element={<BookingFlow />} />
          <Route path="/book/category/:categoryType" element={<BookingFlow />} />
          <Route path="/guest-dashboard" element={<GuestDashboard />} />
          <Route path="/my-bookings" element={<GuestDashboard />} />
          <Route path="/dashboard" element={<GuestDashboard />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>

      {location.pathname !== '/login' && <Footer />}
    </div>
  );
};

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  });

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const applyWatermark = (settings: Record<string, string>) => {
      const url = (settings.siteWatermarkImage || SITE_MEDIA_DEFAULTS.siteWatermarkImage).trim();
      document.documentElement.style.setProperty('--site-watermark-bg', `url("${url}")`);
    };

    siteMediaApi.getSettings().then(applyWatermark);
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, string>>).detail;
      if (detail) applyWatermark(detail);
    };
    window.addEventListener('site-media-updated', onUpdate);
    return () => window.removeEventListener('site-media-updated', onUpdate);
  }, []);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <LanguageProvider>
      <Router>
        <div className="temple-watermark-bg" aria-hidden="true" />
        <AppContent isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      </Router>
    </LanguageProvider>
  );
}

export default App;
