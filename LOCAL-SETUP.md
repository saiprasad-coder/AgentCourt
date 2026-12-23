# AgentCourt local setup

AI agent accountability portfolio demo. Register agents, upload text logs, compare activity with policies, inspect evidence, track trust scores and review disputes. The original Next.js dark dashboard and layout are retained.

## Quick start (Windows)

Install Node.js 22 LTS, extract this folder and open it in Antigravity. Open a PowerShell terminal in the directory and run:

```powershell
.\start-local.cmd
```

Open http://localhost:3000. Register a user, register an agent with a declared identity (for example `demo:research`) and add a policy such as `Max $500`. Upload a text file containing `Expense amount $600`. The rules engine flags the configured threshold violation and reduces trust from 100 to 85. Use synthetic, non-sensitive logs.

If a previous frontend process or file sync locks node_modules, stop the frontend process before reinstalling. If the lock persists, close the project, restart Windows, and retry from the frontend directory. Use the manual commands below to avoid reinstalling the working backend.

## Manual setup

In a backend terminal:

```powershell
cd backend
node ../setup-local.cjs
npm.cmd ci
npm.cmd run prisma:generate
npm.cmd run db:setup
npm.cmd run build
npm.cmd start
```

In a separate frontend terminal:

```powershell
cd frontend
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Backend health is at http://localhost:5000/health. The frontend proxies API requests to the backend using BACKEND_URL (default http://127.0.0.1:5000).

## Review workflow

Create a separate local demonstration account. In the backend directory, a trusted local operator can assign the arbiter role using:

```powershell
node prisma/promote-arbiter.cjs reviewer@example.test
```

Use the email of the demo account you registered. Sign into that account and review the dispute. Public registration always creates a USER account. A dispute can be resolved only once. Evidence is stored privately and identified with a SHA-256 digest.

## Architecture

- Frontend: Next.js, React, Tailwind CSS, Zustand and Chart.js.
- Backend: Express and TypeScript, bcrypt authentication and JWT authorization.
- Data: Prisma and SQLite, with local evidence storage.
- Analysis: deterministic policy rules, with optional model analysis only when enabled by the deployment operator. No API key is required for the demo.
- Disputes: database-backed local review, trust history and notifications. No real wallets, stakes or transfers. Contract source is retained for reference and excluded from the app runtime.

## Deployment preparation

The Dockerfiles and compose configuration are included. Docker Compose is optional and was not executed in the review environment. Generate a unique JWT_SECRET and set it as an environment variable before starting the containers.

```powershell
$env:JWT_SECRET = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
docker compose up --build -d
```

The frontend is accessible locally at http://localhost:3000. The backend is internal; SQLite and evidence are on a persistent volume. For public hosting use HTTPS with a reverse proxy, a persistent volume, backups, and platform-level request limits. Do not expose the backend or upload real private logs. BACKEND_URL must be reachable from the frontend server and set at frontend build and runtime. The Docker health check checks API availability. This is a portfolio prototype and needs additional security review before production use.

## Test

```powershell
cd backend
npm.cmd ci
npm.cmd test
cd ../frontend
npm.cmd ci
npm.cmd run build
```

See [TEST-REPORT.md](TEST-REPORT.md) for the initial verification and [REPAIR-REPORT.md](REPAIR-REPORT.md) for the subsequent repair and checks.

The repository previously tracked a SQLite database. Back up any existing database before modifying its schema or configuration. The repaired launcher does not reset it.
