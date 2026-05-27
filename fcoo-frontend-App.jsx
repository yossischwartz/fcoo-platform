import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Engagements from './pages/Engagements';
import ClientDetail from './pages/ClientDetail';
import AllActions from './pages/AllActions';
import Reports from './pages/Reports';
import './App.css';

function App() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/clients');
      if (!response.ok) throw new Error('Failed to fetch clients');
      const data = await response.json();
      setClients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createClient = async (clientData) => {
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData)
      });
      if (!response.ok) throw new Error('Failed to create client');
      const newClient = await response.json();
      setClients([...clients, newClient]);
      return newClient;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateClient = async (clientId, updates) => {
    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!response.ok) throw new Error('Failed to update client');
      const updated = await response.json();
      setClients(clients.map(c => c.id === clientId ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteClient = async (clientId) => {
    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete client');
      setClients(clients.filter(c => c.id !== clientId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <div className="app-content">
          {error && <div className="error-banner">{error}</div>}
          <Routes>
            <Route path="/" element={<Dashboard clients={clients} loading={loading} />} />
            <Route path="/engagements" element={
              <Engagements 
                clients={clients} 
                onCreateClient={createClient}
                loading={loading}
              />
            } />
            <Route path="/client/:clientId" element={
              <ClientDetail 
                clients={clients}
                onUpdateClient={updateClient}
              />
            } />
            <Route path="/actions" element={<AllActions clients={clients} />} />
            <Route path="/reports" element={<Reports clients={clients} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
