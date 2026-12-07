import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import api from '../api';
import Navbar from '../components/Navbar';
import ThisWeek from '../components/ThisWeek';
import Board from '../components/Board';
import AddApplicationModal from '../components/AddApplicationModal';
import ApplicationModal from '../components/ApplicationModal';
import ConfirmModal from '../components/ConfirmModal';
import PromptModal from '../components/PromptModal';
import BoardStats from '../components/BoardStats';
import { BoardSkeleton, EmptyBoard, NoMatches } from '../components/BoardPlaceholders';
import { SearchIcon } from '../components/Icons';
import './Dashboard.css';

const STATUSES = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer', 'Rejected'];

export default function Dashboard() {
  const { user } = useAuth();
  const [seasons, setSeasons] = useState([]);
  const [activeSeason, setActiveSeason] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  // null = closed; otherwise the column the new application starts in.
  const [addToStatus, setAddToStatus] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [locationFilter, setLocationFilter] = useState('All locations');
  const [showSeasonPrompt, setShowSeasonPrompt] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const undoTimerRef = useRef(null);
  const { addToast } = useToast();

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
      else setLoading(false);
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

  const handleAddSeason = async (name) => {
    try {
      const { data } = await api.post('/seasons', { name });
      setSeasons([data, ...seasons]);
      setActiveSeason(data);
      setShowSeasonPrompt(false);
      addToast(`Season "${name}" created`);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to add season', { type: 'error' });
    }
  };

  const handleAddApplication = async (appData) => {
    try {
      const { data } = await api.post('/applications', { ...appData, season_id: activeSeason.id });
      setApplications([data, ...applications]);
      setAddToStatus(null);
      addToast(`${appData.company} added to ${appData.status}`);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to add application', { type: 'error' });
    }
  };

  const handleUpdateApplication = async (id, updates) => {
    try {
      await api.put(`/applications/${id}`, updates);
      await loadApplications();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update', { type: 'error' });
    }
  };

  const requestDeleteApplication = (id) => {
    const app = applications.find((a) => a.id === id);
    setDeleteConfirm({ id, company: app?.company || 'this application' });
  };

  const handleDeleteApplication = async () => {
    const { id, company } = deleteConfirm;
    const deletedApp = applications.find((a) => a.id === id);
    setDeleteConfirm(null);
    setSelectedApp(null);
    setApplications((prev) => prev.filter((a) => a.id !== id));

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);

    let undone = false;
    addToast(`"${company}" deleted`, {
      type: 'info',
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () => {
          undone = true;
          setApplications((prev) => [deletedApp, ...prev]);
          addToast(`"${company}" restored`);
        },
      },
    });

    undoTimerRef.current = setTimeout(async () => {
      if (undone) return;
      try {
        await api.delete(`/applications/${id}`);
      } catch (err) {
        addToast(err.response?.data?.error || 'Failed to delete from server', { type: 'error' });
        setApplications((prev) => [deletedApp, ...prev]);
      }
    }, 5000);
  };

  const handleStatusChange = async (appId, newStatus) => {
    const app = applications.find((a) => a.id === appId);
    await handleUpdateApplication(appId, { status: newStatus });
    if (app) addToast(`${app.company} moved to ${newStatus}`);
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

  const filtersActive = searchQuery !== '' || typeFilter !== 'All types' || locationFilter !== 'All locations';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('All types');
    setLocationFilter('All locations');
  };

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
        onAddSeason={() => setShowSeasonPrompt(true)}
        onAddApplication={() => setAddToStatus('Wishlist')}
      />

      <div className="dashboard-content">
        <ThisWeek applications={applications} onSelectApp={setSelectedApp} />

        <div className="board-header">
          <div className="board-title">
            <h2>{activeSeason?.name} board</h2>
            <span className="app-count">
              {loading ? '' : filtersActive
                ? `${filteredApps.length} of ${applications.length} applications`
                : `${applications.length} application${applications.length !== 1 ? 's' : ''}`}
            </span>
          </div>
          {!loading && applications.length > 0 && <BoardStats applications={applications} />}
          <div className="board-filters">
            <div className="search-box">
              <SearchIcon size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search company, role or city"
                aria-label="Search applications"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filter-pills">
              {['All types', 'Internship', 'New grad', 'Co-op'].map((t) => (
                <button
                  key={t}
                  className={`filter-pill ${typeFilter === t ? 'active' : ''}`}
                  aria-pressed={typeFilter === t}
                  onClick={() => setTypeFilter(t)}
                >
                  {t}
                </button>
              ))}
              <select
                className="location-select"
                aria-label="Filter by location"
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
          <BoardSkeleton columns={STATUSES} />
        ) : applications.length === 0 ? (
          <EmptyBoard seasonName={activeSeason?.name} onAdd={() => setAddToStatus('Wishlist')} />
        ) : filteredApps.length === 0 ? (
          <NoMatches onClear={clearFilters} />
        ) : (
          <Board
            applications={filteredApps}
            statuses={STATUSES}
            onStatusChange={handleStatusChange}
            onSelectApp={setSelectedApp}
            onAddToColumn={setAddToStatus}
          />
        )}
      </div>

      {addToStatus && (
        <AddApplicationModal
          initialStatus={addToStatus}
          onClose={() => setAddToStatus(null)}
          onSave={handleAddApplication}
          season={activeSeason}
        />
      )}

      {selectedApp && (
        <ApplicationModal
          application={selectedApp}
          seasonName={activeSeason?.name}
          onClose={() => setSelectedApp(null)}
          onUpdate={handleUpdateApplication}
          onDelete={requestDeleteApplication}
          onRefresh={refreshSelectedApp}
        />
      )}

      {showSeasonPrompt && (
        <PromptModal
          title="New season"
          message="Give it a name so you can track each recruiting cycle separately."
          placeholder="e.g. Spring 2027"
          confirmLabel="Create season"
          onConfirm={handleAddSeason}
          onCancel={() => setShowSeasonPrompt(false)}
        />
      )}

      {deleteConfirm && (
        <ConfirmModal
          title="Delete application?"
          message={`"${deleteConfirm.company}" and all its interview notes, documents and reminders will be removed. You can undo this for a few seconds after confirming.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDeleteApplication}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  );
}
