import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Activity,
  Package,
  Rocket,
  MessageSquare,
  Shield,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  X,
  User,
  Users,
  Database,
  Brain,
  Server,
  Workflow,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useProjectStore } from '@/modules/projects'
import { fetchDatasets, type Dataset } from '@/modules/datasets'
import { fetchBaseModels } from '@/lib/api/baseModelApi'
import { useTrainerStore } from '@/modules/trainers'
import { useComputeStore } from '@/modules/compute'
import { useRunStore } from '@/modules/runs'
import { useModelStore } from '@/modules/models'
import { useDeploymentStore } from '@/modules/deployment'
import { useFeedbackStore } from '@/modules/feedback'

const MODULE_ROUTES = {
  overview: 'overview',
  datasets: 'datasets',
  'base-models': 'base-models',
  trainers: 'trainers',
  compute: 'compute',
  workflows: 'workflows',
  runs: 'runs',
  models: 'models',
  deployments: 'deployments',
  feedback: 'feedback',
  governance: 'governance',
} as const

type ModuleKey = keyof typeof MODULE_ROUTES

interface ModuleItem {
  key: ModuleKey
  label: string
  icon: React.ComponentType<{ className?: string }>
  route: string
}

const MODULES: ModuleItem[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, route: MODULE_ROUTES.overview },
  { key: 'workflows', label: 'Automation', icon: Workflow, route: MODULE_ROUTES.workflows },
  { key: 'runs', label: 'Change Runs', icon: Activity, route: MODULE_ROUTES.runs },
  { key: 'models', label: 'Service Catalog', icon: Package, route: MODULE_ROUTES.models },
  { key: 'deployments', label: 'Rollouts', icon: Rocket, route: MODULE_ROUTES.deployments },
  { key: 'feedback', label: 'Requests', icon: MessageSquare, route: MODULE_ROUTES.feedback },
  { key: 'governance', label: 'Governance', icon: Shield, route: MODULE_ROUTES.governance },
]

export const PROJECT_SIDEBAR_STORAGE_KEY = 'project-context-sidebar-collapsed'

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const avatarColors = [
  { bg: 'bg-blue-500/15', text: 'text-blue-600' },
  { bg: 'bg-purple-500/15', text: 'text-purple-600' },
  { bg: 'bg-emerald-500/15', text: 'text-emerald-600' },
  { bg: 'bg-orange-500/15', text: 'text-orange-600' },
  { bg: 'bg-pink-500/15', text: 'text-pink-600' },
  { bg: 'bg-cyan-500/15', text: 'text-cyan-600' },
  { bg: 'bg-indigo-500/15', text: 'text-indigo-600' },
  { bg: 'bg-teal-500/15', text: 'text-teal-600' },
] as const

const getAvatarColor = (key: string) => {
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return avatarColors[hash % avatarColors.length]
}

interface ProjectContextSidebarProps {
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

export function ProjectContextSidebar({ collapsed: controlledCollapsed, onCollapsedChange }: ProjectContextSidebarProps = {}) {
  const { id: projectId, tab } = useParams<{ id: string; tab?: string }>()
  const navigate = useNavigate()
  const { getProject } = useProjectStore()
  const { getTrainersByProject } = useTrainerStore()
  const { getComputesByProject } = useComputeStore()
  const { runs } = useRunStore()
  const { getModelsByProject } = useModelStore()
  const { getDeploymentsByProject } = useDeploymentStore()
  const { feedbacks } = useFeedbackStore()

  const [internalCollapsed, setInternalCollapsed] = useState(() => {
    const stored = localStorage.getItem(PROJECT_SIDEBAR_STORAGE_KEY)
    return stored ? JSON.parse(stored) : false
  })

  const isControlled = controlledCollapsed !== undefined
  const collapsed = isControlled ? controlledCollapsed : internalCollapsed
  const setCollapsed = (value: boolean) => {
    if (isControlled) {
      onCollapsedChange?.(value)
    } else {
      setInternalCollapsed(value)
    }
  }
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [projectDatasets, setProjectDatasets] = useState<Dataset[]>([])
  const [baseModelsCount, setBaseModelsCount] = useState(0)

  const project = projectId ? getProject(projectId) : undefined

  // Fetch datasets when project changes
  useEffect(() => {
    if (project?.id) {
      fetchDatasets({ project_id: project.id })
        .then(setProjectDatasets)
        .catch((error) => {
          console.error('[ProjectContextSidebar] Failed to fetch datasets:', error)
          setProjectDatasets([])
        })
    } else {
      setProjectDatasets([])
    }
  }, [project?.id])

  // Fetch base models count when project changes
  useEffect(() => {
    if (project?.id) {
      fetchBaseModels({ project_id: project.id, page: 1, page_size: 1 })
        .then((res) => setBaseModelsCount(res.total))
        .catch(() => setBaseModelsCount(0))
    } else {
      setBaseModelsCount(0)
    }
  }, [project?.id])

  // Persist collapse state when not controlled
  useEffect(() => {
    if (!isControlled) {
      localStorage.setItem(PROJECT_SIDEBAR_STORAGE_KEY, JSON.stringify(collapsed))
    }
  }, [collapsed, isControlled])

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [tab])

  // Detect tablet size (md to lg breakpoint)
  useEffect(() => {
    const checkTablet = () => {
      const width = window.innerWidth
      setIsTablet(width >= 768 && width < 1024)
    }
    checkTablet()
    window.addEventListener('resize', checkTablet)
    return () => window.removeEventListener('resize', checkTablet)
  }, [])

  // On tablet, always show icon-only (effectively "collapsed")
  const isIconOnly = collapsed || isTablet

  if (!project) return null

  // Determine current module from URL
  const currentModule = (tab && Object.values(MODULE_ROUTES).includes(tab as any))
    ? (tab as ModuleKey)
    : 'overview'

  // Get counts for each module (projectDatasets already fetched in useEffect)
  const projectTrainers = getTrainersByProject(project.id)
  const projectComputes = getComputesByProject(project.id)
  const projectRuns = runs.filter((r: any) => r.projectId === project.id)
  const projectModels = getModelsByProject(project.id)
  const projectDeployments = getDeploymentsByProject(project.id)
  const projectModelNames = new Set(projectModels.map((m: any) => m.name))
  const projectFeedbacks = feedbacks.filter((f: any) => projectModelNames.has(f.modelName))

  const moduleCounts = {
    datasets: projectDatasets.length,
    'base-models': baseModelsCount,
    trainers: projectTrainers.length,
    compute: projectComputes.length,
    runs: projectRuns.length,
    models: projectModels.length,
    deployments: projectDeployments.length,
    feedback: projectFeedbacks.length,
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleModuleClick = (module: ModuleItem) => {
    if (!projectId) return
    if (module.route === MODULE_ROUTES.overview) {
      navigate(`/projects/${projectId}`)
    } else {
      navigate(`/projects/${projectId}/${module.route}`)
    }
  }

  const handleAction = (action: string) => {
    if (!projectId) return
    switch (action) {
      case 'create-run':
        // Navigate to runs page with create action
        navigate(`/projects/${projectId}/runs`)
        break
      case 'deploy-model':
        navigate(`/projects/${projectId}/deployments`)
        break
      case 'review-feedback':
        navigate(`/projects/${projectId}/feedback`)
        break
    }
  }

  // Contextual actions based on active module
  const getContextualActions = (): Array<{ label: string; action: string; icon: React.ComponentType<{ className?: string }> }> => {
    switch (currentModule) {
      case 'runs':
        return [{ label: 'Open Change Queue', action: 'create-run', icon: Plus }]
      case 'deployments':
        return [{ label: 'Open Rollouts', action: 'deploy-model', icon: Rocket }]
      case 'feedback':
        return [{ label: 'Review Pending', action: 'review-feedback', icon: MessageSquare }]
      default:
        return []
    }
  }

  const contextualActions = getContextualActions()

  // Mobile drawer overlay
  const MobileOverlay = mobileOpen && (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
      onClick={() => setMobileOpen(false)}
    />
  )

  return (
    <>
      {/* Mobile Trigger Button */}
      {!mobileOpen && (
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden fixed bottom-4 right-4 z-40 shadow-lg bg-background"
          onClick={() => setMobileOpen(true)}
        >
          <Package className="w-4 h-4" />
        </Button>
      )}
      {MobileOverlay}
      <aside
        className={cn(
          'fixed right-0 top-12 h-[calc(100vh-3rem)] glass-sidebar border-l border-border/20 transition-all duration-300 z-50',
          // Mobile: drawer that slides in from right (only when mobileOpen)
          mobileOpen ? 'block w-72 translate-x-0 lg:hidden' : 'hidden translate-x-full lg:translate-x-0',
          // Tablet (md): always shown, icon-only
          'md:block md:w-12',
          // Desktop (lg+): always shown, can collapse
          'lg:block',
          collapsed ? 'lg:w-12' : 'lg:w-72'
        )}
      >
      <div className="flex flex-col h-full">
        {/* Collapse Toggle - Desktop only (lg+) */}
        <div className="hidden lg:flex items-center justify-between p-2 border-b border-border/20">
          {!collapsed && (
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2">
              Workspace Modules
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </Button>
        </div>
        {/* Mobile Close Button */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-border/20">
          <h2 className="text-lg font-semibold text-foreground">Workspace Navigation</h2>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Section B: Project Modules */}
          <div className="p-2">
            {isIconOnly ? (
              <div className="space-y-1">
                {MODULES.map((module) => {
                  const Icon = module.icon
                  const isActive = currentModule === module.key
                  return (
                    <Tooltip key={module.key} content={module.label} side="right">
                      <button
                        onClick={() => handleModuleClick(module)}
                        className={cn(
                          'w-full p-2 rounded-lg transition-colors flex items-center justify-center',
                          isActive
                            ? 'bg-primary/20 text-primary'
                            : 'text-muted-foreground hover:bg-accent/30 hover:text-accent-foreground'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )
                })}
              </div>
            ) : (
              <>
                <nav className="space-y-1">
                  {MODULES.map((module) => {
                    const Icon = module.icon
                    const isActive = currentModule === module.key
                    const count = moduleCounts[module.key as keyof typeof moduleCounts] || 0
                    const showCount = count > 0 && ['datasets', 'base-models', 'trainers', 'compute', 'runs', 'models', 'deployments', 'feedback'].includes(module.key)

                    return (
                      <button
                        key={module.key}
                        onClick={() => handleModuleClick(module)}
                        className={cn(
                          'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all',
                          'hover:bg-accent/30 hover:text-accent-foreground',
                          isActive
                            ? 'bg-primary/20 text-primary shadow-sm'
                            : 'text-muted-foreground'
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')} />
                          <span>{module.label}</span>
                        </div>
                        {showCount && (
                          <span className="text-xs text-muted-foreground font-normal">
                            {count}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </nav>
              </>
            )}
          </div>

          {/* Section C: Contextual Actions */}
          {!collapsed && contextualActions.length > 0 && (
            <div className="p-2 border-t border-border/20 mt-2">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2 mb-2">
                Actions
              </div>
              <div className="space-y-1">
                {contextualActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Button
                      key={action.action}
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-xs"
                      onClick={() => handleAction(action.action)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-2" />
                      {action.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Section D: Project Metadata */}
          {!collapsed && (
            <div className="p-4 border-t border-border/20 mt-auto">
              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Workspace
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Package className="w-3.5 h-3.5" />
                      <div className="min-w-0">
                        <span className="block">Workspace ID</span>
                        <Tooltip content={project.id} side="left">
                          <span className="block font-mono text-[10px] text-foreground truncate cursor-default">
                            {project.id}
                          </span>
                        </Tooltip>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-3.5 h-3.5" />
                      <div>
                        <span className="block">Owner</span>
                        <span className="block text-foreground">{project.ownerName ?? 'Admin User'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-3.5 h-3.5" />
                      <div>
                        <span className="block">Members</span>
                        {project.members && project.members.length > 0 ? (
                          <div className="text-foreground">
                            <span className="block">
                              {project.members.length} member{project.members.length > 1 ? 's' : ''}
                            </span>
                            <div className="mt-2 space-y-1.5">
                              {project.members.map((m) => {
                                const colors = getAvatarColor(m.userId || m.displayName)
                                return (
                                  <div key={m.userId} className="flex items-center gap-2">
                                    <Tooltip content={m.displayName} side="right">
                                      <span
                                        className={`h-6 w-6 rounded-full ${colors.bg} ${colors.text} text-[10px] font-semibold flex items-center justify-center cursor-default`}
                                      >
                                        {getInitials(m.displayName)}
                                      </span>
                                    </Tooltip>
                                    <span className="text-[11px] text-foreground">{m.displayName}</span>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        ) : (
                          <span className="block text-foreground">No members</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-border/20">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Timeline
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Created {formatDate(project.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Updated {formatDate(project.updatedAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-border/20">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Compliance
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <span>Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  )
}
