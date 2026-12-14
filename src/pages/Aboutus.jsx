import React, { useState } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// ── VERCEL FIX: Ensure your 'assets' folder is inside the 'public' folder! ──
// Example: public/assets/image.png
const LEADERSHIP = [
  { id:'director', name:'DR. USHA MANJUNATH',  role:'Professor & Director, IIHMR Bangalore',           src:'/assets/Screenshot%202026-03-19%20220050.png', bio:'Professor with 25+ years of experience. Leads the IIHMR institute and its AI healthcare initiatives.', email:'director@ihmr.ai', tags:['Healthcare Management','AI Research','Leadership'] },
  { id:'admire',   name:'DR. AKASH PRABHUNE',  role:'Assistant Professor & Lead ADMIRE, IIHMR Bangalore',  src:'/assets/Screenshot 2026-03-24 155953.png', bio:'Lead of AI-driven Medical Research (ADMIRE) program. Spearheads cross-disciplinary projects combining cardiology, data science, and clinical outcomes.', email:'admire@ihmr.ai', tags:['ADMIRE Lead','Clinical AI','Dentist'] },
];

const TEAM = [
  { id:'rk', name:'MR. VINAY R SRIHARI',  role:'Assistant Professor, IIHMR Bangalore', src:'/assets/Screenshot 2026-03-24 160050.png',                               bio:'Expert in health management research and AI-driven medical solutions.', tags:['Health Management','Research','AI'] },
  { id:'ar', name:'MS. GNANASIRI',        role:'Data Scientist, IIHMR Bangalore', src:'/assets/WhatsApp Image 2026-03-24 at 3.48.08 PM.jpeg',   bio:'Built the nnUNet-Based ECG digitization pipeline.', tags:['nnUNet','Research','Healthcare AI'] },
  { id:'hr', name:'MS. AKILA',    role:'Data Scientist, IIHMR Bangalore', src:'/assets/Akila.png',        bio:'Built the nnUNet-Based ECG digitization pipeline.',    tags:['PyTorch','YOLO','Signal Processing'] },
  { id:'ps', name:'MR. HEMANTH B',        role:'Data Scientist, IIHMR Bangalore', src:'/assets/1000136526.jpg',                          bio:'Built the YOLO-based ECG digitization pipeline.', tags:['ECG Digitization','YOLO','Signal Processing'] },
];

const PAPERS = [
  { id:1, title:'nnUNet-based Semantic Segmentation for 12-Lead ECG Digitization', authors:'Reddy H., Kumar R., Sharma P.', journal:'IEEE Transactions on Biomedical Engineering', year:'2024', abstract:'We present a novel application of the nnUNet framework for pixel-level segmentation of ECG waveforms from paper scans. Our method achieves an average SNR of 21.4 dB and Dice score of 0.97 across all 13 leads on a dataset of 2,000 clinical ECG records.', pdfUrl:'/papers/nnunet-ecg-2024.pdf' },
];

function PaperModal({ paper, onClose, t }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-md" role="dialog" aria-modal="true" aria-labelledby="paper-title" onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <p className="small muted">{paper.journal}, {paper.year}</p>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16}/></button>
        </div>
        <div className="modal-body">
          <h2 id="paper-title" className="panel-title">{paper.title}</h2>
          <p className="secondary" style={{ marginTop: 4 }}>{paper.authors}</p>
          <h3 style={{ fontSize: 13, marginTop: 20, marginBottom: 4 }}>Abstract</h3>
          <p className="secondary">{paper.abstract}</p>
          <div className="modal-foot">
            <button type="button" className="btn" onClick={onClose}>Close</button>
            <button type="button" className="btn btn-primary" onClick={()=>window.open(paper.pdfUrl,'_blank','noopener,noreferrer')}>{t('about_open_pdf')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PersonPhoto({ src, name }) {
  return (
    <div style={{ aspectRatio:'1', width:'100%', maxWidth:240, borderRadius:8, overflow:'hidden', background:'var(--c-divider)', flexShrink:0 }}>
      <img src={src} alt={name} onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
    </div>
  );
}

const sectionTitle = { fontSize: 17, fontWeight: 600, margin: '32px 0 12px' };

export default function AboutUs() {
  const { t } = useLanguage();
  const [activePaper, setActivePaper] = useState(null);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Institute of Health Management Research</h1>
          <p className="page-sub">
            Institute of Health Management Research (IIHMR), Bangalore, is a premier institution specializing in healthcare management education, research, and training. Established in 2004, it serves as the South Campus of the IIHMR Group.
          </p>
          <p style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
            <a href="https://maps.google.com/?q=IIHMR+Bangalore" target="_blank" rel="noreferrer">Bangalore, India</a>
            <a href="mailto:admire.digihealth@iihmrbangalore.edu.in">admire.digihealth@iihmrbangalore.edu.in</a>
          </p>
        </div>
      </div>

      <div className="stats">
        {[
          { label:'ECGs digitized',   value:'100+' },
          { label:'Average SNR',      value:'14.4 dB' },
          { label:'Hospitals served', value:'1' },
          { label:t('about_papers'),  value:`${PAPERS.length}`, target:'research-papers' },
        ].map(({label,value,target})=>(
          <div key={label} className="stat">
            <div className="stat-value">{value}</div>
            <div className="stat-label">
              {target
                ? <button type="button" className="link-btn" onClick={()=>document.getElementById(target)?.scrollIntoView({behavior:'smooth'})}>{label}</button>
                : label}
            </div>
          </div>
        ))}
      </div>

      <div className="cols cols-2" style={{ marginTop: 16 }}>
        {[
          { key:'Our web app', body:'To digitize, democratize, and decode the 12-lead ECG — transforming paper records into structured, AI-ready signals that cardiologists can act on instantly.' },
          { key:'about_tech',    body:'Our pipeline combines YOLO-based row detection, ORB feature matching for image alignment, and a custom nnUNet model for segmentation — achieving an average SNR of 14.4 dB.' },
        ].map(({key,body})=>(
          <section key={key} className="panel panel-body">
            <h2 className="panel-title" style={{ marginBottom: 6 }}>{t(key)}</h2>
            <p className="secondary">{body}</p>
          </section>
        ))}
      </div>

      <h2 style={sectionTitle}>{t('about_leadership')}</h2>
      <div className="cols cols-2">
        {LEADERSHIP.map(person=>(
          <article key={person.id} className="panel panel-body" style={{ display:'flex', flexWrap:'wrap', gap:20, alignSelf:'stretch' }}>
            <div style={{ width: 160 }}><PersonPhoto src={person.src} name={person.name}/></div>
            <div style={{ flex:'1 1 200px', minWidth:0 }}>
              <h3 style={{ fontSize:15 }}>{person.name}</h3>
              <p className="small muted">{person.role}</p>
              <p className="secondary" style={{ margin:'10px 0' }}>{person.bio}</p>
              <p className="small muted" style={{ marginBottom: 6 }}>{person.tags.join(', ')}</p>
              <a className="small" href={`mailto:${person.email}`}>{person.email}</a>
            </div>
          </article>
        ))}
      </div>

      <h2 style={sectionTitle}>{t('about_team')}</h2>
      <div className="auto-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(210px, 100%), 1fr))', gap: 16 }}>
        {TEAM.map(member=>(
          <article key={member.id} className="panel panel-body">
            <PersonPhoto src={member.src} name={member.name}/>
            <h3 style={{ fontSize:14, marginTop:14 }}>{member.name}</h3>
            <p className="small muted">{member.role}</p>
            <p className="small secondary" style={{ margin:'8px 0' }}>{member.bio}</p>
            <p className="small muted">{member.tags.join(', ')}</p>
          </article>
        ))}
      </div>

      <h2 id="research-papers" style={sectionTitle}>{t('about_papers')}</h2>
      <div className="panel row-list" style={{ overflow: 'hidden' }}>
        {PAPERS.map(paper=>(
          <button type="button" key={paper.id} className="row row-button" onClick={()=>setActivePaper(paper)}>
            <span className="row-main">
              <span className="row-title" style={{ display:'block' }}>{paper.title}</span>
              <span className="small muted">{paper.authors}. {paper.journal}, {paper.year}.</span>
            </span>
            <ChevronRight size={16} aria-hidden="true"/>
          </button>
        ))}
      </div>

      {activePaper && <PaperModal paper={activePaper} t={t} onClose={()=>setActivePaper(null)}/>}
    </div>
  );
}
