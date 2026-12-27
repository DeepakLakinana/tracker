# Bench — Personal Student OS (V1)

A calm, offline-first **MERN PWA** for tracking daily expenses (in integer paise), IEEE/roommate owes, tasks with dated Top 3 picks, and BMSCE 3rd Sem CSE academics & deadlines — hosted completely on **Vercel (Mumbai `bom1`)** with **MongoDB Atlas (Mumbai `ap-south-1`)**.

## Stack & Hosting Architecture
- **Frontend:** React + Vite + Tailwind CSS + `vite-plugin-pwa` (precached app shell + self-hosted `Plus Jakarta Sans` & `JetBrains Mono` fonts; `/api/*` is never cached by the service worker)
- **API:** Express wrapped as a **Vercel Function** (`api/index.js`) on the **same origin** under `/api/*`, region pinned to **Mumbai (`bom1`)** in `vercel.json`
- **Database:** **MongoDB Atlas M0 (Mumbai / AWS `ap-south-1`)** with a cached Mongoose connection (`globalThis`) and **MongoDB-backed TTL rate limiting** (zero in-memory state)
- **Root `package.json`:** Carries server dependencies (`express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `zod`, `helmet`, `dotenv`) so Vercel bundles them into `api/index.js`

---

## 1. MongoDB Atlas Setup (Mumbai)
1. Create a free **M0** cluster in **AWS — Mumbai (`ap-south-1`)**.
2. Create a **dedicated Database User** with a strong, randomly generated password and least-privilege role (`readWrite` on your `bench` database only).
3. Under **Network Access**, add `0.0.0.0/0` so Vercel's changing outbound IPs can reach Atlas. Keep the strong DB password strictly in Vercel Environment Variables (never commit `.env`).
4. Copy the connection string:
   ```
   mongodb+srv://<db_user>:<strong_random_password>@<cluster>.mongodb.net/bench?retryWrites=true&w=majority&appName=Bench
   ```

## 2. Deploy to Vercel (Client + API on Same Origin)
1. Push this repo (`d:\tracker`) to GitHub.
2. Import the repo into **Vercel** as a single project (leave Root Directory at `.`).
   - `vercel.json` automatically configures:
     - `regions: ["bom1"]` (Mumbai)
     - `buildCommand: "npm --prefix client install && npm --prefix client run build"`
     - `outputDirectory: "client/dist"`
     - `/api/*` → `/api/index.js`
3. Add these **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI` — your Atlas Mumbai connection string
   - `JWT_SECRET` — long random string (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - `ALLOW_SIGNUP` — set to `true` initially, register your personal account, then switch to `false` and redeploy to lock public signup
4. Deploy and open:
   - `https://<your-app>.vercel.app/api/health` → should return `{ "ok": true, "db": "connected", "region": "bom1", "todayIST": "YYYY-MM-DD" }`
   - `https://<your-app>.vercel.app` → install on your phone via **Add to Home Screen** (PWA)

---

## 3. Local Development
```bash
# 1. Install root (API) dependencies & client dependencies
npm install
npm --prefix client install

# 2. Configure local env
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in .env

# 3. Run unit tests (IST midnight rollover, integer paise budget math, V2 SR & attendance math)
npm run test:unit

# 4. Run API and Client in separate terminals
npm run dev:api      # http://localhost:4000
npm run dev:client   # http://localhost:5173 (proxies /api -> localhost:4000)
```

---

## 4. Offline & Sync Verification Checklist
1. **Offline entry:** Turn off network → create an expense, edit a task, delete an owe record → verify badge reads `3 pending` and survives page reload without switching to demo mode.
2. **Reconnect & idempotency:** Re-enable network → verify queue flushes, badge returns to `Synced`, and no duplicate records appear in MongoDB.
3. **Granular edits:** Edit Unit 1 on phone (offline) and Unit 3 on laptop (online) → reconnect phone → both survive (`SubjectUnit` & `DeadlineSubtask` are separate synced records).
4. **Push-before-pull:** Keep a local pending edit while triggering focus refetch → verify server data never overwrites the pending record.
5. **Expired login (`401`):** Preserve local queue, show re-login prompt, resume flushing after sign-in. Warn before manual logout if `pendingCount > 0`.
6. **Just-after-midnight IST:** At `00:05 IST` (`18:35 UTC` previous day), verify `"today"`, month rollover, Safe-to-Spend/Day, and Top 3 expiry follow `Asia/Kolkata`.
