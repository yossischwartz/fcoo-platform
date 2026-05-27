-- CLIENTS TABLE
CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  focus TEXT,
  desired_outcome TEXT,
  stakeholders TEXT,
  budget VARCHAR(255),
  success_metrics TEXT,
  start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PROJECTS TABLE
CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Not Started',
  start_date DATE,
  target_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ACTIONS TABLE
CREATE TABLE actions (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  priority VARCHAR(50) DEFAULT 'medium',
  owner VARCHAR(255),
  due_date DATE,
  status VARCHAR(50) DEFAULT 'open',
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- UPDATES TABLE
CREATE TABLE updates (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type VARCHAR(50),
  summary TEXT,
  extracted_actions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NOTES TABLE
CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDICES FOR PERFORMANCE
CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_actions_client_id ON actions(client_id);
CREATE INDEX idx_actions_project_id ON actions(project_id);
CREATE INDEX idx_actions_status ON actions(status);
CREATE INDEX idx_updates_client_id ON updates(client_id);
CREATE INDEX idx_notes_client_id ON notes(client_id);
CREATE INDEX idx_clients_created_at ON clients(created_at DESC);
