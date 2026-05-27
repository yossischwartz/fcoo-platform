const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');
const { Anthropic } = require('@anthropic-ai/sdk');

dotenv.config();

const app = express();
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY
});

app.use(express.json());
app.use(cors());

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// CLIENTS ROUTES
app.get('/api/clients', async (req, res) => {
  try {
    const clients = await db.query('SELECT * FROM clients ORDER BY created_at DESC');
    res.json(clients.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients', async (req, res) => {
  const { name, focus, desiredOutcome, stakeholders, budget, successMetrics } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO clients (name, focus, desired_outcome, stakeholders, budget, success_metrics, start_date) VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *',
      [name, focus, desiredOutcome, stakeholders, budget, successMetrics]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/clients/:clientId', async (req, res) => {
  const { clientId } = req.params;
  try {
    const result = await db.query('SELECT * FROM clients WHERE id = $1', [clientId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Client not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/clients/:clientId', async (req, res) => {
  const { clientId } = req.params;
  const { focus, desiredOutcome, stakeholders, budget, successMetrics } = req.body;
  try {
    const result = await db.query(
      'UPDATE clients SET focus = $1, desired_outcome = $2, stakeholders = $3, budget = $4, success_metrics = $5 WHERE id = $6 RETURNING *',
      [focus, desiredOutcome, stakeholders, budget, successMetrics, clientId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Client not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/clients/:clientId', async (req, res) => {
  const { clientId } = req.params;
  try {
    await db.query('DELETE FROM clients WHERE id = $1', [clientId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PROJECTS ROUTES
app.get('/api/clients/:clientId/projects', async (req, res) => {
  const { clientId } = req.params;
  try {
    const result = await db.query(
      'SELECT * FROM projects WHERE client_id = $1 ORDER BY created_at DESC',
      [clientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients/:clientId/projects', async (req, res) => {
  const { clientId } = req.params;
  const { name, description, owner, status, startDate, targetDate } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO projects (client_id, name, description, owner, status, start_date, target_date) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [clientId, name, description, owner, status || 'Not Started', startDate, targetDate]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ACTIONS ROUTES
app.get('/api/clients/:clientId/actions', async (req, res) => {
  const { clientId } = req.params;
  try {
    const result = await db.query(
      'SELECT * FROM actions WHERE client_id = $1 ORDER BY created_at DESC',
      [clientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients/:clientId/actions', async (req, res) => {
  const { clientId } = req.params;
  const { description, priority, owner, projectId, dueDate } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO actions (client_id, description, priority, owner, project_id, due_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [clientId, description, priority || 'medium', owner, projectId, dueDate, 'open']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients/:clientId/actions/bulk', async (req, res) => {
  const { clientId } = req.params;
  const { actions } = req.body;
  try {
    const promises = actions.map(action =>
      db.query(
        'INSERT INTO actions (client_id, description, priority, owner, project_id, due_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [clientId, action.description, action.priority || 'medium', action.owner || null, action.projectId || null, action.dueDate || null, action.status || 'open']
      )
    );
    const results = await Promise.all(promises);
    const createdActions = results.map(r => r.rows[0]);
    res.json(createdActions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATES ROUTES WITH AI SUMMARIZATION
app.post('/api/clients/:clientId/updates', async (req, res) => {
  const { clientId } = req.params;
  const { content, type } = req.body;

  try {
    // Call Claude API for summarization
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Summarize this update and extract action items.

Update type: ${type}

Content:
${content}

Please respond in JSON format with:
{
  "summary": "2-3 sentence summary of the key points",
  "extractedActions": ["action item 1", "action item 2", ...]
}

Only include action items if they are explicitly mentioned or strongly implied. Be concise.`
        }
      ]
    });

    const responseText = message.content[0].text;
    const parsed = JSON.parse(responseText);

    // Store update in database
    const result = await db.query(
      'INSERT INTO updates (client_id, content, type, summary, extracted_actions) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [clientId, content, type, parsed.summary, JSON.stringify(parsed.extractedActions)]
    );

    const update = result.rows[0];
    update.extractedActions = parsed.extractedActions;

    res.json(update);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/clients/:clientId/updates', async (req, res) => {
  const { clientId } = req.params;
  try {
    const result = await db.query(
      'SELECT * FROM updates WHERE client_id = $1 ORDER BY created_at DESC',
      [clientId]
    );
    const updates = result.rows.map(u => ({
      ...u,
      extracted_actions: u.extracted_actions ? JSON.parse(u.extracted_actions) : []
    }));
    res.json(updates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// NOTES ROUTES
app.get('/api/clients/:clientId/notes', async (req, res) => {
  const { clientId } = req.params;
  try {
    const result = await db.query(
      'SELECT * FROM notes WHERE client_id = $1 ORDER BY created_at DESC',
      [clientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients/:clientId/notes', async (req, res) => {
  const { clientId } = req.params;
  const { content } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO notes (client_id, content) VALUES ($1, $2) RETURNING *',
      [clientId, content]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DASHBOARD METRICS
app.get('/api/clients/:clientId/metrics', async (req, res) => {
  const { clientId } = req.params;
  try {
    const metrics = await Promise.all([
      db.query('SELECT COUNT(*) as count FROM projects WHERE client_id = $1', [clientId]),
      db.query('SELECT COUNT(*) as count FROM actions WHERE client_id = $1 AND status = $2', [clientId, 'open']),
      db.query('SELECT COUNT(*) as count FROM updates WHERE client_id = $1', [clientId])
    ]);

    res.json({
      activeProjects: parseInt(metrics[0].rows[0].count),
      openActions: parseInt(metrics[1].rows[0].count),
      totalUpdates: parseInt(metrics[2].rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`FCOO Server running on port ${PORT}`);
});
