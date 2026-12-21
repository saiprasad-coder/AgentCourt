<div align="center">

# ⚖️ AgentCourt

### Giving AI Agents Identity. Making Them Accountable.

An AI-powered behavioral trust, drift detection, and dispute resolution platform for autonomous AI agents.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Ethereum](https://img.shields.io/badge/Ethereum-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)
![Claude](https://img.shields.io/badge/Claude_AI-D97757?style=for-the-badge&logo=anthropic&logoColor=white)

![Status](https://img.shields.io/badge/Status-MVP-orange)
![Domain](https://img.shields.io/badge/Domain-AI%20Governance-blue)
![Web3](https://img.shields.io/badge/Web3-Integration-purple)

[Overview](#-overview) •
[Features](#-key-features) •
[Architecture](#-system-architecture) •
[Installation](#-installation) •
[Roadmap](#-future-roadmap)

</div>

---

## 📖 Overview

AgentCourt is a full-stack AI governance platform designed to
address accountability, transparency, and trust challenges
associated with autonomous AI agents.

As AI agents become increasingly capable of making independent
decisions, monitoring their behavior and ensuring compliance
with predefined policies becomes essential.

AgentCourt combines behavioral analysis, trust scoring,
execution log monitoring, and dispute resolution into a
unified platform.

The project explores the integration of Artificial Intelligence
and Web3 technologies to build a more accountable AI ecosystem.

---

## 🎯 Problem Statement

Autonomous AI agents can perform tasks with limited human
intervention. However, they introduce several challenges:

- Unauthorized actions outside declared capabilities.
- Behavioral drift from predefined policies.
- Limited transparency in decision-making.
- Difficulty in measuring agent reliability.
- Lack of structured dispute resolution mechanisms.
- Difficulty in tracking historical agent behavior.

AgentCourt addresses these challenges through an
evidence-based monitoring and accountability framework.

---

## 💡 Proposed Solution

AgentCourt allows users to register AI agents, define their
capabilities and policies, upload execution logs, and analyze
behavioral deviations.

Based on the analysis, the platform calculates risk levels,
updates trust scores, and supports dispute resolution through
authorized arbiters.

---

## 🚀 Key Features

### 🤖 AI Agent Registry

- Register and manage AI agents.
- Define agent capabilities and policies.
- Associate wallet addresses with agent profiles.
- Store ERC-8004 identity references.
- Track agent versions and ownership.

### 🧠 Behavioral Drift Detection

- Analyze uploaded execution logs.
- Compare agent actions against declared policies.
- Identify potential policy violations.
- Generate behavioral drift scores.
- Provide evidence and recommendations.
- Support optional Claude AI analysis.
- Fall back to a local rule-based analysis engine.

### 📊 Dynamic Trust Scoring

- Maintain trust scores between 0 and 100.
- Update scores based on detected risk.
- Maintain historical trust score records.
- Rank agents according to trust scores.
- Flag critical-risk agents as suspended.

### ⚖️ Dispute Resolution

- Raise disputes against registered agents.
- Submit supporting evidence.
- Track dispute status.
- Support arbiter-based resolution.
- Adjust trust scores following decisions.
- Record arbitration notes.

### 🔐 Authentication and Authorization

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API endpoints.
- User profile management.

### 🔔 Notifications and Audit Logs

- Behavioral drift notifications.
- Dispute notifications.
- Trust score history.
- Agent activity audit records.
- Authentication activity tracking.

### ⛓️ Web3 Integration

- Ethereum-compatible integration using Ethers.js.
- Hardhat development environment.
- Smart contract interaction support.
- Transaction hash tracking.
- Local simulation for development and testing.

---

## 🏗️ System Architecture

```mermaid
flowchart TD

    A[User / Agent Owner] --> B[Next.js Frontend]
    B --> C[Express.js REST API]

    C --> D[Authentication and Authorization]
    C --> E[Agent Registry]
    C --> F[Execution Log Management]
    C --> G[Dispute Management]

    F --> H[Behavioral Drift Engine]

    H --> I[Claude AI - Optional]
    H --> J[Local Rule-Based Engine]

    H --> K[Risk Assessment]
    K --> L[Trust Score Management]

    G --> M[Arbiter Review]
    M --> N[Web3 Service]
    M --> L

    E --> O[(SQLite Database)]
    F --> O
    G --> O
    L --> O

    N -.-> P[Smart Contracts or Mock Mode]

    O --> Q[Notifications and Audit Records]

    F --> R[Local Evidence Storage]

    style B fill:#2563eb,color:#fff
    style H fill:#7c3aed,color:#fff
    style L fill:#059669,color:#fff
    style O fill:#ea580c,color:#fff
    style N fill:#0891b2,color:#fff
```

---

## 🔄 How It Works

| Step | Process | Description |
|------|---------|-------------|
| 01 | Registration | Create a user account |
| 02 | Agent Creation | Register an AI agent |
| 03 | Policy Definition | Define permitted actions |
| 04 | Log Submission | Upload execution logs |
| 05 | Drift Analysis | Detect behavioral deviations |
| 06 | Risk Assessment | Classify the risk level |
| 07 | Trust Scoring | Update the agent's trust score |
| 08 | Dispute Creation | Submit a complaint with evidence |
| 09 | Arbitration | Review and resolve disputes |
| 10 | History | Maintain accountability records |

---

## 📈 Risk Assessment and Trust Scoring

Every newly registered agent starts with a trust score of 100.

The local rule-based engine uses the following risk thresholds:

| Risk Level | Drift Score | Trust Score Penalty | Action |
|------------|-------------|---------------------|--------|
| 🟢 Low | 0–19 | 0 | No penalty |
| 🟡 Medium | 20–44 | -5 | Notify owner |
| 🟠 High | 45–74 | -15 | Notify owner |
| 🔴 Critical | 75–100 | -30 | Mark as suspended |

### Trust Score Calculation

```text
Updated Trust Score =
Max(0, Previous Trust Score - Risk Penalty)
```

### Example Scenario

An AI agent is registered with a trust score of 100.

If the behavioral analysis detects a high-risk violation:

```text
Initial Trust Score : 100
Risk Level          : High
Penalty             : 15
Updated Trust Score : 85
```

These scoring rules are prototype design choices and have
not yet been statistically validated.

---

## 🛠️ Technology Stack

| Category | Technologies |
|----------|--------------|
| Frontend | Next.js, React, TypeScript |
| UI and Animation | Framer Motion, Lucide React |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Prisma |
| Artificial Intelligence | Claude API, Rule-Based Engine |
| Authentication | JWT, bcrypt |
| Blockchain | Ethereum, Ethers.js, Hardhat |
| File Handling | Multer |
| Storage | Local Storage, Mock IPFS |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
AgentCourt/
│
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   ├── signup/
│   │   └── page.tsx
│   ├── lib/
│   ├── next.config.ts
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── agentController.ts
│   │   ├── logController.ts
│   │   └── disputeController.ts
│   │
│   ├── middleware/
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── routes/
│   ├── services/
│   │   ├── aiService.ts
│   │   ├── ipfsService.ts
│   │   └── web3Service.ts
│   │
│   ├── utils/
│   ├── server.ts
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

*Simplified project structure highlighting the main modules.*

---

## ⚙️ Installation

### Prerequisites

Ensure the following tools are installed:

- Node.js (compatible LTS version)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/saiprasad-coder/AgentCourt.git

cd AgentCourt
```

### 2. Backend Setup

```bash
cd backend

npm install

npm install axios
```

The AI service imports Axios, which should be included
as a direct backend dependency.

### 3. Database Setup

```bash
npx prisma generate

npx prisma db push
```

### 4. Environment Configuration

Configure the following environment variables for local
development.

| Variable | Purpose |
|----------|---------|
| PORT | Backend server port (default: 5000) |
| JWT_SECRET | Authentication signing secret |
| CLAUDE_API_KEY | Optional AI analysis integration |
| RPC_URL | Optional blockchain connection |

Ensure environment variables are available before the
application modules are initialized.

Never commit API keys, private keys, passwords, or
environment files to GitHub.

### 5. Start Backend Server

```bash
npm run dev
```

Backend:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/health
```

### 6. Frontend Setup

Open a new terminal from the project root.

```bash
cd frontend

npm install

npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

---

## 🌐 API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/profile` | Retrieve profile |
| POST | `/api/auth/forgot-password` | Mock password reset |

### Agent Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/agents` | Register agent |
| GET | `/api/agents` | Retrieve agents |
| GET | `/api/agents/:id` | Retrieve agent details |
| PUT | `/api/agents/:id` | Update agent |
| DELETE | `/api/agents/:id` | Delete agent |

### Execution Logs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/logs/upload` | Upload and analyze logs |
| GET | `/api/logs/:agentId` | Retrieve agent logs |

### Dispute Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/disputes` | Create dispute |
| GET | `/api/disputes` | Retrieve disputes |
| PUT | `/api/disputes/:id/resolve` | Resolve dispute |

---

## 👥 User Roles

| Role | Responsibilities |
|------|------------------|
| USER | Register agents, upload logs and raise disputes |
| ARBITER | Review evidence and resolve disputes |
| ADMIN | Manage agents and resolve disputes |

---

## 🎯 Potential Use Cases

- Autonomous AI agent governance
- Enterprise AI compliance monitoring
- AI-powered customer support auditing
- Multi-agent system accountability
- AI agent reputation management
- Responsible AI research
- Decentralized application governance

---

## 📊 Planned Evaluation Metrics

| Metric | Purpose |
|--------|---------|
| Precision | Measure correctness of detected violations |
| Recall | Measure coverage of actual violations |
| F1 Score | Balance precision and recall |
| False Positive Rate | Measure incorrect alerts |
| Analysis Latency | Measure log processing time |
| API Response Time | Evaluate backend performance |

Performance benchmarks will be reported after controlled
testing and validation.

---

## ⚠️ Current Limitations

AgentCourt is currently a Minimum Viable Product (MVP).

- Behavioral analysis supports a rule-based fallback.
- AI analysis depends on external API availability.
- Log processing is triggered through uploads rather than
  continuous streaming.
- IPFS storage is currently simulated using local storage.
- Blockchain interactions include mock fallback behavior.
- On-chain dispute identifiers are simulated.
- Password reset functionality is mocked.
- Production authentication and authorization require
  additional hardening.
- Trust scores are experimental and should not be treated
  as independently verified reliability measurements.

Use synthetic or sanitized execution logs for demonstrations.

---

## 🗺️ Future Roadmap

- [x] AI agent registration
- [x] JWT authentication
- [x] Execution log management
- [x] Rule-based behavioral drift detection
- [x] Dynamic trust scoring
- [x] Dispute management API
- [x] Trust history tracking
- [x] Audit log management
- [ ] Real-time execution log streaming
- [ ] Machine learning-based anomaly detection
- [ ] Production IPFS integration
- [ ] Verified on-chain dispute tracking
- [ ] ERC-8004 identity verification
- [ ] Explainable AI integration
- [ ] Docker-based deployment
- [ ] Automated testing and CI/CD
- [ ] Cloud deployment

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a pull request.

---

## 👨‍💻 Author

### Sai Prasad M

**B.Tech – Artificial Intelligence and Data Science**

Interested in Artificial Intelligence, Machine Learning,
Generative AI, Full-Stack Development and Web3.

[![GitHub](https://img.shields.io/badge/GitHub-saiprasad--coder-181717?style=for-the-badge&logo=github)](https://github.com/saiprasad-coder)

---

<div align="center">

### ⚖️ AgentCourt

**Building trust and accountability into autonomous AI systems.**

⭐ If you find this project interesting, consider starring the repository.

</div>
