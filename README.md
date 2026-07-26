# CrimePilot AI – AI-Powered Crime Intelligence & Decision Support System

CrimePilot AI is an enterprise-grade Police Intelligence and Decision Support System engineered for the **Zoho Catalyst Hackathon**. It helps police departments analyze FIR records, discover hidden crime patterns, predict future risk coordinates, automate patrol dispatch configurations, and generate official printable dossiers.

---

## 1. Architecture Diagram

```mermaid
graph TD
    A[Vite React Client] -->|Axios /api| B[Catalyst API Gateway]
    B -->|Routes| C[Catalyst AppSail / FastAPI Backend]
    C -->|JWT Validate| D[Catalyst Authentication]
    C -->|Relational Queries| E[Catalyst Data Store]
    C -->|LLM + RAG Prompting| F[Catalyst QuickML]
    C -->|PDF Compilation| G[Catalyst SmartBrowz]
    C -->|Dossier File Logs| H[Catalyst Stratus]
    I[Catalyst Cron] -->|Refresh Triggers| C
```

---

## 2. Zoho Catalyst Services Utilized

1. **Catalyst Web Client Hosting**: Hosts the Vite React frontend console.
2. **Catalyst AppSail**: Hosts the FastAPI serverless backend processing analytics and NLP lookups.
3. **Catalyst Data Store**: Holds the stateful tables (`officer`, `police_station`, `crime`, `victim`, `accused`, `complainant`, `ipc_section`, `chargesheet`, `prediction`, `patrol`, `notification`).
4. **Catalyst QuickML**: Powers the Chat Assistant semantic RAG queries.
5. **Catalyst SmartBrowz**: Compiles weekly law enforcement summaries into official printable PDF documents.
6. **Catalyst Stratus**: Stores generated PDF archives.
7. **Catalyst Authentication**: Syncs user logins and token profile retrievals.
8. **Catalyst Cron**: Triggers predictions, analytics caches, and patrol route refreshes weekly.

---

## 3. Local Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend Server Configuration
1. Navigate to the root directory and create a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/Scripts/activate  # On Windows: venv\Scripts\activate
   ```
2. Install all requirements:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize and seed the local SQLite database (`crimepilot.db` seeded with 1,000 realistic cases):
   ```bash
   python -m database.seed
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8000
   ```

### Frontend Client Configuration
1. Navigate to the `frontend/` workspace directory:
   ```bash
   cd frontend
   npm install
   ```
2. Launch the Vite client (proxies `/api` requests to `http://localhost:8000` automatically):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` to access the console.

---

## 4. Test Login Roster (Role-Based Access)

Use these seeded credentials to test different access levels:

| Role | Email | Passcode | Access Clearance |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@ksp.gov.in` | `admin123` | Full access, settings configs, and prediction controls. |
| **Senior Officer** | `patil@ksp.gov.in` | `patil123` | Access to forecasts, patrol dispatch dashboards, and reports. |
| **Police Officer** | `officer@ksp.gov.in` | `police123` | Heatmaps, case searches, and chat assistance (gated from predictions). |

---

## 5. API Reference Index

### Authentication Endpoints
- `POST /auth/login` - Accepts credentials, returns signed JWT token.
- `GET /auth/profile` - Decrypts JWT and returns officer's name, role, and station.

### Case Ledger Endpoints
- `GET /crimes` - Lists paginated crimes matching unified search text and selectors.
- `GET /crimes/{id}` - Returns the detailed relational case dossier.

### Analytics Endpoints
- `GET /analytics/stats` - Compiles state-wide stats, caseloads, and latencies.

### Prediction & Patrol Endpoints
- `GET /predict/summary` - Returns predictions summaries and risk index ratings.
- `GET /predict/forecast` - Daily predicted vs. historical counts.
- `GET /patrol/recommendations` - Renders patrol area circle coordinates.
- `POST /patrol/dispatch/{id}` - Dispatches patrol beat teams.

### Document Workspace Endpoints
- `GET /report/config` - Fetches PDF templates and generated lists.
- `POST /report/generate` - Compiles a new template.
- `GET /chat` - Handles QuickML semantic searches.

---

## 6. Zoho Catalyst Deployment Instructions

When ready to deploy:
1. Log in to the Zoho Catalyst CLI:
   ```bash
   catalyst login
   ```
2. Initialize your Catalyst project bounds:
   ```bash
   catalyst init
   ```
3. Deploy the FastAPI app via AppSail:
   ```bash
   catalyst deploy
   ```
   *The runtime will parse the `app-sail.json` configuration and deploy the Python app container dynamically.*
