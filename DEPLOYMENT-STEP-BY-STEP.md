# FCOO Platform - Complete Deployment Step-by-Step Guide

## 🎯 Choose Your Deployment Option

Pick the one that works best for you:

1. **Heroku** ← Easiest (15 minutes)
2. **Railway** ← Fast & modern (20 minutes)
3. **Vercel + Railway** ← Separate frontend/backend (25 minutes)
4. **AWS** ← Most powerful (1-2 hours)
5. **DigitalOcean** ← Mid-range (45 minutes)

---

## Option 1: Heroku (EASIEST - 15 minutes)

### Prerequisites
- Heroku account (free): https://www.heroku.com
- Heroku CLI installed: https://devcenter.heroku.com/articles/heroku-cli
- Git installed
- Your code ready

### Step 1: Prepare Your Code for Heroku

```bash
# 1. Create a new directory for deployment
mkdir fcoo-heroku
cd fcoo-heroku

# 2. Copy all backend files
mkdir backend
# Copy: server.js, database-schema.sql, package.json, .env.example
# into backend/ folder

# 3. Copy frontend build
mkdir frontend
# Copy: all frontend files
# into frontend/ folder

# 4. Create root package.json for Heroku
cat > package.json << 'EOF'
{
  "name": "fcoo-platform",
  "version": "1.0.0",
  "description": "Fractional COO Engagement Platform",
  "engines": {
    "node": "18.x"
  },
  "scripts": {
    "postinstall": "cd backend && npm install",
    "start": "cd backend && npm start"
  }
}
EOF

# 5. Create root .gitignore
cat > .gitignore << 'EOF'
node_modules/
.env
.DS_Store
*.log
backend/node_modules/
frontend/build/
frontend/node_modules/
EOF

# 6. Initialize git
git init
git add .
git commit -m "Initial commit"
```

### Step 2: Create Heroku App

```bash
# 1. Login to Heroku
heroku login

# 2. Create new Heroku app
heroku create your-fcoo-app-name

# 3. Add PostgreSQL database
heroku addons:create heroku-postgresql:standard-0 -a your-fcoo-app-name

# 4. Get database URL
heroku config:get DATABASE_URL -a your-fcoo-app-name
# Copy this URL - you'll need it

# 5. Set environment variables
heroku config:set CLAUDE_API_KEY=sk-ant-YOUR_API_KEY_HERE -a your-fcoo-app-name
heroku config:set NODE_ENV=production -a your-fcoo-app-name
heroku config:set CORS_ORIGIN=https://your-fcoo-app-name.herokuapp.com -a your-fcoo-app-name
```

### Step 3: Deploy Backend

```bash
# 1. Update backend/.env with Heroku database URL
# Edit backend/.env:
DATABASE_URL=postgres://xxxxx@yyyy.compute-1.amazonaws.com:5432/zzzzz
CLAUDE_API_KEY=sk-ant-YOUR_API_KEY_HERE
NODE_ENV=production
PORT=5000
CORS_ORIGIN=https://your-fcoo-app-name.herokuapp.com

# 2. Create Procfile in root directory
cat > Procfile << 'EOF'
web: cd backend && npm start
release: cd backend && npm run db:init
EOF

# 3. Create db:init script in backend package.json
# Edit backend/package.json, add under "scripts":
"db:init": "psql $DATABASE_URL < database-schema.sql"

# 4. Push to Heroku
git add .
git commit -m "Configure for Heroku"
git push heroku main

# 5. Run database setup
heroku run npm run db:init -a your-fcoo-app-name

# 6. Check logs
heroku logs --tail -a your-fcoo-app-name
```

### Step 4: Deploy Frontend

```bash
# 1. Build React app
cd frontend
npm run build

# 2. Deploy to Netlify (free) or Vercel
# Option A: Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=build

# Option B: Vercel
npm install -g vercel
vercel --prod

# 3. Configure frontend .env to point to Heroku backend
# Edit frontend/.env or frontend/.env.production:
REACT_APP_API_URL=https://your-fcoo-app-name.herokuapp.com
```

### Step 5: Test

```bash
# 1. Open your app
heroku open -a your-fcoo-app-name

# 2. Test API
curl https://your-fcoo-app-name.herokuapp.com/api/clients

# 3. Check logs if issues
heroku logs --tail -a your-fcoo-app-name
```

### ✅ Done! Your app is live at:
```
Backend: https://your-fcoo-app-name.herokuapp.com
Frontend: https://your-app-name.netlify.com (or Vercel URL)
```

---

## Option 2: Railway (MODERN - 20 minutes)

Railway is simpler than Heroku and has better free tier.

### Prerequisites
- Railway account (free): https://railway.app
- GitHub account (to connect repo)

### Step 1: Push Code to GitHub

```bash
# 1. Create GitHub repo at https://github.com/new
# Name it: fcoo-platform

# 2. Push your code
git remote add origin https://github.com/YOUR_USERNAME/fcoo-platform.git
git branch -M main
git push -u origin main
```

### Step 2: Create Railway Project

```bash
# 1. Go to https://railway.app
# 2. Click "New Project"
# 3. Select "Deploy from GitHub"
# 4. Choose your fcoo-platform repo
# 5. Railway auto-detects Node.js
```

### Step 3: Configure Environment Variables

In Railway Dashboard:

```
DATABASE_URL = (Railway creates this automatically)
CLAUDE_API_KEY = sk-ant-YOUR_API_KEY_HERE
NODE_ENV = production
CORS_ORIGIN = https://your-app.railway.app
```

### Step 4: Add PostgreSQL

```bash
# 1. In Railway Dashboard, click "+ Create"
# 2. Select "Database"
# 3. Select "PostgreSQL"
# 4. Click "Add"
# 5. Railway automatically sets DATABASE_URL
```

### Step 5: Deploy

```bash
# 1. Create backend/Procfile
cat > backend/Procfile << 'EOF'
web: npm start
release: psql $DATABASE_URL < database-schema.sql
EOF

# 2. Update backend/server.js to use process.env.PORT
# Change: const PORT = process.env.PORT || 5000;

# 3. Commit and push
git add .
git commit -m "Add Procfile for Railway"
git push

# 4. Railway auto-deploys
# Check status in Dashboard
```

### Step 6: Get Your URL

```bash
# In Railway Dashboard:
# 1. Click your backend service
# 2. Click "Settings"
# 3. Copy the generated domain
# 4. This is your API URL

# Use this in frontend .env:
REACT_APP_API_URL=https://your-app.railway.app
```

### Step 7: Deploy Frontend to Vercel

```bash
cd frontend

# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod

# Update environment variable
vercel env add REACT_APP_API_URL
# Enter: https://your-app.railway.app
```

### ✅ Done! Your app is live at:
```
Backend: https://your-app.railway.app
Frontend: https://your-app.vercel.app
```

---

## Option 3: Vercel (Frontend) + Railway (Backend) - 25 minutes

This is the modern, best-practice approach.

### Part A: Deploy Backend to Railway

```bash
# Follow "Option 2: Railway" steps above for backend
```

### Part B: Deploy Frontend to Vercel

```bash
cd frontend

# 1. Install Vercel CLI
npm install -g vercel

# 2. Build
npm run build

# 3. Deploy to Vercel
vercel --prod

# 4. Set environment variable in Vercel Dashboard
# Go to Settings → Environment Variables
# Add: REACT_APP_API_URL = https://your-backend.railway.app

# 5. Redeploy to apply env vars
vercel --prod
```

### Part C: Update Backend CORS

```bash
# Edit backend/server.js
# Change CORS_ORIGIN to:
CORS_ORIGIN=https://your-frontend.vercel.app

# Deploy to Railway
git push
```

### ✅ Done!
```
Frontend: https://your-app.vercel.app
Backend: https://your-backend.railway.app
```

---

## Option 4: AWS (POWERFUL - 1-2 hours)

For serious production deployment.

### Part A: Database (RDS)

```bash
# 1. Go to AWS Console (https://console.aws.amazon.com)
# 2. Navigate to RDS
# 3. Click "Create database"
# 4. Choose PostgreSQL
# 5. Configure:
#    - Master username: fcoo_user
#    - Master password: (strong password)
#    - Database name: fcoo_db
#    - Storage: 20GB
#    - Backup retention: 7 days

# 6. Click "Create"
# 7. Wait 5-10 minutes
# 8. Get the endpoint: xxxxx.xxxxx.rds.amazonaws.com

# 9. Initialize database
psql -h xxxxx.xxxxx.rds.amazonaws.com \
     -U fcoo_user \
     -d fcoo_db \
     -f database-schema.sql
```

### Part B: Backend (EC2 or Elastic Beanstalk)

#### Using Elastic Beanstalk (Easier):

```bash
# 1. Install EB CLI
pip install awsebcli

# 2. Initialize EB app
cd backend
eb init -p node.js-18 fcoo-backend --region us-east-1

# 3. Create environment
eb create fcoo-env \
  --envvars "CLAUDE_API_KEY=sk-ant-...,DATABASE_URL=postgresql://...,NODE_ENV=production"

# 4. Deploy
eb deploy

# 5. Open
eb open
```

#### Using EC2 (More Control):

```bash
# 1. Create EC2 instance
# - AMI: Ubuntu 22.04
# - Type: t3.micro (free tier eligible)
# - Security Group: Allow ports 80, 443, 5000

# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-instance-ip

# 3. Install dependencies
sudo apt update
sudo apt install -y node.js npm git curl

# 4. Clone your code
git clone https://github.com/YOUR_USERNAME/fcoo-platform.git
cd fcoo-platform/backend

# 5. Install backend
npm install

# 6. Create .env
cat > .env << 'EOF'
DATABASE_URL=postgresql://fcoo_user:password@xxxxx.rds.amazonaws.com:5432/fcoo_db
CLAUDE_API_KEY=sk-ant-YOUR_KEY
NODE_ENV=production
PORT=5000
CORS_ORIGIN=http://your-ec2-ip:3000
EOF

# 7. Start server
npm start

# 8. Keep running with PM2
npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save
```

### Part C: Frontend (CloudFront + S3)

```bash
# 1. Build React app
cd frontend
npm run build

# 2. Create S3 bucket
aws s3 mb s3://fcoo-app-frontend --region us-east-1

# 3. Upload build files
aws s3 sync build/ s3://fcoo-app-frontend --delete

# 4. Create CloudFront distribution
# (AWS Console → CloudFront → Create Distribution)
# - Origin: S3 bucket
# - Default cache behavior: Allow all
# - S3 bucket policy: Public read

# 5. Get CloudFront domain
# Copy the domain from CloudFront distribution

# 6. Update frontend .env
REACT_APP_API_URL=http://your-ec2-ip:5000
```

### ✅ Done!
```
Frontend: https://your-cloudfront-domain.com
Backend: http://your-ec2-ip:5000
Database: RDS endpoint
```

---

## Option 5: DigitalOcean (BALANCED - 45 minutes)

Good middle ground between simplicity and control.

### Part A: Create Droplet

```bash
# 1. Go to https://www.digitalocean.com
# 2. Create → Droplets
# 3. Choose:
#    - Image: Ubuntu 22.04
#    - Size: $5/month (basic)
#    - Region: Closest to you

# 4. SSH into droplet
ssh root@your-droplet-ip

# 5. Update system
apt update && apt upgrade -y

# 6. Install dependencies
apt install -y nodejs npm git postgresql postgresql-contrib
```

### Part B: Setup PostgreSQL

```bash
# 1. Start PostgreSQL
systemctl start postgresql
systemctl enable postgresql

# 2. Create user and database
sudo -u postgres psql << 'EOF'
CREATE USER fcoo_user WITH PASSWORD 'secure_password';
CREATE DATABASE fcoo_db OWNER fcoo_user;
ALTER ROLE fcoo_user SET client_encoding TO 'utf8';
ALTER ROLE fcoo_user SET default_transaction_isolation TO 'read committed';
GRANT ALL PRIVILEGES ON DATABASE fcoo_db TO fcoo_user;
\q
EOF

# 3. Initialize schema
sudo -u postgres psql -d fcoo_db < database-schema.sql
```

### Part C: Deploy Backend

```bash
# 1. Clone code
cd /opt
git clone https://github.com/YOUR_USERNAME/fcoo-platform.git
cd fcoo-platform/backend

# 2. Install dependencies
npm install

# 3. Create .env
cat > .env << 'EOF'
DATABASE_URL=postgresql://fcoo_user:secure_password@localhost:5432/fcoo_db
CLAUDE_API_KEY=sk-ant-YOUR_KEY
NODE_ENV=production
PORT=5000
CORS_ORIGIN=http://your-droplet-ip:3000
EOF

# 4. Create systemd service
cat > /etc/systemd/system/fcoo-backend.service << 'EOF'
[Unit]
Description=FCOO Backend
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/fcoo-platform/backend
ExecStart=/usr/bin/npm start
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# 5. Start service
systemctl daemon-reload
systemctl start fcoo-backend
systemctl enable fcoo-backend

# 6. Check status
systemctl status fcoo-backend
```

### Part D: Deploy Frontend

```bash
# 1. Install Nginx
apt install -y nginx

# 2. Build frontend
cd /opt/fcoo-platform/frontend
npm install
npm run build

# 3. Setup Nginx
cat > /etc/nginx/sites-available/fcoo << 'EOF'
server {
    listen 80;
    server_name your-droplet-ip;
    
    root /opt/fcoo-platform/frontend/build;
    index index.html;
    
    location / {
        try_files $uri /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
    }
}
EOF

# 4. Enable site
ln -s /etc/nginx/sites-available/fcoo /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# 5. Restart Nginx
systemctl restart nginx
systemctl enable nginx

# 6. Test
curl http://your-droplet-ip
```

### Part E: Add SSL (HTTPS)

```bash
# 1. Install Certbot
apt install -y certbot python3-certbot-nginx

# 2. Get certificate (replace your-domain.com)
certbot --nginx -d your-domain.com

# 3. Auto-renew
systemctl enable certbot.timer
```

### ✅ Done!
```
Frontend: https://your-domain.com
Backend: http://your-droplet-ip:5000
Database: PostgreSQL on same droplet
```

---

## 🔍 Post-Deployment Checklist

For ANY deployment option, verify:

```bash
# 1. Backend is running
curl https://your-api-domain/api/clients
# Should return: []

# 2. Database is connected
# Should not error

# 3. Frontend loads
# Open in browser, should see login
# Check browser console for errors

# 4. API calls work
# Create a client via dashboard
# Check it appears in database:
psql $DATABASE_URL -c "SELECT * FROM clients;"

# 5. Claude API works
# Submit a daily update
# Should see AI summary

# 6. Set up monitoring
# Enable error logging
# Set up alerts for downtime
```

---

## 🚨 Common Deployment Issues

### "Database connection refused"
```bash
# Check database URL
echo $DATABASE_URL

# Verify database exists
psql $DATABASE_URL -c "SELECT 1;"

# Check security groups allow connection
# (AWS: RDS security group should allow port 5432)
```

### "CORS error in browser"
```bash
# Update backend CORS_ORIGIN to match frontend URL
# Redeploy backend
# Clear browser cache (Ctrl+Shift+Delete)
```

### "Claude API not working"
```bash
# Verify API key
echo $CLAUDE_API_KEY

# Test API key
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $CLAUDE_API_KEY" \
  -d '{"model":"claude-3-5-sonnet-20241022"}'
```

### "Frontend stuck on loading"
```bash
# Check browser console (F12)
# Check network tab for failed requests
# Verify REACT_APP_API_URL is correct
# Rebuild frontend:
npm run build
# Redeploy
```

### "Out of memory"
```bash
# Upgrade your plan (more RAM)
# Or optimize database queries
# Check for N+1 query problems
```

---

## 📊 Recommended: Hybrid Deployment

**Best practice for production:**

```
Frontend: Vercel (static, CDN, free)
         ↓
Backend: Railway or Heroku (simple, scalable)
         ↓
Database: Railway PostgreSQL (managed, backups)
         ↓
Monitoring: Sentry or Datadog (errors)
         ↓
Analytics: PostHog or Mixpanel (usage)
```

**Cost:** ~$10-20/month
**Complexity:** Low
**Scalability:** High

---

## 🎯 Quick Decision Matrix

| Need | Option |
|------|--------|
| Fastest | Heroku (15 min) |
| Best value | Railway (20 min) |
| Most control | AWS (1-2 hrs) |
| Balanced | DigitalOcean (45 min) |
| Production-ready | Vercel + Railway |

---

## 📞 Getting Help

### If deployment fails:

1. **Check logs first**
   ```bash
   # Heroku
   heroku logs --tail
   
   # Railway
   # Check Dashboard → Logs
   
   # AWS
   # Check CloudWatch
   
   # DigitalOcean
   systemctl status fcoo-backend
   tail -f /var/log/syslog
   ```

2. **Check DATABASE_URL**
   ```bash
   echo $DATABASE_URL
   psql $DATABASE_URL -c "SELECT 1;"
   ```

3. **Check CLAUDE_API_KEY**
   ```bash
   echo $CLAUDE_API_KEY
   # Should start with sk-ant-
   ```

4. **Check CORS_ORIGIN**
   ```bash
   echo $CORS_ORIGIN
   # Should match your frontend URL
   ```

5. **Check ports**
   ```bash
   netstat -tuln | grep 5000
   netstat -tuln | grep 3000
   ```

---

## ✅ Success Checklist

After deployment:

- [ ] Backend API responding at /api/clients
- [ ] Database initialized with schema
- [ ] Frontend loads without errors
- [ ] Can create a client via UI
- [ ] Can submit a daily update
- [ ] Claude summarization works
- [ ] Action items auto-created
- [ ] No CORS errors in console
- [ ] No database connection errors
- [ ] SSL/HTTPS working (if set up)

---

## 🎉 You're Live!

Your Fractional COO platform is now accessible to:
- You and your team
- Your clients
- Anyone you invite

**Next steps:**
1. Gather user feedback
2. Monitor performance
3. Fix issues
4. Plan improvements
5. Scale as needed

---

**Need more help?** Go back to check logs and error messages. They usually tell you exactly what's wrong.

**Got it working?** Start managing engagements! 🚀

Generated: January 2025
