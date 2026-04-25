import { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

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
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toLocaleString()}`;
}

function Sparkline({ data, positive }) {
  if (!data?.length) return <div className="w-24 h-10" />;
  const chartData = data.map(v => ({ v }));
  return (
    <ResponsiveContainer width={90} height={36}>
      <LineChart data={chartData}>
        <Line
          type="monotone" dataKey="v"
          stroke={positive ? '#00e87a' : '#ff3d6b'}
          strokeWidth={1.5} dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function PctCell({ value }) {
  if (value === null || value === undefined) return <td className="px-4 py-3 text-center" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'", fontSize: 12 }}>—</td>;
  const up = value >= 0;
  return (
    <td className="px-4 py-3 text-right">
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold"
        style={{ color: up ? 'var(--green)' : 'var(--red)', fontFamily: "'IBM Plex Mono'" }}>
        {up ? '▲' : '▼'} {Math.abs(value).toFixed(2)}%
      </span>
    </td>
  );
}

const COLUMNS = [
  { key: 'market_cap_rank', label: '#', align: 'left' },
  { key: 'name', label: 'Name', align: 'left' },
  { key: 'current_price', label: 'Price', align: 'right' },
  { key: 'price_change_percentage_1h_in_currency', label: '1H %', align: 'right' },
  { key: 'price_change_percentage_24h_in_currency', label: '24H %', align: 'right' },
  { key: 'price_change_percentage_7d_in_currency', label: '7D %', align: 'right' },
  { key: 'market_cap', label: 'Market Cap', align: 'right' },
  { key: 'total_volume', label: 'Volume (24H)', align: 'right' },
  { key: 'sparkline_in_7d', label: '7D Chart', align: 'center' },
];

export default function MarketTable({ coins, loading }) {
  const [sortKey, setSortKey] = useState('market_cap_rank');
  const [sortDir, setSortDir] = useState('asc');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  const handleSort = (key) => {
    if (key === 'sparkline_in_7d' || key === 'name') {
      if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
      else { setSortKey(key); setSortDir('asc'); }
      return;
    }
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return q
      ? coins.filter(c => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q))
      : coins;
  }, [coins, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === 'name') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const paged = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(sorted.length / PER_PAGE);

  function SortIcon({ col }) {
    if (sortKey !== col) return <ArrowUpDown size={10} className="ml-1 opacity-30" />;
    return sortDir === 'asc'
      ? <ArrowUp size={10} className="ml-1" style={{ color: 'var(--cyan)' }} />
      : <ArrowDown size={10} className="ml-1" style={{ color: 'var(--cyan)' }} />;
  }

  return (
    <div className="card-gradient-border" style={{ background: 'var(--bg-card)' }}>
      {/* Table Header */}
      <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h3 className="font-bold text-base" style={{ fontFamily: "'Exo 2'", color: 'var(--text-primary)' }}>
          Live Market Data
        </h3>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-dim)' }} />
            <input
              type="text" placeholder="Search coins…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="pl-8 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border)', color: 'var(--text-primary)', width: 180 }}
            />
          </div>
          <span className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
            {filtered.length} coins
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {COLUMNS.map(col => (
                <th key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={`px-4 py-3 text-${col.align} text-xs font-semibold cursor-pointer select-none whitespace-nowrap transition-colors`}
                  style={{
                    color: sortKey === col.key ? 'var(--cyan)' : 'var(--text-dim)',
                    fontFamily: "'IBM Plex Mono'",
                  }}>
                  <span className="inline-flex items-center">
                    {col.label}
                    {col.key !== 'sparkline_in_7d' && <SortIcon col={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  {COLUMNS.map(col => (
                    <td key={col.key} className="px-4 py-3">
                      <div className="h-4 rounded animate-pulse" style={{ background: 'var(--border)', width: col.key === 'name' ? '140px' : '80px' }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : paged.map((coin, idx) => {
              const ch24 = coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h;
              const sparkData = coin.sparkline_in_7d?.price ?? [];
              const isUp = ch24 >= 0;

              return (
                <tr key={coin.id}
                  className="table-row-hover transition-colors"
                  style={{ borderBottom: '1px solid rgba(26,39,68,0.5)' }}>
                  {/* Rank */}
                  <td className="px-4 py-3">
                    <span className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
                      {coin.market_cap_rank}
                    </span>
                  </td>

                  {/* Name */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={coin.image} alt={coin.symbol} className="w-8 h-8 rounded-full shrink-0" />
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{coin.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-dim)', fontFamily: "'IBM Plex Mono'" }}>
                          {coin.symbol.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: "'IBM Plex Mono'" }}>
                      {fmtPrice(coin.current_price)}
                    </span>
                  </td>

                  {/* 1H */}
                  <PctCell value={coin.price_change_percentage_1h_in_currency} />

                  {/* 24H */}
                  <PctCell value={ch24} />

                  {/* 7D */}
                  <PctCell value={coin.price_change_percentage_7d_in_currency} />

                  {/* Market Cap */}
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono'" }}>
                      {fmtBig(coin.market_cap)}
                    </span>
                  </td>

                  {/* Volume */}
                  <td className="px-4 py-3 text-right">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono'" }}>
                      {fmtBig(coin.total_volume)}
                    </span>
                  </td>

                  {/* Sparkline */}
                  <td className="px-4 py-3">
                    <Sparkline data={sparkData} positive={isUp} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-xs transition-all disabled:opacity-40"
            style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            ← Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const p = i + 1;
            return (
              <button key={p} onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: page === p ? 'rgba(0,212,255,0.15)' : 'var(--bg-deepest)',
                  border: page === p ? '1px solid var(--cyan)' : '1px solid var(--border)',
                  color: page === p ? 'var(--cyan)' : 'var(--text-secondary)',
                  fontFamily: "'IBM Plex Mono'",
                }}>
                {p}
              </button>
            );
          })}
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg text-xs transition-all disabled:opacity-40"
            style={{ background: 'var(--bg-deepest)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
