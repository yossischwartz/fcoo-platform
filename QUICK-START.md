# FCOO - Quick Start Guide (5 minutes)

## ⚡ Fastest Path to Running

### Prerequisites (Install First)
```bash
# Install Node.js from: https://nodejs.org (v16+)
# Install PostgreSQL from: https://www.postgresql.org
# Get Claude API key from: https://console.anthropic.com
```

---

## 1️⃣ Setup Database (2 minutes)

### Create Database
```bash
psql -U postgres

# In PostgreSQL console:
CREATE DATABASE fcoo_db;
CREATE USER fcoo_user WITH PASSWORD 'test123';
ALTER ROLE fcoo_user SET client_encoding TO 'utf8';
GRANT ALL PRIVILEGES ON DATABASE fcoo_db TO fcoo_user;
\q
```

### Initialize Schema
```bash
psql -U fcoo_user -d fcoo_db < database-schema.sql
```

✅ Database ready!

---

## 2️⃣ Setup Backend (1 minute)

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://fcoo_user:test123@localhost:5432/fcoo_db
CLAUDE_API_KEY=sk-ant-YOUR_API_KEY_HERE
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
EOF

# Replace YOUR_API_KEY_HERE with your actual Claude API key

# Start server
npm run dev
```

✅ Backend running on http://localhost:5000

---

## 3️⃣ Setup Frontend (1 minute)

### In a new terminal:
```bash
cd frontend

# Install dependencies
npm install

# Start React app
npm start
```

✅ Frontend running on http://localhost:3000

---

## 🎉 Done! Test It Out

1. Open http://localhost:3000 in browser
2. Click "New engagement" 
3. Create a client with:
   - Name: "Test Company"
   - Focus: "Optimize operations"
   - Outcome: "20% efficiency improvement"
4. Click into the client
5. Add a project
6. Try "Daily/Weekly Updates" tab - submit an update and watch Claude summarize it!
7. Check "My Actions" tab to see auto-extracted actions

---

## 🔧 Common Issues & Fixes

### Port 5000 already in use
```bash
# Kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

### Database connection error
```bash
# Test connection
psql -U fcoo_user -d fcoo_db

# If fails, check PostgreSQL is running
# macOS: brew services list
# Linux: sudo systemctl status postgresql
# Windows: Services app
```

### Claude API not working
```bash
# Verify API key
echo $CLAUDE_API_KEY

# Make sure you replaced sk-ant-YOUR_API_KEY_HERE in .env
```

### React won't start
```bash
# Try deleting cache
rm -rf node_modules package-lock.json
npm install
npm start
```

---

## 📚 Full Documentation

- **SETUP-AND-DEPLOYMENT-GUIDE.md** - Complete setup & deployment
- **PROJECT-OVERVIEW.md** - Architecture & design
- **API-EXAMPLES.md** - Real API examples
- **DELIVERABLES-CHECKLIST.md** - All files included

---

## 🎯 Next: Customize & Deploy

### Customize
- Edit colors in `frontend/src/App.css`
- Change API endpoint in frontend `.env`
- Customize database fields in `backend/database-schema.sql`

### Deploy to Production
- See SETUP-AND-DEPLOYMENT-GUIDE.md for Heroku, AWS, Vercel options

---

## 💡 Key Features to Try

1. **Create Client** → Define engagement
2. **Create Project** → Add major initiative
3. **Submit Update** → Let Claude summarize and extract actions
4. **View Actions** → See auto-created actions from update
5. **Add Notes** → Quick observations
6. **Check Dashboard** → Real-time metrics

---

## 🚀 You're Ready!

The app is fully functional and ready to:
- Use locally
- Customize
- Deploy
- Scale

**Questions?** Check the documentation files or review the code comments.

**Ready to deploy?** See SETUP-AND-DEPLOYMENT-GUIDE.md

---

**Time to full setup: ~10 minutes**
**Time to first use: ~15 minutes**
**Time to customization: ~1 hour**

🎉 You have a production-ready full-stack app!
