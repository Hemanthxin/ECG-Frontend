import React, { useEffect, useState } from 'react';
import { RefreshCw, UploadCloud, UserRound, LifeBuoy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUser }       from '../context/UserContext';
import { useLanguage }   from '../context/LanguageContext';
import { useResponsive } from '../hooks/useresponsive';

export default function DashboardHome() {
  const { user }     = useUser();
  const { t }        = useLanguage();
  const { isMobile } = useResponsive();
  const firstName    = user?.firstName || user?.name?.split(' ')[0] || 'Doctor';

  const [scanData, setScanData] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const fetchHistory = async () => {
    if (!user?.email) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const res  = await fetch(`https://ecg-backend-60i9.onrender.com/api/scan-history?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load');
      setScanData(data);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, [user?.email]);

  const stats = [
    { label: t('dash_total_scans'),  value: scanData?.total_scans ?? '—' },
    { label: t('dash_avg_leads'), value: scanData?.avg_leads ?? '—' },
    { label: t('dash_avg_duration'), value: scanData?.avg_duration ?? '—' },
    { label: t('dash_last_leads'),   value: scanData?.scans?.[0]?.leads_count ?? '—' },
  ];
  const scans = (scanData?.scans || []).slice(0, 10);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('dash_welcome')}, {firstName}</h1>
          <p className="page-sub">{t('dash_summary')}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={fetchHistory}>
            <RefreshCw size={14} aria-hidden="true" /> {t('dash_refresh')}
          </button>
          <Link to="/upload" className="btn btn-primary">{t('dash_new_scan')}</Link>
        </div>
      </div>

      <div className="stack">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}. <button type="button" className="link-btn" onClick={fetchHistory}>Retry</button>
          </div>
        )}

        <div className="stats">
          {stats.map(({ label, value }) => (
            <div key={label} className="stat">
              {loading
                ? <span className="skeleton" style={{ width: 56, height: 24, margin: '3px 0' }} />
                : <div className="stat-value">{value}</div>}
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        <ul className="feature-grid">
          {[
            { to: '/upload',  icon: UploadCloud, title: t('nav_upload'),  text: t('upload_sub') },
            { to: '/profile', icon: UserRound,   title: t('nav_profile'), text: t('profile_sub') },
            { to: '/support', icon: LifeBuoy,    title: t('nav_support'), text: t('help_sub') },
          ].map(({ to, icon: Icon, title, text }) => (
            <li key={to}>
              <Link to={to} className="panel feature">
                <Icon size={34} strokeWidth={1.2} aria-hidden="true" />
                <strong>{title}</strong>
                <span>{text}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="panel" style={{ overflow: 'hidden' }}>
          <div className="panel-head">
            <h2 className="panel-title">{t('dash_recent')}</h2>
          </div>

          {loading ? (
            <div className="panel-body stack">
              {[1, 2, 3].map(i => <span key={i} className="skeleton" />)}
            </div>
          ) : !scans.length ? (
            <div className="empty">
              <p>{t('dash_no_scans')}</p>
              <Link to="/upload" className="btn">{t('dash_upload_first')}</Link>
            </div>
          ) : isMobile ? (
            <div className="row-list">
              {scans.map(scan => (
                <div key={scan.id} className="row">
                  <div className="row-main">
                    <div className="row-title num">{scan.record_id}</div>
                    <div className="small muted">{scan.created_at}</div>
                    <div className="small secondary">{t('dash_leads')}: {scan.leads_count}, {t('dash_duration')}: {scan.duration}</div>
                  </div>
                  <span className="status small">{t('dash_success')}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    {[t('dash_record_id'), t('dash_date'), t('dash_leads'), t('dash_duration'), t('dash_status')].map(h => <th key={h}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {scans.map(scan => (
                    <tr key={scan.id}>
                      <td style={{ fontWeight: 600 }}>{scan.record_id}</td>
                      <td className="secondary">{scan.created_at}</td>
                      <td>{scan.leads_count}</td>
                      <td className="secondary">{scan.duration}</td>
                      <td><span className="status">{t('dash_success')}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
