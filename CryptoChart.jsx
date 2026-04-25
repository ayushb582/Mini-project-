import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const RANGES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
];

function fmtPrice(p) {
  if (!p && p !== 0) return '—';
  if (p >= 1000) return `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (p >= 1) return `$${p.toFixed(4)}`;
  return `$${p.toFixed(8)}`;
}

function fmtDate(ts, days) {
  const d = new Date(ts);
  if (days <= 1) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  if (days <= 30) return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function fmtVol(v) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${v.toFixed(0)}`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const price = payload[0]?.value;
  const vol = payload[1]?.value;
  return (
    <div className="rounded-xl border p-3 text-sm" style={{
      background: 'rgba(13,21,38,0.97)',
      borderColor: 'var(--border-bright)',
      backdropFilter: 'blur(8px)',
    }}>
      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono'" }}>{label}</p>
      <p className="font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>{fmtPrice(price)}</p>
      {vol > 0 && (
        <p className="text-xs mt-0.5" style={{ color: 'var(--cyan)', fontFamily: "'IBM Plex Mono'" }}>
          Vol: {fmtVol(vol)}
        </p>
      )}
    </div>
  );
}

export default function CryptoChart({ coinId, coinName, apiBase, compact = false, showVolume = false }) {
  const [data, setData] = useState([]);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [change, setChange] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!coinId) return;
    let active = true;
    setLoading(true);
    setError(null);

    axios.get(`${apiBase}/coins/${coinId}/chart?days=${days}`)
      .then(res => {
        if (!active || !res.data.success) return;
        const raw = res.data.data;
        const formatted = raw.map(item => ({
          ...item,
          label: fmtDate(item.timestamp, days),
        }));
        setData(formatted);

        if (formatted.length >= 2) {
          const first = formatted[0].price;
          const last = formatted[formatted.length - 1].price;
          setCurrentPrice(last);
          setChange(((last - first) / first) * 100);
        }
      })
      .catch(err => {
        if (active) setError(err.response?.data?.error || 'Chart load failed');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [coinId, days, apiBase]);

  const isUp = change >= 0;
  const stroke = isUp ? '#00e87a' : '#ff3d6b';
  const gradId = `grad-${coinId}-${days}`;

  if (loading) {
    return (
      <div className={`flex items-center justify-center ${compact ? 'h-24' : 'h-72'}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-t-transparent"
            style={{ borderColor: 'var(--cyan)', borderTopColor: 'transparent' }} />
          {!compact && <p className="text-xs" style={{ color: 'var(--text-dim)' }}>Loading chart data…</p>}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center ${compact ? 'h-24' : 'h-72'}`}>
        <p className="text-xs" style={{ color: 'var(--text-dim)' }}>⚠ {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {!compact && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono'" }}>
              {coinName?.toUpperCase()} / USD
            </p>
            <p className="text-3xl font-bold" style={{ fontFamily: "'IBM Plex Mono'", color: 'var(--text-primary)' }}>
              {fmtPrice(currentPrice)}
            </p>
            <span className="inline-flex items-center gap-1 text-sm font-semibold mt-1"
              style={{ color: isUp ? 'var(--green)' : 'var(--red)' }}>
              {isUp ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
              <span className="font-normal" style={{ color: 'var(--text-dim)', fontSize: '11px' }}>
                &nbsp;{RANGES.find(r => r.days === days)?.label}
              </span>
            </span>
          </div>

          <div className="flex gap-1">
            {RANGES.map(r => (
              <button key={r.days} onClick={() => setDays(r.days)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: days === r.days ? 'rgba(0,212,255,0.15)' : 'var(--bg-card)',
                  border: days === r.days ? '1px solid var(--cyan)' : '1px solid var(--border)',
                  color: days === r.days ? 'var(--cyan)' : 'var(--text-secondary)',
                  fontFamily: "'IBM Plex Mono'",
                }}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <ResponsiveContainer width="100%" height={compact ? 80 : (showVolume ? 260 : 300)}>
        <AreaChart data={data} margin={{ top: 5, right: 4, bottom: 0, left: compact ? 0 : 4 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.3} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          {!compact && (
            <>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,39,68,0.8)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--text-dim)', fontSize: 10, fontFamily: "'IBM Plex Mono'" }}
                tickLine={false} axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: 'var(--text-dim)', fontSize: 10, fontFamily: "'IBM Plex Mono'" }}
                tickLine={false} axisLine={false}
                tickFormatter={v => fmtPrice(v)}
                width={75}
              />
              <Tooltip content={<CustomTooltip />} />
            </>
          )}
          <Area
            type="monotone"
            dataKey="price"
            stroke={stroke}
            strokeWidth={compact ? 1.5 : 2}
            fill={`url(#${gradId})`}
            dot={false}
            activeDot={compact ? false : { r: 4, fill: stroke, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {!compact && showVolume && data.length > 0 && (
        <div className="mt-1">
          <p className="text-xs mb-1 pl-1" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>VOLUME</p>
          <ResponsiveContainer width="100%" height={60}>
            <BarChart data={data} margin={{ top: 0, right: 4, bottom: 0, left: 4 }}>
              <Bar dataKey="volume" fill="rgba(0,212,255,0.25)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
