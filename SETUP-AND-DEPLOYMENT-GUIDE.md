# FCOO - Fractional COO Engagement Platform
## Full-Stack Setup & Deployment Guide

---

## 📋 Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Database Setup](#database-setup)
3. [Backend Configuration](#backend-configuration)
4. [Frontend Configuration](#frontend-configuration)
5. [Running Locally](#running-locally)
6. [Production Deployment](#production-deployment)
7. [API Documentation](#api-documentation)

---

## 🔧 Local Development Setup

### Prerequisites
- **Node.js** 16+ (https://nodejs.org)
- **PostgreSQL** 12+ (https://www.postgresql.org)
- **Git** (https://git-scm.com)
- **Anthropic Claude API Key** (https://console.anthropic.com)

### 1. Clone the repository
```bash
git clone <repository-url>
cd fcoo-platform
```

### 2. Directory Structure
```
fcoo-platform/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Engagements.jsx
│   │   │   └── ClientDetail.jsx
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   ├── ActionItem.jsx
│   │   │   └── DailyUpdateForm.jsx
│   │   └── index.jsx
│   └── package.json
└── README.md
```

---

## 🗄️ Database Setup

### 1. Create PostgreSQL Database
```bash
# Connect to PostgreSQL
psql -U postgres

# In psql:
CREATE DATABASE fcoo_db;
CREATE USER fcoo_user WITH PASSWORD 'secure_password';
ALTER ROLE fcoo_user SET client_encoding TO 'utf8';
ALTER ROLE fcoo_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE fcoo_user SET default_transaction_deferrable TO on;
ALTER ROLE fcoo_user SET default_transaction_read_only TO off;
GRANT ALL PRIVILEGES ON DATABASE fcoo_db TO fcoo_user;
\q
```

### 2. Initialize Database Schema
```bash
cd backend
psql -U fcoo_user -d fcoo_db -f database-schema.sql
```

### 3. Verify Tables
```bash
psql -U fcoo_user -d fcoo_db

# In psql:
\dt  # List all tables
\q
```

---

## 🔑 Backend Configuration

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Create .env file
```bash
cp .env.example .env
```

### 3. Configure .env
Edit `backend/.env`:
```
DATABASE_URL=postgresql://fcoo_user:secure_password@localhost:5432/fcoo_db
CLAUDE_API_KEY=sk-ant-... (your API key)
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 4. Create db.js (Database Connection)
```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'fcoo_user',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'fcoo_db'
});

module.exports = pool;
```

---

## 🎨 Frontend Configuration

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Create .env file (if using environment variables)
```bash
REACT_APP_API_URL=http://localhost:5000
```

### 3. Install Tabler Icons
```bash
npm install @tabler/icons-react
```

---

## 🚀 Running Locally

### Terminal 1: Start Backend
```bash
cd backend
npm run dev
```
Expected output:
```
FCOO Server running on port 5000
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm start
```
Expected output:
```
Compiled successfully!
You can now view fcoo-frontend in the browser.
Local: http://localhost:3000
```

### Access the Application
Open `http://localhost:3000` in your browser

---

## 📡 Production Deployment

### Option 1: Deploy to Heroku

#### Backend
```bash
cd backend
heroku create your-fcoo-backend
heroku config:set CLAUDE_API_KEY=sk-ant-...
heroku addons:create heroku-postgresql:standard-0
git push heroku main
```

#### Frontend
```bash
cd frontend
npm run build
# Deploy build/ folder to Netlify or Vercel
```

### Option 2: Deploy to AWS

**EC2 + RDS Setup:**
```bash
# Backend on EC2
# 1. SSH into EC2 instance
# 2. Install Node.js, PostgreSQL client
# 3. Clone repository
# 4. Configure .env with RDS connection string
# 5. Run: npm start

# Database on RDS
# 1. Create RDS PostgreSQL instance
# 2. Initialize schema using: psql -f database-schema.sql
# 3. Update backend .env with RDS endpoint
```

### Option 3: Deploy to Vercel + Supabase

**Frontend (Vercel):**
```bash
cd frontend
npm run build
# Connect to Vercel: vercel deploy
```

**Backend (Supabase PostgreSQL):**
1. Create Supabase project
2. Initialize schema in Supabase SQL editor
3. Deploy backend to Vercel Functions or Railway.app
4. Update CORS_ORIGIN to Vercel deployment URL

---

## 📚 API Documentation

### Authentication
Currently using no authentication. For production, implement:
- JWT tokens
- OAuth2
- API keys

### Client Endpoints

#### GET /api/clients
List all clients
```bash
curl http://localhost:5000/api/clients
```

#### POST /api/clients
Create new client
```bash
curl -X POST http://localhost:5000/api/clients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Paylow Staffing",
    "focus": "Optimize sourcing workflow",
    "desiredOutcome": "Reduce time-to-hire by 30%",
    "stakeholders": "CEO, Ops Manager",
    "budget": "$5K/month",
    "successMetrics": "Time-to-hire, placement rate"
  }'
```

#### GET /api/clients/:clientId
Get single client
```bash
curl http://localhost:5000/api/clients/1
```

#### PATCH /api/clients/:clientId
Update client
```bash
curl -X PATCH http://localhost:5000/api/clients/1 \
  -H "Content-Type: application/json" \
  -d '{"focus": "Updated focus"}'
```

#### DELETE /api/clients/:clientId
Delete client
```bash
curl -X DELETE http://localhost:5000/api/clients/1
```

### Project Endpoints

#### GET /api/clients/:clientId/projects
List projects
```bash
curl http://localhost:5000/api/clients/1/projects
```

#### POST /api/clients/:clientId/projects
Create project
```bash
curl -X POST http://localhost:5000/api/clients/1/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Optimize sourcing workflow",
    "description": "Redesign intake process",
    "owner": "Sarah",
    "status": "In Progress",
    "startDate": "2024-01-20",
    "targetDate": "2024-02-10"
  }'
```

### Action Endpoints

#### GET /api/clients/:clientId/actions
List actions
```bash
curl http://localhost:5000/api/clients/1/actions
```

#### POST /api/clients/:clientId/actions
Create action
```bash
curl -X POST http://localhost:5000/api/clients/1/actions \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Map current sourcing workflow",
    "priority": "high",
    "owner": "Sarah",
    "dueDate": "2024-01-25"
  }'
```

### Update Endpoints with AI Summarization

#### POST /api/clients/:clientId/updates
Submit update (automatically summarized by Claude)
```bash
curl -X POST http://localhost:5000/api/clients/1/updates \
  -H "Content-Type: application/json" \
  -d '{
    "type": "daily",
    "content": "Reviewed intake process with team. Found bottleneck in phone screening. Need to create form v2. Setup meeting with recruiter for tomorrow."
  }'
```

Response includes:
- `summary`: AI-generated summary
- `extractedActions`: Array of action items extracted from the update

---

## 🛠️ Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Check PostgreSQL connection
psql -U fcoo_user -d fcoo_db -c "SELECT 1"

# Check environment variables
cat .env
```

### Frontend can't reach backend
```bash
# Verify backend is running on port 5000
curl http://localhost:5000/api/clients

# Check CORS configuration in server.js
# Ensure CORS_ORIGIN matches frontend URL
```

### Database connection error
```bash
# Test connection string
psql "postgresql://fcoo_user:password@localhost:5432/fcoo_db"

# Check PostgreSQL is running
# macOS: brew services list
# Linux: sudo systemctl status postgresql
# Windows: Services app
```

### Claude API errors
```bash
# Verify API key is correct
echo $CLAUDE_API_KEY

# Test API key
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $CLAUDE_API_KEY"
```

---

## 📝 Next Steps

1. **Add Authentication**
   - Implement JWT or OAuth2
   - Protect routes with middleware

2. **Add Notifications**
   - Email alerts for overdue actions
   - In-app notifications

3. **Add Integrations**
   - Asana sync
   - Slack notifications
   - Google Calendar sync

4. **Implement Real-time Updates**
   - WebSocket for live dashboard
   - Real-time action status updates

5. **Add Advanced Analytics**
   - Project completion rates
   - Action timeliness metrics
   - Engagement ROI tracking

6. **Mobile App**
   - React Native for iOS/Android
   - Offline support

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check backend logs: `npm run dev`
4. Check browser console for frontend errors

---

## 📄 License

MIT License - See LICENSE file for details
