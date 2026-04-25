import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Header from './components/Header';
import BeginnerDashboard from './components/BeginnerDashboard';
import ProDashboard from './components/ProDashboard';
import QuizModal from './components/QuizModal';

const API_BASE = '/api';

export default function App() {
  const [mode, setMode] = useState('beginner');
  const [coins, setCoins] = useState([]);
  const [globalData, setGlobalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [serverConnected, setServerConnected] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Check server health first
      const health = await axios.get(`${API_BASE}/health`).catch(() => null);
      if (!health) {
        setError('Cannot connect to backend server. Make sure it is running on port 5000 (see README).');
        setServerConnected(false);
        setLoading(false);
        return;
      }
      setServerConnected(true);

      const [coinsRes, globalRes] = await Promise.all([
        axios.get(`${API_BASE}/coins/markets?per_page=50`),
        axios.get(`${API_BASE}/global`),
      ]);

      if (coinsRes.data.success) setCoins(coinsRes.data.data);
      if (globalRes.data.success) setGlobalData(globalRes.data.data);
      setLastUpdated(new Date());
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to fetch data. Check your internet connection.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 90000); // refresh every 90s
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-deepest)', fontFamily: "'DM Sans', system-ui" }}>
      <Header
        mode={mode}
        setMode={setMode}
        onQuizOpen={() => setShowQuiz(true)}
        onRefresh={fetchData}
        lastUpdated={lastUpdated}
        loading={loading}
        serverConnected={serverConnected}
        coins={coins}
      />

      <main className="max-w-screen-2xl mx-auto px-4 pb-12">
        {error && (
          <div className="mt-4 mb-2 p-4 rounded-xl border text-sm flex items-start gap-3"
            style={{ background: 'rgba(255,61,107,0.08)', borderColor: 'rgba(255,61,107,0.3)', color: '#ff7aa0' }}>
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-semibold mb-1">Connection Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {mode === 'beginner' ? (
          <BeginnerDashboard
            coins={coins}
            globalData={globalData}
            loading={loading}
            apiBase={API_BASE}
            onOpenQuiz={() => setShowQuiz(true)}
          />
        ) : (
          <ProDashboard
            coins={coins}
            globalData={globalData}
            loading={loading}
            apiBase={API_BASE}
          />
        )}
      </main>

      {showQuiz && (
        <QuizModal
          apiBase={API_BASE}
          onClose={() => setShowQuiz(false)}
        />
      )}
    </div>
  );
}
