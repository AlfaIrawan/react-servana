# Servana IT Service Management

> Codename: Servana

Servana adalah frontend IT Service Management untuk incident, change, request, rollout, dan governance operasi dengan UI/UX yang mengikuti basis Sequoia tetapi dibatasi ke domain ITSM.

## Overview

Servana selaras dengan dokumentasi platform di `docs/architecture/`:

- `Product-Roadmap-Catalog-and-Dev-Ports.md`: Servana adalah produk ITSM dengan port dev `9296`.
- `Platform-Capability-and-Service-Catalog.md`: Servana tidak mengambil capability AI Lifecycle milik Sequoia.
- `Federated-Capability-Charter.md`: integrasi lintas platform tetap lewat service owner masing-masing, bukan duplikasi SoR.

## Product Scope

- Incident and request intake dashboard
- Change run coordination
- Automation playbooks and operational workflows
- Service catalog and rollout oversight
- Governance, policy, and audit traceability

## Guardrails

- Jangan memasukkan capability AI Lifecycle, model training, atau model governance milik Sequoia.
- Gunakan shared service yang sudah ada untuk project/workspace, todo, notification, dan registry telemetry.
- Pertahankan UI shell, density, dan visual language dari Sequoia agar konsisten dengan suite frontend lain.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- TanStack Query
- React Router
- Recharts

## Development

Prerequisites:

- Node.js 20.19+ atau 22.12+
- npm

Install:

```bash
npm install
```

Run dev server:

```bash
npm run dev
```

Default URL:

```text
http://localhost:9296
```

Build:

```bash
npm run build
```

Preview:

```bash
npm run preview
```

## Information Architecture

- Dashboard: executive service health and operating flow
- Service Workspaces: operational grouping for teams or service domains
- Automation: playbooks and workflow orchestration
- Change Runs: draft and ready execution packages
- Service Catalog: shared service and release inventory
- Rollouts: release exposure and execution monitoring
- Requests: approval and request inbox
- Governance: controls, audit, and compliance posture

## Notes

- Telemetry service name memakai `frontend-servana`.
- Shared notification dan todo memakai `app_id` Servana terpisah.
- Repo ini dibuat sebagai basis frontend baru di `IT Service Management/react-servana`.
- Project-scoped model management
- Model versioning
- Model detail and version detail pages

**Routes**:
- `/models` - Global Model Registry (read-only)
- `/projects/:projectId/models/:id` - Project-scoped model detail
- `/projects/:projectId/models/versions/:id` - Model version detail

**Key Characteristics**:
- Dual views: global (read-only) and project (operational)

### ✅ Module 7: Deployment & Inference Monitoring

**Status**: Implemented

**Purpose**: End-to-end deployment management, production inference monitoring, and drift detection.

**Features**:
- Deployment activation/pause/retire
- Inference metrics (request volume, latency, error rate)
- Inference logs viewer
- Data & prediction drift monitoring
- Drift alerts

**Routes**:
- `/projects/:projectId/deployments/:id/monitoring` - Inference monitoring
- `/projects/:projectId/deployments/:id/logs` - Inference logs
- `/projects/:projectId/deployments/:id/drift` - Drift alerts
- `/deployments/drift` - All drift alerts

**Key Characteristics**:
- Only Production models can be deployed
- Observational & governance-oriented

### ✅ Module 8: Feedback & Ground Truth

**Status**: Implemented

**Purpose**: Feedback collection and ground truth management for model improvement.

**Features**:
- Feedback list with filtering
- Feedback detail view
- Feedback submission form
- Verification status tracking
- Global Feedback Inbox (read-only)

**Routes**:
- `/feedback` - Global Feedback Inbox (read-only)
- `/projects/:projectId/feedback/submit` - Feedback submission
- `/projects/:projectId/feedback/:id` - Feedback detail

**Key Characteristics**:
- Non-blocking (optional)
- Read-only inference history
- Immutable feedback records

### ✅ Module 9: Governance, Policy & Audit Readiness

**Status**: Implemented

**Purpose**: Enterprise AI governance, policy visibility, and audit traceability.

**Features**:
- Governance overview summary
- Policy registry (read-only)
- Model governance coverage
- Audit trail & traceability
- Compliance readiness checklist
- Export capabilities (PDF, CSV, ZIP)

**Routes**:
- `/governance` - Governance overview page
- `/governance/projects/:projectId` - Project governance coverage

**Key Characteristics**:
- Read-only (no mutations)
- Non-operational (oversight only)
- Audit-safe (immutable & traceable)

### ✅ Module 10: AI Portfolio & Value Management

**Status**: Implemented

**Purpose**: Strategic oversight for executives, AI CoE, and Enterprise Architecture.

**Features**:
- AI Portfolio Overview
- Value Realization Tracking
- AI Risk Heatmap
- Lifecycle Decision Insights
- Executive Summary

**Routes**:
- `/portfolio` - Portfolio overview page
- `/portfolio/executive-summary` - Executive summary page

**Key Characteristics**:
- Read-only (no operational controls)
- Executive-friendly language
- Strategic oversight only

### ✅ Module 11: Core Shell & Navigation

**Status**: Implemented

**Purpose**: Application shell, navigation, and platform settings.

**Features**:
- Collapsible sidebar navigation
- Topbar with global search, environment indicator, user menu
- Theme toggle (light/dark) with persistence
- Platform settings page
- Responsive layout

**Routes**:
- `/settings` - Platform settings page
- `/profile` - User profile page

## 🔐 Authentication

The application includes authentication with protected routes:

- Login page at `/login`
- Protected routes require authentication
- User profile management

## 🗺️ Routing Architecture

### Hybrid Information Architecture

The application uses a **hybrid information architecture**:

1. **Global/Enterprise-Level Routes** (Sidebar navigation):
   - Dashboard (`/`)
   - Projects (`/projects`)
   - Models (`/models`) - Global Registry (read-only)
   - Feedback (`/feedback`) - Global Inbox (read-only)
   - Governance (`/governance`)
   - Portfolio (`/portfolio`)
   - Settings (`/settings`)

2. **Project-Scoped Routes** (Accessible from Project Detail):
   - Connectors: `/projects/:projectId/connectors/:id`
   - Runs: `/projects/:projectId/runs/:id`
   - Models: `/projects/:projectId/models/:id`
   - Deployments: `/projects/:projectId/deployments/:id/*`
   - Feedback: `/projects/:projectId/feedback/*`

### Navigation Flow

- **Entry Point**: Projects list (`/projects`)
- **Workspace**: Project detail page with tab-based navigation
- **Global Views**: Models, Feedback, Governance, Portfolio (read-only, enterprise-level)

## 🎨 UI Components

### Glassmorphism Utilities

- `.glass` - Basic glass effect
- `.glass-card` - Card with glass effect
- `.glass-panel` - Panel with glass effect
- `.glass-sidebar` - Sidebar with glass effect

### Theme System

The app supports light and dark themes with automatic persistence using Zustand. Theme preference is stored in localStorage.

## 📊 State Management

- **Zustand** for global state management
- **TanStack Query** for server state and caching
- Module-specific stores for feature state
- Active project context for project-scoped operations

## 🔗 Integration Points

The application is designed to integrate with:

- **External Python training engines** (via CLI or API)
- **Data sources** through connector management
- **Model registries** for model versioning and tracking
- **Deployment platforms** for production inference
- **Backend APIs** for data persistence
- **WebSocket connections** for real-time updates (future)
- **Export services** for governance reports
- **Collaboration tools** for team workflows

## 📝 Development Guidelines

1. **Module Structure**: Each module is self-contained in its own directory
2. **Design System**: Follow glassmorphism design system consistently
3. **State Management**: Use Zustand for local state, TanStack Query for server state
4. **Routing**: Export routes from modules for integration in `App.tsx`
5. **Read-only Principle**: Many modules are read-only (Dashboard, Governance, Portfolio)
6. **Project-centric**: Operational objects should be project-scoped

## 🚧 Future Enhancements

- Real-time WebSocket updates
- Advanced analytics and reporting
- Enhanced collaboration features
- Advanced data pipeline management
- Model marketplace and sharing
- Advanced drift detection algorithms
- Custom alert rules configuration
- A/B testing capabilities
- Canary deployments
- Multi-tenant support

## 📄 License

MIT
