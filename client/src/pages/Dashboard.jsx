import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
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
import { SearchIcon, XIcon } from '../components/Icons';
import { STATUSES, TYPES } from '../stages';
import './Dashboard.css';

const ALL_TYPES = 'All types';
const ALL_LOCATIONS = 'All locations';

export default function Dashboard() {
  const { user } = useAuth();
  const [seasons, setSeasons] = useState([]);
  const [activeSeason, setActiveSeason] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  // null = closed; otherwise the column the new application starts in.
  const [addToStatus, setAddToStatus] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState(ALL_TYPES);
  const [locationFilter, setLocationFilter] = useState(ALL_LOCATIONS);
  const [showSeasonPrompt, setShowSeasonPrompt] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const undoTimerRef = useRef(null);
  const { addToast } = useToast();

  // The details view always shows the latest copy of the application.
  const selectedApp = applications.find((a) => a.id === selectedId) || null;

  const loadApplications = useCallback(async (season) => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications', { params: { season_id: season.id } });
      setApplications(data);
    } catch {
      addToast('Could not load your applications. Check your connection and try again.', { type: 'error' });
    }
    setLoading(false);
  }, [addToast]);

  useEffect(() => {
    api.get('/seasons')
      .then(({ data }) => {
        setSeasons(data);
        if (data.length > 0) setActiveSeason(data[0]);
        else setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeSeason) loadApplications(activeSeason);
  }, [activeSeason, loadApplications]);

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
      setApplications((prev) => [{ rounds: [], reminders: [], documents: [], ...data }, ...prev]);
      setAddToStatus(null);
      addToast(`${appData.company} added to ${appData.status}`);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to add application', { type: 'error' });
    }
  };

  // Optimistic update: the change shows at once and is rolled back if the server refuses it.
  const handleUpdateApplication = async (id, updates) => {
    const before = applications.find((a) => a.id === id);
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    try {
      await api.put(`/applications/${id}`, updates);
      return true;
    } catch (err) {
      if (before) setApplications((prev) => prev.map((a) => (a.id === id ? before : a)));
      addToast(err.response?.data?.error || 'Could not save that change', { type: 'error' });
      return false;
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
    setSelectedId(null);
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
    if (!app || app.status === newStatus) return;
    if (await handleUpdateApplication(appId, { status: newStatus })) {
      addToast(`${app.company} moved to ${newStatus}`);
    }
  };

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesSearch = !q ||
        app.company.toLowerCase().includes(q) ||
        app.position.toLowerCase().includes(q) ||
        app.location?.toLowerCase().includes(q);
      const matchesType = typeFilter === ALL_TYPES || app.type === typeFilter;
      const matchesLocation = locationFilter === ALL_LOCATIONS || app.location === locationFilter;
      return matchesSearch && matchesType && matchesLocation;
    });
  }, [applications, searchQuery, typeFilter, locationFilter]);

  const filtersActive = searchQuery !== '' || typeFilter !== ALL_TYPES || locationFilter !== ALL_LOCATIONS;

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter(ALL_TYPES);
    setLocationFilter(ALL_LOCATIONS);
  };

  const locations = useMemo(() => {
    const locs = [...new Set(applications.map((a) => a.location).filter(Boolean))];
    return [ALL_LOCATIONS, ...locs.sort()];
  }, [applications]);

  const refreshSelectedApp = (updatedApp) => {
    setApplications((prev) => prev.map((a) => (a.id === updatedApp.id ? updatedApp : a)));
  };

  const countLabel = filtersActive
    ? `${filteredApps.length} of ${applications.length}`
    : `${applications.length} application${applications.length !== 1 ? 's' : ''}`;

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

      <main className="dashboard-content">
        <div className="page-header">
          <div className="page-title">
            <h1>{activeSeason?.name || 'Your board'}</h1>
            {!loading && <span className="page-count tabular">{countLabel}</span>}
          </div>
          {!loading && applications.length > 0 && <BoardStats applications={applications} />}
        </div>

        {!loading && <ThisWeek applications={applications} onSelectApp={(app) => setSelectedId(app.id)} />}

        {(loading || applications.length > 0) && (
          <div className="toolbar" role="search">
            <div className="search-box">
              <SearchIcon size={16} className="search-icon" />
              <input
                type="search"
                placeholder="Search company, role or city"
                aria-label="Search applications"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  <XIcon size={14} />
                </button>
              )}
            </div>

            <div className="segmented" role="group" aria-label="Filter by type">
              {[ALL_TYPES, ...TYPES].map((t) => (
                <button
                  key={t}
                  className={`segment ${typeFilter === t ? 'active' : ''}`}
                  aria-pressed={typeFilter === t}
                  onClick={() => setTypeFilter(t)}
                >
                  {t === ALL_TYPES ? 'All' : t}
                </button>
              ))}
            </div>

            <select
              className="input location-select"
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>

            {filtersActive && (
              <button className="btn-ghost clear-filters" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        )}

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
            onSelectApp={(app) => setSelectedId(app.id)}
            onAddToColumn={setAddToStatus}
          />
        )}
      </main>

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
          onClose={() => setSelectedId(null)}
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
