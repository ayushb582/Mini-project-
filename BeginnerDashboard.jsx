import { useState, useMemo } from 'react';
import { BookOpen, TrendingUp, Shield, Zap, ChevronRight, ChevronLeft, Star } from 'lucide-react';
import PriceCard from './PriceCard';
import CryptoChart from './CryptoChart';
import PortfolioCalculator from './PortfolioCalculator';

const TIPS = [
  {
    icon: '🎯',
    title: 'Start Small',
    color: '#00d4ff',
    content: 'Begin with a small amount you\'re comfortable losing — even $10–50. Learn the market before committing larger sums. The goal first is education, not profit.',
    step: '01',
  },
  {
    icon: '📅',
    title: 'Use Dollar Cost Averaging',
    color: '#00e87a',
    content: 'Invest a fixed amount weekly/monthly (e.g., $50/week). This spreads your risk over time and removes the stress of trying to "time the market" perfectly.',
    step: '02',
  },
  {
    icon: '🧺',
    title: 'Diversify Your Portfolio',
    color: '#f9c74f',
    content: 'Don\'t put all eggs in one basket. Consider 60–70% in established coins (BTC, ETH) and a smaller portion in higher-risk altcoins.',
    step: '03',
  },
  {
    icon: '🔒',
    title: 'Secure Your Assets',
    color: '#ff9500',
    content: 'Use 2FA on exchanges, never share your private keys or seed phrase, and consider a hardware wallet for large amounts. "Not your keys, not your coins."',
    step: '04',
  },
  {
    icon: '📰',
    title: 'Stay Informed',
    color: '#a78bfa',
    content: 'Follow reliable crypto news sources. Market-moving events include halving events, regulatory news, and major protocol upgrades. Information = edge.',
    step: '05',
  },
  {
    icon: '🧘',
    title: 'Control Emotions',
    color: '#ff3d6b',
    content: 'FOMO (Fear of Missing Out) and panic selling are the #1 mistakes. Set clear goals, stick to your plan, and never invest based on hype alone.',
    step: '06',
  },
];

const GLOSSARY = [
  { term: 'HODL', def: 'Hold your crypto long-term instead of selling during downturns.' },
  { term: 'FOMO', def: 'Fear Of Missing Out — buying impulsively because of hype.' },
  { term: 'FUD', def: 'Fear, Uncertainty, Doubt — negative news that may cause panic selling.' },
  { term: 'ATH', def: 'All-Time High — the highest price a coin has ever reached.' },
  { term: 'DCA', def: 'Dollar Cost Averaging — investing fixed amounts regularly.' },
  { term: 'Gas Fees', def: 'Transaction fees paid to blockchain validators (especially on Ethereum).' },
  { term: 'Altcoin', def: 'Any cryptocurrency other than Bitcoin.' },
  { term: 'Market Cap', def: 'Price × Circulating Supply. Used to rank cryptocurrencies.' },
  { term: 'Whale', def: 'An individual or entity holding a large amount of crypto.' },
  { term: 'Bull/Bear', def: 'Bull = prices rising. Bear = prices falling.' },
];

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="card-gradient-border p-5 animate-pulse" style={{ background: 'var(--bg-card)', height: 400 }}>
          <div className="flex gap-3 mb-4">
            <div className="w-11 h-11 rounded-full" style={{ background: 'var(--border)' }} />
            <div className="flex-1 space-y-2">
              <div className="h-4 rounded" style={{ background: 'var(--border)', width: '60%' }} />
              <div className="h-3 rounded" style={{ background: 'var(--border)', width: '30%' }} />
            </div>
          </div>
          <div className="h-8 rounded mb-4" style={{ background: 'var(--border)', width: '70%' }} />
          <div className="space-y-2">
            {[1, 2, 3].map(j => <div key={j} className="h-3 rounded" style={{ background: 'var(--border)' }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BeginnerDashboard({ coins, globalData, loading, apiBase, onOpenQuiz }) {
  const [tipIndex, setTipIndex] = useState(0);
  const [selectedChart, setSelectedChart] = useState('bitcoin');
  const [showGlossary, setShowGlossary] = useState(false);

  const topCoins = useMemo(() => coins.slice(0, 6), [coins]);
  const featuredCoins = useMemo(() => {
    const priority = ['bitcoin', 'ethereum', 'binancecoin', 'solana', 'ripple', 'cardano'];
    const sorted = priority.map(id => coins.find(c => c.id === id)).filter(Boolean);
    return sorted.length > 0 ? sorted : coins.slice(0, 3);
  }, [coins]);

  const btcDom = globalData?.market_cap_percentage?.btc;
  const totalMCap = globalData?.total_market_cap?.usd;
  const mCapChange = globalData?.market_cap_change_percentage_24h_usd;

  const tip = TIPS[tipIndex];

  return (
    <div className="space-y-8 pt-6">
      {/* ─── Hero Banner ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl p-8"
        style={{
          background: 'linear-gradient(135deg, #0d1526 0%, #091420 50%, #0a0f20 100%)',
          border: '1px solid var(--border-bright)',
        }}>
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #00d4ff, transparent)' }} />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #00e87a, transparent)' }} />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-semibold"
              style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--cyan)' }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--cyan)' }} />
              🎓 Beginner Mode Active
            </div>
            <h2 className="text-3xl font-black mb-3 leading-tight" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
              Welcome to <span style={{ color: 'var(--cyan)', textShadow: '0 0 20px rgba(0,212,255,0.4)' }}>CryptoNexus</span>
            </h2>
            <p className="text-base max-w-xl" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Track real-time prices, learn crypto fundamentals, simulate profits, and test your knowledge — all in one place. Switch to <strong style={{ color: 'var(--gold)' }}>Pro Mode</strong> when you're ready for advanced tools.
            </p>
          </div>
          <div className="flex flex-col gap-3 shrink-0">
            <button onClick={onOpenQuiz}
              className="flex items-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white', boxShadow: '0 0 24px rgba(124,58,237,0.4)' }}>
              <BookOpen size={18} />
              Take Crypto Quiz
              <ChevronRight size={16} />
            </button>
            <div className="flex gap-2 text-xs text-center" style={{ color: 'var(--text-dim)' }}>
              <span>✅ 10 Questions</span>
              <span>•</span>
              <span>🏆 Get Graded</span>
              <span>•</span>
              <span>💡 Learn Fast</span>
            </div>
          </div>
        </div>

        {/* Market overview pills */}
        {globalData && (
          <div className="relative z-10 flex flex-wrap gap-3 mt-6 pt-5"
            style={{ borderTop: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
              <span>🌍 Total Market Cap:</span>
              <span className="font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>
                ${totalMCap ? (totalMCap / 1e12).toFixed(2) + 'T' : '—'}
              </span>
              <span style={{ color: mCapChange >= 0 ? 'var(--green)' : 'var(--red)' }}>
                {mCapChange ? `${mCapChange >= 0 ? '+' : ''}${mCapChange.toFixed(1)}%` : ''}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
              <span>₿ BTC Dominance:</span>
              <span className="font-bold" style={{ color: 'var(--gold)', fontFamily: "'IBM Plex Mono'" }}>
                {btcDom ? `${btcDom.toFixed(1)}%` : '—'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}>
              <span>🪙 Active Coins:</span>
              <span className="font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>
                {globalData.active_cryptocurrencies?.toLocaleString() ?? '—'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ─── How to Make Profit — Tip Carousel ─────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
              💡 How to Make Profit in Crypto
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Essential strategies for beginners ({tipIndex + 1}/{TIPS.length})
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTipIndex(i => (i - 1 + TIPS.length) % TIPS.length)}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <ChevronLeft size={16} style={{ color: 'var(--text-secondary)' }} />
            </button>
            <button onClick={() => setTipIndex(i => (i + 1) % TIPS.length)}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <ChevronRight size={16} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Current tip (large) */}
          <div className="lg:col-span-2 rounded-2xl p-6 relative overflow-hidden animate-fade-in"
            style={{ background: 'var(--bg-card)', border: `1px solid ${tip.color}33` }}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-2xl"
              style={{ background: tip.color }} />
            <div className="relative z-10">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-4xl">{tip.icon}</div>
                <div>
                  <div className="text-xs font-mono mb-1" style={{ color: tip.color, fontFamily: "'IBM Plex Mono'" }}>
                    STEP {tip.step}
                  </div>
                  <h4 className="text-xl font-bold" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
                    {tip.title}
                  </h4>
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                {tip.content}
              </p>
              {/* Dots */}
              <div className="flex gap-1.5 mt-5">
                {TIPS.map((_, i) => (
                  <button key={i} onClick={() => setTipIndex(i)}
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: i === tipIndex ? '20px' : '6px',
                      background: i === tipIndex ? tip.color : 'var(--border)',
                    }} />
                ))}
              </div>
            </div>
          </div>

          {/* Other tips list */}
          <div className="space-y-2">
            {TIPS.map((t, i) => (
              <button key={i} onClick={() => setTipIndex(i)}
                className="w-full text-left rounded-xl p-3 transition-all flex items-center gap-3"
                style={{
                  background: i === tipIndex ? `${t.color}11` : 'var(--bg-card)',
                  border: `1px solid ${i === tipIndex ? t.color + '44' : 'var(--border)'}`,
                }}>
                <span className="text-lg">{t.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: i === tipIndex ? t.color : 'var(--text-secondary)' }}>
                    {t.title}
                  </p>
                </div>
                {i === tipIndex && <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: t.color }} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Featured Coin Chart ──────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
            📊 Live Price Chart
          </h3>
          <div className="flex gap-1.5">
            {['bitcoin', 'ethereum', 'solana'].map(id => {
              const coin = coins.find(c => c.id === id);
              return coin ? (
                <button key={id} onClick={() => setSelectedChart(id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: selectedChart === id ? 'rgba(0,212,255,0.15)' : 'var(--bg-card)',
                    border: selectedChart === id ? '1px solid var(--cyan)' : '1px solid var(--border)',
                    color: selectedChart === id ? 'var(--cyan)' : 'var(--text-secondary)',
                  }}>
                  <img src={coin.image} alt={coin.symbol} className="w-4 h-4 rounded-full" />
                  {coin.symbol.toUpperCase()}
                </button>
              ) : null;
            })}
          </div>
        </div>
        <div className="card-gradient-border p-6" style={{ background: 'var(--bg-card)' }}>
          <CryptoChart
            coinId={selectedChart}
            coinName={coins.find(c => c.id === selectedChart)?.name ?? selectedChart}
            apiBase={apiBase}
            showVolume
          />
        </div>
      </div>

      {/* ─── Top Coins + Calculator ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <h3 className="text-xl font-bold mb-4" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
            🏆 Top Cryptocurrencies
          </h3>
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredCoins.slice(0, 4).map((coin, i) => (
                <PriceCard key={coin.id} coin={coin} rank={i + 1} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
            🧮 Profit Simulator
          </h3>
          <PortfolioCalculator coins={coins} />
        </div>
      </div>

      {/* ─── Glossary ─────────────────────────────────────────────────────── */}
      <div className="card-gradient-border" style={{ background: 'var(--bg-card)' }}>
        <div className="p-6">
          <button
            onClick={() => setShowGlossary(!showGlossary)}
            className="w-full flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📖</span>
              <div className="text-left">
                <h3 className="text-lg font-bold" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
                  Crypto Glossary
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Learn the lingo — {GLOSSARY.length} essential terms
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform"
              style={{ background: 'var(--border)', transform: showGlossary ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              <ChevronRight size={14} style={{ color: 'var(--text-secondary)', transform: 'rotate(90deg)' }} />
            </div>
          </button>

          {showGlossary && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5 pt-5 animate-fade-in"
              style={{ borderTop: '1px solid var(--border)' }}>
              {GLOSSARY.map(({ term, def }) => (
                <div key={term} className="flex gap-3 p-3 rounded-lg"
                  style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border)' }}>
                  <span className="text-xs font-bold px-2 py-0.5 rounded shrink-0 mt-0.5"
                    style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--cyan)', fontFamily: "'IBM Plex Mono'" }}>
                    {term}
                  </span>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{def}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ─── Bottom CTA ──────────────────────────────────────────────────── */}
      <div className="rounded-2xl p-8 text-center"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(79,70,229,0.1))', border: '1px solid rgba(124,58,237,0.3)' }}>
        <div className="text-4xl mb-3">🎓</div>
        <h3 className="text-2xl font-black mb-2" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
          Ready to Test Your Knowledge?
        </h3>
        <p className="text-sm mb-5 max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
          Take our 10-question crypto quiz to see how much you've learned. Get instant explanations for every answer!
        </p>
        <button onClick={onOpenQuiz}
          className="inline-flex items-center gap-3 px-8 py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white', boxShadow: '0 0 24px rgba(124,58,237,0.4)' }}>
          <BookOpen size={18} />
          Start Quiz Now
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
