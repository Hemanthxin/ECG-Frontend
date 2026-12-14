import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { LayoutGrid, UploadCloud, Settings, HelpCircle, Info, LogOut, Menu, X as CloseIcon } from 'lucide-react';
import { useUser }       from '../context/UserContext';
import { useLanguage }   from '../context/LanguageContext';
import { useResponsive } from '../hooks/useresponsive';

export default function DashboardLayout() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, setUser } = useUser();
  const { t }             = useLanguage();
  const { isMobile, isTablet } = useResponsive();

  const [showLogout,  setShowLogout]  = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isMobileOrTablet = isMobile || isTablet;

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = (sidebarOpen && isMobileOrTablet) ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen, isMobileOrTablet]);

  if (!user) return <Navigate to="/" replace />;

  const firstName  = user.firstName || (user.name?.split(' ')[0] ?? '');
  const lastName   = user.lastName  || (user.name?.split(' ').slice(1).join(' ') ?? '');
  const initials   = ((firstName[0] ?? '') + (lastName[0] ?? '')) || user.name?.[0] || 'U';
  const profilePic = user.profilePic || localStorage.getItem(`ecg-profile-pic-${user.email}`) || null;

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/', { replace: true });
  };

  const NavItem = ({ to, icon: Icon, label }) => (
    <Link to={to} className="nav-link" aria-current={location.pathname === to ? 'page' : undefined}>
      <Icon size={16} aria-hidden="true" /> {label}
    </Link>
  );

  const logo = (
    <div className="logo-plate">
      <img src="/cropped-cropped-IIHMR-Logo-03.png" alt="IIHMR Bangalore" />
    </div>
  );

  return (
    <div className="shell">
      {isMobileOrTablet && sidebarOpen && (
        <button type="button" className="scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />
      )}

      <header className="topbar">
        <button type="button" className="icon-btn" onClick={() => setSidebarOpen(v => !v)}
          aria-label={sidebarOpen ? 'Close menu' : 'Open menu'} aria-expanded={sidebarOpen}>
          {sidebarOpen ? <CloseIcon size={20} /> : <Menu size={20} />}
        </button>
        {logo}
      </header>

      <aside className={sidebarOpen ? 'sidebar open' : 'sidebar'}>
        <div className="stack">
          {!isMobileOrTablet && logo}

          <Link to="/profile" className="nav-link" style={{ minHeight: 48 }}
            aria-current={location.pathname === '/profile' ? 'page' : undefined}>
            {profilePic
              ? <img src={profilePic} alt="" className="avatar" />
              : <span className="avatar" aria-hidden="true">{initials.toUpperCase()}</span>}
            <span style={{ minWidth: 0 }}>
              <span className="truncate" style={{ display: 'block' }}>{firstName} {lastName}</span>
              <span className="truncate small muted" style={{ display: 'block', fontWeight: 400 }}>{t('nav_ecg_digitizer')}</span>
            </span>
          </Link>

          <Link to="/upload" className="btn btn-primary btn-block">{t('nav_new_scan')}</Link>

          <nav className="nav" aria-label="Main">
            <NavItem to="/dashboard" icon={LayoutGrid}  label={t('nav_dashboard')} />
            <NavItem to="/upload"    icon={UploadCloud} label={t('nav_upload')} />
          </nav>
        </div>

        <nav className="nav" aria-label="Account and help">
          <NavItem to="/settings" icon={Settings}   label={t('nav_settings')} />
          <NavItem to="/about"    icon={Info}       label={t('nav_about')} />
          <NavItem to="/support"  icon={HelpCircle} label={t('nav_support')} />
          <button type="button" className="nav-link" onClick={() => setShowLogout(true)}>
            <LogOut size={16} aria-hidden="true" /> {t('nav_logout')}
          </button>
        </nav>
      </aside>

      <main className="main">
        <Outlet />
      </main>

      {showLogout && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 360 }} role="dialog" aria-modal="true" aria-labelledby="logout-title">
            <div className="modal-body">
              <h2 id="logout-title" className="panel-title">{t('logout_title')}</h2>
              <p className="muted" style={{ marginTop: 4 }}>{t('logout_msg')}</p>
              <div className="modal-foot">
                <button type="button" className="btn" onClick={() => setShowLogout(false)}>{t('logout_cancel')}</button>
                <button type="button" className="btn btn-danger" onClick={handleLogout}>{t('logout_confirm')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
