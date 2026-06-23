import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SuperAdminDashboard.css';

function getAuthHeader() {
  const token = localStorage.getItem('sa_token');
  return { Authorization: `Bearer ${token}` };
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', subdomain: '' });
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const admin = JSON.parse(localStorage.getItem('sa_admin') || '{}');

  async function fetchTenants() {
    try {
      const res = await axios.get('http://localhost:5000/api/tenants', {
        headers: getAuthHeader(),
      });
      setTenants(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        setError('Failed to load restaurants.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('sa_token');
    if (!token) {
      navigate('/super-admin/login');
      return;
    }
    fetchTenants();
  }, []);

  function handleLogout() {
    localStorage.removeItem('sa_token');
    localStorage.removeItem('sa_admin');
    navigate('/super-admin/login');
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      const res = await axios.post('http://localhost:5000/api/tenants', form, {
        headers: getAuthHeader(),
      });
      setSuccessMsg(res.data.message);
      setShowModal(false);
      setForm({ name: '', subdomain: '' });
      fetchTenants();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create restaurant.');
    } finally {
      setCreating(false);
    }
  }

  async function handleToggle(id) {
    try {
      await axios.patch(`http://localhost:5000/api/tenants/${id}/toggle`, {}, {
        headers: getAuthHeader(),
      });
      fetchTenants();
    } catch (err) {
      alert('Failed to update restaurant status.');
    }
  }

  return (
    <div className="sa-dashboard">
      {/* Sidebar */}
      <aside className="sa-sidebar">
        <div className="sa-sidebar-logo">
          <span>☕</span>
          <h2>Cafe Manager</h2>
        </div>
        <nav className="sa-nav">
          <a className="sa-nav-item active" href="#">🏠 Dashboard</a>
          <a className="sa-nav-item" href="#" onClick={handleLogout}>🚪 Logout</a>
        </nav>
        <div className="sa-sidebar-footer">
          <p>Logged in as</p>
          <strong>{admin.email}</strong>
        </div>
      </aside>

      {/* Main Content */}
      <main className="sa-main">
        <header className="sa-header">
          <div>
            <h1>Restaurants</h1>
            <p>Manage all registered restaurant tenants</p>
          </div>
          <button className="sa-add-btn" onClick={() => { setShowModal(true); setFormError(''); }}>
            + Add Restaurant
          </button>
        </header>

        {successMsg && <div className="sa-success-banner">{successMsg}</div>}
        {error && <div className="sa-error-banner">{error}</div>}

        {/* Stats Row */}
        <div className="sa-stats">
          <div className="sa-stat-card">
            <span className="sa-stat-icon">🏪</span>
            <div>
              <p>Total Restaurants</p>
              <h3>{tenants.length}</h3>
            </div>
          </div>
          <div className="sa-stat-card">
            <span className="sa-stat-icon">✅</span>
            <div>
              <p>Active</p>
              <h3>{tenants.filter(t => t.is_active).length}</h3>
            </div>
          </div>
          <div className="sa-stat-card">
            <span className="sa-stat-icon">⏸️</span>
            <div>
              <p>Inactive</p>
              <h3>{tenants.filter(t => !t.is_active).length}</h3>
            </div>
          </div>
        </div>

        {/* Tenant Table */}
        <div className="sa-table-card">
          {loading ? (
            <div className="sa-loading">Loading restaurants...</div>
          ) : tenants.length === 0 ? (
            <div className="sa-empty">
              <p>No restaurants yet.</p>
              <button className="sa-add-btn" onClick={() => setShowModal(true)}>Create your first restaurant</button>
            </div>
          ) : (
            <table className="sa-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Subdomain</th>
                  <th>Database</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t, i) => (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td><strong>{t.name}</strong></td>
                    <td><span className="sa-badge-subdomain">{t.subdomain}</span></td>
                    <td><span className="sa-badge-db">{t.db_name}</span></td>
                    <td>
                      <span className={`sa-status-badge ${t.is_active ? 'active' : 'inactive'}`}>
                        {t.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(t.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className={`sa-toggle-btn ${t.is_active ? 'deactivate' : 'activate'}`}
                        onClick={() => handleToggle(t.id)}
                      >
                        {t.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Create Restaurant Modal */}
      {showModal && (
        <div className="sa-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="sa-modal" onClick={e => e.stopPropagation()}>
            <div className="sa-modal-header">
              <h2>New Restaurant</h2>
              <button className="sa-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleCreate} className="sa-modal-form">
              {formError && <div className="sa-error-banner">{formError}</div>}

              <div className="sa-form-group">
                <label htmlFor="rest-name">Restaurant Name</label>
                <input
                  id="rest-name"
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. The Golden Spoon"
                  required
                />
              </div>

              <div className="sa-form-group">
                <label htmlFor="rest-subdomain">Subdomain / Identifier</label>
                <input
                  id="rest-subdomain"
                  type="text"
                  value={form.subdomain}
                  onChange={e => setForm({ ...form, subdomain: e.target.value })}
                  placeholder="e.g. golden_spoon"
                  required
                />
                <small>Used to generate the isolated database name.</small>
              </div>

              <div className="sa-modal-actions">
                <button type="button" className="sa-cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="sa-add-btn" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Restaurant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
