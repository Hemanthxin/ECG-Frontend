import React, { useState } from 'react';
import { Check, X, ChevronRight } from 'lucide-react';
import { useTheme, THEMES } from '../pages/Themecontext';
import { useLanguage }      from '../context/LanguageContext';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-md" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h2 className="panel-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ModalFooter({ onClose, onSave, saved }) {
  return (
    <div className="modal-foot">
      <button type="button" className="btn" onClick={onClose}>Cancel</button>
      <button type="button" className="btn btn-primary" onClick={onSave}>
        {saved ? <><Check size={14} /> Saved</> : 'Save changes'}
      </button>
    </div>
  );
}

function ToggleRow({ label, sub, on, onToggle }) {
  return (
    <div className="row" style={{ flexWrap: 'nowrap', padding: '12px 0' }}>
      <div className="row-main">
        <div className="row-title">{label}</div>
        <div className="small muted">{sub}</div>
      </div>
      <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} onClick={onToggle} />
    </div>
  );
}

function NotificationsModal({ onClose }) {
  const [s, setS] = useState({ emailAlerts:true, scanComplete:true, weeklyReport:false, systemUpdates:true });
  const [saved, setSaved] = useState(false);
  const items = [
    {key:'emailAlerts', label:'Email alerts', sub:'Receive alerts via email for important events'},
    {key:'scanComplete', label:'Scan complete', sub:'Notify when ECG analysis finishes'},
    {key:'weeklyReport', label:'Weekly report', sub:'Receive a weekly summary of your scans'},
    {key:'systemUpdates', label:'System updates', sub:'Get notified about new features and updates'},
  ];
  return (
    <Modal title="Notifications" onClose={onClose}>
      <div className="row-list">
        {items.map(item => <ToggleRow key={item.key} label={item.label} sub={item.sub} on={s[item.key]} onToggle={()=>setS(p=>({...p,[item.key]:!p[item.key]}))}/>)}
      </div>
      <ModalFooter onClose={onClose} onSave={()=>{setSaved(true);setTimeout(()=>{setSaved(false);onClose();},1200);}} saved={saved}/>
    </Modal>
  );
}

function PrivacyModal({ onClose }) {
  const [s, setS] = useState({ dataCollection:true, analytics:false, shareData:false });
  const [saved, setSaved] = useState(false);
  const items = [
    {key:'dataCollection', label:'Data collection', sub:'Allow collection of anonymized usage data'},
    {key:'analytics', label:'Analytics', sub:'Help us understand how you use the ECG analyzer'},
    {key:'shareData', label:'Share with researchers', sub:'Allow de-identified scan data for research'},
  ];
  return (
    <Modal title="Privacy & data" onClose={onClose}>
      <p className="alert alert-info" style={{ marginBottom: 8 }}>Your ECG images are processed in memory only and never stored after analysis.</p>
      <div className="row-list">
        {items.map(item => <ToggleRow key={item.key} label={item.label} sub={item.sub} on={s[item.key]} onToggle={()=>setS(p=>({...p,[item.key]:!p[item.key]}))}/>)}
      </div>
      <ModalFooter onClose={onClose} onSave={()=>{setSaved(true);setTimeout(()=>{setSaved(false);onClose();},1200);}} saved={saved}/>
    </Modal>
  );
}

function DevicesModal({ onClose }) {
  const [devices] = useState([
    {id:1, name:'Chrome on Windows', location:'Hyderabad, IN', lastSeen:'Just now', current:true},
    {id:2, name:'Safari on iPhone',  location:'Bangalore, IN', lastSeen:'2 hours ago', current:false},
    {id:3, name:'Firefox on Mac',    location:'Mumbai, IN',    lastSeen:'3 days ago',  current:false},
  ]);
  const [removed, setRemoved] = useState([]);
  return (
    <Modal title="Connected devices" onClose={onClose}>
      <p className="muted" style={{ marginBottom: 8 }}>Devices that recently accessed your account.</p>
      <div className="row-list">
        {devices.filter(d=>!removed.includes(d.id)).map(device=>(
          <div key={device.id} className="row" style={{ padding: '12px 0' }}>
            <div className="row-main">
              <div className="row-title">{device.name}{device.current && <span className="small muted"> (this device)</span>}</div>
              <div className="small muted">{device.location}, {device.lastSeen}</div>
            </div>
            {!device.current && <button type="button" className="btn btn-danger-quiet" onClick={()=>setRemoved(r=>[...r,device.id])}>Remove</button>}
          </div>
        ))}
      </div>
      <div className="modal-foot">
        <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

function ApiModal({ onClose }) {
  const [token] = useState('sk-ecg-'+Math.random().toString(36).slice(2,18).toUpperCase());
  const [copied, setCopied] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const copy = () => { navigator.clipboard.writeText(token).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}); };
  return (
    <Modal title="API access" onClose={onClose}>
      <p className="muted" style={{ marginBottom: 16 }}>Use this key to access the ECG Digitizer API. Keep it secret.</p>
      <div className="form">
        <div className="field">
          <span className="label">Your API key</span>
          <div className="input truncate">{showToken ? token : '•'.repeat(token.length)}</div>
          <div className="actions">
            <button type="button" className="btn" onClick={()=>setShowToken(!showToken)}>{showToken ? 'Hide key' : 'Show key'}</button>
            <button type="button" className="btn btn-primary" onClick={copy}>{copied ? 'Copied' : 'Copy key'}</button>
          </div>
        </div>
        <p className="alert alert-warn">Never share your API key publicly.</p>
        <div className="field">
          <span className="label">API endpoint</span>
          <div className="input" style={{ overflowWrap: 'anywhere' }}>http://127.0.0.1:8001/api/upload-ecg</div>
        </div>
      </div>
    </Modal>
  );
}

export default function Settings() {
  const { theme, applyTheme }       = useTheme();
  const { language, changeLanguage, t } = useLanguage();

  const [pendingLang, setPendingLang] = useState(language);
  const [saved,  setSaved]  = useState(false);
  const [modal,  setModal]  = useState(null);

  const LANGUAGES = ['English','Hindi','Telugu','Tamil','Kannada'];

  const handleSave = () => { changeLanguage(pendingLang); setSaved(true); setTimeout(()=>setSaved(false),2500); };

  const accountItems = [
    {key:'notifications', label:'Notifications',     sub:'Email alerts, scan notifications',      modal:'notifications'},
    {key:'privacy',       label:'Privacy & data',    sub:'Data collection and sharing settings',  modal:'privacy'},
    {key:'devices',       label:'Connected devices', sub:'Manage sessions and logged-in devices', modal:'devices'},
    {key:'api',           label:'API access',        sub:'View and manage your API key',          modal:'api'},
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('settings_title')}</h1>
          <p className="page-sub">{t('settings_sub')}</p>
        </div>
      </div>

      <div className="cols cols-main-side">
        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{t('settings_appear')}</h2>
                <p className="small muted">{t('settings_appear_sub')}</p>
              </div>
            </div>
            <div className="panel-body auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              {Object.keys(THEMES).map(key => {
                const th = THEMES[key]; const isActive = theme.key === key;
                return (
                  <button type="button" key={key} className="panel lead-card" aria-pressed={isActive} onClick={()=>applyTheme(key)}>
                    <span aria-hidden="true" style={{ display:'flex', gap:6, height:56, padding:8, marginBottom:10, borderRadius:6, background:th.pageBg, border:`1px solid ${th.cardBorder}` }}>
                      <span style={{ width:20, borderRadius:3, background:th.sidebarBg, border:`1px solid ${th.cardBorder}` }}/>
                      <span style={{ flex:1 }}>
                        <span style={{ display:'block', height:7, width:'60%', borderRadius:3, background:th.accent }}/>
                        <span style={{ display:'block', height:5, width:'85%', marginTop:7, borderRadius:3, background:th.cardBorder }}/>
                      </span>
                    </span>
                    <span style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontWeight:600 }}>
                      {t(`theme_${key}`)}{isActive && <Check size={14} />}
                    </span>
                    <span className="small muted" style={{ display:'block' }}>{t(`theme_${key}_desc`)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{t('settings_lang')}</h2>
                <p className="small muted">{t('settings_lang_sub')}</p>
              </div>
            </div>
            <div className="panel-body form">
              <div className="field" style={{ maxWidth: 320 }}>
                <label className="label" htmlFor="language">{t('settings_language')}</label>
                <select id="language" className="input" value={pendingLang} onChange={e=>setPendingLang(e.target.value)}>
                  {LANGUAGES.map(lang=><option key={lang} value={lang}>{lang}</option>)}
                </select>
                {pendingLang !== language && <p className="hint">Save changes to apply {pendingLang} across the app.</p>}
              </div>
              <div>
                <button type="button" className="btn btn-primary" onClick={handleSave}>
                  {saved ? <><Check size={14}/> {t('settings_saved')}</> : t('settings_save')}
                </button>
              </div>
            </div>
          </section>
        </div>

        <section className="panel" style={{ overflow: 'hidden' }}>
          <div className="panel-head">
            <h2 className="panel-title">{t('settings_acct')}</h2>
          </div>
          <div className="row-list">
            {accountItems.map(item => (
              <button type="button" key={item.key} className="row row-button" onClick={()=>setModal(item.modal)}>
                <span className="row-main">
                  <span className="row-title" style={{ display:'block' }}>{item.label}</span>
                  <span className="small muted">{item.sub}</span>
                </span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      </div>

      {modal==='notifications' && <NotificationsModal onClose={()=>setModal(null)}/>}
      {modal==='privacy'       && <PrivacyModal       onClose={()=>setModal(null)}/>}
      {modal==='devices'       && <DevicesModal       onClose={()=>setModal(null)}/>}
      {modal==='api'           && <ApiModal           onClose={()=>setModal(null)}/>}
    </div>
  );
}
