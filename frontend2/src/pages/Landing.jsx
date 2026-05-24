import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LINES = [
  { delay: 0,    text: '> initialising moodlift v2.0…',          color: '#4ade80' },
  { delay: 500,  text: '> loading emotion detection engine…',     color: '#4ade80' },
  { delay: 1100, text: '> DeepFace model: OK',                    color: '#4ade80' },
  { delay: 1600, text: '> socket bridge: READY',                  color: '#4ade80' },
  { delay: 2100, text: '> face detection: ONLINE',                color: '#4ade80' },
  { delay: 2500, text: '> AI chat module: LOADED',                color: '#4ade80' },
  { delay: 2900, text: '> AI interview engine: STANDBY',          color: '#4ade80' },
  { delay: 3300, text: '> system status: ALL SYSTEMS GO',         color: '#00ffcc' },
  { delay: 3800, text: '> welcome to real-time emotion AI ──────', color: '#555' },
];

const FEATURES = [
  { icon: '◈', title: 'EMOTION DETECT',  desc: '7-class real-time facial emotion recognition via DeepFace + WebSocket bridge under 80ms latency', color: '#06b6d4' },
  { icon: '◉', title: 'AI CHAT',         desc: 'Contextual conversation engine that adapts tone and response style based on your detected emotional state', color: '#4ade80' },
  { icon: '◆', title: 'AI INTERVIEW',    desc: 'Smart mock interview coach with emotion-aware feedback, pacing analysis, and confidence scoring', color: '#a78bfa' },
  { icon: '◎', title: 'SESSION STATS',   desc: 'Confidence trends, emotion breakdown charts, detection history log and exportable session reports', color: '#fb923c' },
];

const ASCII = `
 ███╗   ███╗ ██████╗  ██████╗ ██████╗ ██╗     ██╗███████╗████████╗
 ████╗ ████║██╔═══██╗██╔═══██╗██╔══██╗██║     ██║██╔════╝╚══██╔══╝
 ██╔████╔██║██║   ██║██║   ██║██║  ██║██║     ██║█████╗     ██║
 ██║╚██╔╝██║██║   ██║██║   ██║██║  ██║██║     ██║██╔══╝     ██║
 ██║ ╚═╝ ██║╚██████╔╝╚██████╔╝██████╔╝███████╗██║██║        ██║
 ╚═╝     ╚═╝ ╚═════╝  ╚═════╝ ╚═════╝ ╚══════╝╚═╝╚═╝        ╚═╝
`.trim();

export default function Landing() {
  const nav = useNavigate();
  const [shown, setShown]   = useState([]);
  const [cursor, setCursor] = useState(true);
  const [hovered, setHovered] = useState(null);
  const termRef = useRef(null);

  useEffect(() => {
    const timers = LINES.map((l, i) => setTimeout(() => setShown(p => [...p, i]), l.delay));
    const blink = setInterval(() => setCursor(c => !c), 530);
    return () => { timers.forEach(clearTimeout); clearInterval(blink); };
  }, []);

  useEffect(() => { termRef.current?.scrollTo(0, 9999); }, [shown]);

  const allDone = shown.length === LINES.length;

  return (
    <div style={S.root}>
      <div style={S.scanlines} />
      <div style={S.crtGlow} />
      {/* Scan line sweep */}
      <div style={S.scanSweep} />

      {/* Title bar */}
      <div style={S.titleBar}>
        <div style={S.trafficLights}>
          <span style={{ ...S.dot, background: '#ff5f57' }} />
          <span style={{ ...S.dot, background: '#febc2e' }} />
          <span style={{ ...S.dot, background: '#28c840' }} />
        </div>
        <span style={S.titleBarText}>visitor@moodlift — bash — 120×38</span>
        <div style={{ width: 52 }} />
      </div>

      {/* Terminal body */}
      <div style={S.term} ref={termRef}>
        <pre style={S.ascii}>{ASCII}</pre>
        <p style={S.sub}>// Real-Time Emotion Intelligence Platform</p>
        <div style={S.divider} />

        <div style={S.bootLines}>
          {LINES.map((l, i) => shown.includes(i) && (
            <div key={i} style={{ ...S.line, color: l.color, animation: 'fadeIn .2s ease' }}>
              {l.text}
            </div>
          ))}
        </div>

        {allDone && (
          <div style={S.promptWrap}>
            <span style={S.promptGreen}>visitor@moodlift:~$&nbsp;</span>
            <span style={{ color: '#4ade80', animation: 'blink 1s step-end infinite' }}>{cursor ? '█' : '\u00a0'}</span>
          </div>
        )}

        {shown.length >= 6 && (
          <div style={{ marginTop: 16, marginBottom: 4 }}>
            <p style={S.welcomeText}>
              <span style={{ color: '#555' }}># </span>
              Type <code style={S.code}>'help'</code> to list commands, or use the interface below.
            </p>
          </div>
        )}

        {allDone && (
          <>
            <div style={S.ctaRow}>
              <button
                style={{ ...S.btnPrimary, ...(hovered === 'login' ? S.btnPrimaryHover : {}) }}
                onMouseEnter={() => setHovered('login')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => nav('/login')}
              >
                <span>▶</span> LOGIN
              </button>
              <button
                style={{ ...S.btnSecondary, ...(hovered === 'reg' ? S.btnSecondaryHover : {}) }}
                onMouseEnter={() => setHovered('reg')}
                onMouseLeave={() => setHovered(null)}
                onClick={() => nav('/register')}
              >
                <span>+</span> REGISTER
              </button>
              <div style={S.demoHint}>
                demo: <code style={S.code}>demo@moodlift.com</code> / <code style={S.code}>demo123</code>
              </div>
            </div>

            <div style={S.sectionLabel}>// MODULES</div>
            <div style={S.featureGrid}>
              {FEATURES.map((f, i) => (
                <div key={i} style={{ ...S.featureCard, animationDelay: `${i * 80}ms`, animation: 'fadeIn .3s ease both' }}>
                  <div style={{ ...S.featureIcon, color: f.color }}>{f.icon}</div>
                  <div style={{ ...S.featureTitle, color: f.color }}>{f.title}</div>
                  <div style={S.featureDesc}>{f.desc}</div>
                  <div style={{ ...S.featureLine, background: f.color }} />
                </div>
              ))}
            </div>

            <div style={S.footer}>
              <span style={{ color: '#333' }}>──────</span>
              <span style={{ color: '#444', fontSize: 11, letterSpacing: 2 }}> MOODLIFT v2.0 · EMOTION AI PLATFORM · {new Date().getFullYear()} </span>
              <span style={{ color: '#333' }}>──────</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const S = {
  root: {
    minHeight: '100vh',
    background: '#0d1117',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: '40px 20px 60px',
    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    position: 'relative',
    overflow: 'hidden',
  },
  scanlines: {
    position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
    background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px)',
  },
  crtGlow: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
    background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(0,255,100,0.05) 0%, transparent 70%)',
  },
  scanSweep: {
    position: 'fixed', left: 0, right: 0, height: '3px',
    background: 'linear-gradient(transparent, rgba(74,222,128,0.15), transparent)',
    zIndex: 1, pointerEvents: 'none',
    animation: 'scan 6s linear infinite',
  },
  titleBar: {
    width: '100%', maxWidth: 920,
    background: '#161b22', borderRadius: '12px 12px 0 0',
    border: '1px solid #30363d', borderBottom: 'none',
    padding: '10px 16px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    position: 'relative', zIndex: 2,
  },
  trafficLights: { display: 'flex', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: '50%', display: 'inline-block' },
  titleBarText: { fontSize: 11, color: '#6e7681', letterSpacing: 1 },
  term: {
    width: '100%', maxWidth: 920,
    background: '#0d1117',
    border: '1px solid #30363d',
    borderRadius: '0 0 12px 12px',
    padding: '28px 32px 40px',
    position: 'relative', zIndex: 2,
    boxShadow: '0 0 80px rgba(0,255,100,0.04), 0 20px 60px rgba(0,0,0,0.5)',
    overflowY: 'auto', maxHeight: 'calc(100vh - 120px)',
  },
  ascii: {
    color: '#4ade80',
    fontSize: 'clamp(4px, 1.1vw, 10.5px)',
    lineHeight: 1.25,
    marginBottom: 16,
    textShadow: '0 0 12px rgba(74,222,128,0.6)',
    whiteSpace: 'pre',
    overflowX: 'auto',
  },
  sub: {
    color: '#4ade80', fontSize: 12, letterSpacing: 3,
    marginBottom: 20, opacity: 0.7,
  },
  divider: { borderTop: '1px solid #1f2937', marginBottom: 20 },
  bootLines: { display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 10 },
  line: { fontSize: 12, lineHeight: 1.7 },
  promptWrap: { display: 'flex', alignItems: 'center', marginTop: 8, marginBottom: 24 },
  promptGreen: { color: '#4ade80', fontSize: 13 },
  welcomeText: { color: '#6b7280', fontSize: 12, marginBottom: 6 },
  code: {
    background: '#161b22', color: '#4ade80',
    padding: '1px 6px', borderRadius: 3, fontSize: 11,
    border: '1px solid #30363d',
  },
  ctaRow: {
    display: 'flex', gap: 12, margin: '20px 0 28px',
    flexWrap: 'wrap', alignItems: 'center',
  },
  btnPrimary: {
    padding: '11px 28px', background: 'transparent',
    border: '1px solid #4ade80', color: '#4ade80',
    fontFamily: 'inherit', fontSize: 12, letterSpacing: 3,
    cursor: 'pointer', borderRadius: 4,
    display: 'flex', alignItems: 'center', gap: 8,
    transition: 'all .15s',
  },
  btnPrimaryHover: {
    background: '#4ade8010',
    boxShadow: '0 0 16px rgba(74,222,128,0.2)',
  },
  btnSecondary: {
    padding: '11px 28px', background: 'transparent',
    border: '1px solid #30363d', color: '#6e7681',
    fontFamily: 'inherit', fontSize: 12, letterSpacing: 3,
    cursor: 'pointer', borderRadius: 4,
    display: 'flex', alignItems: 'center', gap: 8,
    transition: 'all .15s',
  },
  btnSecondaryHover: {
    border: '1px solid #555', color: '#aaa',
  },
  demoHint: {
    fontSize: 11, color: '#444', marginLeft: 8,
    letterSpacing: 0.5,
  },
  sectionLabel: {
    fontSize: 10, color: '#444', letterSpacing: 3,
    marginBottom: 14, marginTop: 4,
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 12, marginBottom: 32,
  },
  featureCard: {
    background: '#0d1117',
    border: '1px solid #1f2937',
    borderRadius: 8, padding: '18px 16px',
    position: 'relative', overflow: 'hidden',
    transition: 'border-color .2s',
  },
  featureIcon: { fontSize: 22, marginBottom: 10, display: 'block' },
  featureTitle: { fontSize: 10, letterSpacing: 3, marginBottom: 8, fontWeight: 700 },
  featureDesc: { color: '#4b5563', fontSize: 11, lineHeight: 1.7 },
  featureLine: {
    position: 'absolute', bottom: 0, left: 0,
    width: '40%', height: '1px', opacity: 0.4,
  },
  footer: {
    textAlign: 'center', paddingTop: 16,
    borderTop: '1px solid #1f2937',
    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0,
  },
};
