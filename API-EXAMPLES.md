# FCOO API - Example Requests

## Testing the API

### Prerequisites
- Backend running on `http://localhost:5000`
- PostgreSQL populated with schema
- Claude API key configured

---

## Client Management

### 1. Create a New Client Engagement

```bash
curl -X POST http://localhost:5000/api/clients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Paylow Staffing",
    "focus": "Optimize sourcing and recruitment pipeline",
    "desiredOutcome": "Reduce time-to-hire by 40% and improve placement rate to 85%",
    "stakeholders": "CEO (Yossi), VP Sales (Sarah), Recruitment Manager (Mark)",
    "budget": "$5,000 per month, 6-month retainer",
    "successMetrics": "Time-to-hire, Placement rate, Cost-per-hire, Client satisfaction"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "Paylow Staffing",
  "focus": "Optimize sourcing and recruitment pipeline",
  "desired_outcome": "Reduce time-to-hire by 40% and improve placement rate to 85%",
  "stakeholders": "CEO (Yossi), VP Sales (Sarah), Recruitment Manager (Mark)",
  "budget": "$5,000 per month, 6-month retainer",
  "success_metrics": "Time-to-hire, Placement rate, Cost-per-hire, Client satisfaction",
  "start_date": "2025-01-27T00:00:00Z",
  "created_at": "2025-01-27T14:23:45.123Z",
  "updated_at": "2025-01-27T14:23:45.123Z"
}
```

---

### 2. Get All Clients

```bash
curl http://localhost:5000/api/clients
```

**Expected Response:**
```json
[
  {
    "id": 1,
    "name": "Paylow Staffing",
    "focus": "Optimize sourcing and recruitment pipeline",
    ...
  },
  {
    "id": 2,
    "name": "A&M Judaica",
    "focus": "Improve operations and inventory management",
    ...
  }
]
```

---

### 3. Get Single Client

```bash
curl http://localhost:5000/api/clients/1
```

---

### 4. Update Client

```bash
curl -X PATCH http://localhost:5000/api/clients/1 \
  -H "Content-Type: application/json" \
  -d '{
    "focus": "Updated: Streamline entire recruitment lifecycle",
    "budget": "$6,000 per month"
  }'
```

---

### 5. Delete Client

```bash
curl -X DELETE http://localhost:5000/api/clients/1
```

---

## Project/Initiative Management

### 1. Create a Major Initiative

```bash
curl -X POST http://localhost:5000/api/clients/1/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Optimize sourcing workflow",
    "description": "Redesign intake process to reduce friction and improve quality of candidates. Will involve process mapping, bottleneck identification, and new form design.",
    "owner": "Sarah (VP Sales)",
    "status": "In Progress",
    "startDate": "2025-01-20",
    "targetDate": "2025-02-10"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "client_id": 1,
  "name": "Optimize sourcing workflow",
  "description": "Redesign intake process...",
  "owner": "Sarah (VP Sales)",
  "status": "In Progress",
  "start_date": "2025-01-20",
  "target_date": "2025-02-10",
  "created_at": "2025-01-27T14:25:00.000Z"
}
```

---

### 2. List All Projects for a Client

```bash
curl http://localhost:5000/api/clients/1/projects
```

---

## Action Item Management

### 1. Create a Manual Action Item

```bash
curl -X POST http://localhost:5000/api/clients/1/actions \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Map current sourcing workflow with team",
    "priority": "high",
    "owner": "Sarah",
    "projectId": 1,
    "dueDate": "2025-01-25"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "client_id": 1,
  "project_id": 1,
  "description": "Map current sourcing workflow with team",
  "priority": "high",
  "owner": "Sarah",
  "due_date": "2025-01-25",
  "status": "open",
  "completed": false,
  "created_at": "2025-01-27T14:26:00.000Z"
}
```

---

### 2. Create Multiple Actions (from AI extraction)

```bash
curl -X POST http://localhost:5000/api/clients/1/actions/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "actions": [
      {
        "description": "Create intake form v2",
        "priority": "high",
        "owner": "Sarah",
        "projectId": 1,
        "dueDate": "2025-01-29"
      },
      {
        "description": "Set up candidate tracking spreadsheet",
        "priority": "medium",
        "owner": "Mark",
        "projectId": 1,
        "dueDate": "2025-02-01"
      },
      {
        "description": "Conduct recruiter training",
        "priority": "medium",
        "owner": "You",
        "projectId": 1,
        "dueDate": "2025-02-05"
      }
    ]
  }'
```

**Expected Response:**
```json
[
  {
    "id": 2,
    "description": "Create intake form v2",
    ...
  },
  {
    "id": 3,
    "description": "Set up candidate tracking spreadsheet",
    ...
  },
  {
    "id": 4,
    "description": "Conduct recruiter training",
    ...
  }
]
```

---

### 3. List All Actions for a Client

```bash
curl http://localhost:5000/api/clients/1/actions
```

---

## AI-Powered Updates with Summarization

### 1. Submit Daily Update (Auto-Summarized)

This is the **key feature** - Claude automatically summarizes and extracts actions.

```bash
curl -X POST http://localhost:5000/api/clients/1/updates \
  -H "Content-Type: application/json" \
  -d '{
    "type": "daily",
    "content": "Had a productive session with Sarah and the recruitment team today. 

Key findings:
- Current intake form is too long (25 fields) - candidates drop off at question 8
- Phone screening is taking 20 min avg when target is 10 min
- No standardization between recruiters on what to ask
- Candidates confused by next steps communication

We identified 3 main bottlenecks:
1. Form length and complexity
2. Unstructured phone screening
3. Poor communication of timeline

Next steps:
- I will redesign intake form to 12 essential fields
- Create phone screening script with 5 standard questions
- Draft new email template for next steps communication
- Schedule follow-up session with team for Thursday to review

Timeline: Ready for soft launch by Feb 1
Blockers: Need design feedback from Sarah on new form"
  }'
```

**Expected Response with AI Summary:**
```json
{
  "id": 1,
  "client_id": 1,
  "content": "Had a productive session with Sarah...",
  "type": "daily",
  "summary": "Identified three main bottlenecks in recruitment process: form length, unstructured phone screening, and poor communication. Planning to redesign intake form, create screening script, and draft new communication template by Feb 1.",
  "extracted_actions": [
    "Redesign intake form to 12 essential fields",
    "Create phone screening script with 5 standard questions",
    "Draft new email template for next steps communication",
    "Schedule follow-up session with team for Thursday",
    "Get design feedback from Sarah on new form"
  ],
  "created_at": "2025-01-27T14:27:00.000Z"
}
```

---

### 2. Submit Weekly Update

```bash
curl -X POST http://localhost:5000/api/clients/1/updates \
  -H "Content-Type: application/json" \
  -d '{
    "type": "weekly",
    "content": "Weekly update for week of Jan 20-24:

Completed:
- Interviewed 8 team members on sourcing process
- Mapped current workflow end-to-end
- Identified 12 pain points across intake and screening
- Created initial design for new intake form (12 fields)
- Drafted phone screening script (5 questions)

In Progress:
- Collecting feedback on form design from stakeholders
- Testing screening script with 2 pilot recruiters
- Creating communication templates

Next Week:
- Finalize form based on feedback
- Training session with full recruitment team
- Soft launch new process with 3 open roles
- Measure time-to-hire on pilot roles

Metrics:
- Current avg time-to-hire: 28 days
- Target: 18 days by March
- Form completion rate: 62% (up from 45% goal: 90%)

Blockers: Waiting on design asset feedback from Sarah (due tomorrow)"
  }'
```

---

### 3. Submit COO Findings (Intervention)

```bash
curl -X POST http://localhost:5000/api/clients/1/updates \
  -H "Content-Type: application/json" \
  -d '{
    "type": "coo_findings",
    "content": "MAJOR ISSUE IDENTIFIED: After reviewing last 3 weeks of activities, the recruitment team is working in silos. Recruiters not communicating on candidates in pipeline, resulting in duplicate outreach.

Immediate Actions Needed:
1. Implement daily standup (15 min) to share pipeline status
2. Create shared candidate tracking (Google Sheet or Airtable)
3. Define DND (Do Not Contact) protocol
4. Review all in-flight candidates for duplicates this week

I am stepping in to facilitate the first 2 standups and help set up shared tracking. Sarah, this is critical for the March 1 launch target.

Risk: If we don't fix this, we will waste 20+ hours/week on duplicate work and damage candidate experience."
  }'
```

---

### 4. List All Updates for a Client

```bash
curl http://localhost:5000/api/clients/1/updates
```

**Expected Response:**
```json
[
  {
    "id": 3,
    "client_id": 1,
    "type": "coo_findings",
    "summary": "Identified team silos in recruitment causing duplicate outreach. Implementing daily standups and shared tracking system.",
    "extracted_actions": [
      "Implement daily standup for recruitment team",
      "Create shared candidate tracking system",
      "Define DND (Do Not Contact) protocol",
      "Review all in-flight candidates for duplicates"
    ],
    "created_at": "2025-01-27T16:00:00.000Z"
  },
  {
    "id": 2,
    "client_id": 1,
    "type": "weekly",
    "summary": "Completed interviews and workflow mapping, identified 12 pain points, designed form and screening script. On track for soft launch.",
    "extracted_actions": [
      "Finalize form based on stakeholder feedback",
      "Conduct team training session",
      "Soft launch new process with 3 open roles",
      "Measure time-to-hire metrics"
    ],
    "created_at": "2025-01-24T18:00:00.000Z"
  },
  {
    "id": 1,
    "client_id": 1,
    "type": "daily",
    "summary": "Identified three main bottlenecks in recruitment process: form length, unstructured phone screening, and poor communication. Planning to redesign intake form, create screening script, and draft new communication template by Feb 1.",
    "extracted_actions": [...],
    "created_at": "2025-01-27T14:27:00.000Z"
  }
]
```

---

## Notes & Documentation

### 1. Create a Note

```bash
curl -X POST http://localhost:5000/api/clients/1/notes \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Sarah mentioned that CEO wants to see results by March 1. This is the hard deadline we need to work towards. Focus on quick wins in first 2 weeks."
  }'
```

---

### 2. List All Notes for a Client

```bash
curl http://localhost:5000/api/clients/1/notes
```

---

## Dashboard Metrics

### Get Client Metrics

```bash
curl http://localhost:5000/api/clients/1/metrics
```

**Expected Response:**
```json
{
  "activeProjects": 4,
  "openActions": 12,
  "totalUpdates": 8
}
```

---

## Full Workflow Example

Here's a complete workflow from engagement to action:

### Step 1: Create Engagement
```bash
curl -X POST http://localhost:5000/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name":"Paylow Staffing","focus":"Optimize sourcing",...}'
# Returns: client_id = 1
```

### Step 2: Create Project
```bash
curl -X POST http://localhost:5000/api/clients/1/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Optimize sourcing workflow",...}'
# Returns: project_id = 1
```

### Step 3: Submit Update (AI extracts actions)
```bash
curl -X POST http://localhost:5000/api/clients/1/updates \
  -H "Content-Type: application/json" \
  -d '{"type":"daily","content":"... reviewed intake process ... create form ... setup tracking ..."}'
# Returns: 3 extracted actions automatically created
```

### Step 4: View Dashboard
```bash
curl http://localhost:5000/api/clients/1/actions
# Shows all 3 extracted actions linked to project
```

---

## Error Handling Examples

### Missing Required Field
```bash
curl -X POST http://localhost:5000/api/clients \
  -H "Content-Type: application/json" \
  -d '{"focus":"Missing name field"}'
```

**Expected Error Response:**
```json
{
  "error": "Name is required"
}
```

### Client Not Found
```bash
curl http://localhost:5000/api/clients/999
```

**Expected Response:**
```json
{
  "error": "Client not found"
}
```

---

## Testing Tips

### Use Postman
1. Import these examples
2. Set variables for `client_id`, `project_id`
3. Run requests in sequence
4. Verify database changes

### Monitor Database
```bash
psql -U fcoo_user -d fcoo_db

# Check clients
SELECT * FROM clients;

# Check actions extracted from updates
SELECT * FROM actions WHERE created_at > NOW() - INTERVAL '1 hour';

# Check update summaries
SELECT id, type, summary, extracted_actions FROM updates ORDER BY created_at DESC;
```

---

## Rate Limiting & Performance

For production, implement:
- 100 requests per minute per IP
- Pagination on list endpoints
- Request timeout: 30 seconds
- Database connection pooling

---

Version: 1.0.0
Last Updated: January 2025
