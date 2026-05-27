# Deploy to Netlify + Railway (WITHOUT AI for now)

## Your Setup:
- Frontend: Netlify (you have account)
- Backend: Railway (free, takes 2 minutes)
- Database: Railway PostgreSQL (included)

---

## Step 1: Push Your Code to GitHub (5 minutes)

### 1a. Create GitHub Repo
1. Go to: https://github.com/new
2. Name: `fcoo-platform`
3. Description: "Fractional COO Engagement Platform"
4. Choose: Public
5. Click "Create repository"

### 1b. Push Your Code
```bash
# In your fcoo-platform directory:

git init
git add .
git commit -m "Initial commit - FCOO platform"
git remote add origin https://github.com/YOUR_USERNAME/fcoo-platform.git
git branch -M main
git push -u origin main
```

✅ Your code is now on GitHub

---

## Step 2: Deploy Backend to Railway (5 minutes)

### 2a. Create Railway Project
1. Go to: https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Choose your `fcoo-platform` repo
5. Click "Deploy"
6. Wait 1-2 minutes (Railway auto-detects Node.js)

### 2b. Add PostgreSQL Database
1. In Railway Dashboard, click "+ Create"
2. Select "Database"
3. Select "PostgreSQL"
4. Click "Add"
5. Railway automatically sets DATABASE_URL

### 2c: Set Environment Variables
In Railway Dashboard → Variables:

```
DATABASE_URL = (Railway sets this automatically)
NODE_ENV = production
PORT = 5000
CLAUDE_API_KEY = sk-ant-... (ADD THIS LATER when you get it)
CORS_ORIGIN = https://your-netlify-site.netlify.app (you'll get this URL after deploying frontend)
```

For now, set:
```
NODE_ENV = production
PORT = 5000
```

Leave CLAUDE_API_KEY empty for now - we'll add it later.

### 2d: Deploy
Click "Deploy" button. Railway auto-deploys from GitHub.

Wait 2-3 minutes. You'll see a URL like:
```
https://fcoo-production.up.railway.app
```

**Copy this URL - you need it for the frontend!**

---

## Step 3: Initialize Database (2 minutes)

### 3a: Connect to Database
In Railway Dashboard:
1. Click the PostgreSQL service
2. Go to "Connect" tab
3. Copy the "Database URL"

### 3b: Initialize Schema
```bash
# Install psql if you don't have it:
# macOS: brew install postgresql
# Windows: https://www.postgresql.org/download/windows/
# Linux: sudo apt install postgresql-client

# Then run:
psql DATABASE_URL < backend/database-schema.sql

# Replace DATABASE_URL with the one you copied
```

Test it worked:
```bash
psql DATABASE_URL -c "SELECT * FROM clients;"

# Should return empty table, no errors
```

✅ Database is initialized

---

## Step 4: Deploy Frontend to Netlify (5 minutes)

### 4a: Build React App
```bash
cd frontend
npm install
npm run build

# This creates a "build" folder with your compiled app
```

### 4b: Deploy to Netlify

**Option 1: Drag & Drop (Easiest)**
1. Go to: https://app.netlify.com
2. You should see your Netlify dashboard
3. Drag and drop the `frontend/build` folder onto the page
4. Done! Netlify gives you a URL

**Option 2: Connect GitHub**
1. Go to: https://app.netlify.com
2. Click "Add new site" → "Import existing project"
3. Choose "GitHub"
4. Select your `fcoo-platform` repo
5. Configure:
   - Build command: `cd frontend && npm run build`
   - Publish directory: `frontend/build`
6. Click "Deploy site"

### 4c: Set Environment Variables (IMPORTANT)
In Netlify Dashboard → Site Settings → Build & Deploy → Environment:

Add:
```
REACT_APP_API_URL = https://fcoo-production.up.railway.app
```

(Replace with your actual Railway URL from Step 2)

Then redeploy so it picks up the environment variable.

### 4d: Get Your Netlify URL
Netlify gives you a URL like:
```
https://your-fcoo-app.netlify.app
```

**Copy this URL**

---

## Step 5: Update Backend CORS (2 minutes)

Now that you know your Netlify URL, update the backend:

### 5a: Edit backend/server.js

Find this line:
```javascript
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
```

Update to:
```javascript
const corsOrigin = process.env.CORS_ORIGIN || 'https://your-fcoo-app.netlify.app';
```

### 5b: Set in Railway Dashboard

In Railway → Environment Variables:
```
CORS_ORIGIN = https://your-fcoo-app.netlify.app
```

### 5c: Commit and Push
```bash
git add backend/server.js
git commit -m "Update CORS for Netlify"
git push
```

Railway auto-redeploys. Wait 1-2 minutes.

---

## Step 6: Test Your App (5 minutes)

### 6a: Test Backend API
```bash
curl https://your-railway-url/api/clients

# Should return: []
# If you get CORS error, backend CORS isn't set right yet
```

### 6b: Open Frontend
Open in browser:
```
https://your-fcoo-app.netlify.app
```

You should see your app!

### 6c: Test Creating a Client
1. Click "+ New engagement"
2. Fill in:
   - Name: "Test Company"
   - Focus: "Test focus"
   - Outcome: "Test outcome"
3. Click "Create engagement"
4. You should see it appear on dashboard

### 6d: Test Creating a Project
1. Click into the client
2. Click "New initiative"
3. Fill in project details
4. Click "Create project"
5. Should appear on dashboard

### 6e: Verify Database
Check your database has the new data:
```bash
psql $DATABASE_URL -c "SELECT * FROM clients;"
```

Should see your test company!

✅ **Everything is working!**

---

## What's Working Now:
✅ Backend API live and accessible
✅ Frontend app live and accessible  
✅ Database running and storing data
✅ Can create clients
✅ Can create projects
✅ Can create actions
✅ Can add notes

## What's NOT Working Yet:
❌ AI summarization (needs Claude API key)
❌ Daily/weekly updates with auto-extraction

---

## Adding Claude API Later (15 minutes)

When you add your credit card and get API key:

1. Set environment variable in Railway:
   ```
   CLAUDE_API_KEY = sk-ant-your-key
   ```

2. Update backend CORS:
   ```
   CORS_ORIGIN = https://your-netlify-site.netlify.app
   ```

3. Redeploy

4. Test:
   - Go to Daily/Weekly Updates tab
   - Submit an update
   - Claude should summarize it
   - Actions should auto-create

---

## Troubleshooting

### "API returns CORS error"
→ Check CORS_ORIGIN in Railway environment variables
→ Should match your Netlify URL exactly
→ Redeploy backend

### "Frontend won't connect to API"
→ Check REACT_APP_API_URL in Netlify environment
→ Should match your Railway URL
→ Rebuild and redeploy frontend

### "Database won't initialize"
→ Check DATABASE_URL is correct
→ Try: `psql $DATABASE_URL -c "SELECT 1;"`
→ If fails, get new DATABASE_URL from Railway

### "Can't create client"
→ Check browser console (F12)
→ Look for error messages
→ Check API is responding: `curl your-api-url/api/clients`

---

## Your URLs (Save These)

```
Frontend: https://your-fcoo-app.netlify.app
Backend API: https://your-railway-url/api/clients
GitHub Repo: https://github.com/your-username/fcoo-platform
```

---

## Next Steps

1. ✅ Do all steps above (25 minutes)
2. ✅ Test creating clients and projects
3. ⏳ When ready, add Claude API key to Railway
4. ⏳ Test AI summarization feature

---

## Summary

You now have:
- ✅ Frontend on Netlify (live and accessible)
- ✅ Backend on Railway (live and accessible)
- ✅ Database on Railway PostgreSQL (working)
- ✅ Full functionality except AI

**Total time: ~25-30 minutes**

**Cost: $0 until you add Claude API key, then ~$3-5/month**

---

Need help with any step? Ask!
