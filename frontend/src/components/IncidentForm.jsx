import { useState } from 'react';

export default function IncidentForm({ incident, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: incident?.title || '',
    service: incident?.service || '',
    assignee: incident?.assignee || '',
    severity: incident?.severity || 'medium',
    description: incident?.description || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.service.trim()) return setError('Title and service are required');
    setBusy(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="alert error">{error}</div>}
      <label>Title<input value={form.title} maxLength={120} onChange={set('title')} /></label>
      <div className="row">
        <label>Service<input value={form.service} onChange={set('service')} placeholder="payments-api" /></label>
        <label>Severity
          <select value={form.severity} onChange={set('severity')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </label>
      </div>
      <label>Assignee<input value={form.assignee} maxLength={60} onChange={set('assignee')} /></label>
      <label>Description<textarea rows={4} maxLength={1000} value={form.description} onChange={set('description')} /></label>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}
