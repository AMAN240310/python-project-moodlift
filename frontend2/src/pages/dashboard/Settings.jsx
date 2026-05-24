import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Settings() {
  const { user } = useAuth();
  const [socketUrl, setSocketUrl]     = useState('http://localhost:3001');
  const [captureMs, setCaptureMs]     = useState(150);
  const [jpegQuality, setJpegQuality] = useState(0.55);
  const [saved, setSaved]             = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={S.root}>
      <div style={S.grid} />
      <div style={S.inner}>
        <div style={S.sectionLabel}>// SETTINGS</div>
        <h2 style={S.title}>Configuration</h2>

        {/* Account */}
        <div style={S.section}>
          <div style={S.sectionTitle}>ACCOUNT</div>
          <div style={S.row}>
            <span style={S.rowLabel}>Name</span>
            <span style={S.rowVal}>{user?.name || '—'}</span>
          </div>
          <div style={S.row}>
            <span style={S.rowLabel}>Email</span>
            <span style={S.rowVal}>{user?.email || '—'}</span>
          </div>
          <div style={S.row}>
            <span style={S.rowLabel}>Session type</span>
            <span style={{ ...S.rowVal, color: '#fbbf24' }}>DEMO (in-memory)</span>
          </div>
        </div>

        {/* Connection */}
        <div style={S.section}>
          <div style={S.sectionTitle}>CONNECTION</div>
          <div style={S.fieldRow}>
            <label style={S.fieldLabel}>Socket URL</label>
            <input value={socketUrl} onChange={e => setSocketUrl(e.target.value)} style={S.input} />
          </div>
        </div>

        {/* Capture */}
        <div style={S.section}>
          <div style={S.sectionTitle}>CAPTURE SETTINGS</div>
          <div style={S.fieldRow}>
            <label style={S.fieldLabel}>Capture interval (ms)</label>
            <input type="number" value={captureMs} min={50} max={1000}
              onChange={e => setCaptureMs(+e.target.value)} style={{ ...S.input, width: 100 }} />
            <span style={S.hint}>~{Math.round(1000/captureMs)} FPS target</span>
          </div>
          <div style={S.fieldRow}>
            <label style={S.fieldLabel}>JPEG quality</label>
            <input type="range" value={jpegQuality} min={0.1} max={1} step={0.05}
              onChange={e => setJpegQuality(+e.target.value)} style={{ width: 120 }} />
            <span style={S.hint}>{Math.round(jpegQuality * 100)}%</span>
          </div>
        </div>

        <button onClick={save} style={S.saveBtn}>
          {saved ? '✓ SAVED' : '> ./save-config.sh'}
        </button>
      </div>
    </div>
  );
}

const S = {
  root: { height: '100%', display: 'flex', flexDirection: 'column', background: '#020817', position: 'relative', overflow: 'hidden' },
  grid: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: `linear-gradient(rgba(100,116,139,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(100,116,139,0.02) 1px,transparent 1px)`,
    backgroundSize: '40px 40px',
  },
  inner: { flex: 1, overflow: 'auto', padding: '20px 24px', position: 'relative', zIndex: 1, maxWidth: 600 },
  sectionLabel: { fontSize: 9, color: '#334155', letterSpacing: 3, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#e2e8f0', marginBottom: 20 },
  section: {
    background: '#0a1628', border: '1px solid #1e293b', borderRadius: 10,
    padding: 16, marginBottom: 16,
  },
  sectionTitle: { fontSize: 9, letterSpacing: 3, color: '#334155', marginBottom: 14 },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #0f172a' },
  rowLabel: { fontSize: 11, color: '#475569' },
  rowVal: { fontSize: 11, color: '#94a3b8' },
  fieldRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid #0f172a' },
  fieldLabel: { fontSize: 11, color: '#475569', flex: 1 },
  input: {
    background: '#0f172a', border: '1px solid #1e293b', borderRadius: 4,
    padding: '5px 10px', color: '#e2e8f0', fontFamily: 'inherit', fontSize: 11,
    outline: 'none', flex: 1, maxWidth: 240,
  },
  hint: { fontSize: 10, color: '#334155', flexShrink: 0 },
  saveBtn: {
    padding: '11px 20px', background: 'transparent',
    border: '1px solid #64748b', color: '#64748b',
    fontFamily: 'inherit', fontSize: 11, letterSpacing: 2,
    cursor: 'pointer', borderRadius: 6, transition: 'all .15s',
  },
};
