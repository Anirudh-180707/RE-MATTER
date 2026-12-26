# RE:MATTER
### Building a Circular Construction Ecosystem

**Build less waste. Reuse more. Create a sustainable future.**

RE:MATTER aims to support a more circular construction ecosystem by making surplus materials easier to discover, manage, and exchange.

---

## Overview

The construction industry generates substantial material waste through over-ordering, unused inventory, project changes, and inefficient resource allocation. At the same time, other construction projects may require materials that are already available elsewhere.

RE:MATTER addresses this challenge through a centralized digital platform that helps construction stakeholders discover available materials, manage inventory, assess material requirements, coordinate exchanges, and monitor reuse-related impact.

The platform brings together material management, rule-based forecasting, exchange coordination, and impact tracking in one application.

## Problem Statement

Construction projects frequently face two interconnected challenges:

- Surplus materials remain unused or are discarded because potential users cannot easily discover them.
- Other projects purchase new materials despite reusable resources being available elsewhere.

The lack of visibility and coordination between material suppliers and potential users contributes to inefficient resource utilization and avoidable waste.

## Proposed Solution

RE:MATTER provides a digital marketplace and resource management platform that connects material availability with project requirements.

It enables users to:

- Register and manage construction materials.
- Discover available surplus materials.
- Estimate material requirements and identify potential surpluses or shortages.
- Coordinate material exchanges through a tracked transaction lifecycle.
- Monitor reuse-related quantities and environmental impact indicators.
- Access the platform through authenticated user accounts.

---

## Core Features

### 1. Command Center

The central dashboard provides an overview of platform activity and key material management information.

- Material inventory overview.
- Forecast summaries.
- Exchange activity.
- Impact-related indicators.
- Navigation to the platform's major modules.

### 2. Material Registry

A centralized inventory management module for construction materials.

- Create, view, update, and delete user-owned material listings.
- Search and filter materials.
- Track material categories, quantities, units, conditions, and locations.
- View material details and estimated inventory value.
- Identify materials available for exchange.
- Apply ownership-based editing permissions.

### 3. Forecast Lab

A rule-based material requirement assessment module.

- Enter planned and required material quantities.
- Identify potential material surpluses and shortages.
- Calculate quantity differences.
- Assess risk levels using predefined thresholds.
- Generate recommendations based on the assessment.
- Save and review forecast history.

**Note:** Forecast assessments currently use rule-based calculations, not a trained machine learning model.

### 4. Exchange Network

A transaction coordination module that supports material exchange between users.

The transaction lifecycle follows:

`PROPOSED → ACCEPTED → IN TRANSIT → COMPLETED`

Features include:

- Exchange proposal management.
- Participant-based transaction access.
- Controlled transaction state transitions.
- Timestamped transaction history.
- Prevention of invalid and duplicate completion transitions.
- Exchange activity tracking.

### 5. Impact Observatory

A dashboard for monitoring reuse-related activity.

- Track completed exchange quantities.
- Monitor material quantities by measurement unit.
- Review surplus and shortage indicators.
- View reuse-related impact summaries.

Impact figures are derived from platform records and transaction data. They are not independently verified measurements of physical delivery, waste reduction, or emissions avoided.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | CSS |
| State Management | Zustand |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT, PyJWT |
| Password Security | pwdlib, Argon2 |
| API Communication | HTTP, JSON |

---

## Architecture

RE:MATTER follows a frontend-backend architecture.

```text
RE:MATTER
│
├── Frontend
│   ├── React Application
│   ├── Command Center
│   ├── Material Registry
│   ├── Forecast Lab
│   ├── Exchange Network
│   ├── Impact Observatory
│   ├── Authentication
│   └── Backend Synchronization
│
└── Backend
    ├── FastAPI Application
    ├── Authentication and Authorization
    ├── API Endpoints
    ├── SQLAlchemy Models
    └── SQLite Database
```

### Application Flow

1. Users access the React frontend.
2. Users register or log in through the authentication interface.
3. The frontend communicates with the FastAPI backend through HTTP requests.
4. The backend validates authentication and authorization.
5. SQLAlchemy handles database operations.
6. SQLite stores application data.
7. The backend returns JSON responses to the frontend.

---

## Security and Authentication

RE:MATTER incorporates authenticated multi-user access and ownership-based authorization.

Implemented security measures include:

- User registration and login.
- JWT-based authentication.
- Password hashing using Argon2.
- Authenticated API access.
- Database-backed user role validation.
- Ownership checks for material and forecast modifications.
- Participant-based exchange access.
- Shared legacy records available in read-only mode.
- Rejection of unauthorized modification and deletion requests.
- Prevention of user self-promotion through registration requests.

The frontend stores its access token in session storage and includes it in authenticated API requests.

Security testing has covered authentication requirements, ownership enforcement, unauthorized access, registration role escalation, exchange lifecycle restrictions, and user-specific impact isolation.

These tests represent targeted application security checks, not a complete independent security audit.

---

## Project Structure

```text
RE-MATTER/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── entities.py
│   │   │
│   │   ├── __init__.py
│   │   ├── api.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   ├── requirements.txt
│   ├── test-authorization-regression.py
│   └── test-registration-security.py
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── store/
│   ├── services/
│   └── assets/
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
└── README.md
```

*The frontend directory names above illustrate the application organization; consult the actual source tree for the current component and service filenames.*

---

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm.
- Python 3.11 or later.
- Git.

### 1. Clone the Repository

```powershell
git clone https://github.com/Anirudh-180707/RE-MATTER.git

cd RE-MATTER
```

The current application source is organized around the frontend repository root, with the backend inside `backend/`.

### 2. Backend Setup

Open a PowerShell terminal in the repository root.

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install --upgrade pip

pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a local `.env` file using the example configuration:

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure a strong, randomly generated secret key.

Example configuration:

```env
DATABASE_URL=sqlite:///./rematter.db
SECRET_KEY=replace-with-a-long-random-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

**Important:** Never commit `.env` or expose your secret key. The repository includes `.env.example` as a configuration template.

### 4. Start the Backend

From the `backend` directory, with the virtual environment activated:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

The backend runs at:

`http://127.0.0.1:8001`

Health check:

`http://127.0.0.1:8001/health`

### 5. Frontend Setup

Open another PowerShell terminal in the repository root.

```powershell
cd frontend

npm install

npm run dev
```

The frontend runs at:

`http://localhost:5173/`

The frontend API configuration uses:

```javascript
import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001/api'
```

For the default local setup, the backend runs on port 8001.

---

## API Overview

The backend exposes REST API endpoints for authentication and application data management.

| Endpoint | Purpose |
|---|---|
| `/health` | Backend health check |
| `/api/auth/register` | User registration |
| `/api/auth/login` | User login |
| `/api/auth/me` | Retrieve authenticated user information |
| `/api/materials` | Material management |
| `/api/forecasts` | Forecast management |
| `/api/exchanges` | Exchange transaction management |
| `/api/impact` | Impact summaries |
| `/api/sync/import` | Disabled legacy snapshot import |
| `/api/sync/snapshot` | Disabled legacy snapshot endpoint |

Authenticated API requests use a JWT Bearer token.

Example:

```http
Authorization: Bearer <access_token>
```

The legacy snapshot endpoints intentionally return HTTP 410. The application uses authenticated resource-level synchronization instead of unrestricted global snapshot replacement.

---

## Testing and Validation

The project has undergone frontend, backend, integration, and targeted security testing.

Testing has covered:

- Backend Python compilation.
- Frontend production builds.
- User registration and authentication.
- Material ownership enforcement.
- Forecast ownership enforcement.
- Unauthorized modification and deletion.
- Exchange transaction lifecycle validation.
- Duplicate transaction completion prevention.
- User-specific impact isolation.
- Rejection of unauthorized API requests.
- Registration role escalation prevention.
- Legacy record access restrictions.

Run the frontend production build using:

```powershell
npm run build
```

For backend compilation:

```powershell
python -m compileall -q app
```

The backend also contains regression test scripts for authorization and registration security. They should be run in an appropriately configured test environment.

---

## Current Implementation Scope

The current implementation provides material registration, requirement assessment, exchange coordination, authenticated multi-user access, and reuse-related reporting.

Some capabilities remain outside the current implementation:

- Forecast editing through a dedicated update endpoint.
- Administrative management interfaces and endpoints.
- Independent verification of physical material delivery.
- Automated environmental impact measurement.
- Machine-learning-based forecasting.
- Production deployment and hosting configuration.

These are potential areas for future development.

---

## Future Scope

RE:MATTER can be extended through:

1. **Intelligent Material Forecasting**  
   Introduce data-driven forecasting using historical construction material consumption and project requirements.

2. **Geographical Material Discovery**  
   Improve material discovery using location-aware search and proximity-based matching.

3. **Environmental Impact Estimation**  
   Incorporate validated environmental factors to estimate waste reduction and emissions-related benefits.

4. **Advanced Exchange Coordination**  
   Introduce improved logistics coordination, delivery verification, and exchange management.

5. **Administrative Management**  
   Provide administrative dashboards and platform-level management capabilities.

6. **Scalable Infrastructure**  
   Explore PostgreSQL, cloud deployment, and scalable backend infrastructure for broader adoption.

---

## Project Vision

RE:MATTER aims to make construction material reuse more accessible by connecting available resources with real project requirements.

By improving visibility, coordination, and resource utilization, the platform seeks to contribute to a more efficient and circular construction ecosystem.

**Build less waste. Reuse more. Create a sustainable future.**

---

## Repository

GitHub: https://github.com/Anirudh-180707/RE-MATTER

**RE:MATTER — Building a Circular Construction Ecosystem.**
