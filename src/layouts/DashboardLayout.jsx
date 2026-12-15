import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { LayoutGrid, UploadCloud, Settings, HelpCircle, User, Info, LogOut, Menu, X as CloseIcon } from 'lucide-react';
import { useUser }       from '../context/UserContext';
import { useTheme }      from '../pages/Themecontext';
import { useLanguage }   from '../context/LanguageContext';
import { useResponsive } from '../hooks/useresponsive';

export default function DashboardLayout() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, setUser } = useUser();
  const { theme: T }      = useTheme();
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

  const NavItem = ({ to, icon: Icon, label }) => {
    const active = location.pathname === to;
    return (
      <Link to={to} style={{
        display:'flex', alignItems:'center', gap:12,
        padding:'10px 16px', borderRadius:10,
        fontSize:13, fontWeight: active ? 600 : 500,
        color: active ? T.navActiveTxt : T.navTxt,
        background: active ? T.navActive : 'transparent',
        textDecoration:'none', transition:'all 0.15s',
        minHeight: 44,
      }}
        onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.navHover; }}
        onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
      >
        <Icon size={17} color={active ? T.navActiveTxt : T.textMuted}/> {label}
      </Link>
    );
  };

  const isProfileActive = location.pathname === '/profile';

  /* ── Sidebar content (shared between desktop sidebar and mobile drawer) ── */
  const SidebarInner = () => (
    <>
      <div>
        {/* ── Desktop: Logo at top of sidebar ── */}
        {!isMobileOrTablet && (
          <div style={{
            padding: '12px 14px 18px',
            borderBottom: `1px solid ${T.divider}`,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <img
              src="/cropped-cropped-IIHMR-Logo-03.png"
              alt="IIHMR Logo"
              style={{ height: 44, width: 'auto', objectFit: 'contain', maxWidth: '100%', ...(T.key !== 'light' && { background: '#fff', padding: 6, borderRadius: 8 }) }}
            />
          </div>
        )}

        {/* Profile link */}
        <Link to="/profile" style={{
          display:'flex', alignItems:'center', gap:10,
          padding:'10px 12px', borderRadius:12, marginBottom:16,
          textDecoration:'none',
          background: isProfileActive ? T.navActive : 'transparent',
          border: isProfileActive ? `1px solid ${T.cardBorder}` : '1px solid transparent',
          transition:'all 0.15s',
        }}>
          {profilePic
            ? <img src={profilePic} alt="Profile"
                style={{ width:36, height:36, borderRadius:10, objectFit:'cover', border:`2px solid ${T.accent}`, flexShrink:0 }}/>
            : <div style={{ width:36, height:36, borderRadius:10, background:T.accent, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <span style={{ color:T.accentText, fontWeight:700, fontSize:14 }}>{initials.toUpperCase()}</span>
              </div>
          }
          <div style={{ overflow:'hidden', flex:1 }}>
            <div style={{ fontWeight:700, fontSize:13, color:T.textPrimary, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
              {t('nav_ecg_digitizer')}
            </div>
            <div style={{ fontSize:11, color:T.textMuted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
              {firstName} {lastName}
            </div>
          </div>
          <User size={13} color={isProfileActive ? T.navActiveTxt : T.textMuted}/>
        </Link>

        {/* New Scan button */}
        <Link to="/upload" style={{ display:'block', marginBottom:20 }}>
          <button style={{
            width:'100%', padding:'10px 0', borderRadius:10, border:'none',
            background:T.accent, color:T.accentText,
            fontWeight:700, fontSize:13, cursor:'pointer',
            boxShadow:`0 2px 12px ${T.accent}44`,
          }}>
            {t('nav_new_scan')}
          </button>
        </Link>

        {/* Navigation */}
        <div style={{ marginBottom:8 }}>
          <div style={{ fontSize:10, fontWeight:700, color:T.textMuted, letterSpacing:1.2, textTransform:'uppercase', padding:'0 16px', marginBottom:6 }}>
            Navigation
          </div>
          <NavItem to="/dashboard" icon={LayoutGrid}  label={t('nav_dashboard')}/>
          <NavItem to="/upload"    icon={UploadCloud} label={t('nav_upload')}/>
        </div>
      </div>

      {/* Bottom nav */}
      <div>
        <NavItem to="/settings" icon={Settings}  label={t('nav_settings')}/>
        <NavItem to="/about"    icon={Info}       label={t('nav_about')}/>
        <NavItem to="/support"  icon={HelpCircle} label={t('nav_support')}/>
        <div style={{ height:1, background:T.divider, margin:'8px 0' }}/>
        <button onClick={() => setShowLogout(true)} style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'10px 16px', borderRadius:10, border:'none',
          width:'100%', textAlign:'left', cursor:'pointer',
          fontSize:13, fontWeight:500, color:'#ef4444',
          background:'transparent', transition:'all 0.15s', minHeight:44,
        }}
          onMouseEnter={e => e.currentTarget.style.background='#fef2f2'}
          onMouseLeave={e => e.currentTarget.style.background='transparent'}
        >
          <LogOut size={17} color="#ef4444"/> {t('nav_logout')}
        </button>
      </div>
    </>
  );

  /* ── MOBILE TOP BAR HEIGHT — bigger so logo is clearly visible ── */
  const TOPBAR_HEIGHT = isMobile ? 64 : 68;

  return (
    <div style={{ display:'flex', height:'100vh', background:T.pageBg, overflow:'hidden', position:'relative' }}>

      {/* ── MOBILE: Overlay behind drawer ── */}
      {isMobileOrTablet && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:40, cursor:'pointer' }}
        />
      )}

      {/* ── MOBILE / TABLET: Top header bar ── */}
      {isMobileOrTablet && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0,
          height: TOPBAR_HEIGHT,
          background: T.sidebarBg,
          borderBottom: `1px solid ${T.divider}`,
          zIndex: 45,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 14,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
          {/* Hamburger */}
          <button
            onClick={() => setSidebarOpen(v => !v)}
            style={{
              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
              background: T.cardBg, border: `1px solid ${T.cardBorder}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
            }}
          >
            {sidebarOpen
              ? <CloseIcon size={20} color={T.textPrimary}/>
              : <Menu size={20} color={T.textPrimary}/>
            }
          </button>

          {/* Logo — bigger and properly sized */}
          <img
            src="/cropped-cropped-IIHMR-Logo-03.png"
            alt="IIHMR Logo"
            style={{
              height: isMobile ? 38 : 44,
              width: 'auto',
              objectFit: 'contain',
              maxWidth: 'calc(100vw - 120px)',  // never overflow the screen
              ...(T.key !== 'light' && { background: '#fff', padding: 4, borderRadius: 8 }),
            }}
          />
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 240,
        flexShrink: 0,
        background: T.sidebarBg,
        borderRight: `1px solid ${T.sidebarBorder}`,
        display: 'flex',
        flexDirection: 'column',
        padding: '16px 12px 20px',
        justifyContent: 'space-between',
        overflowY: 'auto',
        ...(isMobileOrTablet ? {
          position: 'fixed',
          top: 0, left: 0,
          height: '100%',
          zIndex: 50,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s ease',
          boxShadow: sidebarOpen ? '4px 0 24px rgba(0,0,0,0.2)' : 'none',
          paddingTop: 20,
        } : {
          position: 'relative',
          height: '100vh',
          paddingTop: 0,
        }),
      }}>
        <SidebarInner/>
      </aside>

      {/* ── MAIN content ── */}
      <main style={{
        flex: 1,
        overflowY: 'auto',
        background: T.pageBg,
        minWidth: 0,
        paddingTop: isMobileOrTablet ? TOPBAR_HEIGHT : 0,
      }}>
        <Outlet/>
      </main>

      {/* ── LOGOUT MODAL ── */}
      {showLogout && (
        <div style={{
          position:'fixed', inset:0, background:T.modalBack,
          display:'flex', alignItems:'center', justifyContent:'center',
          zIndex:100, padding:16,
        }}>
          <div style={{
            background:T.cardBg, border:`1px solid ${T.cardBorder}`,
            borderRadius:20, padding:28, width:'100%', maxWidth:320,
            boxShadow:'0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ width:44, height:44, borderRadius:12, background:'#fef2f2', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
              <LogOut size={20} color="#ef4444"/>
            </div>
            <h3 style={{ fontSize:15, fontWeight:700, color:T.textPrimary, marginBottom:6 }}>{t('logout_title')}</h3>
            <p style={{ fontSize:13, color:T.textMuted, marginBottom:22 }}>{t('logout_msg')}</p>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setShowLogout(false)} style={{ flex:1, padding:'10px 0', borderRadius:12, border:`1px solid ${T.cardBorder}`, background:T.cardBg, color:T.textSecondary, fontWeight:600, fontSize:13, cursor:'pointer' }}>
                {t('logout_cancel')}
              </button>
              <button onClick={handleLogout} style={{ flex:1, padding:'10px 0', borderRadius:12, border:'none', background:'#ef4444', color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer' }}>
                {t('logout_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}