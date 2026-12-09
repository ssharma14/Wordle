import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getUserStats } from '../lib/statsApi';
import { apiFetch, clearToken, setToken } from '../lib/auth';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [isRegister, setIsRegister] = useState(false);

  const loadStats = async (userId) => {
    const data = await getUserStats(userId);
    if (data) setStats(data);
  };

  useEffect(() => {
    getCurrentUser().then((currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        loadStats(currentUser.id);
      }
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setToken(data.token);
        setUser(data.user);
        loadStats(data.user.id);
      } else {
        setError(data.errors?.[0]?.message || data.message || 'Login failed');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.doc) {
        // Registration successful, now log in
        await handleLoginAfterRegister();
      } else {
        setError(data.errors?.[0]?.message || data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginAfterRegister = async () => {
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setToken(data.token);
        setUser(data.user);
        loadStats(data.user.id);
      }
    } catch (err) {
      setError('Account created! Please log in.');
      setIsRegister(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/users/logout', {
        method: 'POST',
      });
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      clearToken();
      setUser(null);
      setStats(null);
    }
  };

  if (user) {
    return (
      <main className="wordle-game">
        <h1>Welcome, {user.email}</h1>

        <div className="stats-container">
          <h2>Your Stats</h2>
          {stats ? (
            <div className="stats">
              <p>Games Played: {stats.gamesPlayed || 0}</p>
              <p>Games Won: {stats.gamesWon || 0}</p>
              <p>Win Rate: {stats.gamesPlayed ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0}%</p>
              <p>Current Streak: {stats.currentStreak || 0}</p>
              <p>Max Streak: {stats.maxStreak || 0}</p>
            </div>
          ) : (
            <p>No stats yet. Play some games!</p>
          )}
        </div>

        <div className="buttons">
          <button onClick={() => navigate('/play')}>Play</button>
          <button onClick={handleLogout}>Logout</button>
          <button onClick={() => navigate('/')}>Home</button>
        </div>
      </main>
    );
  }

  return (
    <main className="wordle-game">
      <h1>{isRegister ? 'Create Account' : 'Login'}</h1>

      <form onSubmit={isRegister ? handleRegister : handleLogin} className="login-form">
        {/* Always rendered so screen readers announce the error when it appears. */}
        <p className="error" role="alert">{error}</p>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>

        <div className="buttons">
          <button type="submit" disabled={loading}>
            {loading ? (isRegister ? 'Creating...' : 'Logging in...') : (isRegister ? 'Create Account' : 'Login')}
          </button>
          <button type="button" onClick={() => navigate('/')}>Back</button>
        </div>
      </form>

      <p className="toggle-auth">
        {isRegister ? 'Already have an account? ' : "Don't have an account? "}
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
        >
          {isRegister ? 'Login' : 'Create one'}
        </button>
      </p>
    </main>
  );
};

export default Login;
