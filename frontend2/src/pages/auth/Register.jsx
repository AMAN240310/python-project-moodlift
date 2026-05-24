import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

function TerminalInput({ label, type, value, onChange, placeholder, focus, onFocus, onBlur, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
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
            flex: 1, background: 'transparent', border: 'none',
            borderBottom: `1px solid ${focus ? '#4ade80' : '#21262d'}`,
            color: focus ? '#e2e8f0' : '#8b949e',
            fontFamily: 'inherit', fontSize: 13, padding: '6px 8px',
            outline: 'none', transition: 'all .2s', caretColor: '#4ade80',
          }}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

export function Register() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [focus, setFocus]     = useState('');
  const [hovered, setHovered] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      nav('/app/emotion');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6) return { label: 'WEAK', color: '#f85149', w: '30%' };
    if (p.length < 10) return { label: 'MODERATE', color: '#e3b341', w: '60%' };
    return { label: 'STRONG', color: '#4ade80', w: '100%' };
  })();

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
        <span style={S.titleBarText}>moodlift — auth — register.sh</span>
        <div style={{ width: 52 }} />
      </div>

      <div style={S.card}>
        <div style={S.headerLine}>
          <span style={{ color: '#4ade80', fontSize: 13 }}>visitor@moodlift:~$&nbsp;</span>
          <span style={{ color: '#e2e8f0', fontSize: 13 }}>./auth --register</span>
          <span style={{ color: '#4ade80', animation: 'blink 1s step-end infinite', marginLeft: 2 }}>█</span>
        </div>
        <div style={S.divider} />

        <div style={S.statusBlock}>
          <div style={S.statusLine}>
            <span style={{ color: '#6e7681' }}>[AUTH]&nbsp;</span>
            <span style={{ color: '#8b949e' }}>Create your MoodLift account</span>
          </div>
          <div style={S.statusLine}>
            <span style={{ color: '#6e7681' }}>[NOTE]&nbsp;</span>
            <span style={{ color: '#555' }}>Session stored in memory — no persistence</span>
          </div>
        </div>
        <div style={S.divider} />

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column' }}>
          <TerminalInput label="name" type="text" value={form.name} onChange={set('name')}
            placeholder="display name" focus={focus === 'name'}
            onFocus={() => setFocus('name')} onBlur={() => setFocus('')} required />
          <TerminalInput label="email" type="email" value={form.email} onChange={set('email')}
            placeholder="user@example.com" focus={focus === 'email'}
            onFocus={() => setFocus('email')} onBlur={() => setFocus('')} required />
          <TerminalInput label="password" type="password" value={form.password} onChange={set('password')}
            placeholder="min 6 characters" focus={focus === 'password'}
            onFocus={() => setFocus('password')} onBlur={() => setFocus('')} required />

          {/* Password strength */}
          {strength && (
            <div style={{ marginBottom: 16, marginTop: -8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 2, background: '#21262d', borderRadius: 1 }}>
                  <div style={{ width: strength.w, height: '100%', background: strength.color,
                                borderRadius: 1, transition: 'width .3s, background .3s' }} />
                </div>
                <span style={{ fontSize: 9, color: strength.color, letterSpacing: 2, width: 60 }}>
                  {strength.label}
                </span>
              </div>
            </div>
          )}

          <TerminalInput label="confirm" type="password" value={form.confirm} onChange={set('confirm')}
            placeholder="repeat password" focus={focus === 'confirm'}
            onFocus={() => setFocus('confirm')} onBlur={() => setFocus('')} required />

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
              <span>
                <span style={{ animation: 'blink 0.6s step-end infinite' }}>▋</span> creating account…
              </span>
            ) : '> ./register.sh'}
          </button>
        </form>

        <div style={S.divider} />
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', fontSize: 12 }}>
          <span style={{ color: '#444' }}># already registered?&nbsp;</span>
          <Link to="/login" style={{ color: '#4ade80', textDecoration: 'none', fontSize: 12 }}>login here →</Link>
          <span style={{ color: '#333' }}>&nbsp;&nbsp;|&nbsp;&nbsp;</span>
          <Link to="/" style={{ color: '#555', textDecoration: 'none', fontSize: 12 }}>← home</Link>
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
};
