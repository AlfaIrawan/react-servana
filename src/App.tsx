import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './modules/core-shell/components/AppLayout'
import { PlaceholderPage, module1Routes } from './modules/core-shell/components/PlaceholderPage'
import { ToastProvider } from './components/ui/toast'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { LoginPage } from './pages/Login'
import { ProfilePage } from './pages/Profile'
import { DashboardPage } from './modules/dashboard'
import {
  ProjectListPage,
  ProjectDetailPage,
} from './modules/projects'
import {
  ConnectorDetailPage,
} from './modules/connectors'
import {
  RunDetailPage,
  RunResultsDetailPage,
} from './modules/runs'
import { ExecutionDetailPage } from './modules/execution'
import {
  ModelDetailPage,
  ModelVersionDetailPage,
} from './modules/models'
import {
  InferenceMonitoringPage,
  InferenceLogsPage,
  DriftAlertsPage,
} from './modules/deployment'
import {
  FeedbackDetailPage,
  FeedbackSubmissionPage,
} from './modules/feedback'
import { GovernanceOverviewPage } from './modules/governance'
import {
  PortfolioOverviewPage,
  ExecutiveSummaryPage,
} from './modules/portfolio'
import { GlobalModelRegistryPage } from '@/modules/models'
import { GlobalFeedbackInboxPage } from '@/modules/feedback'
import { PlatformSettingsPage } from './modules/core-shell/pages/PlatformSettingsPage'
import { CompactDensityExamplePage } from './pages/CompactDensityExamplePage'
import { BaseModelDetailPage } from '@/modules/base-models'
import { DatasetDetailPage } from '@/modules/datasets'
import { WorkflowBuilderPage } from '@/modules/workflows'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Module 1: Dashboard */}
            <Route path="/" element={<DashboardPage />} />

            {/* Module 1: Core Shell Routes (Settings placeholder only) */}
            {/* Note: "Settings" is a placeholder navigation entry only.
                 It represents a future module entry point, not a standalone module.
                 "Runs" is now implemented in Module 4.
                 "Dashboard" is now implemented in Module 1.
                 "Settings" is now implemented in the PlatformSettingsPage. */}
            {module1Routes
              .filter((route) => route.path !== '/runs' && route.path !== '/' && route.path !== '/settings') // Exclude /runs, /, and /settings as they're now implemented
              .map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <PlaceholderPage
                      title={route.title}
                      description={route.description}
                      icon={route.icon}
                    />
                  }
                />
              ))}

            {/* Module 2: Projects & Workspace - PROJECT-CENTRIC ROUTING */}
            <Route path="/projects" element={<ProjectListPage />} />
            <Route path="/projects/create" element={<Navigate to="/projects" replace />} />
            
            {/* Project Workspace with tab-based navigation */}
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/projects/:id/:tab" element={<ProjectDetailPage />} />

            {/* Project-scoped lifecycle object detail routes */}
            {/* Datasets */}
            <Route path="/projects/:projectId/datasets/:id" element={<DatasetDetailPage />} />
            
            {/* Connectors */}
            <Route path="/projects/:projectId/connectors/:id" element={<ConnectorDetailPage />} />
            
            {/* Runs */}
            <Route path="/projects/:projectId/runs/:id" element={<RunDetailPage />} />
            <Route path="/projects/:projectId/runs/:runId/execution" element={<ExecutionDetailPage />} />
            <Route path="/projects/:projectId/runs/:id/results" element={<RunResultsDetailPage />} />
            <Route path="/execution/:sessionId" element={<ExecutionDetailPage />} />
            
            {/* Models */}
            <Route path="/projects/:projectId/models/:id" element={<ModelDetailPage />} />
            <Route path="/projects/:projectId/models/versions/:id" element={<ModelVersionDetailPage />} />
            
            {/* Deployments */}
            <Route path="/projects/:projectId/deployments/:id/monitoring" element={<InferenceMonitoringPage />} />
            <Route path="/projects/:projectId/deployments/:id/logs" element={<InferenceLogsPage />} />
            <Route path="/projects/:projectId/deployments/:id/drift" element={<DriftAlertsPage />} />
            <Route path="/deployments/drift" element={<DriftAlertsPage />} />
            
            {/* Feedback */}
            <Route path="/projects/:projectId/feedback/submit" element={<FeedbackSubmissionPage />} />
            <Route path="/projects/:projectId/feedback/:id" element={<FeedbackDetailPage />} />
            
            {/* Workflows */}
            <Route path="/projects/:projectId/workflows/:workflowId" element={<WorkflowBuilderPage />} />

            {/* LEGACY ROUTES - Redirect to projects (for backward compatibility) */}
            {/* These routes redirect users to select a project first */}
            {/* Note: /models and /feedback now have global views, so they don't redirect */}
            <Route path="/connectors" element={<Navigate to="/projects" replace />} />
            <Route path="/connectors/:id" element={<Navigate to="/projects" replace />} />
            <Route path="/runs" element={<Navigate to="/projects" replace />} />
            <Route path="/runs/:id" element={<Navigate to="/projects" replace />} />
            <Route path="/runs/:runId/execution" element={<Navigate to="/projects" replace />} />
            <Route path="/runs/:id/results" element={<Navigate to="/projects" replace />} />
            {/* Models detail routes still redirect to projects (only global registry is at /models) */}
            <Route path="/models/:id" element={<Navigate to="/projects" replace />} />
            <Route path="/models/versions/:id" element={<Navigate to="/projects" replace />} />
            <Route path="/deployments" element={<Navigate to="/projects" replace />} />
            <Route path="/deployments/:id/monitoring" element={<Navigate to="/projects" replace />} />
            <Route path="/deployments/:id/logs" element={<Navigate to="/projects" replace />} />
            <Route path="/deployments/:id/drift" element={<Navigate to="/projects" replace />} />
            {/* Feedback detail routes still redirect to projects (only global inbox is at /feedback) */}
            <Route path="/feedback/submit" element={<Navigate to="/projects" replace />} />
            <Route path="/feedback/:id" element={<Navigate to="/projects" replace />} />

            {/* Project-scoped Base Models - Detail page only (list page uses ProjectWorkspace via /projects/:id/:tab) */}
            <Route path="/projects/:id/base-models/:baseModelId" element={<BaseModelDetailPage />} />
            
            {/* Global/Enterprise-Level Routes */}
            {/* Models - Global Registry (read-only) */}
            <Route path="/models" element={<GlobalModelRegistryPage />} />
            
            {/* Feedback - Global Inbox (read-only) */}
            <Route path="/feedback" element={<GlobalFeedbackInboxPage />} />
            
            {/* Governance - Enterprise Governance (read-only) */}
            <Route path="/governance" element={<GovernanceOverviewPage />} />
            
            {/* Portfolio - Executive & Value Management */}
            <Route path="/portfolio" element={<PortfolioOverviewPage />} />
            <Route path="/portfolio/executive-summary" element={<ExecutiveSummaryPage />} />
            
            {/* Settings - Platform-level settings */}
            <Route path="/settings" element={<PlatformSettingsPage />} />
            
            {/* Profile - User account page */}
            <Route path="/profile" element={<ProfilePage />} />

            {/* Example - compact density layout demo */}
            <Route path="/compact" element={<CompactDensityExamplePage />} />

            {/* Future Modules (commented - not implemented yet):
            
            Training Module (will implement /runs functionality)
            System/Cross-cutting Module (will implement /settings functionality)
            
            Other future modules:
            
            Module 3: Analytics
            - /analytics
            - /analytics/overview
            - /analytics/metrics
            
            Module 4: Reports
            - /reports
            - /reports/generate
            - /reports/history
            
            Module 5: Engines Management
            - /engines
            - /engines/register
            - /engines/configure
            
            Module 6: Data Sources
            - /data
            - /data/sources
            - /data/connections
            
            Module 7: Models
            - /models
            - /models/registry
            - /models/versions
            
            Module 8: History
            - /history
            - /history/runs
            - /history/audit
            */}
          </Route>
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App
