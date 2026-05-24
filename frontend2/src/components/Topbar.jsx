import React, { useState } from 'react';

// Mocking external dependencies so it runs perfectly in Canvas
const useLocation = () => ({ pathname: '/app/emotion' });

const PAGE_META = {
  '/app/emotion':   { title: 'Emotion Detector', subtitle: 'Real-time facial emotion recognition', color: '#a3e635' }, // Using the new lime accent
  '/app/chat':      { title: 'AI Chat',          subtitle: 'Emotion-aware conversation engine',    color: '#0ea5e9' },
  '/app/interview': { title: 'AI Interview',     subtitle: 'Mock interview with emotion feedback', color: '#a855f7' },
  '/app/history':   { title: 'Session History',  subtitle: 'Past sessions and emotion trends',     color: '#f43f5e' },
  '/app/settings':  { title: 'Settings',         subtitle: 'Preferences and account config',       color: '#71717a' },
};

export default function Topbar({ connected = true, pythonReady = true, sessionActive = true, fps = 24 }) {
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] || PAGE_META['/app/emotion'];
  
  // Initialize time
  const [time] = useState(() => new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }));

  return (
    <header style={S.topbar}>
      {/* Page title area */}
      <div style={S.titleArea}>
        <div style={{ ...S.pageAccent, background: meta.color }} />
        <div>
          <div style={S.pageTitle}>{meta.title}</div>
          <div style={S.pageSubtitle}>{meta.subtitle}</div>
        </div>
      </div>

      {/* Right: status pills + time */}
      <div style={S.rightArea}>
        <StatusPill active={connected}   label="SOCKET" />
        <StatusPill active={pythonReady} label="ENGINE" />
        
        {sessionActive && (
          <div style={S.fpsBadge}>
            <span style={{ color: '#fff' }}>{fps}</span> <span style={{ color: '#71717a', fontSize: 10, marginLeft: 2 }}>FPS</span>
          </div>
        )}
        
        <div style={S.divider} />
        
        <div style={S.timeBadge}>{time}</div>
      </div>
    </header>
  );
}

// Custom Styled Pill matching the Synerque Sidebar UI
function StatusPill({ active, label }) {
  const color = active ? '#a3e635' : '#ef4444'; // Synerque Lime or Red
  const bg = active ? '#a3e63515' : '#ef444415';
  const border = active ? '#a3e63530' : '#ef444430';
  
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '6px 12px', borderRadius: '8px', // Matched border-radius
      border: `1px solid ${border}`,
      background: bg,
    }}>
      <div style={{
        width: 6, height: 6, borderRadius: '50%',
        background: color,
        boxShadow: active ? `0 0 8px ${color}` : 'none',
      }} />
      <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: color }}>
        {label}
      </span>
    </div>
  );
}

// --- Styles mapping the dark, minimalist aesthetic ---
const S = {
  topbar: {
    height: 72, 
    borderBottom: '1px solid #262626',
    background: '#141414', // Matches the Sidebar background
    display: 'flex', 
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    flexShrink: 0,
    fontFamily: 'Inter, -apple-system, sans-serif',
  },
  titleArea: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: 16 
  },
  pageAccent: { 
    width: 4, 
    height: 24, 
    borderRadius: 2, 
    flexShrink: 0 
  },
  pageTitle: { 
    fontSize: 16, 
    fontWeight: 600, 
    color: '#ffffff', 
    letterSpacing: '-0.01em' 
  },
  pageSubtitle: { 
    fontSize: 12, 
    color: '#71717a', 
    marginTop: 2 
  },
  rightArea: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: 12 
  },
  fpsBadge: {
    display: 'flex',
    alignItems: 'baseline',
    fontSize: 12, 
    fontWeight: 600, 
    background: '#222222', 
    padding: '6px 12px',
    borderRadius: '8px', 
    border: '1px solid #333333',
  },
  divider: {
    width: 1,
    height: 20,
    background: '#333333',
    margin: '0 4px',
  },
  timeBadge: {
    fontSize: 13, 
    fontWeight: 500,
    color: '#a1a1aa',
    padding: '6px 0 6px 4px',
  },
};