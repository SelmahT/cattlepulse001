import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import {
  Activity, AlertTriangle, CheckCircle, ChevronRight, Clock,
  Cpu, Droplets, Eye, Heart, Layers, Leaf, Shield,
  Thermometer, TrendingDown, TrendingUp, Wifi, Wind, Zap,
  BarChart2, Bell, Map, Settings, ChevronDown, X,
  ArrowUpRight, ArrowDownRight, Info, Star
} from "lucide-react";

/* ─────────────────────────── STYLES ─────────────────────────── */
const style = document.createElement("style");
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Barlow:wght@300;400;500;600;700&family=Barlow+Condensed:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg0: #070b0d;
    --bg1: #0c1316;
    --bg2: #111b1f;
    --bg3: #172028;
    --border: #1e2e36;
    --border2: #243540;
    --accent: #00e5a0;
    --accent2: #00c98c;
    --accent-dim: rgba(0,229,160,0.1);
    --accent-glow: rgba(0,229,160,0.25);
    --warn: #f5a623;
    --warn-dim: rgba(245,166,35,0.12);
    --crit: #ff4d57;
    --crit-dim: rgba(255,77,87,0.12);
    --info: #38c8e8;
    --info-dim: rgba(56,200,232,0.1);
    --ok: #52e5a0;
    --txt1: #d6eae4;
    --txt2: #7a9faa;
    --txt3: #4a6b78;
    --font-mono: 'IBM Plex Mono', monospace;
    --font-body: 'Barlow', sans-serif;
    --font-cond: 'Barlow Condensed', sans-serif;
    --r: 8px;
    --r2: 12px;
  }
  body { background: var(--bg0); font-family: var(--font-body); color: var(--txt1); overflow-x: hidden; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg1); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }

  .pulse-dot {
    width: 8px; height: 8px; border-radius: 50%; background: var(--accent);
    box-shadow: 0 0 0 0 var(--accent-glow);
    animation: pulse-ring 2s ease-out infinite;
  }
  @keyframes pulse-ring {
    0% { box-shadow: 0 0 0 0 var(--accent-glow); }
    70% { box-shadow: 0 0 0 8px rgba(0,229,160,0); }
    100% { box-shadow: 0 0 0 0 rgba(0,229,160,0); }
  }
  .glow-accent { text-shadow: 0 0 20px var(--accent-glow); }
  .glow-crit { text-shadow: 0 0 16px rgba(255,77,87,0.5); }
  .card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--r2); padding: 1.25rem;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .card:hover { border-color: var(--border2); }
  .card-accent { border-color: var(--accent-dim); box-shadow: 0 0 20px var(--accent-dim); }
  .card-warn { border-color: rgba(245,166,35,0.25); box-shadow: 0 0 20px var(--warn-dim); }
  .card-crit { border-color: rgba(255,77,87,0.25); box-shadow: 0 0 20px var(--crit-dim); }

  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 2px 8px; border-radius: 20px; font-size: 11px;
    font-family: var(--font-mono); font-weight: 500; letter-spacing: 0.03em;
  }
  .badge-ok { background: rgba(82,229,160,0.12); color: var(--ok); }
  .badge-warn { background: var(--warn-dim); color: var(--warn); }
  .badge-crit { background: var(--crit-dim); color: var(--crit); }
  .badge-info { background: var(--info-dim); color: var(--info); }
  .badge-off { background: rgba(74,107,120,0.2); color: var(--txt2); }

  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 10px 16px;
    border-radius: var(--r); cursor: pointer; transition: all 0.15s;
    font-size: 13px; font-weight: 500; color: var(--txt2); border: 1px solid transparent;
    font-family: var(--font-body);
  }
  .nav-item:hover { background: var(--bg3); color: var(--txt1); }
  .nav-item.active { background: var(--accent-dim); color: var(--accent); border-color: rgba(0,229,160,0.2); }

  .score-ring { transform-origin: center; transition: stroke-dashoffset 1s ease; }
  .metric-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); }
  .metric-row:last-child { border-bottom: none; }

  .alert-item {
    display: flex; gap: 12px; padding: 12px;
    border-radius: var(--r); border: 1px solid var(--border);
    background: var(--bg1); transition: all 0.15s; cursor: pointer;
    margin-bottom: 6px;
  }
  .alert-item:hover { border-color: var(--border2); background: var(--bg2); }
  .alert-item.crit { border-color: rgba(255,77,87,0.2); }
  .alert-item.warn { border-color: rgba(245,166,35,0.2); }

  .progress-bar { height: 4px; border-radius: 2px; background: var(--bg3); overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 2px; transition: width 1s ease; }

  .cow-card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: var(--r2); padding: 1rem; cursor: pointer;
    transition: all 0.2s;
  }
  .cow-card:hover { border-color: var(--accent-dim); box-shadow: 0 4px 24px rgba(0,0,0,0.3); transform: translateY(-1px); }
  .cow-card.selected { border-color: rgba(0,229,160,0.35); box-shadow: 0 0 24px var(--accent-dim); }

  .modal-overlay {
    position: fixed; inset: 0; background: rgba(7,11,13,0.85);
    backdrop-filter: blur(6px); z-index: 100;
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn 0.15s ease;
  }
  .modal {
    background: var(--bg2); border: 1px solid var(--border2);
    border-radius: 16px; width: 700px; max-width: 95vw;
    max-height: 88vh; overflow-y: auto;
    animation: slideUp 0.2s ease;
    box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,160,0.05);
  }
  @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }

  .gauge-wrap { position: relative; display: flex; align-items: center; justify-content: center; }
  .gauge-label { position: absolute; text-align: center; }

  .tab-line { height: 2px; background: var(--border); border-radius: 1px; overflow: hidden; }
  .tab-line-fill { height: 100%; background: var(--accent); border-radius: 1px; transition: width 0.3s ease; }

  .env-zone {
    border-radius: var(--r); padding: 10px 14px; border: 1px solid var(--border);
    background: var(--bg1); display: flex; align-items: center; justify-content: space-between;
  }

  .sparkline { display: inline-flex; align-items: flex-end; gap: 2px; height: 20px; }
  .sparkline span {
    width: 3px; background: var(--accent); border-radius: 1px; opacity: 0.6;
    transition: height 0.5s ease;
  }

  .thi-gauge { position: relative; }
  .section-label {
    font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--txt3); margin-bottom: 12px;
  }
  .stat-big { font-size: 36px; font-family: var(--font-mono); font-weight: 600; line-height: 1; }
  .stat-unit { font-size: 14px; font-family: var(--font-mono); color: var(--txt2); margin-left: 4px; }

  .recharts-tooltip-wrapper { outline: none; }
  .custom-tooltip {
    background: var(--bg3); border: 1px solid var(--border2);
    border-radius: 8px; padding: 10px 14px; font-family: var(--font-mono);
    font-size: 12px; color: var(--txt1);
  }

  .separator { height: 1px; background: var(--border); margin: 12px 0; }

  .chip {
    display: inline-flex; align-items: center; gap: 5px;
    background: var(--bg3); border: 1px solid var(--border2);
    border-radius: 6px; padding: 4px 10px;
    font-family: var(--font-mono); font-size: 11px; color: var(--txt2);
  }
  .header-glow {
    position: absolute; top: 0; left: 50%; transform: translateX(-50%);
    width: 400px; height: 1px; background: linear-gradient(90deg, transparent, var(--accent), transparent);
    opacity: 0.5;
  }
  .scan-line {
    position: absolute; inset: 0; pointer-events: none;
    background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,229,160,0.01) 2px, rgba(0,229,160,0.01) 4px);
    border-radius: inherit;
  }

  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
  .blink { animation: blink 1.5s ease infinite; }
  @keyframes slideInRight { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} }
  .slide-in { animation: slideInRight 0.3s ease both; }
`;
document.head.appendChild(style);

/* ─────────────────────────── DATA ─────────────────────────── */
const COWS = [
  { id:"C-401", name:"Elara",   breed:"Holstein",   awi:91, gait:1.2, rumination:482, temp:38.4, bcs:3.0, scc:82,  status:"ok",   alerts:[], lastSeen:"2m ago" },
  { id:"C-402", name:"Dora",    breed:"Holstein",   awi:47, gait:2.8, rumination:341, temp:38.9, bcs:2.5, scc:310, status:"crit", alerts:["Lameness Risk 85%","Low Rumination"], lastSeen:"1m ago" },
  { id:"C-403", name:"Freia",   breed:"Brown Swiss",awi:78, gait:1.4, rumination:445, temp:38.5, bcs:3.25,scc:95,  status:"ok",   alerts:[], lastSeen:"3m ago" },
  { id:"C-404", name:"Gala",    breed:"Holstein",   awi:62, gait:2.1, rumination:390, temp:39.1, bcs:2.75,scc:185, status:"warn", alerts:["Elevated Temp","Mastitis Risk 62%"], lastSeen:"5m ago" },
  { id:"C-405", name:"Hera",    breed:"Jersey",     awi:88, gait:1.1, rumination:510, temp:38.3, bcs:3.5, scc:74,  status:"ok",   alerts:[], lastSeen:"2m ago" },
  { id:"C-406", name:"Io",      breed:"Holstein",   awi:55, gait:2.4, rumination:368, temp:38.8, bcs:2.5, scc:240, status:"warn", alerts:["Social Stress — Displacement"], lastSeen:"4m ago" },
  { id:"C-407", name:"Juno",    breed:"Simmental",  awi:84, gait:1.3, rumination:498, temp:38.4, bcs:3.25,scc:88,  status:"ok",   alerts:[], lastSeen:"1m ago" },
  { id:"C-408", name:"Kora",    breed:"Holstein",   awi:71, gait:1.9, rumination:412, temp:38.6, bcs:3.0, scc:130, status:"warn", alerts:["BCS Declining"], lastSeen:"6m ago" },
  { id:"C-409", name:"Luna",    breed:"Brown Swiss",awi:93, gait:1.0, rumination:528, temp:38.2, bcs:3.5, scc:66,  status:"ok",   alerts:[], lastSeen:"2m ago" },
  { id:"C-410", name:"Mira",    breed:"Jersey",     awi:80, gait:1.5, rumination:460, temp:38.4, bcs:3.0, scc:102, status:"ok",   alerts:[], lastSeen:"3m ago" },
  { id:"C-411", name:"Nara",    breed:"Holstein",   awi:42, gait:3.1, rumination:298, temp:39.3, bcs:2.25,scc:410, status:"crit", alerts:["Acute Lameness","High SCC","Low BCS"], lastSeen:"1m ago" },
  { id:"C-412", name:"Orsa",    breed:"Simmental",  awi:76, gait:1.6, rumination:432, temp:38.5, bcs:3.0, scc:115, status:"ok",   alerts:[], lastSeen:"4m ago" },
];

const HERD_TREND = [
  { day:"Mon", awi:74, scc:168, lameness:2 },
  { day:"Tue", awi:76, scc:155, lameness:2 },
  { day:"Wed", awi:73, scc:162, lameness:3 },
  { day:"Thu", awi:78, scc:148, lameness:2 },
  { day:"Fri", awi:75, scc:172, lameness:3 },
  { day:"Sat", awi:80, scc:141, lameness:2 },
  { day:"Sun", awi:77, scc:145, lameness:2 },
];

const THI_DATA = Array.from({length:24}, (_,i) => ({
  h: i + "h",
  thi: 62 + Math.sin(i/4)*8 + (i > 12 && i < 18 ? 6 : 0) + Math.random()*2,
  temp: 19 + Math.sin(i/4)*4 + (i > 12 && i < 18 ? 4 : 0),
  humidity: 72 + Math.sin(i/3)*10 + Math.random()*3,
}));

const ZONES = [
  { name:"Barn A – North", thi:65, nh3:8,  status:"ok"   },
  { name:"Barn A – South", thi:71, nh3:14, status:"warn" },
  { name:"Milking Parlour", thi:74, nh3:18, status:"crit" },
  { name:"Calf Housing",    thi:62, nh3:6,  status:"ok"   },
  { name:"Dry Cow Unit",    thi:68, nh3:10, status:"warn" },
];

const ESG_DATA = [
  { m:"Jan", scc:210, target:180 },
  { m:"Feb", scc:198, target:175 },
  { m:"Mar", scc:186, target:170 },
  { m:"Apr", scc:172, target:165 },
  { m:"May", scc:159, target:160 },
  { m:"Jun", scc:145, target:155 },
];

const MODULES = [
  { id:"GaitGuard3D", icon: Activity, desc:"Biomechanical",     status:"online", last:"0.4s",  score:98 },
  { id:"EthoScan",    icon: Eye,      desc:"Behavioural",       status:"online", last:"1.1s",  score:95 },
  { id:"ThermoSync",  icon: Thermometer, desc:"Physiological",  status:"online", last:"0.8s",  score:99 },
  { id:"NutriTrack",  icon: Droplets, desc:"Management",        status:"warn",   last:"12.4s", score:72 },
];

/* ─────────────────────────── HELPERS ─────────────────────────── */
const statusColor = s => s==="ok"?"var(--accent)":s==="warn"?"var(--warn)":"var(--crit)";
const statusBadge = s => s==="ok"?"badge-ok":s==="warn"?"badge-warn":"badge-crit";
const awiColor = v => v>=80?"var(--accent)":v>=60?"var(--warn)":"var(--crit)";
const thiLabel = v => v<68?"Comfortable":v<72?"Mild Stress":v<78?"Moderate Stress":"Severe Stress";
const thiColor = v => v<68?"var(--accent)":v<72?"var(--warn)":v<78?"#ff8c42":"var(--crit)";
const fmt = n => n < 10 ? "0"+n : n;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div style={{color:"var(--txt2)",marginBottom:4,fontSize:10}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color,display:"flex",gap:8,justifyContent:"space-between"}}>
          <span>{p.name}</span><span style={{fontWeight:600}}>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ─────────────────────────── COMPONENTS ─────────────────────────── */

function AWIRing({ score, size = 100, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = awiColor(score);
  return (
    <div className="gauge-wrap" style={{width:size, height:size}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg3)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - fill}
          className="score-ring"
          style={{filter:`drop-shadow(0 0 6px ${color}66)`}}
        />
      </svg>
      <div className="gauge-label">
        <div style={{fontSize: size > 80 ? 22 : 16, fontFamily:"var(--font-mono)", fontWeight:600, color, lineHeight:1}}>{score}</div>
        <div style={{fontSize:9, color:"var(--txt3)", fontFamily:"var(--font-mono)", letterSpacing:"0.06em"}}>AWI</div>
      </div>
    </div>
  );
}

function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()),1000); return ()=>clearInterval(id); }, []);
  return (
    <span style={{fontFamily:"var(--font-mono)", fontSize:13, color:"var(--txt2)"}}>
      {fmt(t.getHours())}:{fmt(t.getMinutes())}:{fmt(t.getSeconds())} UTC
    </span>
  );
}

function KPICard({ label, value, unit, trend, trendLabel, icon: Icon, color, sub }) {
  const up = trend > 0;
  return (
    <div className="card" style={{flex:1, minWidth:0}}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12}}>
        <span className="section-label" style={{marginBottom:0}}>{label}</span>
        <div style={{width:32,height:32,borderRadius:8,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <Icon size={16} color={color}/>
        </div>
      </div>
      <div style={{display:"flex", alignItems:"flex-end", gap:2, marginBottom:6}}>
        <span className="stat-big" style={{color}}>{value}</span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {sub && <div style={{fontSize:11, color:"var(--txt3)", fontFamily:"var(--font-mono)", marginBottom:8}}>{sub}</div>}
      {trendLabel && (
        <div style={{display:"flex",alignItems:"center",gap:4, fontSize:12, color: up?"var(--ok)":"var(--warn)"}}>
          {up ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
          <span style={{fontFamily:"var(--font-mono)"}}>{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

function CowCard({ cow, onClick }) {
  const c = statusColor(cow.status);
  return (
    <div className="cow-card" onClick={() => onClick(cow)}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12}}>
        <div>
          <div style={{fontFamily:"var(--font-mono)", fontSize:13, fontWeight:600, color:"var(--txt1)"}}>{cow.id}</div>
          <div style={{fontSize:11, color:"var(--txt2)", marginTop:1}}>{cow.name} · {cow.breed}</div>
        </div>
        <AWIRing score={cow.awi} size={56} stroke={5}/>
      </div>

      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"6px 12px", marginBottom:10}}>
        {[
          ["RUMINATION", cow.rumination+"m", cow.rumination>420?"ok":"warn"],
          ["GAIT SCORE", cow.gait.toFixed(1), cow.gait<=1.5?"ok":cow.gait<=2.5?"warn":"crit"],
          ["TEMP",       cow.temp+"°C",       cow.temp<=38.8?"ok":cow.temp<=39.2?"warn":"crit"],
          ["SCC (×10³)", cow.scc,             cow.scc<200?"ok":cow.scc<300?"warn":"crit"],
        ].map(([k,v,s]) => (
          <div key={k}>
            <div style={{fontSize:9, color:"var(--txt3)", fontFamily:"var(--font-mono)", letterSpacing:"0.08em", marginBottom:1}}>{k}</div>
            <div style={{fontSize:13, fontFamily:"var(--font-mono)", fontWeight:500, color:statusColor(s)}}>{v}</div>
          </div>
        ))}
      </div>

      {cow.alerts.length > 0 ? (
        <div style={{display:"flex", flexDirection:"column", gap:3}}>
          {cow.alerts.slice(0,2).map((a,i) => (
            <div key={i} className={`badge ${cow.status==="crit"?"badge-crit":"badge-warn"}`} style={{width:"fit-content", fontSize:10}}>
              <AlertTriangle size={9}/>{a}
            </div>
          ))}
        </div>
      ) : (
        <div className="badge badge-ok" style={{width:"fit-content", fontSize:10}}>
          <CheckCircle size={9}/>All metrics nominal
        </div>
      )}

      <div style={{fontSize:10, color:"var(--txt3)", fontFamily:"var(--font-mono)", marginTop:8, display:"flex", alignItems:"center", gap:4}}>
        <div style={{width:5,height:5,borderRadius:"50%",background:c}}/>Last: {cow.lastSeen}
      </div>
    </div>
  );
}

function CowModal({ cow, onClose }) {
  if (!cow) return null;
  const radarData = [
    { metric:"Locomotion", value: Math.max(0, 100 - (cow.gait - 1)*25) },
    { metric:"Rumination", value: Math.min(100, (cow.rumination/520)*100) },
    { metric:"Thermal",    value: Math.max(0, 100 - (cow.temp - 38)*50) },
    { metric:"Udder Hlth", value: Math.max(0, 100 - (cow.scc/5)) },
    { metric:"Body Cond",  value: (cow.bcs / 5) * 100 },
    { metric:"Social",     value: cow.alerts.some(a=>a.includes("Social")) ? 35 : 88 },
  ];
  const hist = Array.from({length:7}, (_,i) => ({
    day: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],
    awi: Math.round(cow.awi + (Math.random()-0.5)*15),
    rum: Math.round(cow.rumination + (Math.random()-0.5)*60),
  }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        {/* Header */}
        <div style={{padding:"20px 24px", borderBottom:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontFamily:"var(--font-mono)", fontSize:22, fontWeight:600, color:awiColor(cow.awi)}}>{cow.id}</span>
              <span style={{color:"var(--txt2)", fontSize:14}}>{cow.name}</span>
              <span className={`badge ${statusBadge(cow.status)}`}>{cow.status.toUpperCase()}</span>
            </div>
            <div style={{fontSize:12, color:"var(--txt3)", marginTop:4}}>{cow.breed} · BCS {cow.bcs} · Last activity {cow.lastSeen}</div>
          </div>
          <button onClick={onClose} style={{background:"var(--bg3)",border:"1px solid var(--border)",color:"var(--txt2)",borderRadius:8,width:36,height:36,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <X size={16}/>
          </button>
        </div>

        <div style={{padding:"20px 24px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:20}}>
          {/* AWI + Radar */}
          <div className="card" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
            <div className="section-label">Welfare Profile</div>
            <AWIRing score={cow.awi} size={100} stroke={8}/>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} outerRadius={70}>
                <PolarGrid stroke="var(--border)" strokeDasharray="3 3"/>
                <PolarAngleAxis dataKey="metric" tick={{fill:"var(--txt2)",fontSize:9,fontFamily:"var(--font-mono)"}}/>
                <Radar dataKey="value" stroke={awiColor(cow.awi)} fill={awiColor(cow.awi)} fillOpacity={0.15} strokeWidth={2}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Metrics */}
          <div className="card">
            <div className="section-label">Vital Metrics</div>
            {[
              ["Gait Score", cow.gait.toFixed(1), "/5",  cow.gait<=1.5?"ok":cow.gait<=2.5?"warn":"crit"],
              ["Rumination", cow.rumination+"min","/day", cow.rumination>420?"ok":"warn"],
              ["Body Temp",  cow.temp+"°C",  "",         cow.temp<=38.8?"ok":cow.temp<=39.2?"warn":"crit"],
              ["Somatic CC", cow.scc+" ×10³","cells/mL", cow.scc<200?"ok":cow.scc<300?"warn":"crit"],
              ["BCS",        cow.bcs.toFixed(2),"/5",    cow.bcs>=2.75&&cow.bcs<=3.5?"ok":"warn"],
            ].map(([k,v,u,s]) => (
              <div className="metric-row" key={k}>
                <span style={{fontSize:12, color:"var(--txt2)", fontFamily:"var(--font-mono)"}}>{k}</span>
                <span style={{fontFamily:"var(--font-mono)", fontWeight:600, color:statusColor(s)}}>{v}<span style={{color:"var(--txt3)",fontWeight:400}}>{u}</span></span>
              </div>
            ))}
          </div>

          {/* AWI Trend */}
          <div className="card" style={{gridColumn:"1/-1"}}>
            <div className="section-label">7-Day AWI & Rumination History</div>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={hist}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3"/>
                <XAxis dataKey="day" tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="a" domain={[0,100]} hide/>
                <YAxis yAxisId="b" orientation="right" hide/>
                <Tooltip content={<CustomTooltip/>}/>
                <Line yAxisId="a" type="monotone" dataKey="awi" stroke={awiColor(cow.awi)} strokeWidth={2} dot={false} name="AWI"/>
                <Line yAxisId="b" type="monotone" dataKey="rum" stroke="var(--info)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" name="Rumination"/>
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Alerts */}
          {cow.alerts.length > 0 && (
            <div className="card" style={{gridColumn:"1/-1"}}>
              <div className="section-label">Active Alerts & Recommended Actions</div>
              {cow.alerts.map((a,i) => (
                <div key={i} className={`alert-item ${cow.status}`}>
                  <AlertTriangle size={16} color={cow.status==="crit"?"var(--crit)":"var(--warn)"} style={{flexShrink:0,marginTop:1}}/>
                  <div>
                    <div style={{fontSize:13, fontWeight:600, marginBottom:3}}>{a}</div>
                    <div style={{fontSize:11, color:"var(--txt2)"}}>
                      {a.includes("Lameness")    && "Inspect rear-left hoof. Schedule farrier within 48 hours."}
                      {a.includes("Rumination")   && "Review TMR composition. Check for social feed competition."}
                      {a.includes("Mastitis")     && "Run CMT test at next milking. Begin preventive protocol."}
                      {a.includes("Temp")         && "Increase water access. Monitor for clinical mastitis signs."}
                      {a.includes("Social")       && "Relocate to low-dominance group. Monitor cubicle access."}
                      {a.includes("BCS")          && "Adjust energy-dense concentrate allocation."}
                      {a.includes("SCC")          && "Flag for veterinary review. Isolate from bulk tank."}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── TABS ─────────────────────────── */

function CommandCenter() {
  const totalAlerts = COWS.filter(c=>c.alerts.length>0).length;
  const critCount   = COWS.filter(c=>c.status==="crit").length;
  const avgAWI      = Math.round(COWS.reduce((s,c)=>s+c.awi,0)/COWS.length);
  const avgSCC      = Math.round(COWS.reduce((s,c)=>s+c.scc,0)/COWS.length);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      {/* KPI Row */}
      <div style={{display:"flex",gap:14}}>
        <KPICard label="Avg Welfare Index" value={avgAWI} unit="" trend={1} trendLabel="+2.4 pts vs yesterday" icon={Heart} color="var(--accent)" sub="Herd of 12 cows"/>
        <KPICard label="Active Alerts" value={totalAlerts} unit="" trend={-1} trendLabel={critCount+" critical"} icon={Bell} color={critCount>0?"var(--crit)":"var(--warn)"} sub="Requires attention"/>
        <KPICard label="Avg SCC" value={avgSCC} unit="×10³" trend={-1} trendLabel="-12.3% vs last week" icon={Droplets} color="var(--info)" sub="Cells per mL"/>
        <KPICard label="System Uptime" value="99.8" unit="%" trend={1} trendLabel="All nodes online" icon={Wifi} color="var(--ok)" sub="4 modules active"/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.8fr 1fr",gap:14}}>
        {/* AWI Trend */}
        <div className="card">
          <div className="section-label">Herd Welfare Index — 7-Day Trend</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={HERD_TREND}>
              <defs>
                <linearGradient id="awiGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--accent)" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="sccGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--info)" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="var(--info)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="day" tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <ReferenceLine y={80} stroke="var(--accent)" strokeDasharray="4 4" strokeOpacity={0.3}/>
              <Area type="monotone" dataKey="awi" stroke="var(--accent)" strokeWidth={2} fill="url(#awiGrad)" name="AWI"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Alert Feed */}
        <div className="card" style={{display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div className="section-label" style={{marginBottom:0}}>Live Alert Feed</div>
            <div className="pulse-dot"/>
          </div>
          <div style={{flex:1, overflowY:"auto", display:"flex", flexDirection:"column", gap:6}}>
            {COWS.filter(c=>c.alerts.length>0).flatMap(c=>c.alerts.map((a,i)=>({cow:c, alert:a, key:c.id+i}))).map(({cow,alert,key})=>(
              <div key={key} className={`alert-item ${cow.status}`} style={{marginBottom:0, padding:"8px 10px"}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:statusColor(cow.status),flexShrink:0,marginTop:4}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:11,fontWeight:600,fontFamily:"var(--font-mono)",color:statusColor(cow.status)}}>{cow.id}</div>
                  <div style={{fontSize:11,color:"var(--txt2)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{alert}</div>
                </div>
                <ChevronRight size={12} color="var(--txt3)"/>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Module Status */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {MODULES.map(m => (
          <div key={m.id} className={`card ${m.status==="warn"?"card-warn":""}`}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
              <m.icon size={20} color={m.status==="online"?"var(--accent)":"var(--warn)"}/>
              <span className={`badge ${m.status==="online"?"badge-ok":"badge-warn"}`} style={{fontSize:9}}>
                {m.status==="online"?"● ONLINE":"⚠ WARN"}
              </span>
            </div>
            <div style={{fontFamily:"var(--font-mono)",fontWeight:600,fontSize:13,marginBottom:2}}>{m.id}</div>
            <div style={{fontSize:11,color:"var(--txt3)",marginBottom:10}}>{m.desc}</div>
            <div style={{fontSize:10,color:"var(--txt2)",fontFamily:"var(--font-mono)",marginBottom:4}}>Reliability</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width:m.score+"%",background:m.score>90?"var(--accent)":"var(--warn)"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:10,color:"var(--txt3)",fontFamily:"var(--font-mono)"}}>
              <span>{m.score}%</span><span>Δ {m.last}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HerdMonitor() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const filtered = filter==="all" ? COWS : COWS.filter(c=>c.status===filter);
  return (
    <div>
      {/* Filter */}
      <div style={{display:"flex",gap:8,marginBottom:16,alignItems:"center"}}>
        <span style={{fontSize:12,color:"var(--txt2)",fontFamily:"var(--font-mono)"}}>FILTER:</span>
        {["all","ok","warn","crit"].map(f => (
          <button key={f} onClick={()=>setFilter(f)}
            style={{background:filter===f?"var(--accent-dim)":"var(--bg3)",border:`1px solid ${filter===f?"rgba(0,229,160,0.3)":"var(--border)"}`,color:filter===f?"var(--accent)":"var(--txt2)",padding:"4px 14px",borderRadius:6,cursor:"pointer",fontSize:12,fontFamily:"var(--font-mono)",transition:"all 0.15s"}}>
            {f.toUpperCase()} {f!=="all" && `(${COWS.filter(c=>c.status===f).length})`}
          </button>
        ))}
        <span style={{marginLeft:"auto",fontSize:11,color:"var(--txt3)",fontFamily:"var(--font-mono)"}}>{filtered.length} animals · Click for detail</span>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12}}>
        {filtered.map(c => <CowCard key={c.id} cow={c} onClick={setSelected}/>)}
      </div>

      {selected && <CowModal cow={selected} onClose={()=>setSelected(null)}/>}
    </div>
  );
}

function PredictiveAlerts() {
  const allAlerts = COWS.filter(c=>c.alerts.length>0).flatMap(c=>c.alerts.map(a=>({...c,alertText:a})));
  const sorted = [...allAlerts].sort((a,b)=> (b.status==="crit"?2:b.status==="warn"?1:0) - (a.status==="crit"?2:a.status==="warn"?1:0));
  const probs = {"Lameness Risk 85%":85,"Low Rumination":68,"Elevated Temp":72,"Mastitis Risk 62%":62,"Social Stress — Displacement":55,"BCS Declining":61,"Acute Lameness":94,"High SCC":88,"Low BCS":71};

  return (
    <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:20}}>
      <div>
        <div className="section-label">Active Predictive Alerts — Priority Queue</div>
        {sorted.map((item,i) => {
          const prob = probs[item.alertText] || 65;
          return (
            <div key={i} className={`alert-item ${item.status}`} style={{marginBottom:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:`${statusColor(item.status)}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <AlertTriangle size={14} color={statusColor(item.status)}/>
              </div>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontFamily:"var(--font-mono)",fontWeight:600,fontSize:13}}>{item.id} <span style={{color:"var(--txt2)",fontWeight:400}}>— {item.alertText}</span></span>
                  <span style={{fontFamily:"var(--font-mono)",color:statusColor(item.status),fontSize:13,fontWeight:600}}>{prob}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width:prob+"%",background:statusColor(item.status)}}/>
                </div>
                <div style={{fontSize:11,color:"var(--txt3)",marginTop:4}}>
                  Predicted onset: {item.status==="crit"?"< 12h":"12–48h"} · Priority: {item.status.toUpperCase()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div className="card card-accent">
          <div className="section-label">LSTM Prediction Engine</div>
          <div style={{fontSize:11,color:"var(--txt2)",lineHeight:1.7,fontFamily:"var(--font-mono)"}}>
            <div style={{color:"var(--accent)",marginBottom:6}}>// Active Models</div>
            <div>· Lameness classifier <span style={{color:"var(--accent)"}}>v3.2</span></div>
            <div>· Mastitis predictor <span style={{color:"var(--accent)"}}>v2.8</span></div>
            <div>· Heat stress model <span style={{color:"var(--accent)"}}>v1.9</span></div>
            <div>· SCC forecast <span style={{color:"var(--accent)"}}>v2.1</span></div>
            <div style={{marginTop:10,color:"var(--txt3)"}}>// Last retrain: 6h ago</div>
            <div style={{color:"var(--txt3)"}}>// Accuracy (28d): 91.4%</div>
          </div>
        </div>
        <div className="card">
          <div className="section-label">Alert Summary</div>
          {[["Critical",sorted.filter(a=>a.status==="crit").length,"var(--crit)"],
            ["Warning", sorted.filter(a=>a.status==="warn").length,"var(--warn)"],
            ["Total",   sorted.length,"var(--txt1)"]].map(([l,n,c])=>(
            <div className="metric-row" key={l}>
              <span style={{fontSize:12,color:"var(--txt2)"}}>{l}</span>
              <span style={{fontFamily:"var(--font-mono)",fontSize:20,fontWeight:600,color:c}}>{n}</span>
            </div>
          ))}
          <div style={{marginTop:12,padding:"10px",background:"var(--bg3)",borderRadius:6,fontSize:11,color:"var(--txt2)",fontFamily:"var(--font-mono)",lineHeight:1.6}}>
            <span style={{color:"var(--accent)"}}>Recommended:</span> Schedule vet inspection for C-402, C-411 within 12 hours. Monitor C-404, C-406, C-408 closely.
          </div>
        </div>
      </div>
    </div>
  );
}

function Environment() {
  const avgTHI = Math.round(THI_DATA.reduce((s,d)=>s+d.thi,0)/THI_DATA.length);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14}}>
        <div className="card" style={{textAlign:"center"}}>
          <div className="section-label">Current THI</div>
          <div className="stat-big" style={{color:thiColor(avgTHI),marginBottom:4}}>{avgTHI}</div>
          <span className={`badge ${avgTHI<68?"badge-ok":avgTHI<72?"badge-warn":"badge-crit"}`}>{thiLabel(avgTHI)}</span>
          <div style={{fontSize:11,color:"var(--txt3)",marginTop:8,fontFamily:"var(--font-mono)"}}>Temperature Humidity Index</div>
        </div>
        <div className="card" style={{textAlign:"center"}}>
          <div className="section-label">Avg Barn Temp</div>
          <div className="stat-big" style={{color:"var(--info)",marginBottom:4}}>21.4<span className="stat-unit">°C</span></div>
          <div style={{fontSize:11,color:"var(--txt3)",fontFamily:"var(--font-mono)"}}>Target range: 10–24°C</div>
        </div>
        <div className="card" style={{textAlign:"center"}}>
          <div className="section-label">Avg NH₃ Level</div>
          <div className="stat-big" style={{color:"var(--warn)",marginBottom:4}}>12<span className="stat-unit">ppm</span></div>
          <span className="badge badge-warn">Elevated — Parlour Zone</span>
        </div>
      </div>

      <div className="card">
        <div className="section-label">24-Hour THI & Temperature Profile</div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={THI_DATA}>
            <defs>
              <linearGradient id="thiG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--warn)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--warn)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false}/>
            <XAxis dataKey="h" tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false} interval={3}/>
            <YAxis tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
            <Tooltip content={<CustomTooltip/>}/>
            <ReferenceLine y={68} stroke="var(--accent)" strokeDasharray="4 4" strokeOpacity={0.4} label={{value:"Safe",fill:"var(--accent)",fontSize:9,fontFamily:"var(--font-mono)"}}/>
            <ReferenceLine y={72} stroke="var(--warn)" strokeDasharray="4 4" strokeOpacity={0.4}/>
            <Area type="monotone" dataKey="thi" stroke="var(--warn)" strokeWidth={2} fill="url(#thiG)" name="THI"/>
            <Line type="monotone" dataKey="temp" stroke="var(--info)" strokeWidth={1.5} dot={false} name="Temp °C" strokeDasharray="5 5"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        <div className="card">
          <div className="section-label">Zone Microclimatic Status</div>
          {ZONES.map(z => (
            <div key={z.name} className="env-zone" style={{marginBottom:8}}>
              <div>
                <div style={{fontSize:12,fontWeight:600,marginBottom:2}}>{z.name}</div>
                <div style={{fontSize:10,color:"var(--txt3)",fontFamily:"var(--font-mono)"}}>THI: {z.thi} · NH₃: {z.nh3}ppm</div>
              </div>
              <span className={`badge ${statusBadge(z.status)}`}>{z.status.toUpperCase()}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="section-label">Automated Mitigation Log</div>
          {[
            { time:"14:32", action:"Activated cooling fans — Barn A South", type:"warn" },
            { time:"14:28", action:"Curtains opened — Milking Parlour (NH₃ >15ppm)", type:"crit" },
            { time:"13:55", action:"Misters activated — Barn A (THI >70)", type:"warn" },
            { time:"12:10", action:"Ventilation nominal — All zones", type:"ok" },
            { time:"09:40", action:"Morning baseline calibrated — All sensors", type:"ok" },
          ].map((e,i) => (
            <div key={i} className="metric-row">
              <span style={{fontFamily:"var(--font-mono)",fontSize:10,color:"var(--txt3)",flexShrink:0,marginRight:8}}>{e.time}</span>
              <span style={{fontSize:12,color:"var(--txt2)",flex:1}}>{e.action}</span>
              <div style={{width:6,height:6,borderRadius:"50%",background:statusColor(e.type),flexShrink:0}}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ESGReports() {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[
          { label:"SCC Reduction", value:"-18%",     sub:"vs Q1 baseline",            color:"var(--accent)", icon:TrendingDown },
          { label:"Vet Interventions", value:"-22%", sub:"Emergency calls avoided",   color:"var(--ok)",    icon:CheckCircle  },
          { label:"Lactation Extension",value:"+1.3",sub:"Additional lactations/cow", color:"var(--info)",  icon:ArrowUpRight  },
        ].map(k => (
          <div key={k.label} className="card card-accent" style={{textAlign:"center"}}>
            <k.icon size={20} color={k.color} style={{margin:"0 auto 8px"}}/>
            <div className="stat-big" style={{color:k.color}}>{k.value}</div>
            <div className="section-label" style={{marginTop:6,marginBottom:2}}>{k.label}</div>
            <div style={{fontSize:11,color:"var(--txt3)"}}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:14}}>
        <div className="card">
          <div className="section-label">SCC Trend vs Target (×10³ cells/mL)</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ESG_DATA} barGap={4}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="m" tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"var(--txt3)",fontSize:10,fontFamily:"var(--font-mono)"}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="scc" name="Actual SCC" fill="var(--info)" fillOpacity={0.7} radius={[3,3,0,0]}/>
              <Bar dataKey="target" name="Target SCC" fill="var(--accent)" fillOpacity={0.4} radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-label">ESG Compliance Status</div>
          {[
            ["Welfair Quality Std.", "Compliant",  "ok"],
            ["GDPR (Video Anonym.)", "Compliant",  "ok"],
            ["AES-256 Encryption",   "Active",     "ok"],
            ["Methane Monitoring",   "Active",     "ok"],
            ["ESG Auto-Report",      "Q2 Due",     "warn"],
            ["Blockchain Traceab.",  "In Progress","warn"],
          ].map(([k,v,s]) => (
            <div className="metric-row" key={k}>
              <span style={{fontSize:12,color:"var(--txt2)"}}>{k}</span>
              <span className={`badge ${statusBadge(s)}`}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AWI Formula */}
      <div className="card card-accent">
        <div className="section-label">Animal Welfare Index — Calculation Model</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:20,alignItems:"center"}}>
          <div style={{fontFamily:"var(--font-mono)",fontSize:14,textAlign:"center",color:"var(--accent)",letterSpacing:"0.05em"}}>
            AWI = w₁(B<sub>v</sub>) + w₂(P<sub>h</sub>) + w₃(E<sub>c</sub>) + w₄(M<sub>g</sub>)
          </div>
          <div style={{width:1,height:60,background:"var(--border)"}}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[["B_v","Behavioural","0.30"],["P_h","Physiological","0.30"],["E_c","Environmental","0.20"],["M_g","Management","0.20"]].map(([k,n,w])=>(
              <div key={k} style={{background:"var(--bg3)",borderRadius:6,padding:"8px 10px"}}>
                <div style={{fontFamily:"var(--font-mono)",fontSize:12,color:"var(--accent)",fontWeight:600}}>{k}</div>
                <div style={{fontSize:11,color:"var(--txt2)"}}>{n}</div>
                <div style={{fontFamily:"var(--font-mono)",fontSize:11,color:"var(--txt3)"}}>weight: {w}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── APP ─────────────────────────── */
const TABS = [
  { id:"cmd",    label:"Command Center",   icon: Layers,   comp: CommandCenter  },
  { id:"herd",   label:"Herd Monitor",     icon: Activity, comp: HerdMonitor    },
  { id:"alerts", label:"Predictive Alerts",icon: Bell,     comp: PredictiveAlerts },
  { id:"env",    label:"Environment",      icon: Wind,     comp: Environment    },
  { id:"esg",    label:"ESG & Reports",    icon: Leaf,     comp: ESGReports     },
];

export default function App() {
  const [tab, setTab] = useState("cmd");
  const Active = TABS.find(t=>t.id===tab).comp;
  const critCount = COWS.filter(c=>c.status==="crit").length;

  return (
    <div style={{display:"flex",height:"100vh",overflow:"hidden",background:"var(--bg0)"}}>
      {/* Sidebar */}
      <aside style={{width:220,flexShrink:0,background:"var(--bg1)",borderRight:"1px solid var(--border)",display:"flex",flexDirection:"column",padding:"0"}}>
        {/* Logo */}
        <div style={{padding:"20px 16px 16px",borderBottom:"1px solid var(--border)"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
            <div style={{width:32,height:32,borderRadius:8,background:"var(--accent-dim)",border:"1px solid rgba(0,229,160,0.3)",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Activity size={16} color="var(--accent)"/>
            </div>
            <div>
              <div style={{fontFamily:"var(--font-mono)",fontWeight:600,fontSize:14,color:"var(--txt1)",lineHeight:1}}>CattlePulse</div>
              <div style={{fontFamily:"var(--font-mono)",fontSize:9,color:"var(--accent)",letterSpacing:"0.1em",lineHeight:1.5}}>AI DIGITAL TWIN</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,marginTop:8}}>
            <div className="pulse-dot"/>
            <span style={{fontFamily:"var(--font-mono)",fontSize:10,color:"var(--txt3)"}}>LIVE · 12 ANIMALS</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{flex:1,padding:"12px 8px",display:"flex",flexDirection:"column",gap:2}}>
          <div className="section-label" style={{padding:"4px 8px",marginBottom:4}}>NAVIGATION</div>
          {TABS.map(t => (
            <div key={t.id} className={`nav-item ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)}>
              <t.icon size={15}/>
              <span>{t.label}</span>
              {t.id==="alerts" && critCount > 0 && (
                <span style={{marginLeft:"auto",background:"var(--crit)",color:"white",borderRadius:"50%",width:17,height:17,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontFamily:"var(--font-mono)",fontWeight:700,flexShrink:0}}>{critCount}</span>
              )}
            </div>
          ))}
        </nav>

        {/* Status */}
        <div style={{padding:"12px 16px",borderTop:"1px solid var(--border)"}}>
          <div className="section-label" style={{marginBottom:8}}>SYSTEM STATUS</div>
          {[["Edge Nodes","4/4 Online","ok"],["Cloud Sync","Active","ok"],["Model Upd.","6h ago","ok"]].map(([k,v,s])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
              <span style={{fontSize:10,color:"var(--txt3)",fontFamily:"var(--font-mono)"}}>{k}</span>
              <span style={{fontSize:10,color:statusColor(s),fontFamily:"var(--font-mono)"}}>{v}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* Top Bar */}
        <header style={{height:54,flexShrink:0,background:"var(--bg1)",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",padding:"0 24px",gap:16,position:"relative"}}>
          <div className="header-glow"/>
          <div>
            <div style={{fontFamily:"var(--font-cond)",fontSize:18,fontWeight:700,letterSpacing:"0.04em",color:"var(--txt1)"}}>
              {TABS.find(t=>t.id===tab).label}
            </div>
          </div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:12}}>
            <div style={{display:"flex",alignItems:"center",gap:6,background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:8,padding:"5px 12px"}}>
              <Shield size={12} color="var(--accent)"/>
              <span style={{fontFamily:"var(--font-mono)",fontSize:10,color:"var(--txt2)"}}>AES-256</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:8,padding:"5px 12px"}}>
              <Cpu size={12} color="var(--info)"/>
              <span style={{fontFamily:"var(--font-mono)",fontSize:10,color:"var(--txt2)"}}>Edge AI · Active</span>
            </div>
            <LiveClock/>
          </div>
        </header>

        {/* Content */}
        <main style={{flex:1,overflowY:"auto",padding:"24px",background:"var(--bg0)"}}>
          <Active/>
        </main>
      </div>
    </div>
  );
}
