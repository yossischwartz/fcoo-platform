// ProjectCard.jsx
export function ProjectCard({ project }) {
  const getStatusColor = (status) => {
    switch(status) {
      case 'In Progress': return 'status-in-progress';
      case 'Complete': return 'status-complete';
      default: return 'status-not-started';
    }
  };

  return (
    <div className={`project-card ${getStatusColor(project.status)}`}>
      <div className="project-header">
        <h3>{project.name}</h3>
        <span className={`status-badge ${getStatusColor(project.status)}`}>
          {project.status}
        </span>
      </div>
      <p className="project-description">{project.description}</p>
      <div className="project-meta">
        <div><strong>Owner:</strong> {project.owner || '—'}</div>
        <div><strong>Start:</strong> {project.start_date || '—'}</div>
        <div><strong>Target:</strong> {project.target_date || '—'}</div>
        <div><strong>Actions:</strong> 0 linked</div>
      </div>
    </div>
  );
}

// ActionItem.jsx
export function ActionItem({ action, onComplete, onDelete }) {
  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  return (
    <div className={`action-item ${action.completed ? 'completed' : ''} ${getPriorityColor(action.priority)}`}>
      <div className="action-header">
        <span className="action-priority">{action.priority.toUpperCase()}</span>
        <p className="action-description">{action.description}</p>
        <span className="action-due">{action.due_date || 'No date'}</span>
      </div>
      <div className="action-footer">
        <span className="action-owner">Owner: {action.owner || 'Unassigned'}</span>
        <div className="action-buttons">
          {!action.completed && (
            <button className="btn-icon" onClick={() => onComplete(action.id)} title="Mark complete">
              <i className="ti ti-check"></i>
            </button>
          )}
          <button className="btn-icon btn-danger" onClick={() => onDelete(action.id)} title="Delete">
            <i className="ti ti-trash"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

// DailyUpdateForm.jsx
export function DailyUpdateForm({ onSubmit }) {
  const [type, setType] = React.useState('daily');
  const [content, setContent] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ type, content });
      setContent('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="daily-update-form" onSubmit={handleSubmit}>
      <h3>Submit daily/weekly update</h3>
      <p>Write your findings, progress, blockers. AI will summarize and extract actions.</p>
      
      <div className="form-group">
        <label>Update type</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="daily">Daily update</option>
          <option value="weekly">Weekly update</option>
          <option value="coo_findings">COO findings/intervention</option>
        </select>
      </div>

      <div className="form-group">
        <label>Your update</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What did you find? What changed? What are the blockers?"
          required
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Processing...' : 'Process & summarize'}
      </button>
    </form>
  );
}

// UpdateSummary.jsx
export function UpdateSummary({ update }) {
  return (
    <div className="update-summary">
      <div className="summary-header">
        <span className={`update-badge ${update.type}`}>
          {update.type === 'daily' ? '📅 Daily' : update.type === 'weekly' ? '📊 Weekly' : '🔧 COO'}
        </span>
        <span className="summary-date">{new Date(update.created_at).toLocaleDateString()}</span>
      </div>
      <div className="summary-content">
        <p><strong>Summary:</strong> {update.summary}</p>
        {update.extracted_actions && update.extracted_actions.length > 0 && (
          <div className="extracted-actions">
            <strong>Extracted actions:</strong>
            <ul>
              {update.extracted_actions.map((action, idx) => (
                <li key={idx}>✓ {action}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default { ProjectCard, ActionItem, DailyUpdateForm, UpdateSummary };
