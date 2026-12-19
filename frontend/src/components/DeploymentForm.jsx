import { useState } from 'react';
import { toLocalInput } from '../utils.js';

export default function DeploymentForm({ deployment, onSave, onCancel }) {
  const [form, setForm] = useState({
    service: deployment?.service || '',
    version: deployment?.version || '',
    environment: deployment?.environment || 'production',
    status: deployment?.status || 'pending',
    deployedBy: deployment?.deployedBy || '',
    notes: deployment?.notes || '',
    deployedAt: deployment
      ? (deployment.deployedAt ? toLocalInput(deployment.deployedAt) : '')
      : toLocalInput(),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.service.trim() || !form.version.trim() || !form.deployedBy.trim()) {
      return setError('Service, version and deployed by are required');
    }
    if (!form.deployedAt) return setError('Please enter a valid deployment date and time');
    const deployedAt = new Date(form.deployedAt);
    if (Number.isNaN(deployedAt.getTime())) return setError('Please enter a valid deployment date and time');

    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, deployedAt: deployedAt.toISOString() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="alert error">{error}</div>}
      <div className="row">
        <label>Service<input value={form.service} onChange={set('service')} placeholder="auth-service" /></label>
        <label>Version<input value={form.version} onChange={set('version')} placeholder="v1.2.0" /></label>
      </div>
      <div className="row">
        <label>Environment
          <select value={form.environment} onChange={set('environment')}>
            <option value="development">Development</option>
            <option value="staging">Staging</option>
            <option value="production">Production</option>
          </select>
        </label>
        <label>Status
          <select value={form.status} onChange={set('status')}>
            <option value="pending">Pending</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="rolled_back">Rolled back</option>
          </select>
        </label>
      </div>
      <div className="row">
        <label>Deployed by<input value={form.deployedBy} onChange={set('deployedBy')} /></label>
        <label>Deployed at<input type="datetime-local" value={form.deployedAt} onChange={set('deployedAt')} /></label>
      </div>
      <label>Notes<textarea rows={3} maxLength={500} value={form.notes} onChange={set('notes')} /></label>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}
