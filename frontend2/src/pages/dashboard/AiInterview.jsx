import { useState } from 'react';

const QUESTIONS = [
  { id: 1, category: 'BEHAVIOURAL', text: 'Tell me about a time you had to handle a stressful situation at work. How did you manage your emotions?', difficulty: 'MEDIUM' },
  { id: 2, category: 'TECHNICAL',   text: 'Walk me through your problem-solving process when you face a complex bug or issue.', difficulty: 'EASY' },
  { id: 3, category: 'LEADERSHIP',  text: 'Describe a situation where you had to influence others without formal authority.', difficulty: 'HARD' },
  { id: 4, category: 'SITUATIONAL', text: 'How would you handle receiving critical feedback from a senior colleague publicly?', difficulty: 'MEDIUM' },
];

const DIFF_COLORS = { EASY: '#4ade80', MEDIUM: '#fbbf24', HARD: '#f87171' };
const CAT_COLORS  = { BEHAVIOURAL: '#06b6d4', TECHNICAL: '#a78bfa', LEADERSHIP: '#fb923c', SITUATIONAL: '#4ade80' };

const FEEDBACK = [
  { label: 'Confidence', score: 78, tip: 'Maintain steady eye contact and speak at a measured pace.' },
  { label: 'Clarity',    score: 85, tip: 'Your answer structure was clear with good use of examples.' },
  { label: 'Emotion',    score: 62, tip: 'Try to modulate vocal tone — avoid sounding monotone.' },
  { label: 'Engagement', score: 71, tip: 'Smile naturally and use open body language.' },
];

export default function AiInterview() {
  const [phase, setPhase]   = useState('setup'); // setup | interview | feedback
  const [qIdx,  setQIdx]    = useState(0);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState([]);
  const [role, setRole]     = useState('Software Engineer');

  const currentQ = QUESTIONS[qIdx];

  const startInterview = () => setPhase('interview');

  const submitAnswer = () => {
    setAnswers(prev => [...prev, { q: currentQ, text: answer }]);
    setAnswer('');
    if (qIdx < QUESTIONS.length - 1) {
      setQIdx(q => q + 1);
    } else {
      setPhase('feedback');
    }
  };

  const reset = () => { setPhase('setup'); setQIdx(0); setAnswer(''); setAnswers([]); };

  return (
    <div style={S.root}>
      <div style={S.grid} />
      <div style={S.inner}>

        {/* SETUP */}
        {phase === 'setup' && (
          <div style={S.setupCard}>
            <div style={S.sectionLabel}>// AI INTERVIEW COACH</div>
            <h2 style={S.setupTitle}>Mock Interview Session</h2>
            <p style={S.setupDesc}>
              The AI will ask you {QUESTIONS.length} interview questions. Emotion detection will track
              your confidence and engagement in real-time throughout the session.
            </p>

            <div style={S.fieldGroup}>
              <label style={S.fieldLabel}>&gt; target role:</label>
              <input
                value={role}
                onChange={e => setRole(e.target.value)}
                style={S.roleInput}
                placeholder="e.g. Software Engineer"
              />
            </div>

            <div style={S.questionPreview}>
              <div style={S.cardTitle}>QUESTION POOL</div>
              {QUESTIONS.map((q, i) => (
                <div key={q.id} style={S.qRow}>
                  <span style={{ ...S.qNum, color: '#334155' }}>Q{i+1}</span>
                  <span style={{ ...S.qCat, color: CAT_COLORS[q.category] || '#64748b' }}>{q.category}</span>
                  <span style={{ ...S.qDiff, color: DIFF_COLORS[q.difficulty] }}>{q.difficulty}</span>
                  <span style={S.qText}>{q.text.slice(0, 60)}…</span>
                </div>
              ))}
            </div>

            <button onClick={startInterview} style={S.startBtn}>
              ▶ BEGIN INTERVIEW SESSION
            </button>
          </div>
        )}

        {/* INTERVIEW */}
        {phase === 'interview' && (
          <div style={S.interviewCard}>
            {/* Progress */}
            <div style={S.progressRow}>
              <span style={S.progressLabel}>QUESTION {qIdx + 1} / {QUESTIONS.length}</span>
              <div style={S.progressTrack}>
                <div style={{ ...S.progressFill, width: `${((qIdx) / QUESTIONS.length) * 100}%` }} />
              </div>
            </div>

            <div style={S.qBadges}>
              <span style={{ ...S.badge, color: CAT_COLORS[currentQ.category], borderColor: `${CAT_COLORS[currentQ.category]}30` }}>
                {currentQ.category}
              </span>
              <span style={{ ...S.badge, color: DIFF_COLORS[currentQ.difficulty], borderColor: `${DIFF_COLORS[currentQ.difficulty]}30` }}>
                {currentQ.difficulty}
              </span>
            </div>

            <div style={S.questionBox}>
              <span style={{ color: '#4ade80', fontSize: 12 }}>&gt;&nbsp;</span>
              <span style={S.questionText}>{currentQ.text}</span>
            </div>

            <div style={S.answerWrap}>
              <div style={{ fontSize: 9, color: '#334155', letterSpacing: 2, marginBottom: 8 }}>YOUR ANSWER</div>
              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here…"
                style={S.answerInput}
                rows={6}
              />
            </div>

            <div style={S.actionRow}>
              <button onClick={submitAnswer} disabled={!answer.trim()} style={S.nextBtn}>
                {qIdx < QUESTIONS.length - 1 ? 'NEXT QUESTION →' : 'FINISH INTERVIEW ■'}
              </button>
              <span style={S.tipText}>💡 Take your time — quality over speed</span>
            </div>
          </div>
        )}

        {/* FEEDBACK */}
        {phase === 'feedback' && (
          <div style={S.feedbackCard}>
            <div style={S.sectionLabel}>// SESSION COMPLETE</div>
            <h2 style={{ ...S.setupTitle, color: '#4ade80' }}>Interview Analysis</h2>

            <div style={S.feedbackGrid}>
              {FEEDBACK.map(f => (
                <div key={f.label} style={S.feedbackItem}>
                  <div style={S.feedbackHeader}>
                    <span style={S.feedbackLabel}>{f.label}</span>
                    <span style={{ ...S.feedbackScore, color: f.score >= 75 ? '#4ade80' : f.score >= 60 ? '#fbbf24' : '#f87171' }}>
                      {f.score}%
                    </span>
                  </div>
                  <div style={S.scoreBar}>
                    <div style={{
                      width: `${f.score}%`, height: '100%', borderRadius: 2, transition: 'width .5s',
                      background: f.score >= 75 ? '#4ade80' : f.score >= 60 ? '#fbbf24' : '#f87171',
                    }} />
                  </div>
                  <div style={S.feedbackTip}>{f.tip}</div>
                </div>
              ))}
            </div>

            <div style={S.answersReview}>
              <div style={S.cardTitle}>ANSWERS REVIEW</div>
              {answers.map((a, i) => (
                <div key={i} style={S.answerReviewItem}>
                  <div style={{ ...S.qCat, color: CAT_COLORS[a.q.category], marginBottom: 4 }}>{a.q.category}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>{a.q.text}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6, borderLeft: '2px solid #1e293b', paddingLeft: 10 }}>
                    {a.text || '(no answer provided)'}
                  </div>
                </div>
              ))}
            </div>

            <button onClick={reset} style={{ ...S.startBtn, marginTop: 16 }}>
              ↺ NEW INTERVIEW SESSION
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const S = {
  root: {
    height: '100%', display: 'flex', flexDirection: 'column',
    background: '#020817', position: 'relative', overflow: 'hidden',
  },
  grid: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: `linear-gradient(rgba(167,139,250,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(167,139,250,0.02) 1px,transparent 1px)`,
    backgroundSize: '40px 40px',
  },
  inner: { flex: 1, overflow: 'auto', padding: '20px 24px', position: 'relative', zIndex: 1 },
  sectionLabel: { fontSize: 9, color: '#334155', letterSpacing: 3, marginBottom: 12 },
  setupCard: { maxWidth: 680, margin: '0 auto' },
  setupTitle: { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: '#e2e8f0', marginBottom: 10 },
  setupDesc: { fontSize: 12, color: '#64748b', lineHeight: 1.8, marginBottom: 20 },
  fieldGroup: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  fieldLabel: { fontSize: 12, color: '#4ade80', whiteSpace: 'nowrap' },
  roleInput: {
    flex: 1, background: '#0f172a', border: '1px solid #1e293b',
    borderRadius: 6, padding: '8px 12px', color: '#e2e8f0',
    fontFamily: 'inherit', fontSize: 12, outline: 'none',
  },
  questionPreview: {
    background: '#0a1628', border: '1px solid #1e293b',
    borderRadius: 10, padding: 14, marginBottom: 20,
  },
  cardTitle: { fontSize: 9, letterSpacing: 3, color: '#334155', marginBottom: 10 },
  qRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '1px solid #0f172a' },
  qNum: { fontSize: 10, width: 24, flexShrink: 0 },
  qCat: { fontSize: 9, letterSpacing: 2, width: 80, flexShrink: 0 },
  qDiff: { fontSize: 9, width: 52, flexShrink: 0 },
  qText: { fontSize: 11, color: '#475569', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  startBtn: {
    padding: '12px 24px', background: 'transparent',
    border: '1px solid #a78bfa', color: '#a78bfa',
    fontFamily: 'inherit', fontSize: 11, letterSpacing: 3,
    cursor: 'pointer', borderRadius: 6, transition: 'all .15s',
  },
  interviewCard: { maxWidth: 680, margin: '0 auto' },
  progressRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  progressLabel: { fontSize: 9, color: '#475569', letterSpacing: 2, flexShrink: 0 },
  progressTrack: { flex: 1, height: 2, background: '#1e293b', borderRadius: 1 },
  progressFill: { height: '100%', background: '#a78bfa', borderRadius: 1, transition: 'width .3s' },
  qBadges: { display: 'flex', gap: 8, marginBottom: 16 },
  badge: { fontSize: 9, letterSpacing: 2, padding: '3px 10px', borderRadius: 20, border: '1px solid' },
  questionBox: {
    background: '#0f172a', border: '1px solid #1e293b',
    borderRadius: 8, padding: '16px', marginBottom: 20,
    display: 'flex', alignItems: 'flex-start', gap: 4,
  },
  questionText: { fontSize: 14, color: '#e2e8f0', lineHeight: 1.7, flex: 1 },
  answerWrap: { marginBottom: 16 },
  answerInput: {
    width: '100%', background: '#0a1628', border: '1px solid #1e293b',
    borderRadius: 8, padding: '12px', color: '#e2e8f0',
    fontFamily: 'inherit', fontSize: 12, lineHeight: 1.7,
    outline: 'none', resize: 'vertical', caretColor: '#a78bfa',
  },
  actionRow: { display: 'flex', alignItems: 'center', gap: 16 },
  nextBtn: {
    padding: '11px 20px', background: 'transparent',
    border: '1px solid #a78bfa', color: '#a78bfa',
    fontFamily: 'inherit', fontSize: 11, letterSpacing: 2,
    cursor: 'pointer', borderRadius: 6,
  },
  tipText: { fontSize: 10, color: '#334155' },
  feedbackCard: { maxWidth: 680, margin: '0 auto' },
  feedbackGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 },
  feedbackItem: {
    background: '#0a1628', border: '1px solid #1e293b', borderRadius: 8, padding: 14,
  },
  feedbackHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: 8 },
  feedbackLabel: { fontSize: 10, letterSpacing: 2, color: '#64748b' },
  feedbackScore: { fontSize: 16, fontWeight: 700 },
  scoreBar: { height: 3, background: '#1e293b', borderRadius: 2, marginBottom: 10, overflow: 'hidden' },
  feedbackTip: { fontSize: 10, color: '#475569', lineHeight: 1.6 },
  answersReview: {
    background: '#0a1628', border: '1px solid #1e293b', borderRadius: 10, padding: 14,
  },
  answerReviewItem: {
    paddingBottom: 14, marginBottom: 14, borderBottom: '1px solid #0f172a',
  },
};
