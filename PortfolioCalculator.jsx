import { useState, useMemo } from 'react';
import { Calculator, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

function fmtUSD(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const SCENARIOS = [
  { label: '+10%', value: 10, color: '#66ee99' },
  { label: '+25%', value: 25, color: '#00e87a' },
  { label: '+50%', value: 50, color: '#00d4ff' },
  { label: '+100%', value: 100, color: '#f9c74f' },
  { label: '+500%', value: 500, color: '#ff9500' },
  { label: '-10%', value: -10, color: '#ff8899' },
  { label: '-25%', value: -25, color: '#ff3d6b' },
  { label: '-50%', value: -50, color: '#cc1144' },
];

const DCA_PERIODS = [
  { label: '3 months', weeks: 12 },
  { label: '6 months', weeks: 26 },
  { label: '1 year', weeks: 52 },
];

export default function PortfolioCalculator({ coins }) {
  const [invest, setInvest] = useState('1000');
  const [coinId, setCoinId] = useState('bitcoin');
  const [customPct, setCustomPct] = useState('');
  const [dcaAmount, setDcaAmount] = useState('50');
  const [dcaPeriod, setDcaPeriod] = useState(52);
  const [tab, setTab] = useState('profit'); // 'profit' | 'dca'

  const selectedCoin = useMemo(() => coins.find(c => c.id === coinId), [coins, coinId]);
  const investNum = parseFloat(invest) || 0;
  const currentPrice = selectedCoin?.current_price ?? 0;
  const coinsOwned = currentPrice > 0 ? investNum / currentPrice : 0;

  const customPctNum = parseFloat(customPct) || 0;
  const customProfit = investNum * (customPctNum / 100);
  const customTotal = investNum + customProfit;

  const dcaTotal = parseFloat(dcaAmount) * dcaPeriod || 0;
  const dcaCoins = currentPrice > 0 ? dcaTotal / currentPrice : 0;

  return (
    <div className="card-gradient-border" style={{ background: 'var(--bg-card)' }}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #f9c74f22, #f9c74f11)', border: '1px solid rgba(249,199,79,0.3)' }}>
            <Calculator size={18} style={{ color: 'var(--gold)' }} />
          </div>
          <div>
            <h3 className="font-bold text-base" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
              Profit Calculator
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Simulate potential returns</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-lg mb-5" style={{ background: 'var(--bg-deepest)' }}>
          {[{ id: 'profit', label: '📈 Scenario' }, { id: 'dca', label: '💰 DCA Planner' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: tab === t.id ? 'var(--bg-card)' : 'transparent',
                border: tab === t.id ? '1px solid var(--border-bright)' : '1px solid transparent',
                color: tab === t.id ? 'var(--text-primary)' : 'var(--text-dim)',
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'profit' && (
          <>
            {/* Inputs */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Investment ($)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text-dim)' }}>$</span>
                  <input
                    type="number" min="1" value={invest}
                    onChange={e => setInvest(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: 'var(--bg-deepest)', border: '1px solid var(--border-bright)',
                      color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'"
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Coin</label>
                <select value={coinId} onChange={e => setCoinId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none appearance-none"
                  style={{
                    background: 'var(--bg-deepest)', border: '1px solid var(--border-bright)',
                    color: 'var(--text-primary)', cursor: 'pointer'
                  }}>
                  {coins.slice(0, 20).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Coin at current price */}
            {currentPrice > 0 && (
              <div className="rounded-lg p-3 mb-4 text-xs" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  At <span style={{ color: 'var(--cyan)', fontFamily: "'IBM Plex Mono'" }}>
                    ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span> per {selectedCoin?.symbol.toUpperCase()}, you would own{' '}
                  <span className="font-bold" style={{ color: 'var(--gold)', fontFamily: "'IBM Plex Mono'" }}>
                    {coinsOwned < 1 ? coinsOwned.toFixed(6) : coinsOwned.toFixed(4)} {selectedCoin?.symbol.toUpperCase()}
                  </span>
                </p>
              </div>
            )}

            {/* Scenario grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {SCENARIOS.map(s => {
                const profit = investNum * (s.value / 100);
                const total = investNum + profit;
                const isPos = s.value > 0;
                return (
                  <div key={s.label} className="rounded-lg p-3"
                    style={{ background: 'var(--bg-deepest)', border: `1px solid ${s.color}22` }}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold" style={{ color: s.color, fontFamily: "'IBM Plex Mono'" }}>{s.label}</span>
                      <span className="text-xs" style={{ color: isPos ? 'var(--green)' : 'var(--red)' }}>
                        {isPos ? '+' : ''}{fmtUSD(profit)}
                      </span>
                    </div>
                    <p className="text-sm font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
                      {fmtUSD(total)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Custom % */}
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Custom % Change</label>
              <div className="flex gap-2">
                <input
                  type="number" placeholder="e.g. 150"
                  value={customPct} onChange={e => setCustomPct(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-lg text-sm outline-none"
                  style={{
                    background: 'var(--bg-deepest)', border: '1px solid var(--border-bright)',
                    color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'"
                  }}
                />
                <div className="flex-1 rounded-lg p-2.5 text-sm flex items-center justify-between"
                  style={{ background: customPctNum >= 0 ? 'rgba(0,232,122,0.08)' : 'rgba(255,61,107,0.08)', border: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-dim)', fontSize: '11px' }}>Total</span>
                  <span className="font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: customPctNum >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {fmtUSD(customTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-lg text-xs" style={{ background: 'rgba(249,199,79,0.06)', border: '1px solid rgba(249,199,79,0.2)' }}>
              <p className="font-semibold mb-1" style={{ color: 'var(--gold)' }}>⚠️ Disclaimer</p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                This is for educational purposes only. Crypto is highly volatile. Past returns do not guarantee future results. Never invest more than you can afford to lose.
              </p>
            </div>
          </>
        )}

        {tab === 'dca' && (
          <>
            <div className="mb-4 p-3 rounded-lg text-xs" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)' }}>
              <p className="font-semibold mb-1" style={{ color: 'var(--cyan)' }}>💡 What is DCA?</p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Dollar Cost Averaging (DCA) means investing a fixed amount every week, regardless of price. This removes the pressure of "timing the market" and is one of the best beginner strategies.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Weekly Investment ($)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text-dim)' }}>$</span>
                  <input type="number" min="1" value={dcaAmount} onChange={e => setDcaAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border-bright)', color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Coin</label>
                <select value={coinId} onChange={e => setCoinId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                  style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border-bright)', color: 'var(--text-primary)' }}>
                  {coins.slice(0, 20).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 mb-5">
              {DCA_PERIODS.map(p => (
                <button key={p.weeks} onClick={() => setDcaPeriod(p.weeks)}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: dcaPeriod === p.weeks ? 'rgba(0,212,255,0.15)' : 'var(--bg-deepest)',
                    border: dcaPeriod === p.weeks ? '1px solid var(--cyan)' : '1px solid var(--border)',
                    color: dcaPeriod === p.weeks ? 'var(--cyan)' : 'var(--text-secondary)',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div className="rounded-lg p-4" style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border)' }}>
                <p className="text-xs mb-2" style={{ color: 'var(--text-dim)' }}>Total Invested</p>
                <p className="text-2xl font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
                  {fmtUSD(dcaTotal)}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {fmtUSD(parseFloat(dcaAmount) || 0)} × {dcaPeriod} weeks
                </p>
              </div>

              {currentPrice > 0 && (
                <div className="rounded-lg p-4" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)' }}>
                  <p className="text-xs mb-2" style={{ color: 'var(--text-dim)' }}>
                    {selectedCoin?.symbol.toUpperCase()} Accumulated (at today's price)
                  </p>
                  <p className="text-2xl font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--cyan)' }}>
                    {dcaCoins < 1 ? dcaCoins.toFixed(6) : dcaCoins.toFixed(4)}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    avg. price ~${currentPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })} / {selectedCoin?.symbol.toUpperCase()}
                  </p>
                </div>
              )}

              {/* DCA scenarios */}
              <div className="grid grid-cols-3 gap-2">
                {[{ pct: 100, label: '2x' }, { pct: 400, label: '5x' }, { pct: 900, label: '10x' }].map(s => (
                  <div key={s.pct} className="rounded-lg p-3 text-center"
                    style={{ background: 'rgba(249,199,79,0.06)', border: '1px solid rgba(249,199,79,0.15)' }}>
                    <p className="text-xs mb-1" style={{ color: 'var(--gold)', fontFamily: "'IBM Plex Mono'" }}>{s.label}</p>
                    <p className="text-xs font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
                      {fmtUSD(dcaTotal + dcaTotal * (s.pct / 100))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
