import React, { useState, useRef, useEffect, useCallback } from "react";
import { useUser }     from "../context/UserContext";
import { useTheme }    from "../pages/Themecontext";
import { useLanguage } from "../context/LanguageContext";
import { Grid3x3, Rows3, ScanSearch, Layers, Activity } from "lucide-react";

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
function clean(arr) { return (arr||[]).map(v => (v===null||isNaN(v)?0:v)); }
function downsample(arr, max) {
  if (!arr || arr.length <= max) return arr||[];
  const step = arr.length / max;
  return Array.from({length:max},(_,i)=>arr[Math.round(i*step)]??0);
}
function getSig(signals, lead) {
  const s = signals?.[lead]; return s?.length ? s : new Array(2500).fill(0);
}
const IMAGE_EXTS = new Set(["jpg","jpeg","png","bmp","tif","tiff","webp"]);
function isImageFile(f) {
  return IMAGE_EXTS.has((f.name.split(".").pop()||"").toLowerCase());
}

/* ─── Sparkline ───────────────────────────────────────────────────────────── */
function Sparkline({ data, color="#2563eb", height=64, bgColor="#f9fafb" }) {
  const ref = useRef(null);
  useEffect(()=>{
    const c = ref.current; if(!c||!data?.length) return;
    const ctx=c.getContext("2d"), W=c.width, H=c.height;
    const pts = downsample(clean(data), 700);
    const mn=Math.min(...pts), mx=Math.max(...pts), rng=mx-mn||1;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=bgColor; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle="rgba(150,180,170,0.35)"; ctx.lineWidth=0.5;
    for(let x=0;x<=W;x+=10){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<=H;y+=10){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=1.5; ctx.lineJoin="round";
    pts.forEach((v,i)=>{
      const x=(i/(pts.length-1))*W, y=H-((v-mn)/rng)*(H-8)-4;
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }); ctx.stroke();
  },[data,color,bgColor]);
  return <canvas ref={ref} width={280} height={height} style={{width:"100%",height,display:"block"}}/>;
}

/* ─── Overlay sparkline ───────────────────────────────────────────────────── */
function OverlaySpark({ data }) {
  const ref = useRef(null);
  useEffect(()=>{
    const c=ref.current; if(!c||!data?.length) return;
    const ctx=c.getContext("2d"), W=c.width, H=c.height;
    const pts=downsample(clean(data),600);
    const mn=Math.min(...pts),mx=Math.max(...pts),rng=mx-mn||1;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle="#0f1720"; ctx.fillRect(0,0,W,H);
    ctx.beginPath(); ctx.strokeStyle="#5fd3aa"; ctx.lineWidth=1.5; ctx.lineJoin="round";
    pts.forEach((v,i)=>{
      const x=(i/(pts.length-1))*W, y=H-((v-mn)/rng)*(H-6)-3;
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }); ctx.stroke();
  },[data]);
  return <canvas ref={ref} width={300} height={80} style={{width:"100%",height:80,display:"block"}}/>;
}

/* ─── Medical ECG Canvas ──────────────────────────────────────────────────── */
function MedicalECG({ signals, leadList, recordId, canvasId }) {
  const wrapRef   = useRef(null);
  const canvasRef = useRef(null);
  const ROWS = [
    {leads:["I","aVR","V1","V4"],      labels:["I","aVR","V1","V4"]},
    {leads:["II_short","aVL","V2","V5"],labels:["II","aVL","V2","V5"]},
    {leads:["III","aVF","V3","V6"],     labels:["III","aVF","V3","V6"]},
    {leads:["II"],                       labels:["II"]},
  ];
  const RHYTHM = ["II","II_short","I"].find(l=>leadList?.includes(l))||"II";

  const draw = useCallback(()=>{
    const canvas=canvasRef.current, wrap=wrapRef.current;
    if(!canvas||!wrap||!signals) return;
    const DPR=window.devicePixelRatio||1;
    const WCSS=wrap.clientWidth||1000;
    const RR=[1,1,1,0.6], TOTAL=RR.reduce((a,b)=>a+b,0);
    const MT=50,MB=20,ML=8,MR=8;
    const HCSS=MT+MB+Math.round(WCSS*0.145*TOTAL);
    canvas.style.width=WCSS+"px"; canvas.style.height=HCSS+"px";
    canvas.width=WCSS*DPR; canvas.height=HCSS*DPR;
    const ctx=canvas.getContext("2d"); ctx.scale(DPR,DPR);
    const W=WCSS,H=HCSS,PW=W-ML-MR,PH=H-MT-MB;
    const rowH=RR.map(r=>Math.floor(PH*r/TOTAL));
    const rowY=[]; let acc=MT; for(const h of rowH){rowY.push(acc);acc+=h;}

    ctx.fillStyle="#fce8e8"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#fff8f8"; ctx.fillRect(0,0,W,MT-2);
    ctx.fillStyle="#888"; ctx.font=`${Math.round(W*.010)}px 'Poppins',sans-serif`;
    ctx.textAlign="center"; ctx.fillText("Samples",W/2,15);
    ctx.fillStyle="#1f2937"; ctx.font=`bold ${Math.round(W*.015)}px 'Poppins',sans-serif`;
    ctx.fillText(`Medical Grid ECG | Record: ${recordId||"—"}`,W/2,MT-11);

    function grid(x,y,w,h){
      const smX=w/250,smY=h/50,lgX=smX*5,lgY=smY*5;
      ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
      ctx.strokeStyle="rgba(240,140,140,0.4)"; ctx.lineWidth=0.5;
      for(let gx=0;gx<=w+1;gx+=smX){ctx.beginPath();ctx.moveTo(x+gx,y);ctx.lineTo(x+gx,y+h);ctx.stroke();}
      for(let gy=0;gy<=h+1;gy+=smY){ctx.beginPath();ctx.moveTo(x,y+gy);ctx.lineTo(x+w,y+gy);ctx.stroke();}
      ctx.strokeStyle="rgba(210,60,60,0.62)"; ctx.lineWidth=0.9;
      for(let gx=0;gx<=w+1;gx+=lgX){ctx.beginPath();ctx.moveTo(x+gx,y);ctx.lineTo(x+gx,y+h);ctx.stroke();}
      for(let gy=0;gy<=h+1;gy+=lgY){ctx.beginPath();ctx.moveTo(x,y+gy);ctx.lineTo(x+w,y+gy);ctx.stroke();}
      ctx.restore();
    }
    function drawSig(rowData,x,y,w,h){
      const total=rowData.reduce((s,d)=>s+d.length,0);
      if(!total) return;
      ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
      ctx.beginPath(); ctx.strokeStyle="#111"; ctx.lineWidth=0.9; ctx.lineJoin="round"; ctx.lineCap="round";
      let gi=0;
      for(const pts of rowData){
        for(let i=0;i<pts.length;i++,gi++){
          const px=x+(gi/total)*w;
          const v=pts[i]===null||isNaN(pts[i])?0:pts[i];
          const py=(y+h/2)-v*(h/5);
          gi===0||i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
        }
      }
      ctx.stroke(); ctx.restore();
    }
    for(let ri=0;ri<ROWS.length;ri++){
      const rx=ML,ry=rowY[ri],rw=PW,rh=rowH[ri];
      grid(rx,ry,rw,rh);
      const isR=ri===3;
      const rd=isR?[downsample(clean(signals[RHYTHM]||[]),3000)]:ROWS[ri].leads.map(l=>downsample(clean(getSig(signals,l)),750));
      drawSig(rd,rx,ry,rw,rh);
      if(!isR){
        const sw=rw/4;
        ROWS[ri].labels.forEach((lbl,ci)=>{
          ctx.fillStyle="#111"; ctx.font=`bold ${Math.round(W*.012)}px 'Poppins',sans-serif`;
          ctx.textAlign="left"; ctx.fillText(lbl,rx+ci*sw+6,ry+15);
          if(ci>0){ctx.strokeStyle="#111";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(rx+ci*sw,ry);ctx.lineTo(rx+ci*sw,ry+rh);ctx.stroke();}
        });
      } else {
        ctx.fillStyle="#111"; ctx.font=`bold ${Math.round(W*.012)}px 'Poppins',sans-serif`;
        ctx.textAlign="left"; ctx.fillText(ROWS[ri].labels[0],rx+6,ry+15);
      }
    }
    ctx.strokeStyle="#ccc"; ctx.lineWidth=1; ctx.strokeRect(ML,MT,PW,PH);
    ctx.fillStyle="#888"; ctx.font=`${Math.round(W*.009)}px 'Poppins',sans-serif`;
    ctx.textAlign="right"; ctx.fillText("25 mm/s  ·  10 mm/mV",W-MR-4,H-4);
  },[signals,leadList,recordId]);

  useEffect(()=>{
    draw();
    const ro=new ResizeObserver(draw);
    if(wrapRef.current) ro.observe(wrapRef.current);
    return ()=>ro.disconnect();
  },[draw]);

  return <div ref={wrapRef} style={{width:"100%",maxWidth:"100%",overflow:"hidden"}}><canvas id={canvasId || "medical-ecg-canvas"} ref={canvasRef} style={{display:"block",width:"100%"}}/></div>;
}

/* ─── Debug image viewer ──────────────────────────────────────────────────── */
function DebugImage({ src, label }) {
  const [zoomed, setZoomed] = useState(false);
  if (!src) return <div className="panel empty small">{label}: not available</div>;
  return (
    <>
      <button type="button" className="panel figure figure-button" onClick={()=>setZoomed(true)} aria-label={`Enlarge: ${label}`}>
        <span className="row small" style={{ padding:'8px 12px', borderBottom:'1px solid var(--c-divider)' }}>
          <span style={{ fontWeight:600 }}>{label}</span>
          <span className="muted">Click to enlarge</span>
        </span>
        <img src={src} alt={label} style={{ maxHeight:240 }}/>
      </button>
      {zoomed && (
        <div className="modal-backdrop" onClick={()=>setZoomed(false)} style={{ cursor:'zoom-out', zIndex:9999 }}>
          <div className="modal modal-xl" role="dialog" aria-modal="true" aria-label={label} onClick={e=>e.stopPropagation()} style={{ cursor:'default' }}>
            <div className="modal-head">
              <h2 className="panel-title">{label}</h2>
              <button type="button" className="btn" onClick={()=>setZoomed(false)}>Close</button>
            </div>
            <div className="figure"><img src={src} alt={label}/></div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Constants ───────────────────────────────────────────────────────────── */
const ALL13 = ["I","II","III","aVR","aVL","aVF","V1","V2","V3","V4","V5","V6","II_short"];

/* ─── Main Component ──────────────────────────────────────────────────────── */
export default function UploadECG() {
  const { user }     = useUser();
  const { theme: T } = useTheme();
  const { t }        = useLanguage();

  /* ── Single-image state (unchanged) ── */
  const [file,setFile]         = useState(null);
  const [previewUrl,setPreview] = useState(null);
  const [result,setResult]     = useState(null);
  const [loading,setLoading]   = useState(false);
  const [error,setError]       = useState(null);
  const [selLead,setSelLead]   = useState(null);
  const [tab,setTab]           = useState("medical");
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [showQualityModal, setShowQualityModal] = useState(false);
  const [selectedExampleImage, setSelectedExampleImage] = useState(null);

  /* ── Batch state (NEW) ── */
  const [batchFiles, setBatchFiles]         = useState([]);
  const [batchResults, setBatchResults]     = useState([]);   // {name, file, previewUrl, data, error}[]
  const [batchErrors, setBatchErrors]       = useState([]);
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress]   = useState({ done:0, total:0, current:"" });
  const [batchViewIdx, setBatchViewIdx]     = useState(0);
  const [isBatchMode, setIsBatchMode]       = useState(false);
  const abortBatchRef = useRef(false);
  const folderInputRef = useRef(null);
  const multiInputRef  = useRef(null);
  const singleInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  // 7 tabs
  const TABS = [
    {key:"original",    label: t('tab_original')         || "Original"},
    {key:"grid_crop",   label: "Grid Region"},
    {key:"detections",  label: "YOLO Detections"},
    {key:"masks",       label: "Masked Leads"},
    {key:"overlay",     label: t('tab_overlay')          || "13-Lead Overlay"},
    {key:"leads",       label: t('tab_leads')            || "All Leads"},
    {key:"medical",     label: "Output Image"},
  ];

  /* ── Helpers ── */
  const getRecordId = (f) => f ? (f.name.replace(/\.[^.]+$/,"").replace(/[^0-9]/g,"")||f.name.replace(/\.[^.]+$/,"")) : "";
  const recordId = isBatchMode
    ? getRecordId(batchResults[batchViewIdx]?.file)
    : getRecordId(file);

  /* ── Active result (works for both single & batch) ── */
  const activeResult  = isBatchMode ? batchResults[batchViewIdx]?.data   : result;
  const activePreview = isBatchMode ? batchResults[batchViewIdx]?.previewUrl : previewUrl;
  const activeFile    = isBatchMode ? batchResults[batchViewIdx]?.file   : file;
  const activeError   = isBatchMode ? batchResults[batchViewIdx]?.error  : error;

  /* ── Single file upload (unchanged behavior) ── */
  const onFile = e => {
    const f=e.target.files[0]; if(!f) return;
    setIsBatchMode(false);
    setFile(f); setPreview(URL.createObjectURL(f));
    setResult(null); setError(null); setSelLead(null); setTab("medical");
    // Clear batch state
    setBatchFiles([]); setBatchResults([]); setBatchErrors([]);
  };

  /* ── Batch / folder upload (NEW) ── */
  const onBatchFiles = (fileList) => {
    const imgs = Array.from(fileList).filter(isImageFile);
    if (imgs.length === 0) return;
    imgs.sort((a,b)=>a.name.localeCompare(b.name));

    if (imgs.length === 1) {
      // Single file — use original single-image flow
      setIsBatchMode(false);
      setFile(imgs[0]); setPreview(URL.createObjectURL(imgs[0]));
      setResult(null); setError(null); setSelLead(null); setTab("medical");
      setBatchFiles([]); setBatchResults([]); setBatchErrors([]);
      return;
    }

    setIsBatchMode(true);
    setBatchFiles(imgs);
    setBatchResults([]); setBatchErrors([]);
    setBatchViewIdx(0);
    // Clear single state
    setFile(null); setPreview(null); setResult(null); setError(null);
  };

  /* ── Single analyze (unchanged) ── */
  const onAnalyze = async () => {
    if(!file) return;
    setLoading(true); setError(null); setResult(null);
    const fd=new FormData();
    fd.append("file", file);
    const url = `https://ecg-backend-60i9.onrender.com/api/upload-ecg${user?.email ? `?email=${encodeURIComponent(user.email)}` : ""}`;
    try {
      const res  = await fetch(url, {method:"POST", body:fd});
      const json = await res.json();
      if(json.status==="success"){
        setResult(json.data);
        setSelLead(json.data.lead_list?.[0]||null);
        setTab("medical");
      } else setError(json.detail||"Invalid response");
    } catch { setError(t('upload_error')); }
    setLoading(false);
  };

  /* ── Batch process (NEW) ── */
  const onBatchAnalyze = useCallback(async () => {
    if (batchFiles.length === 0) return;
    setBatchProcessing(true);
    setBatchResults([]); setBatchErrors([]);
    abortBatchRef.current = false;
    const total = batchFiles.length;
    setBatchProgress({ done:0, total, current: batchFiles[0].name });

    const allResults = [];
    const allErrors  = [];
    const apiBase = `https://ecg-backend-60i9.onrender.com/api/upload-ecg${user?.email ? `?email=${encodeURIComponent(user.email)}` : ""}`;

    for (let i = 0; i < total; i++) {
      if (abortBatchRef.current) break;
      const f = batchFiles[i];
      setBatchProgress({ done:i, total, current: f.name });

      const entry = { name: f.name, file: f, previewUrl: URL.createObjectURL(f), data: null, error: null };

      try {
        const fd = new FormData();
        fd.append("file", f);
        const res  = await fetch(apiBase, { method:"POST", body:fd });
        const json = await res.json();
        if (json.status === "success") {
          entry.data = json.data;
        } else {
          entry.error = json.detail || "Unknown error";
        }
      } catch (e) {
        entry.error = e.message;
      }

      allResults.push(entry);
      if (entry.error) allErrors.push({ name:f.name, error:entry.error });

      setBatchResults([...allResults]);
      setBatchErrors([...allErrors]);
      setBatchProgress({ done:i+1, total, current: f.name });

      // Auto-show first successful result
      if (i === 0) {
        setBatchViewIdx(0);
        setTab("medical");
        if (entry.data?.lead_list?.[0]) setSelLead(entry.data.lead_list[0]);
      }
    }

    setBatchProcessing(false);
  }, [batchFiles, user?.email]);

  const stopBatch = () => { abortBatchRef.current = true; };

  /* ── Batch PDF (NEW — all results in one PDF) ── */
  const handleBatchDownloadPDF = async () => {
    const successful = batchResults.filter(r => r.data?.signals);
    if (successful.length === 0) return;
    setIsPdfGenerating(true);

    try {
      const { jsPDF } = await import("jspdf");

      // We need to render each ECG into an offscreen canvas to capture it
      const offscreenCanvas = document.createElement("canvas");
      const DPR = 2; // render at 2× for quality
      const CW = 1400, CH = 560;
      offscreenCanvas.width = CW * DPR;
      offscreenCanvas.height = CH * DPR;

      const doc = new jsPDF("landscape","mm","a4");
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();

      for (let idx = 0; idx < successful.length; idx++) {
        if (idx > 0) doc.addPage("a4","landscape");
        const r = successful[idx];
        const rid = getRecordId(r.file);
        const signals = r.data.signals;
        const leads   = r.data.lead_list || [];

        // ── Header ──
        doc.setFillColor(248, 250, 252);
        doc.rect(0, 0, pageW, 44, "F");
        doc.setFont("helvetica","bold"); doc.setFontSize(16); doc.setTextColor(31,41,55);
        doc.text("Automated 12-Lead ECG Analysis Report", 14, 16);
        doc.setFont("helvetica","normal"); doc.setFontSize(10); doc.setTextColor(107,114,128);
        const dur = r.data.computed_duration
          ? `${r.data.computed_duration}s`
          : (signals?.II ? `${(signals.II.length/500).toFixed(1)}s` : "N/A");
        doc.text(`File: ${r.name}`, 14, 24);
        doc.text(`Record ID: ${rid || "Unknown"}`, 14, 30);
        doc.text(`Date: ${new Date().toLocaleString()}`, 14, 36);
        doc.text(`Leads: ${leads.length}  |  Duration: ${dur}  |  Side: ${r.data.side_detected || "?"}`, 130, 24);
        doc.text(`Image ${idx+1} of ${successful.length}`, pageW - 14, 16, { align:"right" });
        doc.setDrawColor(229,231,235); doc.setLineWidth(0.4); doc.line(14, 42, pageW-14, 42);

        // ── Render ECG to offscreen canvas ──
        const ctx = offscreenCanvas.getContext("2d");
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        drawMedicalECGToCtx(ctx, CW, CH, signals, leads, rid);
        const imgData = offscreenCanvas.toDataURL("image/png", 1.0);
        const margin = 14;
        const maxW = pageW - margin*2;
        const imgH = Math.min(maxW * (CH/CW), pageH - 56);
        doc.addImage(imgData, "PNG", margin, 46, maxW, imgH);

        // ── Footer ──
        doc.setFontSize(8); doc.setTextColor(156,163,175);
        doc.text("Generated by ECG AI System", 14, pageH - 6);
        doc.text(`Page ${idx+1}/${successful.length}`, pageW - 14, pageH - 6, { align:"right" });
      }

      doc.save(`ECG_Batch_Report_${successful.length}_images.pdf`);
    } catch (err) {
      console.error("Batch PDF generation failed:", err);
      alert("PDF generation failed. Ensure jspdf is installed.");
    } finally {
      setIsPdfGenerating(false);
    }
  };

  /* ── Single PDF (original, unchanged for single mode) ── */
  const handleDownloadPDF = async () => {
    if (isBatchMode) return handleBatchDownloadPDF();
    try {
      setIsPdfGenerating(true);
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF("landscape", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(31, 41, 55);
      doc.text("Automated 12-Lead ECG Analysis Report", 14, 20);
      doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(107, 114, 128);
      const durationText = result.computed_duration
        ? `${result.computed_duration}s`
        : (result.signals?.II ? `${(result.signals.II.length/500).toFixed(1)}s` : "N/A");
      doc.text(`Record ID: ${recordId || "Unknown"}`, 14, 30);
      doc.text(`Date of Analysis: ${new Date().toLocaleString()}`, 14, 36);
      doc.text(`Leads Detected: ${result.lead_list?.length || 0}`, 130, 30);
      doc.text(`Computed Duration: ${durationText}`, 130, 36);
      doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.5); doc.line(14, 42, pageWidth - 14, 42);
      const canvas = document.getElementById("medical-ecg-canvas");
      if (canvas) {
        const imgData = canvas.toDataURL("image/png", 1.0);
        const margin = 14;
        const maxPdfWidth = pageWidth - (margin * 2);
        const canvasRatio = canvas.width / canvas.height;
        const pdfHeight = maxPdfWidth / canvasRatio;
        doc.addImage(imgData, "PNG", margin, 48, maxPdfWidth, pdfHeight);
      }
      doc.setFontSize(9); doc.setTextColor(156, 163, 175);
      doc.text("Generated securely by ECG AI System.", 14, doc.internal.pageSize.getHeight() - 10);
      doc.save(`ECG_Report_${recordId || 'analysis'}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to generate PDF. Make sure jsPDF is installed: npm install jspdf");
    } finally {
      setIsPdfGenerating(false);
    }
  };

  /* ── Computed display values ── */
  const batchSuccessCount = batchResults.filter(r => r.data?.signals).length;
  const showResults       = isBatchMode ? (batchResults.length > 0 && activeResult) : result;
  const isProcessing      = isBatchMode ? batchProcessing : loading;

  const errorText = (() => {
    let d = error;
    if (typeof d === 'string') {
      const m = d.match(/"detail"\s*:\s*"([^"]+)"/);
      if (m && m[1]) d = m[1];
      d = d.charAt(0).toUpperCase() + d.slice(1);
    }
    return d;
  })();

  const durationOf = (r) => r.computed_duration
    ? `${r.computed_duration}s`
    : r.signals?.II ? `${(r.signals.II.length/500).toFixed(1)}s` : "—";

  const goTo = (i) => { setBatchViewIdx(i); setSelLead(batchResults[i]?.data?.lead_list?.[0]||null); };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (!isProcessing) onBatchFiles(e.dataTransfer.files);
  };

  const PIPELINE = [
    { icon:Grid3x3, label:"Grid detection",  sub:"Roboflow isolates the ECG area" },
    { icon:Rows3, label:"Row detection",   sub:"YOLO finds 4 waveform rows" },
    { icon:ScanSearch, label:"Lead detection",  sub:"YOLO isolates 13 leads" },
    { icon:Layers, label:"Masking",         sub:"nnU-Net separates the trace" },
    { icon:Activity, label:"Signal values",   sub:"Amplitudes are read from the mask" },
  ];

  const heading = { fontSize:15, fontWeight:600, marginBottom:12 };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('upload_title')}</h1>
          <p className="page-sub">{t('upload_sub')}</p>
        </div>
      </div>

      <div className="stack">
        {/* Upload */}
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">{t('upload_select')}</h2>
            <button type="button" className="link-btn" onClick={()=>setShowQualityModal(true)}>Image quality guidelines</button>
          </div>
          <div className="panel-body stack">
            <input ref={singleInputRef} type="file" accept="image/*" style={{display:"none"}} onChange={onFile}/>
            <input ref={multiInputRef} type="file" multiple accept="image/*" style={{display:"none"}} onChange={e=>onBatchFiles(e.target.files)}/>
            <input ref={folderInputRef} type="file" webkitdirectory="" directory="" multiple style={{display:"none"}} onChange={e=>onBatchFiles(e.target.files)}/>

            <div className="drop" data-over={dragOver}
              onDragOver={e=>{ e.preventDefault(); setDragOver(true); }}
              onDragLeave={e=>{ if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(false); }}
              onDrop={onDrop}>
              {file && previewUrl && <img src={previewUrl} alt="Selected ECG"/>}
              <div style={{maxWidth:"100%"}}>
                <h3 style={{overflowWrap:"anywhere"}}>
                  {file ? file.name : batchFiles.length > 0 ? `${batchFiles.length} images selected` : "Drop an ECG image here"}
                </h3>
                <p>{file || batchFiles.length > 0 ? "Ready to analyze. Drop another to replace it." : "Or choose one image, several images or a whole folder."}</p>
              </div>
              <div className="actions" style={{justifyContent:"center"}}>
                <button type="button" className="btn" onClick={()=>{ singleInputRef.current.value=""; singleInputRef.current.click(); }} disabled={isProcessing}>Choose image</button>
                <button type="button" className="btn" onClick={()=>multiInputRef.current?.click()} disabled={isProcessing}>Choose multiple files</button>
                <button type="button" className="btn" onClick={()=>folderInputRef.current?.click()} disabled={isProcessing}>Choose folder</button>
              </div>
            </div>

            <div className="actions" style={{justifyContent:"space-between"}}>
              <button type="button" className="btn" onClick={()=>window.open('https://wa.me/918884774504?text='+encodeURIComponent('Hi! I would like to digitize an ECG image.'),'_blank')}>
                Send via WhatsApp
              </button>
              {!isBatchMode && (
                <button type="button" className="btn btn-primary btn-lg" onClick={onAnalyze} disabled={loading||!file}>
                  {loading ? <><span className="spinner"/> {t('upload_processing')}</> : t('upload_analyze')}
                </button>
              )}
              {isBatchMode && !batchProcessing && (
                <button type="button" className="btn btn-primary btn-lg" onClick={onBatchAnalyze}>
                  Analyze {batchFiles.length} images
                </button>
              )}
              {batchProcessing && (
                <button type="button" className="btn btn-danger btn-lg" onClick={stopBatch}>Stop</button>
              )}
            </div>

            {isBatchMode && batchFiles.length > 0 && !batchProcessing && batchResults.length === 0 && (
              <div className="small secondary" style={{maxHeight:120,overflowY:"auto"}}>
                <strong>{batchFiles.length} images queued: </strong>
                {batchFiles.slice(0,30).map(f => f.name).join(", ")}
                {batchFiles.length > 30 && `, and ${batchFiles.length-30} more`}
              </div>
            )}

            {!isBatchMode && error && <div className="alert alert-error" role="alert">{errorText}</div>}
          </div>
        </section>

        {/* Batch progress */}
        {batchProcessing && (
          <section className="panel panel-body stack" style={{gap:8}} role="status">
            <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
              <span className="truncate">Processing {batchProgress.current}</span>
              <span className="num muted">
                {batchProgress.done} of {batchProgress.total} ({batchSuccessCount} succeeded{batchErrors.length > 0 ? `, ${batchErrors.length} failed` : ""})
              </span>
            </div>
            <div className="progress"><div style={{width:`${(batchProgress.done/Math.max(batchProgress.total,1))*100}%`}}/></div>
          </section>
        )}

        {/* Batch result navigator */}
        {isBatchMode && batchResults.length > 1 && (
          <section className="panel row" style={{padding:"10px 16px"}} aria-label={`${batchResults.length} images`}>
            <div className="actions" style={{flex:1,minWidth:0,maxHeight:80,overflowY:"auto"}}>
              {batchResults.map((r,i) => (
                <button type="button" key={i} className="chip-btn truncate" title={r.error ? `${r.name} (failed)` : r.name}
                  aria-pressed={i===batchViewIdx} data-failed={!!r.error} onClick={()=>goTo(i)}>
                  {r.name}
                </button>
              ))}
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={()=>goTo(Math.max(0,batchViewIdx-1))} disabled={batchViewIdx===0}>Previous</button>
              <button type="button" className="btn" onClick={()=>goTo(Math.min(batchResults.length-1,batchViewIdx+1))} disabled={batchViewIdx>=batchResults.length-1}>Next</button>
            </div>
          </section>
        )}

        {/* Loading, single image */}
        {loading && !isBatchMode && (
          <section className="panel empty" role="status">
            <svg width="220" height="60" viewBox="0 0 220 80" aria-hidden="true" style={{maxWidth:"100%",margin:"0 auto 12px",display:"block"}}>
              <path d="M 0 40 L 40 40 L 50 15 L 65 75 L 85 5 L 105 65 L 115 40 L 220 40" fill="none" stroke="var(--c-divider)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <path className="ecg-loading" d="M 0 40 L 40 40 L 50 15 L 65 75 L 85 5 L 105 65 L 115 40 L 220 40" fill="none" stroke="var(--c-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{strokeDasharray:"600px",strokeDashoffset:"600px",animation:"ecgDraw 2.5s ease-in-out infinite"}}/>
            </svg>
            <style>{`@keyframes ecgDraw{0%{stroke-dashoffset:600px}100%{stroke-dashoffset:0px}}`}</style>
            <h3>Digitizing the ECG</h3>
            <p>Grid detection, row and lead cropping, masking, then signal extraction.</p>
          </section>
        )}

        {/* ═══════════════════ RESULTS SECTION ═══════════════════ */}
        {showResults && !loading && (
          <>
            <div className="stats">
              {[
                {label:t('upload_leads'),    val: activeResult.lead_list?.length ?? 0},
                {label:t('upload_samples'),  val: activeResult.signals?.II?.length?.toLocaleString() ?? "—"},
                {label:t('upload_duration'), val: durationOf(activeResult)},
                {label:t('upload_record'),   val: recordId || "—"},
                {label:"Valid leads",        val: activeResult.valid_leads != null ? `${activeResult.valid_leads}/13` : `${activeResult.lead_list?.length ?? 0}/13`},
                ...(isBatchMode ? [{label:"Batch image", val:`${batchViewIdx+1}/${batchResults.length}`}] : []),
              ].map(s=>(
                <div key={s.label} className="stat">
                  <div className="stat-value">{s.val}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="tabs" role="tablist">
              {TABS.map(tb=>(
                <button type="button" key={tb.key} className="tab" role="tab" aria-selected={tab===tb.key} onClick={()=>setTab(tb.key)}>{tb.label}</button>
              ))}
            </div>

            {tab==="original" && activePreview && (
              <figure className="panel figure">
                <figcaption className="panel-head small muted truncate">{activeFile?.name}</figcaption>
                <img src={activePreview} alt="Original ECG" style={{maxHeight:720}}/>
              </figure>
            )}

            {tab==="grid_crop" && (
              <div>
                <h2 style={heading}>Step 1: Roboflow grid detection</h2>
                <div className="auto-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(420px,100%),1fr))"}}>
                  <DebugImage src={activeResult.grid_detect_b64} label="Original with grid bounding box"/>
                  <DebugImage src={activeResult.grid_crop_b64}   label="Cropped grid region (pipeline input)"/>
                </div>
                {activeResult.grid_bbox && <p className="small muted num" style={{marginTop:12}}>Bounding box: [{activeResult.grid_bbox.join(", ")}]</p>}
                <p className="secondary" style={{marginTop:8,maxWidth:"72ch"}}>
                  The Roboflow workflow detects the ECG grid area, ignoring headers, labels and background. All later processing works only on this cropped region, which improves accuracy under different lighting and backgrounds.
                </p>
              </div>
            )}

            {tab==="detections" && (
              <div>
                <h2 style={heading}>Steps 2 and 3: YOLO row and lead detection</h2>
                <DebugImage src={activeResult.yolo_detections_b64} label="YOLO: rows (blue) and 13 lead boxes (coloured)"/>
                <div className="actions small" style={{marginTop:12,gap:"8px 24px"}}>
                  {[
                    {color:"#0078ff",label:"Row detector",   sub:"4 waveform rows"},
                    {color:"#00d466",label:"Lead detector",  sub:"13 individual leads"},
                    {color:"#ff6b35",label:"nnU-Net mask",   sub:"binary skeleton"},
                    {color:"#8b5cf6",label:"Signal extract", sub:"exact amplitude"},
                  ].map(item=>(
                    <span key={item.label} style={{display:"inline-flex",alignItems:"center",gap:8}}>
                      <span style={{width:10,height:10,borderRadius:2,background:item.color}}/>
                      <strong>{item.label}</strong>
                      <span className="muted">{item.sub}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tab==="masks" && (
              <div>
                <h2 style={heading}>Step 4: nnU-Net mask extraction</h2>
                {activeResult.lead_masks_b64 && Object.keys(activeResult.lead_masks_b64).length > 0 ? (
                  <div className="auto-grid">
                    {ALL13.filter(l => activeResult.lead_masks_b64[l]).map(l => (
                      <DebugImage key={l} src={activeResult.lead_masks_b64[l]} label={`Lead ${l} mask`}/>
                    ))}
                  </div>
                ) : (
                  <div className="panel empty">No mask images are available for this ECG.</div>
                )}
              </div>
            )}

            {tab==="overlay" && (
              <div className="auto-grid">
                {ALL13.filter(l=>activeResult.lead_list?.includes(l)).map(l=>(
                  <figure key={l} style={{background:"#0f1720",borderRadius:8,overflow:"hidden",border:"1px solid #273445"}}>
                    <figcaption style={{padding:"8px 12px",fontSize:12,fontWeight:600,color:"#e6ecf2",borderBottom:"1px solid #273445"}}>Lead {l}</figcaption>
                    <OverlaySpark data={activeResult.signals?.[l]||[]}/>
                  </figure>
                ))}
              </div>
            )}

            {tab==="leads" && (
              <div className="stack">
                <div className="auto-grid">
                  {activeResult.lead_list?.map(lead=>{
                    const sel=selLead===lead;
                    const sig=activeResult.signals?.[lead]||[];
                    const v=sig.filter(x=>x!==null&&!isNaN(x));
                    const mn=v.length?Math.min(...v).toFixed(3):"—";
                    const mx=v.length?Math.max(...v).toFixed(3):"—";
                    const mu=v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(3):"—";
                    return (
                      <button type="button" key={lead} className="panel lead-card" aria-pressed={sel} onClick={()=>setSelLead(sel?null:lead)}>
                        <span style={{display:"flex",justifyContent:"space-between",gap:8}}>
                          <strong style={{fontSize:15}}>{lead}</strong>
                          <span className="small muted">{sig.length.toLocaleString()} samples</span>
                        </span>
                        <span style={{display:"block",margin:"8px 0",border:"1px solid var(--c-divider)",borderRadius:4,overflow:"hidden"}}>
                          <Sparkline data={sig} color={T.accent} height={62} bgColor={T.inputBg}/>
                        </span>
                        <span className="small muted num" style={{display:"block"}}>Max {mx} mV, min {mn} mV, mean {mu}</span>
                      </button>
                    );
                  })}
                </div>
                {selLead && activeResult.signals?.[selLead] && (
                  <section className="panel panel-body">
                    <h2 style={heading}>Lead {selLead}</h2>
                    <Sparkline data={activeResult.signals[selLead]} color={T.accent} height={140} bgColor={T.inputBg}/>
                  </section>
                )}
              </div>
            )}

            {tab==="medical" && (
              <div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,marginBottom:12}}>
                  <h2 style={{...heading,marginBottom:0}}>
                    Full 12-lead ECG{isBatchMode && <span className="muted" style={{fontWeight:400}}> ({activeFile?.name})</span>}
                  </h2>
                  <button type="button" className="btn btn-primary" onClick={handleDownloadPDF} disabled={isPdfGenerating}>
                    {isPdfGenerating ? <><span className="spinner"/> Generating…</> : isBatchMode ? `Download all (${batchSuccessCount} pages)` : "Download report"}
                  </button>
                </div>
                <div className="ecg-sheet">
                  <MedicalECG signals={activeResult.signals} leadList={activeResult.lead_list} recordId={recordId} canvasId="medical-ecg-canvas"/>
                </div>
                <div className="actions small muted" style={{marginTop:8,gap:"4px 24px"}}>
                  <span>Row 1: I, aVR, V1, V4</span>
                  <span>Row 2: II, aVL, V2, V5</span>
                  <span>Row 3: III, aVF, V3, V6</span>
                  <span>Row 4: lead II rhythm strip</span>
                </div>
              </div>
            )}

            {isBatchMode && batchErrors.length > 0 && !batchProcessing && (
              <details className="alert alert-error">
                <summary style={{cursor:"pointer",fontWeight:600}}>
                  {batchErrors.length} failed image{batchErrors.length>1?"s":""}
                </summary>
                <ul style={{marginTop:8,maxHeight:160,overflowY:"auto",listStyle:"none"}}>
                  {batchErrors.map((e,i)=><li key={i}><strong>{e.name}:</strong> {e.error}</li>)}
                </ul>
              </details>
            )}
          </>
        )}

        {/* Empty state */}
        {!showResults && !loading && !batchProcessing && (
          <section>
            <div className="empty" style={{paddingTop:8}}>
              <h3>{t('upload_empty_h')}</h3>
              <p>{t('upload_empty_p')}</p>
            </div>
            <ol className="feature-grid">
              {PIPELINE.map(({ icon: Icon, label, sub }, i)=>(
                <li key={label}>
                  <div className="panel feature">
                    <Icon size={34} strokeWidth={1.2} aria-hidden="true"/>
                    <strong>{i+1}. {label}</strong>
                    <span>{sub}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {/* Quality guidelines */}
      {showQualityModal && (
        <div className="modal-backdrop" onClick={()=>setShowQualityModal(false)} style={{zIndex:9999}}>
          <div className="modal modal-lg" role="dialog" aria-modal="true" aria-labelledby="quality-title" onClick={e=>e.stopPropagation()}>
            <div className="modal-head">
              <h2 id="quality-title" className="panel-title">Image quality guidelines</h2>
              <button type="button" className="btn" onClick={()=>setShowQualityModal(false)}>Close</button>
            </div>
            <div className="modal-body">
              <p className="secondary" style={{marginBottom:16}}>Upload images of at least this quality so the signals can be detected and digitized properly. Use a high-resolution scan (300 DPI or more) with good contrast and no glare.</p>
              <div className="auto-grid">
                {[
                  {src:'/norm.png',        alt:'Colored ECG', label:'Example 1: colour ECG image'},
                  {src:'/normal+ECG.webp', alt:'B&W ECG',     label:'Example 2: black and white ECG image'},
                ].map(ex=>(
                  <button type="button" key={ex.src} className="panel figure figure-button" onClick={()=>setSelectedExampleImage(ex.src)}>
                    <img src={ex.src} alt={ex.alt} style={{height:180}} onError={e=>{ e.currentTarget.closest('button').hidden = true; }}/>
                    <span className="small" style={{display:"block",padding:"8px 12px"}}>{ex.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedExampleImage && (
        <div className="modal-backdrop" onClick={()=>setSelectedExampleImage(null)} style={{zIndex:10000}}>
          <div className="modal modal-xl" role="dialog" aria-modal="true" aria-label="ECG example" onClick={e=>e.stopPropagation()}>
            <div className="modal-head">
              <h2 className="panel-title">ECG example</h2>
              <button type="button" className="btn" onClick={()=>setSelectedExampleImage(null)}>Close</button>
            </div>
            <div className="figure"><img src={selectedExampleImage} alt="Large ECG example"/></div>
          </div>
        </div>
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════════════════
   OFFSCREEN DRAWING — renders Medical ECG to any Canvas2D context
   Used by batch PDF generation to render each result without DOM canvases
   ═══════════════════════════════════════════════════════════════════════════ */
function drawMedicalECGToCtx(ctx, W, H, signals, leadList, recordId) {
  if (!signals) return;
  const ROWS = [
    {leads:["I","aVR","V1","V4"],      labels:["I","aVR","V1","V4"]},
    {leads:["II_short","aVL","V2","V5"],labels:["II","aVL","V2","V5"]},
    {leads:["III","aVF","V3","V6"],     labels:["III","aVF","V3","V6"]},
    {leads:["II"],                       labels:["II"]},
  ];
  const RHYTHM = ["II","II_short","I"].find(l=>leadList?.includes(l))||"II";
  const RR=[1,1,1,0.6], TOTAL=RR.reduce((a,b)=>a+b,0);
  const MT=50,MB=20,ML=8,MR=8;
  const PW=W-ML-MR, PH=H-MT-MB;
  const rowH=RR.map(r=>Math.floor(PH*r/TOTAL));
  const rowY=[]; let acc=MT; for(const h of rowH){rowY.push(acc);acc+=h;}

  ctx.fillStyle="#fce8e8"; ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#fff8f8"; ctx.fillRect(0,0,W,MT-2);
  ctx.fillStyle="#888"; ctx.font=`${Math.round(W*.010)}px monospace`;
  ctx.textAlign="center"; ctx.fillText("Samples",W/2,15);
  ctx.fillStyle="#1f2937"; ctx.font=`bold ${Math.round(W*.015)}px sans-serif`;
  ctx.fillText(`Medical Grid ECG | Record: ${recordId||"—"}`,W/2,MT-11);

  function grid(x,y,w,h){
    const smX=w/250,smY=h/50,lgX=smX*5,lgY=smY*5;
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
    ctx.strokeStyle="rgba(240,140,140,0.4)"; ctx.lineWidth=0.5;
    for(let gx=0;gx<=w+1;gx+=smX){ctx.beginPath();ctx.moveTo(x+gx,y);ctx.lineTo(x+gx,y+h);ctx.stroke();}
    for(let gy=0;gy<=h+1;gy+=smY){ctx.beginPath();ctx.moveTo(x,y+gy);ctx.lineTo(x+w,y+gy);ctx.stroke();}
    ctx.strokeStyle="rgba(210,60,60,0.62)"; ctx.lineWidth=0.9;
    for(let gx=0;gx<=w+1;gx+=lgX){ctx.beginPath();ctx.moveTo(x+gx,y);ctx.lineTo(x+gx,y+h);ctx.stroke();}
    for(let gy=0;gy<=h+1;gy+=lgY){ctx.beginPath();ctx.moveTo(x,y+gy);ctx.lineTo(x+w,y+gy);ctx.stroke();}
    ctx.restore();
  }
  function drawSig(rowData,x,y,w,h){
    const total=rowData.reduce((s,d)=>s+d.length,0);
    if(!total) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
    ctx.beginPath(); ctx.strokeStyle="#111"; ctx.lineWidth=0.9; ctx.lineJoin="round"; ctx.lineCap="round";
    let gi=0;
    for(const pts of rowData){
      for(let i=0;i<pts.length;i++,gi++){
        const px=x+(gi/total)*w;
        const v=pts[i]===null||isNaN(pts[i])?0:pts[i];
        const py=(y+h/2)-v*(h/5);
        gi===0||i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
    }
    ctx.stroke(); ctx.restore();
  }

  for(let ri=0;ri<ROWS.length;ri++){
    const rx=ML,ry=rowY[ri],rw=PW,rh=rowH[ri];
    grid(rx,ry,rw,rh);
    const isR=ri===3;
    const rd=isR
      ?[downsample(clean(signals[RHYTHM]||[]),3000)]
      :ROWS[ri].leads.map(l=>downsample(clean(getSig(signals,l)),750));
    drawSig(rd,rx,ry,rw,rh);
    if(!isR){
      const sw=rw/4;
      ROWS[ri].labels.forEach((lbl,ci)=>{
        ctx.fillStyle="#111"; ctx.font=`bold ${Math.round(W*.012)}px sans-serif`;
        ctx.textAlign="left"; ctx.fillText(lbl,rx+ci*sw+6,ry+15);
        if(ci>0){ctx.strokeStyle="#111";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(rx+ci*sw,ry);ctx.lineTo(rx+ci*sw,ry+rh);ctx.stroke();}
      });
    } else {
      ctx.fillStyle="#111"; ctx.font=`bold ${Math.round(W*.012)}px sans-serif`;
      ctx.textAlign="left"; ctx.fillText(ROWS[ri].labels[0],rx+6,ry+15);
    }
  }
  ctx.strokeStyle="#ccc"; ctx.lineWidth=1; ctx.strokeRect(ML,MT,PW,PH);
  ctx.fillStyle="#888"; ctx.font=`${Math.round(W*.009)}px monospace`;
  ctx.textAlign="right"; ctx.fillText("25 mm/s  ·  10 mm/mV",W-MR-4,H-4);
}