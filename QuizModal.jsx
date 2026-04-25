import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { X, CheckCircle, XCircle, Clock, Trophy, BookOpen, RotateCcw, ChevronRight } from 'lucide-react';

const TIMER_SECONDS = 30;

function ProgressBar({ current, total }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-500"
          style={{
            background: i < current ? 'var(--cyan)' : i === current ? 'rgba(0,212,255,0.3)' : 'var(--border)',
          }} />
      ))}
    </div>
  );
}

function TimerRing({ seconds, total }) {
  const pct = seconds / total;
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const color = pct > 0.5 ? 'var(--green)' : pct > 0.25 ? 'var(--gold)' : 'var(--red)';
  return (
    <div className="relative w-14 h-14 flex items-center justify-center">
      <svg width="56" height="56" className="-rotate-90 absolute">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--border)" strokeWidth="3" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s linear, stroke 0.3s' }}
        />
      </svg>
      <span className="relative text-sm font-bold" style={{ color, fontFamily: "'IBM Plex Mono'" }}>
        {seconds}
      </span>
    </div>
  );
}

function ResultsScreen({ questions, answers, onRetry, onClose }) {
  const correct = answers.filter((a, i) => a === questions[i].correct).length;
  const total = questions.length;
  const pct = Math.round((correct / total) * 100);

  let grade, color, emoji, message;
  if (pct >= 90) { grade = 'A+'; color = 'var(--green)'; emoji = '🏆'; message = 'Crypto Expert! You\'re ready to trade like a pro.'; }
  else if (pct >= 70) { grade = 'B'; color = 'var(--cyan)'; emoji = '🎓'; message = 'Great knowledge! Keep learning and you\'ll master crypto.'; }
  else if (pct >= 50) { grade = 'C'; color = 'var(--gold)'; emoji = '📚'; message = 'Good start! Review the explanations to fill the gaps.'; }
  else { grade = 'D'; color = 'var(--red)'; emoji = '📖'; message = 'Don\'t worry! Crypto is complex — try again and you\'ll improve.'; }

  return (
    <div className="flex flex-col h-full animate-slide-up">
      {/* Score */}
      <div className="text-center py-8 px-6">
        <div className="text-5xl mb-4">{emoji}</div>
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-4"
          style={{ background: `${color}1a`, border: `3px solid ${color}` }}>
          <span className="text-3xl font-black" style={{ color, fontFamily: "'Exo 2'" }}>{grade}</span>
        </div>
        <h2 className="text-2xl font-black mb-2" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
          {correct}/{total} Correct
        </h2>
        <div className="text-4xl font-black mb-3" style={{ color, fontFamily: "'IBM Plex Mono'" }}>{pct}%</div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{message}</p>
      </div>

      {/* Question breakdown */}
      <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-3">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-dim)' }}>REVIEW ANSWERS</p>
        {questions.map((q, i) => {
          const userAns = answers[i];
          const isCorrect = userAns === q.correct;
          const skipped = userAns === null || userAns === undefined;
          return (
            <div key={q.id} className="rounded-xl p-4"
              style={{
                background: isCorrect ? 'rgba(0,232,122,0.06)' : 'rgba(255,61,107,0.06)',
                border: `1px solid ${isCorrect ? 'rgba(0,232,122,0.2)' : 'rgba(255,61,107,0.2)'}`,
              }}>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  {isCorrect
                    ? <CheckCircle size={16} style={{ color: 'var(--green)' }} />
                    : <XCircle size={16} style={{ color: 'var(--red)' }} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    Q{i + 1}: {q.question}
                  </p>
                  {!skipped && !isCorrect && (
                    <p className="text-xs mb-1" style={{ color: 'var(--red)', lineHeight: 1.5 }}>
                      Your answer: {q.options[userAns]}
                    </p>
                  )}
                  {skipped && (
                    <p className="text-xs mb-1" style={{ color: 'var(--red)' }}>Skipped / Timed out</p>
                  )}
                  <p className="text-xs mb-2" style={{ color: 'var(--green)', lineHeight: 1.5 }}>
                    ✓ {q.options[q.correct]}
                  </p>
                  <p className="text-xs rounded-lg p-2" style={{
                    background: 'rgba(0,0,0,0.2)', color: 'var(--text-secondary)',
                    lineHeight: 1.6, borderLeft: '2px solid var(--border-bright)',
                  }}>
                    💡 {q.explanation}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="p-6 border-t flex gap-3" style={{ borderColor: 'var(--border)' }}>
        <button onClick={onRetry}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
          <RotateCcw size={16} />
          Try Again
        </button>
        <button onClick={onClose}
          className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
          Close
        </button>
      </div>
    </div>
  );
}

export default function QuizModal({ apiBase, onClose }) {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [timer, setTimer] = useState(TIMER_SECONDS);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch questions
  useEffect(() => {
    axios.get(`${apiBase}/quiz`)
      .then(res => {
        if (res.data.success) {
          setQuestions(res.data.data.slice(0, 10));
        }
      })
      .catch(() => setError('Failed to load quiz questions.'))
      .finally(() => setLoading(false));
  }, [apiBase]);

  const q = questions[current];

  // Timer countdown
  useEffect(() => {
    if (loading || done || revealed || !q) return;
    setTimer(TIMER_SECONDS);
    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          clearInterval(interval);
          // Time's up — mark as null (skipped)
          setRevealed(true);
          setAnswers(prev => {
            const next = [...prev];
            next[current] = null;
            return next;
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [current, loading, done, revealed, q]);

  const handleSelect = (idx) => {
    if (revealed) return;
    setSelected(idx);
    setRevealed(true);
    setAnswers(prev => {
      const next = [...prev];
      next[current] = idx;
      return next;
    });
  };

  const handleNext = () => {
    if (current >= questions.length - 1) {
      setDone(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  const handleRetry = () => {
    setCurrent(0);
    setAnswers([]);
    setSelected(null);
    setRevealed(false);
    setDone(false);
    setTimer(TIMER_SECONDS);
    // Re-shuffle
    setQuestions(prev => [...prev].sort(() => Math.random() - 0.5));
  };

  const getOptionStyle = (idx) => {
    if (!revealed) return {};
    if (idx === q.correct) return { borderColor: 'var(--green)', background: 'rgba(0,232,122,0.1)' };
    if (idx === selected && idx !== q.correct) return { borderColor: 'var(--red)', background: 'rgba(255,61,107,0.1)' };
    return { opacity: 0.5 };
  };

  const getOptionClass = (idx) => {
    if (!revealed) return 'quiz-option';
    if (idx === q.correct) return 'quiz-option correct';
    if (idx === selected && idx !== q.correct) return 'quiz-option wrong';
    return 'quiz-option';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-xl rounded-2xl flex flex-col overflow-hidden"
        style={{
          background: 'var(--bg-dark)',
          border: '1px solid var(--border-bright)',
          maxHeight: '90vh',
          boxShadow: '0 0 60px rgba(0,212,255,0.1), 0 25px 50px rgba(0,0,0,0.5)',
        }}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b shrink-0"
          style={{ borderColor: 'var(--border)', background: 'rgba(0,0,0,0.2)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7c3aed22, #4f46e522)', border: '1px solid rgba(124,58,237,0.4)' }}>
              <BookOpen size={16} style={{ color: '#a78bfa' }} />
            </div>
            <div>
              <h2 className="font-black text-base" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
                Crypto Quiz
              </h2>
              {!done && !loading && (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {q?.category} · {q?.difficulty}
                </p>
              )}
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-70"
            style={{ background: 'var(--border)' }}>
            <X size={16} style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-10 w-10 border-2"
                style={{ borderColor: 'var(--border)', borderTopColor: '#a78bfa' }} />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading quiz…</p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="flex-1 flex items-center justify-center p-12">
            <p className="text-sm" style={{ color: 'var(--red)' }}>{error}</p>
          </div>
        )}

        {/* Done / Results */}
        {done && !loading && (
          <div className="flex-1 overflow-hidden flex flex-col">
            <ResultsScreen
              questions={questions}
              answers={answers}
              onRetry={handleRetry}
              onClose={onClose}
            />
          </div>
        )}

        {/* Active quiz */}
        {!loading && !error && !done && q && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Progress */}
            <div className="px-5 pt-4 pb-3 shrink-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
                  Question {current + 1} of {questions.length}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
                  {answers.filter(a => a === questions[answers.indexOf(a)]?.correct).length} correct
                </span>
              </div>
              <ProgressBar current={current} total={questions.length} />
            </div>

            {/* Question */}
            <div className="px-5 py-4 flex items-start gap-4">
              <TimerRing seconds={timer} total={TIMER_SECONDS} />
              <div>
                <p className="font-bold text-base leading-snug" style={{ color: 'var(--text-primary)', fontFamily: "'Exo 2'", lineHeight: 1.5 }}>
                  {q.question}
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="px-5 pb-4 space-y-2.5 flex-1">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  disabled={revealed}
                  onClick={() => handleSelect(idx)}
                  className={`${getOptionClass(idx)} w-full text-left rounded-xl p-4 flex items-start gap-3`}
                  style={getOptionStyle(idx)}>
                  <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      background: 'var(--border)',
                      color: revealed && idx === q.correct ? 'var(--green)'
                        : revealed && idx === selected && idx !== q.correct ? 'var(--red)'
                          : 'var(--text-secondary)',
                      fontFamily: "'IBM Plex Mono'",
                    }}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{opt}</span>
                  {revealed && idx === q.correct && (
                    <CheckCircle size={16} className="ml-auto shrink-0 mt-0.5" style={{ color: 'var(--green)' }} />
                  )}
                  {revealed && idx === selected && idx !== q.correct && (
                    <XCircle size={16} className="ml-auto shrink-0 mt-0.5" style={{ color: 'var(--red)' }} />
                  )}
                </button>
              ))}
            </div>

            {/* Explanation + Next */}
            {revealed && (
              <div className="px-5 pb-5 space-y-3 animate-slide-up">
                <div className="rounded-xl p-4"
                  style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)' }}>
                  <p className="text-xs font-bold mb-1.5" style={{ color: 'var(--cyan)' }}>💡 Explanation</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    {q.explanation}
                  </p>
                </div>
                <button onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all hover:opacity-90 active:scale-98"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white' }}>
                  {current >= questions.length - 1 ? (
                    <><Trophy size={16} /> See Results</>
                  ) : (
                    <>Next Question <ChevronRight size={16} /></>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
