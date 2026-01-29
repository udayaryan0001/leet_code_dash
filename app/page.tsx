
'use client';
import { useState } from 'react';

// Types
interface SubmissionStats {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
  submissions: number;
}

interface UserProfile {
  username: string;
  realName?: string;
  userAvatar?: string;
  ranking?: number;
  submitStats?: {
    acSubmissionNum: SubmissionStats[];
  };
  profile?: { // structure from my API route
    realName?: string;
    userAvatar?: string;
    ranking?: number;
  };
  originalUrl?: string; // To track back
  error?: string;
}

export default function Home() {
  const [input, setInput] = useState('');
  const [data, setData] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFetch = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setError('');
    setData([]);

    const urls = input.split('\n').map(u => u.trim()).filter(u => u);

    try {
      const res = await fetch('/api/leetcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls }),
      });

      if (!res.ok) {
        throw new Error('Failed to fetch data');
      }

      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError('An error occurred while fetching data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCount = (user: UserProfile, difficulty: string) => {
    return user.submitStats?.acSubmissionNum.find(s => s.difficulty === difficulty)?.count || 0;
  };

  return (
    <main className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center', paddingTop: '2rem' }}>
        <h1 style={{ fontSize: '3rem', background: 'linear-gradient(to right, #58a6ff, #bc8cff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '1rem' }}>
          LeetCode Class Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
          Track progress and statistics for your students in one place.
        </p>
      </header>

      <div className="glass-panel input-area">
        <label style={{ fontWeight: 600, fontSize: '1.1rem' }}>Enter LeetCode Profile URLs (one per line):</label>
        <textarea
          className="url-input"
          placeholder="https://leetcode.com/u/neal_wu/&#10;https://leetcode.com/tourist/"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          className="action-btn"
          onClick={handleFetch}
          disabled={loading || !input.trim()}
        >
          {loading ? 'Fetching Stats...' : 'Generate Dashboard'}
        </button>
        {error && <div className="error-msg">{error}</div>}
      </div>

      {loading && <div className="loader"></div>}

      <div className="dashboard-grid">
        {data.map((user, idx) => {
          if (user.error) {
            return (
              <div key={idx} className="glass-panel user-card" style={{ borderLeft: '4px solid var(--danger-color)' }}>
                <div className="user-header">
                  <div className="user-info">
                    <h3>{user.username || 'Unknown'}</h3>
                    <p className="user-handle" style={{ color: 'var(--danger-color)' }}>{user.error}</p>
                  </div>
                </div>
              </div>
            )
          }

          // The API structure puts profile data in `profile` property
          const realName = user.profile?.realName || user.username;
          const avatar = user.profile?.userAvatar;
          const rank = user.profile?.ranking;

          const total = getCount(user, 'All');
          const easy = getCount(user, 'Easy');
          const medium = getCount(user, 'Medium');
          const hard = getCount(user, 'Hard');

          // Calculate percentages relative to total solved
          // If total is 0, avoid NaN
          const easyPct = total > 0 ? (easy / total) * 100 : 0;
          const mediumPct = total > 0 ? (medium / total) * 100 : 0;
          const hardPct = total > 0 ? (hard / total) * 100 : 0;

          return (
            <div key={idx} className="glass-panel user-card">
              <div className="user-header">
                {avatar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt="avatar" className="avatar" onError={(e) => {
                    // Fallback if image fails
                    (e.target as HTMLImageElement).src = 'https://assets.leetcode.com/users/default_avatar.jpg';
                  }} />
                )}
                <div className="user-info">
                  <h3>{realName}</h3>
                  <div className="user-handle">@{user.username}</div>
                  {rank && (
                    <div className="ranking-badge">Global Rank: #{rank.toLocaleString()}</div>
                  )}
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-item" style={{ marginBottom: '0.5rem' }}>
                  <div className="stat-label">
                    <span style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>Total Solved</span>
                    <span className="stat-value" style={{ fontSize: '1.2rem' }}>{total}</span>
                  </div>
                </div>

                <div className="stat-item">
                  <div className="stat-label">
                    <span style={{ color: 'var(--easy-color)' }}>Easy</span>
                    <span>{easy}</span>
                  </div>
                  <div className="progress-bg">
                    <div className="progress-bar" style={{ width: `${easyPct}%`, background: 'var(--easy-color)' }}></div>
                  </div>
                </div>

                <div className="stat-item">
                  <div className="stat-label">
                    <span style={{ color: 'var(--medium-color)' }}>Medium</span>
                    <span>{medium}</span>
                  </div>
                  <div className="progress-bg">
                    <div className="progress-bar" style={{ width: `${mediumPct}%`, background: 'var(--medium-color)' }}></div>
                  </div>
                </div>

                <div className="stat-item">
                  <div className="stat-label">
                    <span style={{ color: 'var(--hard-color)' }}>Hard</span>
                    <span>{hard}</span>
                  </div>
                  <div className="progress-bg">
                    <div className="progress-bar" style={{ width: `${hardPct}%`, background: 'var(--hard-color)' }}></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
