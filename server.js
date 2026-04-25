require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const NodeCache = require('node-cache');

const app = express();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'] }));
app.use(express.json());

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.COINGECKO_API_KEY || '';
const reqHeaders = API_KEY ? { 'x-cg-demo-api-key': API_KEY } : {};

// ─── Helper ──────────────────────────────────────────────────────────────────
async function fetchWithCache(key, url, params = {}) {
  const cached = cache.get(key);
  if (cached !== undefined) {
    console.log(`[CACHE] ${key}`);
    return cached;
  }
  console.log(`[FETCH] ${url}`);
  try {
    const res = await axios.get(url, { params, headers: reqHeaders, timeout: 10000 });
    cache.set(key, res.data);
    return res.data;
  } catch (err) {
    if (err.response?.status === 429) {
      throw new Error('Rate limit hit. Please wait a moment and try again.');
    }
    throw err;
  }
}

// ─── Routes ──────────────────────────────────────────────────────────────────

app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Top coins market data
app.get('/api/coins/markets', async (req, res) => {
  try {
    const { vs_currency = 'usd', per_page = 50, page = 1 } = req.query;
    const key = `markets_${vs_currency}_${per_page}_${page}`;
    const data = await fetchWithCache(key, `${COINGECKO_BASE}/coins/markets`, {
      vs_currency,
      order: 'market_cap_desc',
      per_page: Math.min(parseInt(per_page), 100),
      page: parseInt(page),
      sparkline: true,
      price_change_percentage: '1h,24h,7d',
    });
    res.json({ success: true, data });
  } catch (err) {
    console.error('Markets error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch market data.' });
  }
});

// Chart data for a coin
app.get('/api/coins/:id/chart', async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 7, vs_currency = 'usd' } = req.query;
    const key = `chart_${id}_${days}_${vs_currency}`;
    const raw = await fetchWithCache(key, `${COINGECKO_BASE}/coins/${id}/market_chart`, {
      vs_currency,
      days: parseInt(days),
    });

    // Transform for frontend
    const data = raw.prices.map((item, i) => ({
      timestamp: item[0],
      price: item[1],
      volume: raw.total_volumes[i]?.[1] ?? 0,
      marketCap: raw.market_caps[i]?.[1] ?? 0,
    }));

    res.json({ success: true, data });
  } catch (err) {
    console.error('Chart error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch chart data.' });
  }
});

// Global market stats
app.get('/api/global', async (req, res) => {
  try {
    const raw = await fetchWithCache('global', `${COINGECKO_BASE}/global`);
    res.json({ success: true, data: raw.data });
  } catch (err) {
    console.error('Global error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch global data.' });
  }
});

// Trending coins
app.get('/api/trending', async (req, res) => {
  try {
    const data = await fetchWithCache('trending', `${COINGECKO_BASE}/trending`);
    res.json({ success: true, data });
  } catch (err) {
    console.error('Trending error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch trending data.' });
  }
});

// Single coin details
app.get('/api/coins/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await fetchWithCache(`coin_${id}`, `${COINGECKO_BASE}/coins/${id}`, {
      localization: false,
      tickers: false,
      market_data: true,
      community_data: false,
      developer_data: false,
    });
    res.json({ success: true, data });
  } catch (err) {
    console.error('Coin error:', err.message);
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch coin data.' });
  }
});

// ─── Quiz Data ────────────────────────────────────────────────────────────────
app.get('/api/quiz', (_, res) => {
  const questions = [
    {
      id: 1, category: 'Basics', difficulty: 'easy',
      question: 'What is Bitcoin?',
      options: [
        'A digital currency not controlled by any government',
        'A type of stock traded on the NYSE',
        'A government-issued digital currency',
        'A physical coin made of rare metal',
      ],
      correct: 0,
      explanation: 'Bitcoin (BTC) is the world\'s first decentralized cryptocurrency, created in 2009 by the anonymous Satoshi Nakamoto. It operates on a peer-to-peer network without any central authority like a bank or government.',
    },
    {
      id: 2, category: 'Strategy', difficulty: 'easy',
      question: 'What does "HODL" mean in crypto?',
      options: [
        'High Order Digital Leverage',
        'Hold On for Dear Life — keeping crypto long-term instead of panic selling',
        'A type of decentralized exchange protocol',
        'An advanced algorithmic trading strategy',
      ],
      correct: 1,
      explanation: 'HODL started as a typo for "HOLD" in a 2013 Bitcoin forum post and became crypto slang. It refers to holding your crypto through market ups and downs rather than selling in panic. Many long-term investors swear by this approach.',
    },
    {
      id: 3, category: 'Security', difficulty: 'easy',
      question: 'What is a crypto wallet?',
      options: [
        'A physical wallet that stores your coin collection',
        'An app or device that stores your private keys to access your crypto',
        'A bank account specifically for cryptocurrency',
        'An exchange where you buy and sell cryptocurrencies',
      ],
      correct: 1,
      explanation: 'A crypto wallet stores your private keys — the secret codes proving you own your crypto on the blockchain. Your crypto actually lives on the blockchain itself; the wallet just gives you access to it. Never share your private key!',
    },
    {
      id: 4, category: 'Analysis', difficulty: 'medium',
      question: 'What does "Market Cap" mean?',
      options: [
        'The maximum price a coin can ever reach',
        'The daily trading volume of a cryptocurrency',
        'Current Price × Total Circulating Supply',
        'The number of people who own the coin',
      ],
      correct: 2,
      explanation: 'Market Cap = Current Price × Circulating Supply. It represents the total value of all coins in circulation and is used to rank and compare cryptocurrencies. Bitcoin has the largest market cap, making it "dominant" in the market.',
    },
    {
      id: 5, category: 'Trading', difficulty: 'easy',
      question: 'What is a "Bull Market"?',
      options: [
        'A market where prices are consistently falling',
        'A market where prices are rising or expected to rise',
        'A market that only trades cryptocurrency',
        'When trading volume is extremely high for one day',
      ],
      correct: 1,
      explanation: 'A bull market means prices are going up. Investors are optimistic. The opposite is a "bear market" where prices fall and sentiment is negative. These terms come from how the animals attack: bulls thrust upward with horns, bears swipe downward with claws.',
    },
    {
      id: 6, category: 'DeFi', difficulty: 'medium',
      question: 'What is DeFi (Decentralized Finance)?',
      options: [
        'Defensive investing strategy for cryptocurrency portfolios',
        'Financial services built on blockchain, removing banks and middlemen',
        'A government-regulated digital banking system',
        'Software used by traditional banks to track crypto',
      ],
      correct: 1,
      explanation: 'DeFi recreates financial services like lending, borrowing, and trading using smart contracts on blockchains. It\'s "decentralized" because no single company or government controls it. Ethereum is the most popular platform for DeFi applications.',
    },
    {
      id: 7, category: 'Strategy', difficulty: 'medium',
      question: 'What is Dollar Cost Averaging (DCA)?',
      options: [
        'Investing all your savings at once to maximize returns',
        'Using leverage to multiply your returns 10x',
        'Investing a fixed amount regularly regardless of the current price',
        'Selling exactly when price drops by a set percentage',
      ],
      correct: 2,
      explanation: 'DCA means investing a fixed amount (e.g., $50 every week) regardless of price. This reduces the risk of buying everything at the wrong time. When prices are low, you buy more; when high, you buy less. It\'s one of the best beginner strategies.',
    },
    {
      id: 8, category: 'Technology', difficulty: 'easy',
      question: 'What is a blockchain?',
      options: [
        'A specific type of cryptocurrency',
        'A platform for buying and selling crypto',
        'A distributed, tamper-proof ledger that records all transactions',
        'A hardware device for storing cryptocurrency offline',
      ],
      correct: 2,
      explanation: 'A blockchain is a chain of "blocks", each containing transaction data. It\'s distributed across thousands of computers worldwide, making it nearly impossible to alter past records. This decentralization is what makes crypto transparent and trustworthy.',
    },
    {
      id: 9, category: 'Trading', difficulty: 'easy',
      question: 'What does "ATH" mean in crypto?',
      options: [
        'Automated Trading Hub',
        'Average Trading Hours per day',
        'All-Time High — the highest price a coin has ever reached',
        'Annual Token Holdings percentage',
      ],
      correct: 2,
      explanation: 'ATH = All-Time High. It\'s the highest price a cryptocurrency has ever traded at. Similarly, ATL = All-Time Low. When Bitcoin hits a new ATH, it often drives excitement and news coverage across the whole crypto market.',
    },
    {
      id: 10, category: 'Risk', difficulty: 'easy',
      question: 'What is the golden rule for crypto beginners?',
      options: [
        'Always invest your entire savings for maximum returns',
        'Only invest in the most popular coins by market cap',
        'Never invest more than you can afford to lose completely',
        'Always buy when the price is falling sharply',
      ],
      correct: 2,
      explanation: 'Crypto is highly volatile — prices can drop 80-90% in bear markets. The golden rule: only invest what you can afford to lose entirely. Always do your own research (DYOR), diversify, and never make emotional decisions. Start small!',
    },
  ];

  // Shuffle so it feels fresh
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  res.json({ success: true, data: shuffled });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`\n🚀 Crypto Dashboard Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health`);
  console.log(`💰 Markets: http://localhost:${PORT}/api/coins/markets`);
  console.log(`🌍 Global: http://localhost:${PORT}/api/global\n`);
});
