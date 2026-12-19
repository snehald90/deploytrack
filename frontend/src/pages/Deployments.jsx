import { useCallback, useEffect, useState } from 'react';
import { api, toQuery } from '../api.js';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import DeploymentForm from '../components/DeploymentForm.jsx';
import { formatDate } from '../utils.js';

export default function Deployments() {
  const [result, setResult] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', environment: '', status: '' });
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null | 'new' | deployment
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Debounce the search box so we don't call the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => { setQuery(filters.search); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  const load = useCallback(async () => {
    setError('');
    try {
      const qs = toQuery({ search: query, environment: filters.environment, status: filters.status, page });
      setResult(await api(`/deployments?${qs}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [query, filters.environment, filters.status, page]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing === 'new') await api('/deployments', { method: 'POST', body: data });
    else await api(`/deployments/${editing._id}`, { method: 'PUT', body: data });
    setEditing(null);
    load();
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete deployment ${d.service} ${d.version}?`)) return;
    try { await api(`/deployments/${d._id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  const setFilter = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  return (
    <>
      <div className="page-head">
        <h2>Deployments <span className="muted">({result.total})</span></h2>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>+ Log deployment</button>
      </div>

      <div className="filters">
        <input placeholder="🔍 Search service…" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.environment} onChange={setFilter('environment')}>
          <option value="">All environments</option>
          <option value="development">Development</option>
          <option value="staging">Staging</option>
          <option value="production">Production</option>
        </select>
        <select value={filters.status} onChange={setFilter('status')}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="rolled_back">Rolled back</option>
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? <p className="empty">Loading…</p> : result.data.length === 0 ? (
        <p className="empty">No deployments found.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Service</th><th>Version</th><th>Environment</th><th>Status</th><th>By</th><th>When</th><th></th></tr></thead>
            <tbody>
              {result.data.map((d) => (
                <tr key={d._id}>
                  <td><strong>{d.service}</strong>{d.notes && <div className="muted small">{d.notes}</div>}</td>
                  <td>{d.version}</td>
                  <td>{d.environment}</td>
                  <td><Badge value={d.status} /></td>
                  <td>{d.deployedBy}</td>
                  <td>{formatDate(d.deployedAt)}</td>
                  <td className="row-actions">
                    <button className="btn btn-ghost" onClick={() => setEditing(d)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => remove(d)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={result.page} pages={result.pages} onChange={setPage} />

      {editing && (
        <Modal title={editing === 'new' ? 'Log deployment' : 'Edit deployment'} onClose={() => setEditing(null)}>
          <DeploymentForm deployment={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
