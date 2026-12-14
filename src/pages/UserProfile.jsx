import React, { useState, useRef, useEffect } from 'react';
import { useUser }       from '../context/UserContext';
import { useLanguage }   from '../context/LanguageContext';
import { useNavigate }   from 'react-router-dom';
import { X, Eye, EyeOff } from 'lucide-react';

const API = 'https://ecg-backend-60i9.onrender.com';

function ChangePasswordModal({ email, onClose, t }) {
  const [current,setCurrent]=useState(''); const [next,setNext]=useState(''); const [confirm,setConfirm]=useState('');
  const [showC,setShowC]=useState(false); const [showN,setShowN]=useState(false);
  const [loading,setLoading]=useState(false); const [error,setError]=useState(''); const [success,setSuccess]=useState(false);

  const handleSubmit=async(e)=>{
    e.preventDefault(); setError('');
    if(next!==confirm){setError("New passwords don't match.");return;}
    if(next.length<6){setError("Password must be at least 6 characters.");return;}
    setLoading(true);
    try{
      const lr=await fetch(`${API}/api/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:current})});
      if(!lr.ok){setError('Current password is incorrect.');setLoading(false);return;}
      await fetch(`${API}/api/change-password`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,new_password:next})});
      setSuccess(true); setTimeout(()=>{setSuccess(false);onClose();},1800);
    }catch{setError('Server connection failed.');}
    setLoading(false);
  };

  return(
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pwd-title">
        <div className="modal-head">
          <div>
            <h2 id="pwd-title" className="panel-title">{t('profile_chg_pwd')}</h2>
            <p className="small muted">{t('profile_chg_sub')}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16}/></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body form">
          {error&&<div className="alert alert-error" role="alert">{error}</div>}
          {success&&<div className="alert alert-success" role="status">Password updated.</div>}
          {[{id:'pwd-current',label:'Current password',val:current,set:setCurrent,show:showC,setShow:setShowC},{id:'pwd-new',label:'New password',val:next,set:setNext,show:showN,setShow:setShowN}].map(({id,label,val,set,show,setShow})=>(
            <div key={id} className="field">
              <label className="label" htmlFor={id}>{label}</label>
              <div className="input-wrap">
                <input id={id} className="input" type={show?'text':'password'} value={val} onChange={e=>set(e.target.value)} required/>
                <button type="button" className="icon-btn" onClick={()=>setShow(!show)} aria-label={show?`Hide ${label.toLowerCase()}`:`Show ${label.toLowerCase()}`}>
                  {show?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
              {id==='pwd-new'&&val&&<div aria-hidden="true" style={{display:'flex',gap:4}}>{[1,2,3,4].map(i=><span key={i} style={{height:3,flex:1,borderRadius:2,background:val.length>=i*3?(i<=2?'var(--c-danger)':i===3?'var(--c-warn)':'var(--c-success)'):'var(--c-divider)'}}/>)}</div>}
            </div>
          ))}
          <div className="field">
            <label className="label" htmlFor="pwd-confirm">Confirm new password</label>
            <input id="pwd-confirm" className="input" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} required aria-invalid={!!confirm&&confirm!==next}/>
          </div>
          <div className="modal-foot" style={{marginTop:4}}>
            <button type="button" className="btn" onClick={onClose}>{t('profile_cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading?<><span className="spinner"/> Updating…</>:t('profile_update')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteAccountModal({ email, onClose, onConfirm, t }) {
  const [inputEmail,setInputEmail]=useState(''); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
  const matches=inputEmail.trim().toLowerCase()===email?.toLowerCase();

  const handleDelete=async()=>{
    if(!matches){setError('Email does not match.');return;}
    setLoading(true);
    try{await fetch(`${API}/api/delete-account`,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});onConfirm();}
    catch{setError('Server error.');setLoading(false);}
  };

  return(
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="del-title">
        <div className="modal-head">
          <div>
            <h2 id="del-title" className="panel-title">{t('profile_del_acct')}</h2>
            <p className="small muted">Cannot be undone</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16}/></button>
        </div>
        <div className="modal-body form">
          <p className="alert alert-error">This permanently deletes your account, profile and all ECG scan history.</p>
          {error&&<div className="alert alert-error" role="alert">{error}</div>}
          <div className="field">
            <label className="label" htmlFor="del-email">Type <strong>{email}</strong> to confirm</label>
            <input id="del-email" className="input" type="email" value={inputEmail} onChange={e=>{setInputEmail(e.target.value);setError('');}} aria-invalid={!!inputEmail&&!matches}/>
          </div>
          <div className="modal-foot" style={{marginTop:4}}>
            <button type="button" className="btn" onClick={onClose}>{t('profile_cancel')}</button>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={!matches||loading}>
              {loading?<><span className="spinner"/> Deleting…</>:t('profile_delete')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, setUser }  = useUser();
  const { t }              = useLanguage();
    const navigate           = useNavigate();
  const picInputRef        = useRef(null);

  const [editing,setEditing]=useState(false); const [saved,setSaved]=useState(false); const [error,setError]=useState('');
  const [showPwd,setShowPwd]=useState(false); const [showDel,setShowDel]=useState(false);
  const picKey=`ecg-profile-pic-${user?.email}`;
  const [profilePic,setProfilePic]=useState(()=>{try{return localStorage.getItem(picKey)||null;}catch{return null;}});
  const [stats,setStats]=useState({total_scans:'—',avg_leads:'—'});
  const [statsLoading,setStatsLoading]=useState(true);

  useEffect(()=>{
    if(!user?.email)return;
    fetch(`${API}/api/scan-history?email=${encodeURIComponent(user.email)}`)
      .then(r=>r.json()).then(data=>setStats({total_scans:data.total_scans??0,avg_leads:data.avg_leads??'—'}))
      .catch(()=>{}).finally(()=>setStatsLoading(false));
  },[user?.email]);

  const [form,setForm]=useState({full_name:user?.name||'',age:user?.age||'',gender:user?.gender||'',phone:user?.phone||''});
  const handleChange=e=>setForm({...form,[e.target.name]:e.target.value});

  const handleSave=async()=>{
    setError('');
    try{
      const res=await fetch(`${API}/api/update-profile`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user.email,...form,age:parseInt(form.age)})});
      const data=await res.json();
      if(!res.ok)throw new Error(data.detail||'Update failed');
      const parts=form.full_name.trim().split(' ');
      const updated={...user,name:form.full_name,firstName:parts[0]||'',lastName:parts.slice(1).join(' ')||'',age:form.age,gender:form.gender,phone:form.phone,is_profile_complete:true};
      setUser(updated);localStorage.setItem('user',JSON.stringify(updated));
      setEditing(false);setSaved(true);setTimeout(()=>setSaved(false),2500);
    }catch(err){setError(err.message);}
  };

  const handlePicChange=e=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{const d=ev.target.result;setProfilePic(d);try{localStorage.setItem(picKey,d);}catch{}const u={...user,profilePic:d};setUser(u);localStorage.setItem('user',JSON.stringify(u));};
    reader.readAsDataURL(file);
  };

  const handleRemovePic=()=>{setProfilePic(null);try{localStorage.removeItem(picKey);}catch{}const u={...user,profilePic:null};setUser(u);localStorage.setItem('user',JSON.stringify(u));};
  const handleDeleted=()=>{setUser(null);localStorage.removeItem('user');localStorage.removeItem('token');try{localStorage.removeItem(picKey);}catch{}navigate('/',{replace:true});};

  const initials=((user?.firstName?.[0]||'')+(user?.lastName?.[0]||''))||user?.name?.[0]||'U';
  const fields = [
    { name:'full_name', label:t('profile_fullname'), type:'text',   shown:user?.name },
    { name:'email',     label:t('profile_email'),    type:'email',  shown:user?.email, readOnly:true },
    { name:'age',       label:t('profile_age'),      type:'number', shown:user?.age ? `${user.age} years` : '' },
    { name:'gender',    label:t('profile_gender'),   type:'select', shown:user?.gender },
    { name:'phone',     label:t('profile_phone'),    type:'tel',    shown:user?.phone, wide:true },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('profile_title')}</h1>
          <p className="page-sub">{t('profile_sub')}</p>
        </div>
      </div>

      <div className="cols cols-side-main">
        <section className="panel">
          <div className="profile-band" aria-hidden="true" />
          <div className="panel-body stack" style={{ alignItems: 'center', textAlign: 'center' }}>
            {profilePic
              ? <img src={profilePic} alt="Profile" className="avatar avatar-lg"/>
              : <span className="avatar avatar-lg" aria-hidden="true">{initials.toUpperCase()}</span>}
            <div style={{ maxWidth: '100%' }}>
              <h2 className="panel-title">{user?.name || 'User'}</h2>
              <p className="muted" style={{ overflowWrap: 'anywhere' }}>{user?.email}</p>
              {user?.is_profile_complete && <p className="status small" style={{ marginTop: 6 }}>{t('profile_complete')}</p>}
            </div>
            <div className="actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn" onClick={() => picInputRef.current?.click()}>
                {profilePic ? t('profile_change_photo') : t('profile_upload_photo')}
              </button>
              {profilePic && <button type="button" className="btn btn-danger-quiet" onClick={handleRemovePic}>{t('profile_remove')}</button>}
              <input ref={picInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePicChange}/>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid var(--c-divider)' }}>
            {[
              { label: t('profile_total'), value: stats.total_scans },
              { label: t('dash_avg_leads'), value: stats.avg_leads },
            ].map((s, i) => (
              <div key={s.label} style={{ padding: '14px 20px', textAlign: 'center', borderLeft: i ? '1px solid var(--c-divider)' : 0 }}>
                {statsLoading
                  ? <span className="skeleton" style={{ width: 40, height: 24, margin: '3px auto' }}/>
                  : <div className="stat-value">{s.value}</div>}
                <div className="small muted">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{t('profile_info')}</h2>
                <p className="small muted">{t('profile_info_sub')}</p>
              </div>
              {!editing
                ? <button type="button" className="btn" onClick={() => setEditing(true)}>{t('profile_edit')}</button>
                : <div className="actions">
                    <button type="button" className="btn" onClick={() => { setEditing(false); setError(''); }}>{t('profile_cancel')}</button>
                    <button type="button" className="btn btn-primary" onClick={handleSave}>{t('profile_save')}</button>
                  </div>}
            </div>
            <div className="panel-body form">
              {saved && <div className="alert alert-success" role="status">{t('profile_updated')}</div>}
              {error && <div className="alert alert-error" role="alert">{error}</div>}
              <div className="form-grid">
                {fields.map(({ name, label, type, shown, readOnly, wide }) => (
                  <div key={name} className={wide ? 'field field-wide' : 'field'}>
                    {editing && !readOnly ? (
                      <>
                        <label className="label" htmlFor={`pf-${name}`}>{label}</label>
                        {type === 'select'
                          ? <select id={`pf-${name}`} className="input" name={name} value={form[name]} onChange={handleChange}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select>
                          : <input id={`pf-${name}`} className="input" name={name} type={type} value={form[name]} onChange={handleChange}/>}
                      </>
                    ) : (
                      <>
                        <span className="small muted">{label}{readOnly && ` (${t('profile_readonly')})`}</span>
                        <span className="value">{shown || '—'}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head"><h2 className="panel-title">{t('profile_account')}</h2></div>
            <div className="row-list">
              <div className="row">
                <div className="row-main">
                  <div className="row-title">{t('profile_chg_pwd')}</div>
                  <div className="small muted">{t('profile_chg_sub')}</div>
                </div>
                <button type="button" className="btn" onClick={() => setShowPwd(true)}>{t('profile_chg_pwd')}</button>
              </div>
              <div className="row">
                <div className="row-main">
                  <div className="row-title">{t('profile_del_acct')}</div>
                  <div className="small muted">{t('profile_del_sub')}</div>
                </div>
                <button type="button" className="btn btn-danger-quiet" onClick={() => setShowDel(true)}>{t('profile_delete')}</button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {showPwd && <ChangePasswordModal email={user?.email} onClose={() => setShowPwd(false)} t={t}/>}
      {showDel && <DeleteAccountModal  email={user?.email} onClose={() => setShowDel(false)} onConfirm={handleDeleted} t={t}/>}
    </div>
  );
}
