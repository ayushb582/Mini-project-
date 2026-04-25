import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Activity, Globe, BarChart2, Layers, DollarSign } from 'lucide-react';
import CryptoChart from './CryptoChart';
import MarketTable from './MarketTable';
import PortfolioCalculator from './PortfolioCalculator';

function fmtBig(n) {
  if (!n) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString()}`;
}

function StatCard({ icon: Icon, label, value, change, accent }) {
  const isUp = (change ?? 0) >= 0;
  return (
    <div className="card-gradient-border p-4 relative overflow-hidden" style={{ background: 'var(--bg-card)' }}>
      <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(circle at top right, ${accent}, transparent)` }} />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: `${accent}1a`, border: `1px solid ${accent}33` }}>
            <Icon size={14} style={{ color: accent }} />
          </div>
          <span className="text-xs" style={{ color: 'var(--text-dim)' }}>{label}</span>
        </div>
        <p className="text-xl font-bold mb-1" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
          {value}
        </p>
        {change !== undefined && change !== null && (
          <span className="text-xs font-semibold" style={{ color: isUp ? 'var(--green)' : 'var(--red)', fontFamily: "'IBM Plex Mono'" }}>
            {isUp ? '▲' : '▼'} {Math.abs(change).toFixed(2)}% 24h
          </span>
        )}
      </div>
    </div>
  );
}

function HeatmapCell({ coin }) {
  const change = coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h ?? 0;
  const abs = Math.abs(change);
  const isUp = change >= 0;

  // Color intensity based on magnitude
  const intensity = Math.min(abs / 10, 1);
  const bg = isUp
    ? `rgba(0,232,122,${0.08 + intensity * 0.25})`
    : `rgba(255,61,107,${0.08 + intensity * 0.25})`;
  const border = isUp
    ? `rgba(0,232,122,${0.1 + intensity * 0.3})`
    : `rgba(255,61,107,${0.1 + intensity * 0.3})`;

  return (
    <div className="rounded-lg p-2.5 flex flex-col items-center justify-center text-center cursor-default transition-transform hover:scale-105"
      style={{ background: bg, border: `1px solid ${border}`, minHeight: 72 }}>
      <img src={coin.image} alt={coin.symbol} className="w-6 h-6 rounded-full mb-1" />
      <p className="text-xs font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>
        {coin.symbol.toUpperCase()}
      </p>
      <p className="text-xs font-bold mt-0.5" style={{ color: isUp ? 'var(--green)' : 'var(--red)', fontFamily: "'IBM Plex Mono'" }}>
        {change >= 0 ? '+' : ''}{change.toFixed(2)}%
      </p>
    </div>
  );
}

export default function ProDashboard({ coins, globalData, loading, apiBase }) {
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const [showPortfolio, setShowPortfolio] = useState(false);

  const selectedCoinData = useMemo(() => coins.find(c => c.id === selectedCoin), [coins, selectedCoin]);
  const topByVolume = useMemo(() => [...coins].sort((a, b) => b.total_volume - a.total_volume).slice(0, 5), [coins]);

  const mCapChange = globalData?.market_cap_change_percentage_24h_usd;
  const totalMCap = globalData?.total_market_cap?.usd;
  const totalVol = globalData?.total_volume?.usd;
  const btcDom = globalData?.market_cap_percentage?.btc;
  const ethDom = globalData?.market_cap_percentage?.eth;
  const activeCryptos = globalData?.active_cryptocurrencies;

  return (
    <div className="space-y-6 pt-6">
      {/* ─── PRO MODE Banner ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
        style={{ background: 'rgba(249,199,79,0.07)', border: '1px solid rgba(249,199,79,0.25)' }}>
        <span className="text-xl">⚡</span>
        <div>
          <span className="text-sm font-bold" style={{ color: 'var(--gold)', fontFamily: "'Exo 2'" }}>PRO MODE</span>
          <span className="text-sm ml-2" style={{ color: 'var(--text-secondary)' }}>
            Live market data, advanced charts, and full market overview
          </span>
        </div>
        <button
          onClick={() => setShowPortfolio(!showPortfolio)}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: showPortfolio ? 'rgba(249,199,79,0.2)' : 'rgba(249,199,79,0.08)',
            border: '1px solid rgba(249,199,79,0.3)',
            color: 'var(--gold)',
          }}>
          <DollarSign size={12} />
          {showPortfolio ? 'Hide' : 'Show'} Calculator
        </button>
      </div>

      {/* ─── Global Stats ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <StatCard
          icon={Globe} label="Total Market Cap"
          value={fmtBig(totalMCap)}
          change={mCapChange}
          accent="#00d4ff"
        />
        <StatCard
          icon={Activity} label="24H Volume"
          value={fmtBig(totalVol)}
          accent="#00e87a"
        />
        <StatCard
          icon={BarChart2} label="BTC Dominance"
          value={btcDom ? `${btcDom.toFixed(1)}%` : '—'}
          accent="#f9c74f"
        />
        <StatCard
          icon={Layers} label="ETH Dominance"
          value={ethDom ? `${ethDom.toFixed(1)}%` : '—'}
          accent="#a78bfa"
        />
        <StatCard
          icon={TrendingUp} label="Active Cryptos"
          value={activeCryptos ? activeCryptos.toLocaleString() : '—'}
          accent="#ff9500"
        />
      </div>

      {/* ─── Main Grid: Chart + Portfolio ─────────────────────────────────── */}
      <div className={`grid gap-6 ${showPortfolio ? 'grid-cols-1 xl:grid-cols-3' : 'grid-cols-1'}`}>
        {/* Chart section */}
        <div className={showPortfolio ? 'xl:col-span-2' : ''}>
          <div className="card-gradient-border p-5" style={{ background: 'var(--bg-card)' }}>
            {/* Coin selector */}
            <div className="flex flex-wrap gap-2 mb-5 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <p className="text-xs self-center mr-1" style={{ color: 'var(--text-dim)' }}>Select coin:</p>
              {coins.slice(0, 10).map(coin => (
                <button key={coin.id}
                  onClick={() => setSelectedCoin(coin.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: selectedCoin === coin.id ? 'rgba(0,212,255,0.15)' : 'var(--bg-deepest)',
                    border: selectedCoin === coin.id ? '1px solid var(--cyan)' : '1px solid var(--border)',
                    color: selectedCoin === coin.id ? 'var(--cyan)' : 'var(--text-secondary)',
                  }}>
                  <img src={coin.image} alt="" className="w-4 h-4 rounded-full" />
                  {coin.symbol.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Selected coin info */}
            {selectedCoinData && (
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <img src={selectedCoinData.image} alt={selectedCoinData.name} className="w-8 h-8 rounded-full" />
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{selectedCoinData.name}</p>
                  <div className="flex items-center gap-3 text-xs" style={{ fontFamily: "'IBM Plex Mono'" }}>
                    <span style={{ color: 'var(--text-dim)' }}>24H H/L:</span>
                    <span style={{ color: 'var(--green)' }}>
                      {selectedCoinData.high_24h >= 1000
                        ? `$${selectedCoinData.high_24h.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
                        : `$${selectedCoinData.high_24h?.toFixed(4) ?? '—'}`}
                    </span>
                    <span style={{ color: 'var(--text-dim)' }}>/</span>
                    <span style={{ color: 'var(--red)' }}>
                      {selectedCoinData.low_24h >= 1000
                        ? `$${selectedCoinData.low_24h.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
                        : `$${selectedCoinData.low_24h?.toFixed(4) ?? '—'}`}
                    </span>
                    <span style={{ color: 'var(--text-dim)' }}>ATH:</span>
                    <span style={{ color: 'var(--gold)' }}>
                      {selectedCoinData.ath >= 1000
                        ? `$${selectedCoinData.ath.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
                        : `$${selectedCoinData.ath?.toFixed(4) ?? '—'}`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <CryptoChart
              coinId={selectedCoin}
              coinName={selectedCoinData?.name ?? selectedCoin}
              apiBase={apiBase}
              showVolume
            />
          </div>
        </div>

        {/* Portfolio Calculator */}
        {showPortfolio && (
          <div className="animate-fade-in">
            <PortfolioCalculator coins={coins} />
          </div>
        )}
      </div>

      {/* ─── Market Heatmap ──────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
            24H Market Heatmap
          </h3>
          <div className="flex items-center gap-4 text-xs" style={{ fontFamily: "'IBM Plex Mono'" }}>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: 'rgba(0,232,122,0.4)' }} /> Up</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: 'rgba(255,61,107,0.4)' }} /> Down</span>
          </div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 xl:grid-cols-15 gap-2">
          {coins.slice(0, 30).map(coin => (
            <HeatmapCell key={coin.id} coin={coin} />
          ))}
        </div>
      </div>

      {/* ─── Top Volume ───────────────────────────────────────────────────── */}
      <div>
        <h3 className="text-lg font-bold mb-3" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
          🔥 Top Volume 24H
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {topByVolume.map((coin, i) => {
            const ch = coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h ?? 0;
            const isUp = ch >= 0;
            return (
              <div key={coin.id} className="card-gradient-border p-4" style={{ background: 'var(--bg-card)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>#{i + 1}</span>
                  <img src={coin.image} alt={coin.symbol} className="w-7 h-7 rounded-full" />
                  <div>
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{coin.symbol.toUpperCase()}</p>
                  </div>
                </div>
                <p className="text-sm font-bold mb-1" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
                  {fmtBig(coin.total_volume)}
                </p>
                <span className="text-xs" style={{ color: isUp ? 'var(--green)' : 'var(--red)', fontFamily: "'IBM Plex Mono'" }}>
                  {ch >= 0 ? '+' : ''}{ch.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Full Market Table ────────────────────────────────────────────── */}
      <MarketTable coins={coins} loading={loading} />
    </div>
  );
}
