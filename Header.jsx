import { useState, useEffect } from 'react';
import { RefreshCw, BookOpen, Activity, Wifi, WifiOff, TrendingUp, TrendingDown } from 'lucide-react';

function fmt(n, decimals = 2) {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function TickerItem({ coin }) {
  const change = coin.price_change_percentage_24h ?? 0;
  const up = change >= 0;
  return (
    <span className="inline-flex items-center gap-2 px-6 shrink-0" style={{ color: 'var(--text-secondary)' }}>
      <img src={coin.image} alt={coin.symbol} className="w-4 h-4 rounded-full" />
      <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>
        {coin.symbol.toUpperCase()}
      </span>
      <span className="text-xs" style={{ fontFamily: "'IBM Plex Mono'" }}>
        ${coin.current_price < 1 ? coin.current_price.toFixed(6) : fmt(coin.current_price)}
      </span>
      <span className={`text-xs font-semibold flex items-center gap-0.5`} style={{ color: up ? 'var(--green)' : 'var(--red)' }}>
        {up ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
      </span>
    </span>
  );
}

export default function Header({ mode, setMode, onQuizOpen, onRefresh, lastUpdated, loading, serverConnected, coins }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const topCoins = coins.slice(0, 15);
  const doubled = [...topCoins, ...topCoins]; // duplicate for seamless loop

  const formatTime = (d) => d?.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formatUpdated = (d) => d ? `Updated ${formatTime(d)}` : 'Fetching...';

  return (
    <header style={{ background: 'var(--bg-dark)', borderBottom: '1px solid var(--border)' }} className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="max-w-screen-2xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg"
                style={{ background: 'linear-gradient(135deg, #00d4ff, #0044ff)', fontFamily: "'Exo 2'" }}>
                ₿
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                style={{
                  borderColor: 'var(--bg-dark)',
                  background: serverConnected ? 'var(--green)' : '#555',
                  boxShadow: serverConnected ? '0 0 8px var(--green)' : 'none'
                }} />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight leading-none" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
                Crypto<span style={{ color: 'var(--cyan)' }}>Nexus</span>
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
                {now.toLocaleTimeString('en-US', { hour12: false })} UTC
              </p>
            </div>
          </div>

          {/* Center: Mode Toggle */}
          <div className="mode-toggle flex">
            <button
              onClick={() => setMode('beginner')}
              className={`mode-pill px-5 py-2 flex items-center gap-2 transition-all ${mode === 'beginner' ? 'active-beginner' : ''}`}
              style={{ color: mode === 'beginner' ? 'white' : 'var(--text-secondary)' }}
            >
              <span className="text-base">🎓</span>
              Beginner
            </button>
            <button
              onClick={() => setMode('pro')}
              className={`mode-pill px-5 py-2 flex items-center gap-2 transition-all ${mode === 'pro' ? 'active-pro' : ''}`}
              style={{ color: mode === 'pro' ? '#050810' : 'var(--text-secondary)' }}
            >
              <span className="text-base">⚡</span>
              Pro
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            {/* Status */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
              {serverConnected ? (
                <Wifi size={12} style={{ color: 'var(--green)' }} />
              ) : (
                <WifiOff size={12} style={{ color: 'var(--red)' }} />
              )}
              <span>{formatUpdated(lastUpdated)}</span>
            </div>

            {/* Quiz Button (Beginner mode) */}
            {mode === 'beginner' && (
              <button
                onClick={onQuizOpen}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: 'white', boxShadow: '0 0 16px rgba(124,58,237,0.3)' }}
              >
                <BookOpen size={14} />
                Quiz
              </button>
            )}

            {/* Refresh */}
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ticker tape */}
      {topCoins.length > 0 && (
        <div className="overflow-hidden border-t" style={{ borderColor: 'var(--border)', height: '32px' }}>
          <div className="ticker-tape flex items-center h-full whitespace-nowrap" style={{ width: 'max-content' }}>
            {doubled.map((coin, i) => (
              <TickerItem key={`${coin.id}-${i}`} coin={coin} />
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
