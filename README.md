# RE:MATTER
### Sustainable Construction Material Reuse & Exchange Platform

RE:MATTER is a digital platform designed to improve the reuse, redistribution, and management of construction materials.

Construction projects often generate surplus materials while other projects face material shortages. RE:MATTER aims to bridge this gap through material inventory management, surplus forecasting, and material exchange.

Our goal is to encourage circular construction practices, reduce material wastage, and support sustainable resource utilization.

---

## Project Modules

### 1. Command Center

The central dashboard providing an overview of the platform.

- Material inventory overview
- Forecast summaries
- Exchange activity
- Key operational indicators

### 2. Material Registry

A centralized material inventory management module.

- Register new construction materials
- Edit and delete material records
- Search and filter inventory
- Track material quantities, conditions, locations, and availability
- View estimated inventory value
- Identify materials suitable for exchange

### 3. Forecast Lab

A material planning and risk assessment module.

- Compare planned and required quantities
- Identify potential material surpluses and shortages
- Generate rule-based risk assessments
- Display recommendations based on forecast results
- Save and manage forecast records

Risk assessments currently use predefined rules and thresholds rather than machine learning predictions.

### 4. Exchange Network

A module for managing material exchange proposals.

- Create and manage exchange proposals
- Track proposal status
- Accept proposals
- Mark transfers as in transit
- Confirm delivery
- Maintain timestamped transaction history

Transaction lifecycle:

Proposed → Accepted → In Transit → Completed

Completion is user-confirmed and does not independently verify physical delivery or material reuse.

### 5. Impact Observatory

A dashboard for viewing material and exchange activity.

- Registered material statistics
- Surplus and shortage forecast summaries
- Exchange proposal statistics
- Completed transfer quantities
- Material category breakdowns

Reported transfer quantities are based on completed, user-confirmed transactions. They do not independently establish environmental impact.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Development server and build tooling |
| JavaScript | Application logic |
| CSS | Styling and responsive layouts |
| Zustand | Frontend state management |
| localStorage | Local data persistence |

---

## Application Structure

```text
RE-MATTER/
│
├── public/
│
├── src/
│   ├── pages/
│   ├── components/
│   ├── store/
│   └── ...
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Anirudh-180707/RE-MATTER.git
```

### 2. Navigate to the frontend

```bash
cd RE-MATTER/frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

### 6. Run lint checks

```bash
npm run lint
```

---

## Current Development Status

The frontend currently includes:

- Multi-page application architecture
- Material inventory management
- Forecast risk assessment
- Exchange transaction lifecycle
- Impact tracking dashboards
- Local browser-based persistence

### Planned Development

- Backend API development and integration
- Centralized database persistence
- User authentication and authorization
- Multi-user material exchange workflows
- Real-time transaction updates
- Data-driven forecasting enhancements
- More comprehensive sustainability impact calculations

---

## Project Repository

**GitHub:** https://github.com/Anirudh-180707/RE-MATTER

**Current development branch:** `feature/frontend-architecture`

---

## Vision

RE:MATTER aims to support a more circular construction ecosystem by making surplus materials easier to discover, manage, and exchange.

**Build less waste. Reuse more. Create a sustainable future.**
