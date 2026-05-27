import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import ActionItem from '../components/ActionItem';
import DailyUpdateForm from '../components/DailyUpdateForm';
import UpdateSummary from '../components/UpdateSummary';

function ClientDetail({ clients, onUpdateClient }) {
  const { clientId } = useParams();
  const client = clients.find(c => c.id === parseInt(clientId));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState([]);
  const [actions, setActions] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (client) {
      fetchClientData();
    }
  }, [client]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      const [projRes, actRes, updRes, notesRes] = await Promise.all([
        fetch(`/api/clients/${client.id}/projects`),
        fetch(`/api/clients/${client.id}/actions`),
        fetch(`/api/clients/${client.id}/updates`),
        fetch(`/api/clients/${client.id}/notes`)
      ]);

      const projectsData = await projRes.json();
      const actionsData = await actRes.json();
      const updatesData = await updRes.json();
      const notesData = await notesRes.json();

      setProjects(projectsData);
      setActions(actionsData);
      setUpdates(updatesData);
      setNotes(notesData);
    } catch (err) {
      console.error('Failed to fetch client data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (projectData) => {
    try {
      const response = await fetch(`/api/clients/${client.id}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      });
      const newProject = await response.json();
      setProjects([...projects, newProject]);
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  };

  const handleAddAction = async (actionData) => {
    try {
      const response = await fetch(`/api/clients/${client.id}/actions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actionData)
      });
      const newAction = await response.json();
      setActions([...actions, newAction]);
    } catch (err) {
      console.error('Failed to create action:', err);
    }
  };

  const handleAddUpdate = async (updateData) => {
    try {
      const response = await fetch(`/api/clients/${client.id}/updates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      const newUpdate = await response.json();
      setUpdates([...updates, newUpdate]);
      
      // Extract actions from AI summary
      if (newUpdate.extractedActions && newUpdate.extractedActions.length > 0) {
        const newActions = newUpdate.extractedActions.map(actionText => ({
          description: actionText,
          priority: 'medium',
          clientId: client.id,
          projectId: null,
          status: 'open'
        }));
        
        const actionRes = await fetch(`/api/clients/${client.id}/actions/bulk`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actions: newActions })
        });
        const createdActions = await actionRes.json();
        setActions([...actions, ...createdActions]);
      }
    } catch (err) {
      console.error('Failed to create update:', err);
    }
  };

  const handleAddNote = async (noteData) => {
    try {
      const response = await fetch(`/api/clients/${client.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
      const newNote = await response.json();
      setNotes([...notes, newNote]);
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  if (!client) {
    return <div className="page-container">Client not found</div>;
  }

  if (loading) {
    return <div className="page-container">Loading...</div>;
  }

  const openActions = actions.filter(a => !a.completed);
  const daysActive = Math.floor((new Date() - new Date(client.startDate)) / (1000 * 60 * 60 * 24));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>{client.name}</h1>
          <p>Engagement started {new Date(client.startDate).toLocaleDateString()} • {daysActive} days active</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <i className="ti ti-download"></i>
            Export
          </button>
          <button className="btn btn-primary">
            <i className="ti ti-plus"></i>
            New initiative
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <label>Active projects</label>
          <value>{projects.filter(p => p.status === 'In Progress').length}</value>
        </div>
        <div className="metric-card">
          <label>Open actions</label>
          <value>{openActions.length}</value>
        </div>
        <div className="metric-card">
          <label>On-time rate</label>
          <value>87%</value>
        </div>
        <div className="metric-card">
          <label>Focus area</label>
          <value className="text-sm">{client.focus?.substring(0, 20)}</value>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={`tab-btn ${activeTab === 'updates' ? 'active' : ''}`}
          onClick={() => setActiveTab('updates')}
        >
          Daily/Weekly Updates
        </button>
        <button 
          className={`tab-btn ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          My Actions
        </button>
        <button 
          className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <div className="tab-content">
          <div className="dashboard-grid">
            <div className="dashboard-left">
              <h2>Major initiatives</h2>
              <div className="projects-list">
                {projects.length === 0 ? (
                  <p className="empty-state">No projects yet</p>
                ) : (
                  projects.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                )}
              </div>
              <button 
                className="btn btn-secondary mt-4"
                onClick={() => {
                  const name = prompt('Project name:');
                  const description = prompt('Description:');
                  if (name && description) {
                    handleAddProject({ name, description });
                  }
                }}
              >
                <i className="ti ti-plus"></i>
                New initiative
              </button>
            </div>

            <div className="dashboard-right">
              <h2>Engagement details</h2>
              <div className="engagement-info">
                <div className="info-block">
                  <label>Strategic focus</label>
                  <p>{client.focus || '—'}</p>
                </div>
                <div className="info-block">
                  <label>Desired outcome</label>
                  <p>{client.desiredOutcome || '—'}</p>
                </div>
                <div className="info-block">
                  <label>Stakeholders</label>
                  <p>{client.stakeholders || '—'}</p>
                </div>
                <div className="info-block">
                  <label>Budget & terms</label>
                  <p>{client.budget || '—'}</p>
                </div>
                <div className="info-block">
                  <label>Success metrics</label>
                  <p>{client.successMetrics || '—'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'updates' && (
        <div className="tab-content">
          <DailyUpdateForm onSubmit={handleAddUpdate} />
          <div className="updates-list">
            {updates.length === 0 ? (
              <p className="empty-state">No updates yet</p>
            ) : (
              updates.map(update => (
                <UpdateSummary key={update.id} update={update} />
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="tab-content">
          <div className="actions-container">
            <div className="create-action-form">
              <h3>Create action item</h3>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  const desc = prompt('Action:');
                  const priority = 'medium';
                  if (desc) {
                    handleAddAction({ description: desc, priority });
                  }
                }}
              >
                <i className="ti ti-plus"></i>
                Add action
              </button>
            </div>
            
            <div className="actions-list">
              {openActions.length === 0 ? (
                <p className="empty-state">No open actions</p>
              ) : (
                openActions.map(action => (
                  <ActionItem key={action.id} action={action} />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="tab-content">
          <div className="notes-container">
            <button 
              className="btn btn-primary"
              onClick={() => {
                const content = prompt('Note:');
                if (content) {
                  handleAddNote({ content });
                }
              }}
            >
              <i className="ti ti-plus"></i>
              Add note
            </button>
            
            <div className="notes-list">
              {notes.length === 0 ? (
                <p className="empty-state">No notes yet</p>
              ) : (
                notes.map(note => (
                  <div key={note.id} className="note-item">
                    <span className="note-date">{new Date(note.createdAt).toLocaleDateString()}</span>
                    <p>{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClientDetail;
