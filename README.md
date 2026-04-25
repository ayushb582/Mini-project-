# 🚀 CryptoNexus — Professional Trading Dashboard

A full-stack cryptocurrency trading dashboard with **Beginner** and **Pro** modes, real-time data, interactive charts, a profit calculator, and a crypto quiz.

---

## 📁 Project Structure

```
crypto-dashboard/
├── backend/
│   ├── server.js          ← Express API server
│   ├── package.json
│   └── .env               ← Port & API key config
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        └── components/
            ├── Header.jsx
            ├── BeginnerDashboard.jsx
            ├── ProDashboard.jsx
            ├── PriceCard.jsx
            ├── CryptoChart.jsx
            ├── MarketTable.jsx
            ├── PortfolioCalculator.jsx
            └── QuizModal.jsx
```

---

## ⚙️ One-Time Setup (Do this only once)

### 1. Install Node.js (if not installed)
```bash
brew install node
```
Verify:
```bash
node -v   # should be v18 or higher
npm -v
```

### 2. Install Backend dependencies
```bash
cd ~/Desktop/crypto-dashboard/backend
npm install
```

### 3. Install Frontend dependencies
```bash
cd ~/Desktop/crypto-dashboard/frontend
npm install
```

---

## ▶️ How to Run (Every time you want to use the app)

You need **TWO terminal windows open at the same time.**

### Terminal 1 — Start the Backend
```bash
cd ~/Desktop/crypto-dashboard/backend
node server.js
```
You should see:
```
🚀 Crypto Dashboard Backend running on http://localhost:8080
```

### Terminal 2 — Start the Frontend
```bash
cd ~/Desktop/crypto-dashboard/frontend
npm run dev
```
You should see:
```
➜  Local:   http://localhost:3000/
```

### Open in Browser
```
http://localhost:3000
```

---

## 🛑 How to Stop

Press **Ctrl + C** in each terminal to stop.

---

## ❌ Common Errors & Fixes

### Error: EADDRINUSE port 8080
```bash
kill -9 $(lsof -ti:8080)
```

### Error: EADDRINUSE port 5000 (macOS AirPlay conflict)
```bash
sed -i '' 's/|| 5000/|| 8080/g' ~/Desktop/crypto-dashboard/backend/server.js
```

### Error: Module not found
```bash
cd ~/Desktop/crypto-dashboard/backend && npm install
cd ~/Desktop/crypto-dashboard/frontend && npm install
```

### Frontend shows blank / Cannot connect to backend
Make sure backend terminal is running. Check http://localhost:8080/api/health in browser.

### Rate limit error from CoinGecko
Wait 1-2 minutes. App caches data for 60 seconds automatically.

---

## 🔑 Optional: Free CoinGecko API Key

1. Go to https://www.coingecko.com/en/api
2. Sign up free → copy your API key
3. Open backend/.env and add it:
```
COINGECKO_API_KEY=your_key_here
PORT=8080
```
4. Restart: node server.js

---

## ✨ Features

| Feature                    | Beginner | Pro |
|----------------------------|----------|-----|
| Live price cards            | ✅       | —   |
| Buy/sell signal indicators  | ✅       | —   |
| Profit & DCA Calculator     | ✅       | ✅  |
| Crypto Quiz (10 questions)  | ✅       | —   |
| Crypto Glossary             | ✅       | —   |
| Strategy tips carousel      | ✅       | —   |
| Live interactive chart      | ✅       | ✅  |
| Volume chart                | ✅       | ✅  |
| Market heatmap              | —        | ✅  |
| Full sortable market table  | —        | ✅  |
| Global market stats         | —        | ✅  |
| Top volume rankings         | —        | ✅  |
| Live ticker tape            | ✅       | ✅  |
| 1H/7D/30D/1Y charts         | ✅       | ✅  |

---

## 🌐 API Endpoints

| Endpoint                    | Description              |
|-----------------------------|--------------------------|
| GET /api/health             | Check server is running  |
| GET /api/coins/markets      | Top 50 coins with prices |
| GET /api/coins/:id/chart    | Chart data for a coin    |
| GET /api/global             | Global market stats      |
| GET /api/trending           | Trending coins           |
| GET /api/quiz               | Quiz questions           |

Test in browser: http://localhost:8080/api/health

---

## 🛠 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS        |
| Charts    | Recharts                            |
| Icons     | Lucide React                        |
| Backend   | Node.js, Express                    |
| Data      | CoinGecko Public API                |
| Caching   | node-cache (60s TTL)                |
| Fonts     | Exo 2, IBM Plex Mono, DM Sans       |

---

## 📝 Quick Reference Card

EVERY TIME YOU WANT TO RUN THE APP:

Terminal 1:
  cd ~/Desktop/crypto-dashboard/backend
  node server.js

Terminal 2:
  cd ~/Desktop/crypto-dashboard/frontend
  npm run dev

Browser:
  http://localhost:3000
