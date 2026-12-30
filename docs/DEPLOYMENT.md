# Deployment Guide — MongoDB Atlas + Render + Vercel

Follow these steps to take **TaskFlow** live and satisfy the Assignment 5 submission checklist.

## 1. Set up MongoDB Atlas (Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user (save the username and password).
3. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)** so Render can connect.
4. Click **Connect** → **Drivers (Node.js)** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
   ```
5. (Optional) Seed sample demo data from your local machine by adding `MONGO_URI` to `server/.env` and running:
   ```bash
   npm run seed
   ```

## 2. Push to GitHub (Preserving All 60+ Commits)

Create a new **empty** repository on GitHub named `taskflow` (do **not** initialize with README or `.gitignore`), then run inside the project folder:

```bash
git remote add origin https://github.com/<your-username>/taskflow.git
git branch -M main
git push -u origin main
```

## 3. Deploy Backend API on Render

1. Log in to [Render](https://render.com) and click **New +** → **Blueprint** (or **Web Service**).
2. Connect your GitHub `taskflow` repository — Render will detect `render.yaml` automatically!
   - If creating a **Web Service** manually:
     - **Root Directory:** `server`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Health Check Path:** `/api/v1/health`
3. Set these **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a strong random string (auto-generated via Blueprint)
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `http://localhost:5173` *(update with your Vercel URL in Step 5)*
4. Deploy and copy your live Render backend URL (e.g. `https://taskflow-api.onrender.com`).
5. Verify it works by opening `https://taskflow-api.onrender.com/api/v1/health` — you should see `"database": "connected"`.

## 4. Deploy React Frontend on Vercel

1. Log in to [Vercel](https://vercel.com) and click **Add New…** → **Project**.
2. Import your GitHub `taskflow` repository.
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-api>.onrender.com/api/v1`
5. Click **Deploy** and copy your live Vercel URL (e.g. `https://taskflow-app.vercel.app`).

*(SPA routing on page refresh is already handled by `client/vercel.json`.)*

## 5. Final Wiring & README Update

1. In **Render → Environment**, update `CLIENT_URL` to your exact Vercel URL (`https://taskflow-app.vercel.app`, no trailing slash) and redeploy the API.
2. Open your Vercel live URL, sign in (or register a new account), create a board/task, and verify persistence after refreshing.
3. Update the **Live Links & Submission** table in `README.md` with your real GitHub URL, Render API URL, and Vercel live URL, commit, and push:
   ```bash
   git add README.md
   git commit -m "docs: add live vercel, render, and github links to README"
   git push
   ```
4. Submit both the **GitHub repository URL** and the **Vercel live deployment URL** for Assignment 5!
