import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

function TerminalInput({ label, type, value, onChange, placeholder, focus, onFocus, onBlur, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        <span style={{ color: '#4ade80', fontSize: 12, width: 100, flexShrink: 0, fontFamily: 'inherit' }}>
          &gt; {label}:
        </span>
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={onFocus}
          onBlur={onBlur}
          required={required}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            borderBottom: `1px solid ${focus ? '#4ade80' : '#21262d'}`,
            color: focus ? '#e2e8f0' : '#8b949e',
            fontFamily: 'inherit',
            fontSize: 13,
            padding: '6px 8px',
            outline: 'none',
            transition: 'all .2s',
            caretColor: '#4ade80',
          }}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

export function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [focus, setFocus]     = useState('');
  const [hovered, setHovered] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      nav('/app/emotion');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.root}>
      <div style={S.scanlines} />
      <div style={S.crtGlow} />

      <div style={S.titleBar}>
        <div style={S.trafficLights}>
          <span style={{ ...S.dot, background: '#ff5f57' }} />
          <span style={{ ...S.dot, background: '#febc2e' }} />
          <span style={{ ...S.dot, background: '#28c840' }} />
        </div>
        <span style={S.titleBarText}>moodlift — auth — login.sh</span>
        <div style={{ width: 52 }} />
      </div>

      <div style={S.card}>
        <div style={S.headerLine}>
          <span style={{ color: '#4ade80', fontSize: 13 }}>visitor@moodlift:~$&nbsp;</span>
          <span style={{ color: '#e2e8f0', fontSize: 13 }}>./auth --login</span>
          <span style={{ color: '#4ade80', animation: 'blink 1s step-end infinite', marginLeft: 2 }}>█</span>
        </div>
        <div style={S.divider} />

        <div style={S.statusBlock}>
          <div style={S.statusLine}>
            <span style={{ color: '#6e7681' }}>[AUTH]&nbsp;</span>
            <span style={{ color: '#8b949e' }}>Enter credentials to continue</span>
          </div>
          <div style={S.statusLine}>
            <span style={{ color: '#6e7681' }}>[DEMO]&nbsp;</span>
            <span style={{ color: '#4ade80' }}>demo@moodlift.com</span>
            <span style={{ color: '#555' }}>&nbsp;/&nbsp;</span>
            <span style={{ color: '#4ade80' }}>demo123</span>
          </div>
        </div>
        <div style={S.divider} />

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column' }}>
          <TerminalInput
            label="email"
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="user@example.com"
            focus={focus === 'email'}
            onFocus={() => setFocus('email')}
            onBlur={() => setFocus('')}
            required
          />
          <TerminalInput
            label="password"
            type="password"
            value={form.password}
            onChange={set('password')}
            placeholder="••••••••"
            focus={focus === 'password'}
            onFocus={() => setFocus('password')}
            onBlur={() => setFocus('')}
            required
          />

          {error && (
            <div style={S.errorLine}>
              <span style={{ color: '#f85149' }}>✗ ERROR:&nbsp;</span>
              <span style={{ color: '#ffa198' }}>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              ...S.submitBtn,
              background: hovered && !loading ? '#4ade8010' : 'transparent',
              boxShadow: hovered && !loading ? '0 0 12px rgba(74,222,128,0.15)' : 'none',
            }}
          >
            {loading ? (
              <span style={{ color: '#4ade80' }}>
                <span style={{ animation: 'blink 0.6s step-end infinite' }}>▋</span> authenticating…
              </span>
            ) : (
              '> ./login.sh'
            )}
          </button>
        </form>

        <div style={S.divider} />
        <div style={S.switchLine}>
          <span style={{ color: '#444' }}># no account?&nbsp;</span>
          <Link to="/register" style={S.switchLink}>register here →</Link>
          <span style={{ color: '#333' }}>&nbsp;&nbsp;|&nbsp;&nbsp;</span>
          <Link to="/" style={{ ...S.switchLink, color: '#555' }}>← home</Link>
        </div>
      </div>
    </div>
  );
}

const S = {
  root: {
    minHeight: '100vh', background: '#0d1117',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: 20, fontFamily: "'JetBrains Mono','Courier New',monospace", position: 'relative',
  },
  scanlines: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
    background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px)',
  },
  crtGlow: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
    background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,255,100,0.04) 0%, transparent 70%)',
  },
  titleBar: {
    width: '100%', maxWidth: 520, background: '#161b22',
    borderRadius: '12px 12px 0 0', border: '1px solid #30363d', borderBottom: 'none',
    padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    position: 'relative', zIndex: 1,
  },
  trafficLights: { display: 'flex', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: '50%', display: 'inline-block' },
  titleBarText: { fontSize: 11, color: '#6e7681', letterSpacing: 1 },
  card: {
    width: '100%', maxWidth: 520, background: '#0d1117',
    border: '1px solid #30363d', borderRadius: '0 0 12px 12px',
    padding: '28px 32px 32px', position: 'relative', zIndex: 1,
    boxShadow: '0 0 60px rgba(0,255,100,0.04), 0 20px 40px rgba(0,0,0,0.4)',
  },
  headerLine: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 },
  divider: { borderTop: '1px solid #21262d', margin: '16px 0' },
  statusBlock: { display: 'flex', flexDirection: 'column', gap: 5 },
  statusLine: { display: 'flex', fontSize: 11, flexWrap: 'wrap' },
  errorLine: {
    fontSize: 12, marginBottom: 14, padding: '8px 12px',
    background: 'rgba(248,81,73,0.07)', border: '1px solid rgba(248,81,73,0.2)', borderRadius: 4,
  },
  submitBtn: {
    marginTop: 8, padding: '12px 16px', background: 'transparent',
    border: '1px solid #4ade80', color: '#4ade80', fontFamily: 'inherit',
    fontSize: 12, letterSpacing: 2, cursor: 'pointer', borderRadius: 4,
    transition: 'all .15s', textAlign: 'left',
  },
  switchLine: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', fontSize: 12 },
  switchLink: { color: '#4ade80', textDecoration: 'none', fontSize: 12 },
};
