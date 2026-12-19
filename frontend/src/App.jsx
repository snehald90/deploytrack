import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Deployments from './pages/Deployments.jsx';
import Incidents from './pages/Incidents.jsx';
import IncidentDetail from './pages/IncidentDetail.jsx';

export default function App() {
  return (
    <>
      <header className="navbar">
        <span className="brand">🚀 DeployTrack</span>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/deployments">Deployments</NavLink>
          <NavLink to="/incidents">Incidents</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/deployments" element={<Deployments />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="*" element={<p className="empty">Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
