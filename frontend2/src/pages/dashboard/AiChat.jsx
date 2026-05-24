import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sendMessage } from './geminiService';   // ← new Gemini service

// Optional: customise the assistant's personality here
const SYSTEM_INSTRUCTION = `You are a helpful, friendly AI assistant inside the MoodLift app.
Be concise, warm, and encouraging. Keep replies under 3 short paragraphs unless the user asks for more detail.`;

const SUGGESTIONS = [
  'Any advice for me?',
  'Some YouTube video ideas',
  'Life lessons from Kratos',
];

// --- Icons ---
const PlusIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);
const MicIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" />
  </svg>
);
const MessageIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const SendIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);
const AlertIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export default function AiChat() {
  const [messages, setMessages] = useState([]);   // { id, role:'user'|'ai', text, ts }
  const [input,    setInput]    = useState('');
  const [typing,   setTyping]   = useState(false);
  const [error,    setError]    = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typing]);

  // ── Core send function ────────────────────────────────────────────────────
  const send = useCallback(async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || typing) return;

    setInput('');
    setError(null);

    const userMsg = { id: Date.now(), role: 'user', text: trimmed, ts: new Date() };
    // Build full history INCLUDING new user message for Gemini context
    const updatedHistory = [...messages, userMsg];

    setMessages(updatedHistory);
    setTyping(true);

    try {
      const replyText = await sendMessage(updatedHistory, SYSTEM_INSTRUCTION);
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: 'ai', text: replyText, ts: new Date() },
      ]);
    } catch (err) {
      console.error('[Gemini]', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setTyping(false);
    }
  }, [input, messages, typing]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  // ── Shared input bar ──────────────────────────────────────────────────────
  const renderInputBox = () => (
    <div style={S.inputContainer}>
      <div style={S.leftIcon}><PlusIcon size={18} /></div>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Ask anything…"
        style={S.inputField}
        autoFocus
        disabled={typing}
      />
      <div style={S.rightIcons}>
        {input.trim() ? (
          <button onClick={() => send()} style={{ ...S.iconBtn, color: '#fff' }} disabled={typing}>
            <SendIcon size={18} />
          </button>
        ) : (
          <>
            <button style={S.iconBtn}><MicIcon size={18} /></button>
            <button style={S.iconBtn}><MessageIcon size={18} /></button>
          </>
        )}
      </div>
    </div>
  );

  // ── Error banner ──────────────────────────────────────────────────────────
  const renderError = () => error && (
    <div style={S.errorBanner}>
      <AlertIcon size={14} />
      <span>{error}</span>
      <button onClick={() => setError(null)} style={S.errorClose}>✕</button>
    </div>
  );

  // ── Empty / welcome state ─────────────────────────────────────────────────
  if (messages.length === 0) {
    return (
      <div style={S.root}>
        <div style={S.emptyState}>
          <div style={S.heroContent}>
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&h=128"
              alt="AI Avatar"
              style={S.avatar}
            />
            <h1 style={S.mainTitle}>Good to See You!</h1>
            <h2 style={S.subTitle}>How Can I Be of Assistance?</h2>
            <p style={S.description}>I'm available 24/7 — powered by Gemini. Ask me anything.</p>

            {renderError()}
            {renderInputBox()}

            <div style={S.suggestionsRow}>
              {SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => send(s)} style={S.suggestionBtn}>
                  <MessageIcon size={14} />{s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <style>{KEYFRAMES}</style>
      </div>
    );
  }

  // ── Chat state ────────────────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <div style={S.chatState}>
        {/* Header */}
        <div style={S.header}>
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&h=128"
            alt="AI Avatar"
            style={S.headerAvatar}
          />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>AI Assistant</div>
            <div style={{ fontSize: 11, color: '#888' }}>Powered by Gemini</div>
          </div>
        </div>

        {/* Messages */}
        <div style={S.messagesArea}>
          {messages.map(msg => (
            <div key={msg.id} style={{ ...S.msgRow, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              {msg.role === 'ai' && (
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&h=128"
                  alt="AI Avatar"
                  style={S.msgAvatar}
                />
              )}
              <div style={{ ...S.bubble, ...(msg.role === 'user' ? S.userBubble : S.aiBubble) }}>
                <div style={S.bubbleText}>{msg.text}</div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {typing && (
            <div style={{ ...S.msgRow, justifyContent: 'flex-start' }}>
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&h=128"
                alt="AI Avatar"
                style={S.msgAvatar}
              />
              <div style={{ ...S.bubble, ...S.aiBubble }}>
                <div style={S.typingDots}>
                  <span style={{ animation: 'pulse 1s infinite 0s' }}>●</span>
                  <span style={{ animation: 'pulse 1s infinite 0.2s' }}>●</span>
                  <span style={{ animation: 'pulse 1s infinite 0.4s' }}>●</span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error + Input */}
        <div style={S.chatInputWrapper}>
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            {renderError()}
            {renderInputBox()}
          </div>
        </div>
      </div>
      <style>{KEYFRAMES}</style>
    </div>
  );
}

// ── Keyframes ─────────────────────────────────────────────────────────────────
const KEYFRAMES = `
  @keyframes pulse {
    0%, 100% { opacity: 0.4; transform: scale(0.8); }
    50%       { opacity: 1;   transform: scale(1);   }
  }
`;

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  root: {
    height: '100%', width: '100%',
    display: 'flex', flexDirection: 'column',
    background: '#000000', color: '#ffffff',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    overflow: 'hidden',
  },
  emptyState: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
  },
  heroContent: {
    width: '100%', maxWidth: '700px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
  avatar: {
    width: 64, height: 64, borderRadius: '50%', objectFit: 'cover',
    marginBottom: '28px', border: '1px solid #333',
  },
  mainTitle: {
    fontSize: '32px', fontWeight: '700', letterSpacing: '-0.5px',
    margin: '0 0 8px 0', textAlign: 'center', color: '#ffffff',
  },
  subTitle: {
    fontSize: '20px', fontWeight: '600', letterSpacing: '-0.3px',
    margin: '0 0 16px 0', textAlign: 'center', color: '#ffffff',
  },
  description: {
    fontSize: '14px', color: '#8a8a8a', margin: '0 0 36px 0',
    textAlign: 'center', lineHeight: '1.5', letterSpacing: '0.2px',
  },
  inputContainer: {
    width: '100%', position: 'relative', display: 'flex', alignItems: 'center',
  },
  inputField: {
    width: '100%', background: '#0a0a0a', border: '1px solid #2a2a2a',
    borderRadius: '16px', padding: '16px 100px 16px 48px',
    color: '#ffffff', fontSize: '15px', outline: 'none',
    boxSizing: 'border-box', boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
    transition: 'border-color 0.2s',
  },
  leftIcon: {
    position: 'absolute', left: '16px', color: '#aaaaaa',
    display: 'flex', alignItems: 'center', pointerEvents: 'none',
  },
  rightIcons: {
    position: 'absolute', right: '12px', display: 'flex', gap: '4px', alignItems: 'center',
  },
  iconBtn: {
    background: 'transparent', border: 'none', color: '#aaaaaa', cursor: 'pointer',
    padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '8px', transition: 'background 0.2s, color 0.2s',
  },
  suggestionsRow: {
    display: 'flex', gap: '12px', marginTop: '32px', flexWrap: 'wrap', justifyContent: 'center',
  },
  suggestionBtn: {
    background: '#0a0a0a', border: '1px solid #2a2a2a', borderRadius: '12px',
    padding: '12px 16px', color: '#dddddd', fontSize: '13px', fontWeight: '500',
    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s ease',
  },
  chatState: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  header: {
    padding: '16px 24px', borderBottom: '1px solid #1a1a1a',
    display: 'flex', alignItems: 'center', gap: '12px',
  },
  headerAvatar: { width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' },
  messagesArea: {
    flex: 1, overflowY: 'auto', padding: '24px',
    display: 'flex', flexDirection: 'column', gap: '24px',
    maxWidth: '800px', margin: '0 auto', width: '100%',
  },
  msgRow: { display: 'flex', alignItems: 'flex-end', gap: '12px' },
  msgAvatar: { width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 },
  bubble: { maxWidth: '75%', padding: '14px 18px', borderRadius: '16px', fontSize: '14px', lineHeight: '1.6' },
  aiBubble: {
    background: '#0a0a0a', border: '1px solid #2a2a2a', color: '#e0e0e0', borderBottomLeftRadius: '4px',
  },
  userBubble: { background: '#ffffff', color: '#000000', borderBottomRightRadius: '4px' },
  bubbleText: { wordBreak: 'break-word', whiteSpace: 'pre-wrap' },
  typingDots: { display: 'flex', gap: '4px', fontSize: '10px', color: '#888', padding: '4px 0' },
  chatInputWrapper: {
    padding: '16px 24px 24px',
    background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 30%)',
  },
  errorBanner: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(255,60,60,0.1)', border: '1px solid rgba(255,60,60,0.3)',
    borderRadius: '10px', padding: '10px 14px', marginBottom: '12px',
    color: '#ff6b6b', fontSize: '13px',
  },
  errorClose: {
    marginLeft: 'auto', background: 'none', border: 'none',
    color: '#ff6b6b', cursor: 'pointer', fontSize: '14px', padding: '0 4px',
  },
};