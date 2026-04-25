import { useState } from 'react';
import { Info, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const COIN_EXPLANATIONS = {
  bitcoin: {
    what: 'The original cryptocurrency. Created in 2009, it\'s like digital gold — limited supply (21M coins), most trusted, and the largest by market value.',
    beginner_tip: 'Good for beginners. Most stable crypto. Think of it as a store of value like gold, but digital.',
    risk: 'Medium–High',
    use_case: 'Store of value, digital gold',
  },
  ethereum: {
    what: 'The programmable blockchain. Powers thousands of apps (DeFi, NFTs). Think of it as the internet for crypto applications.',
    beginner_tip: 'Second largest crypto. Useful for participating in DeFi apps and smart contracts.',
    risk: 'High',
    use_case: 'Smart contracts, DeFi, NFTs',
  },
  binancecoin: {
    what: 'Binance\'s native coin. Used to pay trading fees on the world\'s largest crypto exchange at a discount.',
    beginner_tip: 'Useful if you trade on Binance exchange. Gives you fee discounts.',
    risk: 'High',
    use_case: 'Exchange utility, fee discounts',
  },
  solana: {
    what: 'A fast, cheap blockchain. Processes transactions 100x faster than Ethereum. Popular for gaming and NFTs.',
    beginner_tip: 'Fast and cheap to use. Good for learning about next-gen blockchains.',
    risk: 'Very High',
    use_case: 'Fast transactions, DeFi, NFTs',
  },
  ripple: {
    what: 'Designed for fast international money transfers. Used by banks. XRP settles in 3–5 seconds.',
    beginner_tip: 'Different goal from Bitcoin — it\'s about fast, cheap bank transfers globally.',
    risk: 'High (regulatory risks)',
    use_case: 'Cross-border payments',
  },
};

function getSignal(change24h, change7d) {
  const score = (change24h ?? 0) * 0.6 + (change7d ?? 0) * 0.4;
  if (score > 5) return { label: 'Bullish Trend', color: 'var(--green)', icon: '🚀', desc: 'Price has been rising. Could continue up but always volatile.' };
  if (score > 1) return { label: 'Slight Uptrend', color: '#66ee99', icon: '📈', desc: 'Modest positive momentum. Monitor closely.' };
  if (score < -5) return { label: 'Bearish Trend', color: 'var(--red)', icon: '📉', desc: 'Price has been falling. Could be a buying opportunity or continue down.' };
  if (score < -1) return { label: 'Slight Downtrend', color: '#ff8899', icon: '⬇️', desc: 'Small negative momentum. Caution advised.' };
  return { label: 'Neutral', color: 'var(--gold)', icon: '➡️', desc: 'No clear trend. Sideways movement.' };
}

function fmtPrice(p) {
  if (!p && p !== 0) return '—';
  if (p >= 1000) return `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (p >= 1) return `$${p.toFixed(4)}`;
  return `$${p.toFixed(6)}`;
}

function fmtBig(n) {
  if (!n) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

export default function PriceCard({ coin, rank }) {
  const [showInfo, setShowInfo] = useState(false);

  const info = COIN_EXPLANATIONS[coin.id] || {
    what: `${coin.name} is a cryptocurrency trading on the open market.`,
    beginner_tip: 'Research this coin before investing. Always do your own due diligence.',
    risk: 'High',
    use_case: 'Various crypto applications',
  };

  const change24h = coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h;
  const change7d = coin.price_change_percentage_7d_in_currency;
  const change1h = coin.price_change_percentage_1h_in_currency;

  const signal = getSignal(change24h, change7d);

  return (
    <div className="card-gradient-border relative overflow-hidden transition-all duration-300 hover:scale-[1.02] animate-slide-up"
      style={{ background: 'var(--bg-card)' }}>

      {/* Rank badge */}
      <div className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
        style={{ background: 'var(--border)', color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
        {rank}
      </div>

      <div className="p-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <img src={coin.image} alt={coin.name} className="w-11 h-11 rounded-full"
              style={{ boxShadow: '0 0 12px rgba(0,212,255,0.2)' }} />
          </div>
          <div>
            <h3 className="font-bold text-base" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
              {coin.name}
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{
              background: 'var(--border)', color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono'"
            }}>
              {coin.symbol.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="mb-4">
          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Current Price</p>
          <p className="text-2xl font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
            {fmtPrice(coin.current_price)}
          </p>
        </div>

        {/* Changes */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: '1H', val: change1h },
            { label: '24H', val: change24h },
            { label: '7D', val: change7d },
          ].map(({ label, val }) => {
            const up = (val ?? 0) >= 0;
            const hasVal = val !== null && val !== undefined;
            return (
              <div key={label} className="rounded-lg p-2 text-center"
                style={{ background: hasVal ? (up ? 'rgba(0,232,122,0.08)' : 'rgba(255,61,107,0.08)') : 'var(--border)' }}>
                <p className="text-xs mb-0.5" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>{label}</p>
                <p className="text-sm font-bold" style={{
                  color: !hasVal ? 'var(--text-dim)' : up ? 'var(--green)' : 'var(--red)',
                  fontFamily: "'IBM Plex Mono'"
                }}>
                  {hasVal ? `${up ? '+' : ''}${val.toFixed(2)}%` : '—'}
                </p>
              </div>
            );
          })}
        </div>

        {/* Signal */}
        <div className="rounded-lg p-3 mb-4 flex items-start gap-2"
          style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)' }}>
          <span className="text-lg">{signal.icon}</span>
          <div>
            <p className="text-xs font-bold mb-0.5" style={{ color: signal.color }}>{signal.label}</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>{signal.desc}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-2 text-xs mb-4" style={{ fontFamily: "'IBM Plex Mono'" }}>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-dim)' }}>Market Cap</span>
            <span style={{ color: 'var(--text-secondary)' }}>{fmtBig(coin.market_cap)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-dim)' }}>24H Volume</span>
            <span style={{ color: 'var(--text-secondary)' }}>{fmtBig(coin.total_volume)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-dim)' }}>24H High</span>
            <span style={{ color: 'var(--green)' }}>{fmtPrice(coin.high_24h)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-dim)' }}>24H Low</span>
            <span style={{ color: 'var(--red)' }}>{fmtPrice(coin.low_24h)}</span>
          </div>
        </div>

        {/* Info toggle */}
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: showInfo ? 'rgba(0,212,255,0.1)' : 'var(--border)',
            border: showInfo ? '1px solid var(--cyan)' : '1px solid transparent',
            color: showInfo ? 'var(--cyan)' : 'var(--text-secondary)',
          }}>
          <Info size={12} />
          {showInfo ? 'Hide explanation' : '🎓 What is this coin?'}
        </button>

        {showInfo && (
          <div className="mt-3 rounded-lg p-3 text-xs animate-fade-in"
            style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)' }}>
            <p className="font-semibold mb-2" style={{ color: 'var(--cyan)' }}>💡 {coin.name} Explained</p>
            <p className="mb-2" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{info.what}</p>
            <div className="rounded p-2 mb-2" style={{ background: 'rgba(0,232,122,0.08)', borderLeft: '3px solid var(--green)' }}>
              <p className="font-semibold mb-0.5" style={{ color: 'var(--green)' }}>Beginner Tip</p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{info.beginner_tip}</p>
            </div>
            <div className="flex gap-3">
              <div>
                <p style={{ color: 'var(--text-dim)' }}>Risk Level</p>
                <p className="font-semibold" style={{ color: 'var(--red)' }}>{info.risk}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-dim)' }}>Use Case</p>
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{info.use_case}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
