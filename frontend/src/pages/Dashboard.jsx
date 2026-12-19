import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Badge from '../components/Badge.jsx';
import { formatDate } from '../utils.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (!stats) return <p className="empty">Loading…</p>;

  const { deployments, incidents } = stats;
  const rate = deployments.successRateLast7Days;

  return (
    <>
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="stat"><strong>{deployments.total}</strong><span>Total deployments</span></div>
        <div className="stat success"><strong>{rate === null ? '—' : `${rate}%`}</strong><span>Success rate (7 days)</span></div>
        <div className="stat failed"><strong>{deployments.byStatus.failed || 0}</strong><span>Failed deployments</span></div>
        <div className="stat critical"><strong>{incidents.open}</strong><span>Open incidents</span></div>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="section-head"><h3>Recent deployments</h3><Link to="/deployments">View all</Link></div>
          {stats.recentDeployments.length === 0 && <p className="empty">No deployments yet.</p>}
          {stats.recentDeployments.map((d) => (
            <div key={d._id} className="list-row">
              <div><strong>{d.service}</strong> <span className="muted">{d.version} · {d.environment}</span><br /><small className="muted">{formatDate(d.deployedAt)}</small></div>
              <Badge value={d.status} />
            </div>
          ))}
        </section>

        <section className="card">
          <div className="section-head"><h3>Recent incidents</h3><Link to="/incidents">View all</Link></div>
          {stats.recentIncidents.length === 0 && <p className="empty">No incidents yet.</p>}
          {stats.recentIncidents.map((i) => (
            <div key={i._id} className="list-row">
              <div><Link to={`/incidents/${i._id}`}><strong>{i.title}</strong></Link><br /><small className="muted">{i.service} · {formatDate(i.createdAt)}</small></div>
              <div className="badges"><Badge value={i.severity} /><Badge value={i.status} /></div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
