import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import { formatDate } from '../utils.js';

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/incidents/${id}`).then(setIncident).catch((e) => setError(e.message));
  }, [id]);

  const run = async (fn) => {
    setError('');
    try { setIncident(await fn()); } catch (e) { setError(e.message); }
  };

  const changeStatus = (status) =>
    run(() => api(`/incidents/${id}/status`, { method: 'PATCH', body: { status } }));

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return setError('Write an update first');
    await run(() => api(`/incidents/${id}/updates`, { method: 'POST', body: { message: note } }));
    setNote('');
  };

  const save = async (data) => {
    setIncident(await api(`/incidents/${id}`, { method: 'PUT', body: data }));
    setEditing(false);
  };

  const remove = async () => {
    if (!window.confirm('Delete this incident?')) return;
    try { await api(`/incidents/${id}`, { method: 'DELETE' }); navigate('/incidents'); } catch (e) { setError(e.message); }
  };

  if (!incident) return error ? <div className="alert error">{error}</div> : <p className="empty">Loading…</p>;

  return (
    <>
      <Link to="/incidents">← All incidents</Link>
      <div className="page-head">
        <h2>{incident.title}</h2>
        <div className="badges"><Badge value={incident.severity} /><Badge value={incident.status} /></div>
      </div>
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        <p><strong>Service:</strong> {incident.service}</p>
        {incident.assignee && <p><strong>Assignee:</strong> {incident.assignee}</p>}
        <p><strong>Opened:</strong> {formatDate(incident.createdAt)}</p>
        {incident.resolvedAt && <p><strong>Resolved:</strong> {formatDate(incident.resolvedAt)}</p>}
        <p className="muted">{incident.description || 'No description provided.'}</p>
        <div className="actions left">
          {['open', 'investigating', 'resolved'].filter((s) => s !== incident.status).map((s) => (
            <button key={s} className="btn btn-ghost" onClick={() => changeStatus(s)}>Mark {s}</button>
          ))}
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-danger" onClick={remove}>Delete</button>
        </div>
      </div>

      <div className="card">
        <h3>Timeline</h3>
        <ul className="timeline">
          {[...incident.timeline].reverse().map((t) => (
            <li key={t._id}>
              <div>{t.message}</div>
              <small className="muted">{formatDate(t.createdAt)}{t.status && ` · ${t.status}`}</small>
            </li>
          ))}
        </ul>
        <form className="note-form" onSubmit={addNote}>
          <input placeholder="Add an update…" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn btn-primary">Post</button>
        </form>
      </div>

      {editing && (
        <Modal title="Edit incident" onClose={() => setEditing(false)}>
          <IncidentForm incident={incident} onSave={save} onCancel={() => setEditing(false)} />
        </Modal>
      )}
    </>
  );
}
