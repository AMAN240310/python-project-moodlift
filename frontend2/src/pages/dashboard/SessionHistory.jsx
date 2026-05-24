// SessionHistory.jsx
export default function SessionHistory() {
  const mockSessions = [
    { id: 1, date: '2025-09-30', duration: '4m 22s', detections: 105, dominant: 'HAPPY',   avgConf: 81 },
    { id: 2, date: '2025-09-29', duration: '2m 55s', detections: 70,  dominant: 'NEUTRAL', avgConf: 74 },
    { id: 3, date: '2025-09-28', duration: '6m 01s', detections: 144, dominant: 'SAD',     avgConf: 68 },
    { id: 4, date: '2025-09-27', duration: '3m 12s', detections: 77,  dominant: 'ANGRY',   avgConf: 79 },
  ];

  const EMOTION_COLORS = {
    HAPPY: '#22c55e', SAD: '#60a5fa', ANGRY: '#f87171',
    NEUTRAL: '#94a3b8', FEARFUL: '#c084fc', SURPRISED: '#fbbf24', DISGUST: '#fb923c',
  };

  return (
    <div style={S.root}>
      <div style={S.grid} />
      <div style={S.inner}>
        <div style={S.sectionLabel}>// SESSION HISTORY</div>
        <h2 style={S.title}>Past Sessions</h2>

        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {['DATE', 'DURATION', 'DETECTIONS', 'DOMINANT EMOTION', 'AVG CONFIDENCE'].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mockSessions.map(session => (
                <tr key={session.id} style={S.tr}>
                  <td style={S.td}>{session.date}</td>
                  <td style={S.td}>{session.duration}</td>
                  <td style={S.td}>{session.detections}</td>
                  <td style={S.td}>
                    <span style={{ ...S.emotionTag, color: EMOTION_COLORS[session.dominant] || '#94a3b8',
                      border: `1px solid ${EMOTION_COLORS[session.dominant] || '#94a3b8'}30` }}>
                      {session.dominant}
                    </span>
                  </td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 3, background: '#1e293b', borderRadius: 2, maxWidth: 80 }}>
                        <div style={{ width: `${session.avgConf}%`, height: '100%',
                          background: session.avgConf >= 75 ? '#22c55e' : '#fbbf24', borderRadius: 2 }} />
                      </div>
                      <span style={{ fontSize: 11, color: '#64748b' }}>{session.avgConf}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={S.emptyNote}>
          Live sessions will appear here automatically. Showing demo data above.
        </div>
      </div>
    </div>
  );
}

const S = {
  root: { height: '100%', display: 'flex', flexDirection: 'column', background: '#020817', position: 'relative', overflow: 'hidden' },
  grid: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: `linear-gradient(rgba(251,146,60,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(251,146,60,0.02) 1px,transparent 1px)`,
    backgroundSize: '40px 40px',
  },
  inner: { flex: 1, overflow: 'auto', padding: '20px 24px', position: 'relative', zIndex: 1 },
  sectionLabel: { fontSize: 9, color: '#334155', letterSpacing: 3, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#e2e8f0', marginBottom: 20 },
  tableWrap: { background: '#0a1628', border: '1px solid #1e293b', borderRadius: 10, overflow: 'hidden', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { fontSize: 8, letterSpacing: 2, color: '#334155', padding: '12px 16px', textAlign: 'left', borderBottom: '1px solid #1e293b', background: '#0f172a' },
  tr: { borderBottom: '1px solid #0f172a' },
  td: { padding: '12px 16px', fontSize: 12, color: '#64748b' },
  emotionTag: { fontSize: 9, letterSpacing: 2, padding: '2px 8px', borderRadius: 20 },
  emptyNote: { fontSize: 10, color: '#1e293b', textAlign: 'center', letterSpacing: 1 },
};
