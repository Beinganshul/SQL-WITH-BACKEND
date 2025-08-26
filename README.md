<<<<<<< HEAD
# SQL-WITH-BACKEND
=======
# User Management System - Deployment Guide

## Environment Variables
Create a `.env` file (never commit it):

```
PORT=8080
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=store_app
```

## Local Development
```
npm install
node index.js
```

## Deploy to Railway (simple)
1. Push repo to GitHub
2. Railway -> New Project -> Deploy from GitHub
3. Add MySQL plugin
4. Copy plugin credentials to service env vars: DB_HOST, DB_USER, DB_PASS, DB_NAME
5. Start command: `node index.js`
6. Import `schema.sql` into the MySQL plugin

## Deploy to Render + PlanetScale
1. Create DB in PlanetScale and get credentials
2. Render -> New -> Web Service -> Connect repo
3. Build: `npm install`  Start: `node index.js`
4. Add env vars in Render: PORT, DB_HOST, DB_USER, DB_PASS, DB_NAME
5. Apply `schema.sql` in PlanetScale

## Notes
- The app serves static assets from `public/`
- Views are under `views/` using EJS
>>>>>>> 8c448d6 (Prepare app for deploy (env vars, styling))
