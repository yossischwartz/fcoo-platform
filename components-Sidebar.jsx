import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Sidebar() {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>FCOO</h2>
        <p>Engagement platform</p>
      </div>

      <nav className="sidebar-nav">
        <Link 
          to="/" 
          className={`nav-item ${isActive('/') ? 'active' : ''}`}
        >
          <i className="ti ti-dashboard"></i>
          Dashboard
        </Link>
        <Link 
          to="/engagements" 
          className={`nav-item ${isActive('/engagements') ? 'active' : ''}`}
        >
          <i className="ti ti-briefcase"></i>
          Engagements
        </Link>
        <Link 
          to="/actions" 
          className={`nav-item ${isActive('/actions') ? 'active' : ''}`}
        >
          <i className="ti ti-checklist"></i>
          All actions
        </Link>
        <Link 
          to="/reports" 
          className={`nav-item ${isActive('/reports') ? 'active' : ''}`}
        >
          <i className="ti ti-chart-bar"></i>
          Reports
        </Link>
      </nav>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Recent</div>
        <div className="recent-clients">
          <button className="recent-item">Paylow Staffing</button>
          <button className="recent-item">A&M Judaica</button>
          <button className="recent-item">Yeshiva Operations</button>
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="user-profile">
          <div className="avatar">YK</div>
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
