import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, toQuery } from '../api.js';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { formatDate } from '../utils.js';

export default function Incidents() {
  const navigate = useNavigate();
  const [result, setResult] = useState({ data: [], page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '', severity: '' });
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const applySearch = useCallback((search) => {
    setQuery(search);
    setPage(1);
  }, []);
  useDebounce(filters.search, applySearch);

  const load = useCallback(async () => {
    setError('');
    try {
      const qs = toQuery({ search: query, status: filters.status, severity: filters.severity, page });
      setResult(await api(`/incidents?${qs}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [query, filters.status, filters.severity, page]);

  useEffect(() => { load(); }, [load]);

  const create = async (data) => {
    const incident = await api('/incidents', { method: 'POST', body: data });
    navigate(`/incidents/${incident._id}`);
  };

  const setFilter = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  return (
    <>
      <div className="page-head">
        <h2>Incidents <span className="muted">({result.total})</span></h2>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Report incident</button>
      </div>

      <div className="filters">
        <input placeholder="🔍 Search title or service…" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.status} onChange={setFilter('status')}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>
        <select value={filters.severity} onChange={setFilter('severity')}>
          <option value="">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? <p className="empty">Loading…</p> : result.data.length === 0 ? (
        <p className="empty">No incidents found.</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Service</th><th>Severity</th><th>Status</th><th>Opened</th></tr></thead>
            <tbody>
              {result.data.map((i) => (
                <tr key={i._id}>
                  <td><Link to={`/incidents/${i._id}`}><strong>{i.title}</strong></Link></td>
                  <td>{i.service}</td>
                  <td><Badge value={i.severity} /></td>
                  <td><Badge value={i.status} /></td>
                  <td>{formatDate(i.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={result.page} pages={result.pages} onChange={setPage} />

      {creating && (
        <Modal title="Report incident" onClose={() => setCreating(false)}>
          <IncidentForm onSave={create} onCancel={() => setCreating(false)} />
        </Modal>
      )}
    </>
  );
}
