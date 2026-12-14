import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ChevronRight, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const faqs = [
  { q:'What image formats are supported for ECG upload?', a:'PNG, JPG, JPEG, and BMP are all supported. For best results, use a high-resolution scan (≥300 DPI) with good contrast and no glare.' },
  { q:'How long does the AI processing take?', a:'Typically 15–60 seconds depending on image quality and server load. The nnUNet segmentation model requires GPU processing time for accurate waveform extraction.' },
  { q:'What does "Left Calibration" vs "Right Calibration" mean?', a:'This refers to which side contains the calibration pulse (1 mV square wave). The AI auto-detects this using YOLO, routing to the appropriate pipeline.' },
  { q:'Why do some leads show a flat line?', a:'This can happen if the lead region was not clearly visible, had excessive noise, or crop coordinates did not align. Try uploading a higher-quality, well-lit scan.' },
  { q:'How is the SNR score calculated?', a:'SNR is computed by comparing the extracted signal against a simulated ground truth. Scores above 20 dB indicate excellent quality; 21+ dB is exceptional.' },
  { q:'Can I export the digitized signals?', a:'Yes — the backend auto-exports CSV files. Download links can be surfaced in the UI on request.' },
  { q:'Is my patient data secure?', a:'All uploads are processed in memory and not persisted. The system does not store ECG images after analysis is complete.' },
  { q:'How do I interpret the Dice score?', a:'The Dice score measures segmentation accuracy. A score of 0.95+ is excellent.' },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="row row-button" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <span className="row-main row-title">{q}</span>
        {open ? <ChevronUp size={16} aria-hidden="true"/> : <ChevronDown size={16} aria-hidden="true"/>}
      </button>
      {open && <p className="secondary" style={{ padding:'0 20px 16px', maxWidth:'70ch' }}>{a}</p>}
    </div>
  );
}

export default function HelpSupport() {
  const { t }        = useLanguage();
  
  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent,    setSent]    = useState(false);
  const [search,  setSearch]  = useState('');

  const filtered = faqs.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()));

  const handleSend = (e) => {
    e.preventDefault();
    const adminEmail = "admire@ihmr.ai";
    const mailSubject = subject ? `Support Request: ${subject}` : "Support Request";
    const mailBody = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    window.location.href = `mailto:${adminEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
    setSent(true);
    setName(''); setEmail(''); setSubject(''); setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  const contacts = [
    { label: t('help_docs'),       sub: t('help_docs_sub'), action: () => window.open('/documentation.pdf', '_blank') },
    { label: t('help_chat'),       sub: t('help_chat_sub'), action: () => window.open('https://wa.me/918884774504', '_blank') },
    { label: t('help_email'), sub: 'admire@ihmr.ai',   action: () => window.location.href = 'mailto:admire@ihmr.ai' },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('help_title')}</h1>
          <p className="page-sub">{t('help_sub')}</p>
        </div>
      </div>

      <div className="cols cols-main-side">
        <section className="panel" style={{ overflow:'hidden' }}>
          <div className="panel-head">
            <h2 className="panel-title">{t('help_faq')}</h2>
            <div className="input-wrap" style={{ flex:'1 1 220px', maxWidth:320 }}>
              <Search size={14} className="lead-icon" aria-hidden="true"/>
              <input className="input" type="search" aria-label={t('help_search')} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('help_search')}/>
            </div>
          </div>
          <div className="row-list">
            {filtered.length>0
              ? filtered.map(f=><FAQItem key={f.q} q={f.q} a={f.a}/>)
              : <p className="empty">No results for "{search}"</p>}
          </div>
        </section>

        <div className="stack">
          <section className="panel row-list" style={{ overflow:'hidden' }}>
            {contacts.map(({ label, sub, action }) => (
              <button type="button" key={label} className="row row-button" onClick={action}>
                <span className="row-main">
                  <span className="row-title" style={{ display:'block' }}>{label}</span>
                  <span className="small muted">{sub}</span>
                </span>
                <ChevronRight size={16} aria-hidden="true"/>
              </button>
            ))}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{t('help_contact')}</h2>
                <p className="small muted">{t('help_contact_sub')}</p>
              </div>
            </div>
            <form onSubmit={handleSend} className="panel-body form">
              {sent && <div className="alert alert-success" role="status">{t('help_sent')}</div>}
              <div className="field">
                <label className="label" htmlFor="help-name">{t('help_name')}</label>
                <input id="help-name" className="input" value={name} onChange={e=>setName(e.target.value)} required/>
              </div>
              <div className="field">
                <label className="label" htmlFor="help-email">{t('help_email_lbl')}</label>
                <input id="help-email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
              </div>
              <div className="field">
                <label className="label" htmlFor="help-subject">{t('help_subject')}</label>
                <select id="help-subject" className="input" value={subject} onChange={e=>setSubject(e.target.value)}>
                  <option value="">Select a topic</option>
                  {['Upload / processing issue','Signal quality problem','Account / login help','Feature request','Other'].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="help-message">{t('help_message')}</label>
                <textarea id="help-message" className="input" value={message} onChange={e=>setMessage(e.target.value)} required rows={4}/>
              </div>
              <button type="submit" className="btn btn-primary">{t('help_send')}</button>
            </form>
          </section>

          <section className="panel panel-body">
            <h2 className="panel-title" style={{ marginBottom:6 }}>Other ways to reach us</h2>
            <p className="small secondary" style={{ overflowWrap:'anywhere' }}>admire.digihealth@iihmrbangalore.edu.in</p>
            <p className="small secondary">+91 80 2345 6789</p>
            <p className="small secondary">Live chat: Monday to Friday, 9am to 6pm IST</p>
          </section>
        </div>
      </div>
    </div>
  );
}
