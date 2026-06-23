import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SuperAdminLogin.css';

export default function SuperAdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/auth/super-admin/login', {
        email,
        password,
      });
      localStorage.setItem('sa_token', res.data.token);
      localStorage.setItem('sa_admin', JSON.stringify(res.data.admin));
      navigate('/super-admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sa-login-page">
      <div className="sa-login-card">
        <div className="sa-login-logo">
          <span className="sa-logo-icon">☕</span>
          <h1>Cafe Manager</h1>
          <p>Super Admin Portal</p>
        </div>

        <form onSubmit={handleLogin} className="sa-login-form">
          {error && <div className="sa-error-banner">{error}</div>}

          <div className="sa-form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cafe.com"
              required
              autoFocus
            />
          </div>

          <div className="sa-form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="sa-login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="sa-hint">Default: admin@cafe.com / admin123</p>
      </div>
    </div>
  );
}
