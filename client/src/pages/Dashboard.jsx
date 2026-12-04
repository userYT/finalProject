import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import Navbar from '../components/Navbar';
import ThisWeek from '../components/ThisWeek';
import Board from '../components/Board';
import AddApplicationModal from '../components/AddApplicationModal';
import ApplicationModal from '../components/ApplicationModal';
import './Dashboard.css';

const STATUSES = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer'];

export default function Dashboard() {
  const { user } = useAuth();
  const [seasons, setSeasons] = useState([]);
  const [activeSeason, setActiveSeason] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [locationFilter, setLocationFilter] = useState('All locations');

  useEffect(() => {
    loadSeasons();
  }, []);

  useEffect(() => {
    if (activeSeason) loadApplications();
  }, [activeSeason]);

  const loadSeasons = async () => {
    try {
      const { data } = await api.get('/seasons');
      setSeasons(data);
      if (data.length > 0) setActiveSeason(data[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const loadApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications', { params: { season_id: activeSeason.id } });
      setApplications(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleAddSeason = async () => {
    const name = prompt('Enter season name (e.g. Spring 2027):');
    if (!name) return;
    try {
      const { data } = await api.post('/seasons', { name });
      setSeasons([data, ...seasons]);
      setActiveSeason(data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add season');
    }
  };

  const handleAddApplication = async (appData) => {
    try {
      const { data } = await api.post('/applications', { ...appData, season_id: activeSeason.id });
      setApplications([data, ...applications]);
      setShowAddModal(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add application');
    }
  };

  const handleUpdateApplication = async (id, updates) => {
    try {
      await api.put(`/applications/${id}`, updates);
      await loadApplications();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update');
    }
  };

  const handleDeleteApplication = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications(applications.filter((a) => a.id !== id));
      setSelectedApp(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete');
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    await handleUpdateApplication(appId, { status: newStatus });
  };

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch = !searchQuery ||
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.location?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'All types' || app.type === typeFilter;
      const matchesLocation = locationFilter === 'All locations' || app.location === locationFilter;
      return matchesSearch && matchesType && matchesLocation;
    });
  }, [applications, searchQuery, typeFilter, locationFilter]);

  const locations = useMemo(() => {
    const locs = [...new Set(applications.map((a) => a.location).filter(Boolean))];
    return ['All locations', ...locs.sort()];
  }, [applications]);

  const refreshSelectedApp = (updatedApp) => {
    setSelectedApp(updatedApp);
    setApplications((prev) => prev.map((a) => (a.id === updatedApp.id ? updatedApp : a)));
  };

  return (
    <div className="dashboard">
      <Navbar
        user={user}
        seasons={seasons}
        activeSeason={activeSeason}
        onSeasonChange={setActiveSeason}
        onAddSeason={handleAddSeason}
        onAddApplication={() => setShowAddModal(true)}
      />

      <div className="dashboard-content">
        <ThisWeek applications={applications} onSelectApp={setSelectedApp} />

        <div className="board-header">
          <div className="board-title">
            <h2>{activeSeason?.name} board</h2>
            <span className="app-count">{filteredApps.length} applications</span>
          </div>
          <div className="board-filters">
            <div className="search-box">
              <span className="search-icon">&#128269;</span>
              <input
                type="text"
                placeholder="Search company, role or city"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filter-pills">
              {['All types', 'Internship', 'New grad', 'Co-op'].map((t) => (
                <button
                  key={t}
                  className={`filter-pill ${typeFilter === t ? 'active' : ''}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t}
                </button>
              ))}
              <select
                className="location-select"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <Board
            applications={filteredApps}
            statuses={STATUSES}
            onStatusChange={handleStatusChange}
            onSelectApp={setSelectedApp}
            onAddToColumn={(status) => {
              setShowAddModal(true);
            }}
          />
        )}
      </div>

      {showAddModal && (
        <AddApplicationModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddApplication}
          season={activeSeason}
        />
      )}

      {selectedApp && (
        <ApplicationModal
          application={selectedApp}
          onClose={() => setSelectedApp(null)}
          onUpdate={handleUpdateApplication}
          onDelete={handleDeleteApplication}
          onRefresh={refreshSelectedApp}
        />
      )}
    </div>
  );
}
