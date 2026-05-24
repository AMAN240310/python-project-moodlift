import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL   = 'http://localhost:3001';
const CAPTURE_MS   = 150;
const JPEG_QUALITY = 0.55;
const VIDEO_W      = 320;
const VIDEO_H      = 240;

const EMOTION_META = {
  happy:    { icon: '◉', color: '#a3e635', glow: '#a3e63540', label: 'HAPPY' },
  sad:      { icon: '◎', color: '#60a5fa', glow: '#60a5fa40', label: 'SAD' },
  angry:    { icon: '◈', color: '#f87171', glow: '#f8717140', label: 'ANGRY' },
  fear:     { icon: '◇', color: '#c084fc', glow: '#c084fc40', label: 'FEARFUL' },
  surprise: { icon: '◆', color: '#f97316', glow: '#f9731640', label: 'SURPRISED' },
  disgust:  { icon: '◑', color: '#fb923c', glow: '#fb923c40', label: 'DISGUST' },
  neutral:  { icon: '○', color: '#94a3b8', glow: '#94a3b840', label: 'NEUTRAL' },
};

const ALL_EMOTIONS = Object.keys(EMOTION_META);

function sparklinePath(history, w, h) {
  if (history.length < 2) return '';
  const step = w / (history.length - 1);
  return history.map((v, i) => {
    const x = i * step;
    const y = h - (v / 100) * h;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

/* ── Card wrapper ── */
function Card({ children, style, title, menu }) {
  return (
    <div style={{
      background: '#111', borderRadius: 14,
      padding: '14px 16px', position: 'relative',
      border: '1px solid #1e1e1e',
      ...style,
    }}>
      {title && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', color: '#444', textTransform: 'uppercase' }}>
            {title}
          </span>
          {menu && <span style={{ fontSize: 14, color: '#333', cursor: 'pointer' }}>···</span>}
        </div>
      )}
      {children}
    </div>
  );
}

/* ── Dot-matrix visualizer (like the reference's dot-grid product card) ── */
function DotMatrix({ scores }) {
  const emotions = ALL_EMOTIONS;
  const cols = 10;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {emotions.map(em => {
        const val = Math.round(scores[em] || 0);
        const m   = EMOTION_META[em];
        const filled = Math.round(val / 100 * cols);
        return Array.from({ length: cols }, (_, i) => (
          <div key={`${em}-${i}`} style={{
            width: 7, height: 7, borderRadius: '50%',
            background: i < filled ? m.color : '#1e1e1e',
            boxShadow: i < filled ? `0 0 4px ${m.color}88` : 'none',
            transition: 'background .25s',
          }} />
        ));
      })}
    </div>
  );
}

/* ── Sparkline timeline row (mirroring the reference's Gantt/timeline bars) ── */
function TimelineRow({ entry, maxVal }) {
  const m = EMOTION_META[entry.emotion] || EMOTION_META.neutral;
  const pct = maxVal > 0 ? (Math.max(...Object.values(entry.scores || {})) / maxVal) * 100 : 0;
  const conf = Math.round(Math.max(...Object.values(entry.scores || {}), 0));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
      <span style={{ fontSize: 9, color: '#333', width: 28, flexShrink: 0, letterSpacing: 1 }}>
        {entry.ts ? new Date(entry.ts).toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).slice(3) : '--'}
      </span>
      <div style={{ flex: 1, position: 'relative', height: 18 }}>
        <div style={{
          position: 'absolute', left: 0, top: 3, height: 12,
          width: `${Math.max(pct, 8)}%`,
          background: m.color,
          borderRadius: 20,
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          paddingRight: 6,
          transition: 'width .3s ease',
          minWidth: 32,
        }}>
          <span style={{ fontSize: 8, fontWeight: 700, color: '#0a0a0a', letterSpacing: 1 }}>{conf}</span>
        </div>
      </div>
      <span style={{ fontSize: 9, color: m.color, width: 52, flexShrink: 0, letterSpacing: 1 }}>{m.label}</span>
    </div>
  );
}

export default function EmotionDetector({ onStateChange }) {
  const socketRef    = useRef(null);
  const videoRef     = useRef(null);
  const canvasRef    = useRef(null);
  const captureTimer = useRef(null);
  const streamRef    = useRef(null);
  const fpsCountRef  = useRef(0);
  const fpsTimer     = useRef(null);

  const [connected,     setConnected]     = useState(false);
  const [pythonReady,   setPythonReady]   = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [mood,          setMood]          = useState(null);
  const [noFace,        setNoFace]        = useState(false);
  const [history,       setHistory]       = useState([]);
  const [fps,           setFps]           = useState(0);
  const [camError,      setCamError]      = useState(null);

  useEffect(() => {
    onStateChange?.({ connected, pythonReady, sessionActive, fps });
  }, [connected, pythonReady, sessionActive, fps, onStateChange]);

  /* ── CORE LOGIC ── */
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket'] });
    socketRef.current = socket;
    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => { setConnected(false); setPythonReady(false); });
    socket.on('session:state', d => { setPythonReady(d.pythonReady); setSessionActive(d.sessionActive); });
    socket.on('python:ready',        () => setPythonReady(true));
    socket.on('python:disconnected', () => setPythonReady(false));
    socket.on('mood:update', msg => {
      setNoFace(false); setMood(msg);
      fpsCountRef.current++;
      setHistory(h => [...h, { emotion: msg.emotion, scores: msg.scores, ts: msg.timestamp }].slice(-60));
    });
    socket.on('mood:no_face', () => setNoFace(true));
    fpsTimer.current = setInterval(() => { setFps(fpsCountRef.current); fpsCountRef.current = 0; }, 1000);
    return () => { socket.disconnect(); clearInterval(fpsTimer.current); };
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: VIDEO_W }, height: { ideal: VIDEO_H }, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamError(null);
    } catch {
      setCamError('Camera access denied.');
    }
  }, []);

  const startCapture = useCallback(() => {
    if (captureTimer.current) return;
    captureTimer.current = setInterval(() => {
      const video = videoRef.current, canvas = canvasRef.current, socket = socketRef.current;
      if (!video || !canvas || !socket || video.readyState < 2) return;
      const ctx = canvas.getContext('2d');
      canvas.width = VIDEO_W; canvas.height = VIDEO_H;
      ctx.drawImage(video, 0, 0, VIDEO_W, VIDEO_H);
      canvas.toBlob(blob => { if (!blob) return; blob.arrayBuffer().then(buf => socket.emit('frame', buf)); }, 'image/jpeg', JPEG_QUALITY);
    }, CAPTURE_MS);
  }, []);

  const stopCapture = useCallback(() => { clearInterval(captureTimer.current); captureTimer.current = null; }, []);

  const handleStart = async () => {
    await startCamera();
    socketRef.current?.emit('session:start', {}, () => {
      setSessionActive(true); setHistory([]); setMood(null); startCapture();
    });
  };

  const handleStop = () => {
    stopCapture();
    socketRef.current?.emit('session:stop', {}, () => setSessionActive(false));
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
  };
  /* ── END CORE LOGIC ── */

  const meta     = mood ? (EMOTION_META[mood.emotion] || EMOTION_META.neutral) : null;
  const scores   = mood?.scores || {};
  const topScore = mood ? Math.round(Math.max(...Object.values(scores), 0)) : 0;
  const sparkData = history.map(h => Math.round(Math.max(...Object.values(h.scores || {}), 0)));
  const emotionCounts = {};
  history.forEach(h => { emotionCounts[h.emotion] = (emotionCounts[h.emotion] || 0) + 1; });
  const totalDetections = history.length || 1;
  const dominantEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0];
  const avgConf = history.length
    ? Math.round(history.reduce((a, h) => a + Math.max(...Object.values(h.scores || {}), 0), 0) / history.length)
    : 0;

  return (
    <div style={{
      display: 'flex',
      background: '#0a0a0a', fontFamily: "'Geist Mono', 'JetBrains Mono', 'Fira Code', monospace",
      color: '#e2e8f0', overflow: 'hidden',
    }}>
      {/* ══ MAIN AREA ══ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{
          padding: '24px 20px 10px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: '0.04em', color: '#fff', margin: 0 }}>
            EMOTION MONITOR
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Filter pills */}
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: 'Session: ' + (sessionActive ? 'LIVE' : 'IDLE'), color: sessionActive ? '#a3e635' : '#555' },
                { label: 'Mode: REAL-TIME', color: '#555' },
                { label: 'Frames: ' + history.length, color: '#555' },
              ].map((f, i) => (
                <div key={i} style={{
                  padding: '5px 12px', borderRadius: 8,
                  background: '#111', border: '1px solid #1e1e1e',
                  fontSize: 9, letterSpacing: '0.1em',
                  color: f.color, display: 'flex', alignItems: 'center', gap: 5,
                  cursor: 'default',
                }}>
                  {i === 0 && <span style={{ width: 5, height: 5, borderRadius: '50%', background: f.color, display: 'inline-block', boxShadow: sessionActive ? '0 0 5px #a3e635' : 'none' }} />}
                  {f.label}
                  {i < 2 && <span style={{ color: '#2a2a2a' }}>▾</span>}
                </div>
              ))}
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: '#111', border: '1px solid #1e1e1e',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, color: '#333', cursor: 'pointer',
              }}>⊞</div>
            </div>

            <div style={{ width: 1, height: 20, background: '#1e1e1e', margin: '0 4px' }} />

            {/* Connection status */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 8,
              background: '#111', border: '1px solid #1e1e1e',
              fontSize: 10, letterSpacing: '0.1em',
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: connected ? (pythonReady ? '#a3e635' : '#f97316') : '#f87171',
                boxShadow: connected ? (pythonReady ? '0 0 6px #a3e635' : '0 0 6px #f97316') : '0 0 6px #f87171',
              }} />
              <span style={{ color: '#555' }}>
                {connected ? (pythonReady ? 'LIVE' : 'NO PYTHON') : 'OFFLINE'}
              </span>
            </div>

            {/* FPS badge */}
            {sessionActive && (
              <div style={{
                padding: '5px 10px', borderRadius: 8,
                background: '#111', border: '1px solid #1e1e1e',
                fontSize: 10, color: '#a3e635', letterSpacing: '0.1em',
              }}>
                {fps} FPS
              </div>
            )}

            {/* Session toggle button */}
            <button
              onClick={sessionActive ? handleStop : handleStart}
              disabled={!connected}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '6px 14px', borderRadius: 8,
                background: sessionActive ? 'transparent' : '#a3e635',
                border: sessionActive ? '1px solid #ef444444' : 'none',
                color: sessionActive ? '#ef4444' : '#0a0a0a',
                fontSize: 10, fontFamily: 'inherit', fontWeight: 700,
                letterSpacing: '0.1em', cursor: !connected ? 'not-allowed' : 'pointer',
                opacity: !connected ? 0.4 : 1,
                boxShadow: sessionActive ? 'none' : '0 0 16px #a3e63540',
                transition: 'all .2s',
                height: 32,
              }}
            >
              <span>{sessionActive ? '■' : '▶'}</span>
              {sessionActive ? 'STOP' : 'START'}
            </button>
          </div>
        </div>

        {/* ══ DASHBOARD GRID ══ */}
        <div style={{
          flex: 1, overflow: 'auto', padding: '14px 20px 14px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1.6fr',
          gridTemplateRows: 'auto auto auto',
          gap: 10,
        }}>

          {/* ── CARD 1: Current Emotion (like "CUSTOMER" card) ── */}
          <Card title="CURRENT EMOTION" menu>
            {mood && meta ? (
              <>
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: meta.color, lineHeight: 1, letterSpacing: '-0.02em' }}>
                      {topScore}%
                    </div>
                    <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.1em', marginTop: 2 }}>Confidence</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', lineHeight: 1, letterSpacing: '-0.02em' }}>
                      {avgConf}%
                    </div>
                    <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.1em', marginTop: 2 }}>Session Avg</div>
                  </div>
                </div>
                {/* Sparkline */}
                <svg width="100%" height={36} viewBox="0 0 200 36" preserveAspectRatio="none">
                  {sparkData.length > 1 && (
                    <>
                      <defs>
                        <linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={meta.color} stopOpacity="0.25" />
                          <stop offset="100%" stopColor={meta.color} stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={sparklinePath(sparkData, 200, 32) + ' L200,32 L0,32 Z'} fill="url(#cg1)" />
                      <path d={sparklinePath(sparkData, 200, 32)} fill="none" stroke={meta.color} strokeWidth="1.5" strokeLinecap="round" />
                    </>
                  )}
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f97316' }} />
                    <span style={{ fontSize: 9, color: '#444' }}>Confidence</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635' }} />
                    <span style={{ fontSize: 9, color: '#444' }}>Avg</span>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px 0', color: '#222' }}>
                <div style={{ fontSize: 28, marginBottom: 4 }}>○</div>
                <div style={{ fontSize: 9, letterSpacing: '0.15em' }}>NO DETECTION</div>
              </div>
            )}
          </Card>

          {/* ── CARD 2: Dot matrix (like "PRODUCT" dots card) ── */}
          <Card title="SCORE MATRIX" menu>
            {mood ? (
              <>
                <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
                  {[
                    ['Partners', Math.round((scores.happy || 0) + (scores.surprise || 0))],
                    ['Owners',   Math.round((scores.neutral || 0) + (scores.sad || 0))],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                        <span style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', lineHeight: 1, letterSpacing: '-0.02em' }}>
                          {v}
                        </span>
                        <span style={{ fontSize: 9, color: '#a3e635', marginLeft: 2 }}>%</span>
                      </div>
                      <div style={{ fontSize: 9, color: '#444', letterSpacing: '0.08em', marginTop: 1 }}>{l}</div>
                    </div>
                  ))}
                </div>
                <DotMatrix scores={scores} />
              </>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {Array.from({ length: 70 }, (_, i) => (
                  <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#1e1e1e' }} />
                ))}
              </div>
            )}
          </Card>

          {/* ── CARD 3: Timeline (spans 2 rows on right col, like "PROJECTS TIMELINE") ── */}
          <Card title="DETECTION TIMELINE" menu style={{ gridRow: 'span 2', display: 'flex', flexDirection: 'column' }}>
            {/* Camera feed embedded at top */}
            <div style={{
              position: 'relative', borderRadius: 8, overflow: 'hidden',
              background: '#0a0a0a', border: '1px solid #1e1e1e',
              aspectRatio: '4/3', marginBottom: 10, flexShrink: 0,
            }}>
              <video ref={videoRef} autoPlay muted playsInline style={{
                width: '100%', height: '100%', objectFit: 'cover',
                display: 'block', transform: 'scaleX(-1)',
              }} />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              {/* Corner brackets */}
              {[['top',6,'left',6],['top',6,'right',6],['bottom',6,'left',6],['bottom',6,'right',6]].map(([v,vv,h,hv], i) => (
                <div key={i} style={{
                  position: 'absolute', width: 12, height: 12,
                  [v]: vv, [h]: hv,
                  [`border${v[0].toUpperCase()+v.slice(1)}`]: '1.5px solid #a3e635',
                  [`border${h[0].toUpperCase()+h.slice(1)}`]: '1.5px solid #a3e635',
                }} />
              ))}
              {!sessionActive && (
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.9)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  {camError
                    ? <span style={{ fontSize: 10, color: '#ef4444', textAlign: 'center', padding: '0 16px' }}>{camError}</span>
                    : <>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#1e1e1e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#333' }}>◎</div>
                        <span style={{ fontSize: 9, letterSpacing: '0.2em', color: '#2a2a2a' }}>CAMERA OFFLINE</span>
                      </>
                  }
                </div>
              )}
              {sessionActive && noFace && (
                <div style={{
                  position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
                  fontSize: 8, letterSpacing: '0.15em', color: '#f59e0b',
                  background: '#f59e0b12', border: '1px solid #f59e0b25',
                  padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap',
                }}>NO FACE</div>
              )}
              {sessionActive && meta && (
                <div style={{
                  position: 'absolute', top: 8, left: 8,
                  padding: '3px 10px', borderRadius: 20,
                  background: meta.color + '20', border: `1px solid ${meta.color}50`,
                  fontSize: 9, fontWeight: 700, color: meta.color, letterSpacing: '0.12em',
                }}>
                  {meta.icon} {meta.label}
                </div>
              )}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 10, flexShrink: 0 }}>
              {[['#a3e635','Positive'],['#f97316','Negative'],['#94a3b8','Neutral']].map(([c,l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: c }} />
                  <span style={{ fontSize: 9, color: '#444' }}>{l}</span>
                </div>
              ))}
              <span style={{ marginLeft: 'auto', fontSize: 9, color: '#333' }}>
                Total: {history.length}
              </span>
            </div>

            {/* Timeline rows */}
            <div style={{ flex: 1, overflow: 'auto' }}>
              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: '#1e1e1e', fontSize: 10, letterSpacing: '0.1em' }}>
                  START SESSION TO SEE TIMELINE
                </div>
              ) : (
                [...history].reverse().slice(0, 12).map((entry, i) => (
                  <TimelineRow key={i} entry={entry} maxVal={100} />
                ))
              )}
            </div>
          </Card>

          {/* ── CARD 4: Confidence bars (like "PRODUCT" bar-bell chart) ── */}
          <Card title="EMOTION SCORES" menu style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 80, marginBottom: 10 }}>
              {ALL_EMOTIONS.map(em => {
                const val = Math.round(scores[em] || 0);
                const m   = EMOTION_META[em];
                const active = mood?.emotion === em;
                return (
                  <div key={em} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    {/* Value label */}
                    <span style={{ fontSize: 8, color: active ? m.color : '#333', letterSpacing: 1, fontWeight: active ? 700 : 400 }}>
                      {val}
                    </span>
                    {/* Bar */}
                    <div style={{ width: '100%', height: 60, display: 'flex', alignItems: 'flex-end', position: 'relative' }}>
                      <div style={{
                        width: '100%',
                        height: `${Math.max(val, 2)}%`,
                        minHeight: 3,
                        background: active ? m.color : '#1e1e1e',
                        borderRadius: '4px 4px 0 0',
                        boxShadow: active ? `0 0 8px ${m.color}66` : 'none',
                        transition: 'height .25s ease, background .25s',
                      }} />
                      {active && (
                        <div style={{
                          position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)',
                          width: 6, height: 6, borderRadius: '50%',
                          background: m.color, boxShadow: `0 0 6px ${m.color}`,
                        }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Labels */}
            <div style={{ display: 'flex', gap: 8 }}>
              {ALL_EMOTIONS.map(em => {
                const m = EMOTION_META[em];
                const active = mood?.emotion === em;
                return (
                  <div key={em} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: active ? m.color : '#222', flexShrink: 0 }} />
                    <span style={{ fontSize: 8, color: active ? m.color : '#333', letterSpacing: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* ── CARD 5: Session breakdown stats ── */}
          <Card title="SESSION STATS" menu style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 12 }}>
              {[
                { val: history.length, label: 'DETECTIONS', color: '#a3e635' },
                { val: dominantEmotion ? dominantEmotion[0].slice(0,4).toUpperCase() : '—', label: 'DOMINANT', color: '#f97316' },
                { val: avgConf ? avgConf + '%' : '—', label: 'AVG CONF', color: '#60a5fa' },
                { val: fps, label: 'LIVE FPS', color: '#94a3b8' },
              ].map(s => (
                <div key={s.label} style={{
                  background: '#0d0d0d', border: '1px solid #1a1a1a',
                  borderRadius: 10, padding: '10px 10px',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.color, lineHeight: 1, marginBottom: 4, letterSpacing: '-0.02em' }}>
                    {s.val}
                  </div>
                  <div style={{ fontSize: 8, letterSpacing: '0.12em', color: '#333' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Emotion breakdown bars */}
            {history.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([em, cnt]) => {
                  const pct = Math.round(cnt / totalDetections * 100);
                  const m = EMOTION_META[em] || EMOTION_META.neutral;
                  return (
                    <div key={em} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 9, color: m.color, width: 60, flexShrink: 0, letterSpacing: '0.08em' }}>{m.label}</span>
                      <div style={{ flex: 1, height: 3, background: '#1a1a1a', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: m.color, borderRadius: 2, transition: 'width .3s' }} />
                      </div>
                      <span style={{ fontSize: 9, color: '#333', width: 28, textAlign: 'right' }}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

        </div>

        {/* ── TICKER / LOG ── */}
        {history.length > 0 && (
          <div style={{
            height: 28, flexShrink: 0,
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '0 20px',
            borderTop: '1px solid #131313',
            background: '#0d0d0d',
          }}>
            <span style={{ fontSize: 8, letterSpacing: '0.2em', color: '#222', flexShrink: 0 }}>LOG</span>
            <div style={{ display: 'flex', gap: 14, overflow: 'hidden' }}>
              {[...history].reverse().slice(0, 10).map((h, i) => {
                const m = EMOTION_META[h.emotion] || EMOTION_META.neutral;
                return (
                  <span key={i} style={{ fontSize: 9, letterSpacing: '0.1em', color: m.color, flexShrink: 0, opacity: 1 - i * 0.09 }}>
                    {m.icon} {m.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}