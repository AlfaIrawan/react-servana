import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Calendar,
  Archive,
  ArrowLeft,
  MoreVertical,
  X,
  RotateCcw,
  Database,
  Brain,
  Server,
  Play,
  Package,
  Rocket,
  Download,
  Clock,
  Activity,
  Image,
  TrendingUp,
  ShoppingCart,
  Code,
  Sparkles,
  BarChart3,
  Zap,
  Cpu,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HardDrive,
  Users,
  Eye,
  AlertCircle,
  Shield,
  Lock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { useProjectStore } from '@/modules/projects'
import { useActiveProjectStore } from '@/stores/active-project-store'
import { useToast } from '@/components/ui/toast'
import { notifyEvent } from '@/lib/api/notificationApi'
import { ProjectContextSidebar, PROJECT_SIDEBAR_STORAGE_KEY } from './ProjectContextSidebar'
import { ProjectSummaryStats } from '@/modules/projects'
import { DatasetListPage } from '@/modules/datasets'
import { BaseModelListPage } from '@/modules/base-models'
import { TrainerListPage } from '@/modules/trainers'
import { ComputeListPage } from '@/modules/compute'
import { WorkflowListPage } from '@/modules/workflows'
import { RunListPage } from '@/modules/runs'
import { ModelRegistryPage } from '@/modules/models'
import { DeploymentsPage } from '@/modules/deployment'
import { FeedbackListPage } from '@/modules/feedback'
import { ProjectGovernanceCoveragePage } from '@/modules/governance'
import { fetchDatasets, type Dataset } from '@/modules/datasets'
import { useTrainerStore } from '@/modules/trainers'
import { useComputeStore } from '@/modules/compute'
import { useRunStore } from '@/modules/runs'
import { useModelStore } from '@/modules/models'
import { useDeploymentStore } from '@/modules/deployment'
import { useFeedbackStore } from '@/modules/feedback'
import { cn } from '@/lib/utils'
import type { Project } from '@/modules/projects'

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

const PROJECT_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  brain: Brain,
  image: Image,
  'trending-up': TrendingUp,
  'shopping-cart': ShoppingCart,
  database: Database,
  code: Code,
  sparkles: Sparkles,
  'bar-chart-3': BarChart3,
  zap: Zap,
  package: Package,
  rocket: Rocket,
  cpu: Cpu,
  'file-text': FileText,
}

const PROJECT_BORDER_COLORS = [
  '#3b82f6', // blue-500
  '#a855f7', // purple-500
  '#10b981', // emerald-500
  '#f97316', // orange-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#6366f1', // indigo-500
  '#14b8a6', // teal-500
  '#f43f5e', // rose-500
  '#f59e0b', // amber-500
  '#84cc16', // lime-500
  '#8b5cf6', // violet-500
] as const

function getProjectBorderColor(project: Project) {
  if (project.borderColor) return project.borderColor
  let hash = 0
  for (let i = 0; i < project.id.length; i += 1) {
    hash = (hash * 31 + project.id.charCodeAt(i)) >>> 0
  }
  return PROJECT_BORDER_COLORS[hash % PROJECT_BORDER_COLORS.length]
}

function getProjectHeaderIcon(project: Project) {
  if (project.iconName && PROJECT_ICON_MAP[project.iconName]) {
    return PROJECT_ICON_MAP[project.iconName]
  }

  const tags = (project.tags ?? []).map((t) => t.toLowerCase())
  const name = project.name.toLowerCase()

  if (tags.some((t) => t.includes('nlp') || t.includes('sentiment') || t.includes('ner') || t.includes('entity'))) {
    return Brain
  }
  if (tags.some((t) => t.includes('vision') || t.includes('image') || t.includes('cv') || t.includes('classification'))) {
    return Image
  }
  if (tags.some((t) => t.includes('forecast') || t.includes('time-series') || t.includes('lstm') || t.includes('trend'))) {
    return TrendingUp
  }
  if (tags.some((t) => t.includes('recommendation') || t.includes('e-commerce') || t.includes('collaborative'))) {
    return ShoppingCart
  }
  if (tags.some((t) => t.includes('data') || t.includes('database'))) {
    return Database
  }
  if (tags.some((t) => t.includes('finance') || t.includes('analytics'))) {
    return BarChart3
  }
  if (name.includes('nlp') || name.includes('sentiment') || name.includes('entity')) {
    return Brain
  }
  if (name.includes('image') || name.includes('vision') || name.includes('classification')) {
    return Image
  }
  if (name.includes('forecast') || name.includes('time') || name.includes('series')) {
    return TrendingUp
  }
  if (name.includes('recommendation')) {
    return ShoppingCart
  }
  if (name.includes('data') || name.includes('database')) {
    return Database
  }
  if (name.includes('finance') || name.includes('analytics')) {
    return BarChart3
  }

  return Brain
}

type ModuleKey = keyof typeof MODULE_ROUTES

export function ProjectWorkspace() {
  const { id: projectId, tab } = useParams<{ id: string; tab?: string }>()
  const navigate = useNavigate()
  const { getProject, archiveProject } = useProjectStore()
  const { setActiveProject } = useActiveProjectStore()
  const { addToast } = useToast()

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const stored = localStorage.getItem(PROJECT_SIDEBAR_STORAGE_KEY)
    return stored ? JSON.parse(stored) : false
  })

  const project = projectId ? getProject(projectId) : undefined

  useEffect(() => {
    localStorage.setItem(PROJECT_SIDEBAR_STORAGE_KEY, JSON.stringify(sidebarCollapsed))
  }, [sidebarCollapsed])

  // Set active project when component mounts
  useEffect(() => {
    if (projectId) {
      setActiveProject(projectId)
    }
  }, [projectId, setActiveProject])

  // Redirect legacy /settings tab to overview
  useEffect(() => {
    if (tab === 'settings' && projectId) {
      navigate(`/projects/${projectId}`, { replace: true })
    }
  }, [tab, projectId, navigate])

  // Determine the current module from URL - if no tab, default to overview
  const currentModule = (tab && Object.values(MODULE_ROUTES).includes(tab as never))
    ? (tab as ModuleKey) 
    : 'overview'

  if (!project) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/projects')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Workspaces
        </Button>
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-muted-foreground">Workspace not found</p>
        </div>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const handleArchive = async () => {
    try {
      await archiveProject(project.id)
      navigate('/projects')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to archive project'
      addToast({ title: 'Error', description: msg, variant: 'error' })
    }
  }

  return (
    <>
      {/* Right-Side Project Context Sidebar */}
      <ProjectContextSidebar
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />

      {/* Main Content Area - margin matches sidebar width (collapsed: 3rem, expanded: 18rem) */}
      <div
        className={cn(
          'flex flex-col flex-1 min-h-0 gap-4 transition-all duration-300',
          'mr-0 md:mr-12',
          sidebarCollapsed ? 'lg:mr-12' : 'lg:mr-72'
        )}
      >
        {/* Project Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/projects')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div
              className="self-stretch w-[10px]"
              style={{ backgroundColor: getProjectBorderColor(project) }}
              aria-hidden="true"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2.5 mb-1.5">
                {(() => {
                  const IconComponent = getProjectHeaderIcon(project)
                  return (
                    <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-4 w-4 text-primary" />
                    </div>
                  )
                })()}
                <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
                <div
                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                    project.status === 'active'
                      ? 'bg-green-500/10 text-green-500'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {project.status === 'active' ? 'Active' : 'Archived'}
                </div>
              </div>
              {project.description && (
                <p className="text-xs text-muted-foreground mb-2">{project.description}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>Created {formatDate(project.createdAt)}</span>
                </div>
              </div>
              {project.tags && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {project.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 text-[10px] rounded-md bg-accent/50 text-accent-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          {project.status === 'active' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleArchive} className="text-destructive">
                  <Archive className="h-4 w-4 mr-2" />
                  Archive Workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Module Content - No Navigation, Just Content */}
        {currentModule === 'overview' && <ProjectOverviewTab project={project} />}
        {currentModule === 'datasets' && <DatasetListPage />}
        {currentModule === 'base-models' && <BaseModelListPage />}
        {currentModule === 'trainers' && <TrainerListPage />}
        {currentModule === 'compute' && <ComputeListPage />}
        {currentModule === 'workflows' && <WorkflowListPage />}
        {currentModule === 'runs' && <RunListPage />}
        {currentModule === 'models' && <ModelRegistryPage />}
        {currentModule === 'deployments' && <DeploymentsPage />}
        {currentModule === 'feedback' && <FeedbackListPage />}
        {currentModule === 'governance' && <ProjectGovernanceCoveragePage />}
      </div>
    </>
  )
}

// Overview Tab Component
function ProjectOverviewTab({ project }: { project: Project }) {
  const { getTrainersByProject } = useTrainerStore()
  const { getComputesByProject } = useComputeStore()
  const { runs } = useRunStore()
  const { getModelsByProject } = useModelStore()
  const { getDeploymentsByProject } = useDeploymentStore()
  const { feedbacks } = useFeedbackStore()
  const [projectDatasets, setProjectDatasets] = useState<Dataset[]>([])

  // Fetch datasets when project changes
  useEffect(() => {
    if (project?.id) {
      fetchDatasets({ project_id: project.id })
        .then(setProjectDatasets)
        .catch((error) => {
          console.error('[ProjectOverviewTab] Failed to fetch datasets:', error)
          setProjectDatasets([])
        })
    } else {
      setProjectDatasets([])
    }
  }, [project?.id])
  const projectTrainers = getTrainersByProject(project.id)
  const projectComputes = getComputesByProject(project.id)
  const projectRuns = runs.filter((r: any) => r.projectId === project.id)
  const projectModels = getModelsByProject(project.id)
  const projectDeployments = getDeploymentsByProject(project.id)
  // Feedback is linked through models - filter by model names in this project
  const projectModelNames = new Set(projectModels.map((m: any) => m.name))
  const projectFeedbacks = feedbacks.filter((f: any) => projectModelNames.has(f.modelName))

  const summaryStats = {
    trainingRuns: projectRuns.length,
    datasets: projectDatasets.length,
    trainers: projectTrainers.length,
    computes: projectComputes.length,
    modelsRegistered: projectModels.length,
    deploymentsActive: projectDeployments.filter((d: any) => d.status === 'active').length,
    feedbackCount: projectFeedbacks.length,
    lastActivity: projectRuns.length > 0 
      ? projectRuns.sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0]?.updatedAt
      : null,
  }

  // Calculate dataset dashboard statistics
  const datasetStats = React.useMemo(() => {
    const total = projectDatasets.length
    const active = projectDatasets.filter(d => d.status === 'active').length
    const healthy = projectDatasets.filter(d => d.status === 'active').length
    const issues = projectDatasets.filter(d => d.status === 'inactive' || d.status === 'archived').length
    const totalSize = projectDatasets.reduce((sum, d) => sum + (d.size || 0), 0)
    const avgSize = total > 0 ? totalSize / total : 0
    
    const lastUpdated = projectDatasets.length > 0 
      ? Math.max(...projectDatasets.map(d => new Date(d.updatedAt || d.createdAt).getTime()))
      : Date.now()
    const hoursAgo = Math.floor((Date.now() - lastUpdated) / (1000 * 60 * 60))
    
    const databaseDatasets = projectDatasets.filter(d => d.type === 'database')
    const fileDatasets = projectDatasets.filter(d => d.type === 'file')
    const objectStorageDatasets = projectDatasets.filter(d => d.type === 'object-storage')
    
    return {
      total,
      active,
      healthy,
      issues,
      totalSize,
      avgSize,
      lastUpdated: hoursAgo,
      healthPercentage: total > 0 ? Math.round((healthy / total) * 100) : 0,
      databaseCount: databaseDatasets.length,
      fileCount: fileDatasets.length,
      objectStorageCount: objectStorageDatasets.length,
    }
  }, [projectDatasets])

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Empty State Guidance */}
      {(summaryStats.modelsRegistered === 0 ||
        summaryStats.trainingRuns === 0 ||
        summaryStats.deploymentsActive === 0) && (
        <div className="px-1">
          <p className="text-sm font-semibold text-foreground">Get Started</p>
          <p className="text-sm text-muted-foreground mt-1">
            Start this workspace by defining your automation playbooks, listing the service catalog items you operate, and preparing change runs or rollout plans. Once those baselines exist, you can use Servana to coordinate requests, change execution, and governance evidence from one place.
          </p>
        </div>
      )}
      <ProjectSettingsSection project={project} datasetStats={datasetStats} formatBytes={formatBytes} projectDatasets={projectDatasets} />
    </div>
  )
}

// Project Settings Section (moved into Overview)
function ProjectSettingsSection({ 
  project, 
  datasetStats, 
  formatBytes, 
  projectDatasets 
}: { 
  project: Project
  datasetStats: any
  formatBytes: (bytes: number) => string
  projectDatasets: Dataset[]
}) {
  const { updateProject, archiveProject, restoreProject, deleteProject } = useProjectStore()
  const { getTrainersByProject } = useTrainerStore()
  const { getComputesByProject } = useComputeStore()
  const { runs: allRuns } = useRunStore()
  const { getModelsByProject } = useModelStore()
  const { getDeploymentsByProject } = useDeploymentStore()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = React.useState(false)
  const [datasets, setDatasets] = useState<Dataset[]>([])

  // Fetch datasets when project changes
  useEffect(() => {
    if (project?.id) {
      fetchDatasets({ project_id: project.id })
        .then(setDatasets)
        .catch((error) => {
          console.error('[ProjectSettingsTab] Failed to fetch datasets:', error)
          setDatasets([])
        })
    } else {
      setDatasets([])
    }
  }, [project?.id])
  const [formData, setFormData] = React.useState({
    name: project.name,
    description: project.description || '',
    iconName: project.iconName || '',
    borderColor: project.borderColor || '',
  })
  const [tags, setTags] = React.useState<string[]>(project.tags || [])
  const [tagInput, setTagInput] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  const availableColors = [
    '#3b82f6', // blue-500
    '#a855f7', // purple-500
    '#10b981', // emerald-500
    '#f97316', // orange-500
    '#ec4899', // pink-500
    '#06b6d4', // cyan-500
    '#6366f1', // indigo-500
    '#14b8a6', // teal-500
    '#f43f5e', // rose-500
    '#f59e0b', // amber-500
    '#84cc16', // lime-500
    '#8b5cf6', // violet-500
  ]

  const availableIcons = [
    { name: 'brain', label: 'Brain', icon: Brain },
    { name: 'image', label: 'Image', icon: Image },
    { name: 'trending-up', label: 'Trending Up', icon: TrendingUp },
    { name: 'shopping-cart', label: 'Shopping Cart', icon: ShoppingCart },
    { name: 'database', label: 'Database', icon: Database },
    { name: 'code', label: 'Code', icon: Code },
    { name: 'sparkles', label: 'Sparkles', icon: Sparkles },
    { name: 'bar-chart-3', label: 'Chart', icon: BarChart3 },
    { name: 'zap', label: 'Zap', icon: Zap },
    { name: 'package', label: 'Package', icon: Package },
    { name: 'rocket', label: 'Rocket', icon: Rocket },
    { name: 'cpu', label: 'CPU', icon: Cpu },
    { name: 'file-text', label: 'Document', icon: FileText },
  ]

  // Get statistics
  // datasets already fetched in useEffect above
  const trainers = getTrainersByProject(project.id)
  const computes = getComputesByProject(project.id)
  const runs = allRuns.filter(r => r.projectId === project.id)
  const models = getModelsByProject(project.id)
  const deployments = getDeploymentsByProject(project.id)

  React.useEffect(() => {
    setFormData({
      name: project.name,
      description: project.description || '',
      iconName: project.iconName || '',
      borderColor: project.borderColor || '',
    })
    setTags(project.tags || [])
  }, [project])

  const handleAddTag = (value: string) => {
    const newTag = value.trim().toLowerCase()
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag])
    }
    setTagInput('')
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag(tagInput)
    } else if (e.key === ',' || e.key === ' ') {
      e.preventDefault()
      handleAddTag(tagInput)
    } else if (e.key === 'Backspace' && tagInput === '' && tags.length > 0) {
      setTags(tags.slice(0, -1))
    }
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      addToast({ title: 'Error', description: 'Project name is required', variant: 'error' })
      return
    }
    setSaving(true)
    try {
      await updateProject(project.id, {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        tags: tags,
        iconName: formData.iconName || undefined,
        borderColor: formData.borderColor || undefined,
      })
      addToast({ title: 'Berhasil', description: 'Project berhasil diupdate', variant: 'success' })
      notifyEvent({ type_code: 'project', title: 'Project diupdate', body: 'Project berhasil diupdate.' })
      setIsEditing(false)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update project'
      addToast({ title: 'Error', description: msg, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleArchive = async () => {
    if (!window.confirm(`Archive project "${project.name}"?`)) return
    try {
      await archiveProject(project.id)
      addToast({ title: 'Berhasil', description: 'Project berhasil diarchive', variant: 'success' })
      notifyEvent({ type_code: 'project', title: 'Project diarchive', body: `"${project.name}" berhasil diarchive.` })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to archive project'
      addToast({ title: 'Error', description: msg, variant: 'error' })
    }
  }

  const handleRestore = async () => {
    if (!window.confirm(`Restore project "${project.name}" ke status aktif?`)) return
    try {
      await restoreProject(project.id)
      addToast({ title: 'Berhasil', description: 'Project berhasil direstore ke status aktif', variant: 'success' })
      notifyEvent({ type_code: 'project', title: 'Project direstore', body: `"${project.name}" dikembalikan ke status aktif.` })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to restore project'
      addToast({ title: 'Error', description: msg, variant: 'error' })
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Hapus project "${project.name}"? Tindakan ini tidak dapat dibatalkan.`)) return
    try {
      await deleteProject(project.id)
      addToast({ title: 'Berhasil', description: 'Project berhasil dihapus', variant: 'success' })
      notifyEvent({ type_code: 'project', title: 'Project dihapus', body: `"${project.name}" telah dihapus.` })
      navigate('/projects')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete project'
      addToast({ title: 'Error', description: msg, variant: 'error' })
    }
  }

  return (
    <div className="space-y-6">
      {/* Project Statistics (single-row cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-blue-500/15 flex items-center justify-center">
              <Database className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{datasets.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Datasets</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-purple-500/15 flex items-center justify-center">
              <Brain className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{trainers.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Trainers</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-orange-500/30 bg-orange-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-orange-500/15 flex items-center justify-center">
              <Server className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{computes.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Compute</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-green-500/30 bg-green-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-green-500/15 flex items-center justify-center">
              <Play className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{runs.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Training Runs</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-indigo-500/15 flex items-center justify-center">
              <Package className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{models.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Models</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-pink-500/30 bg-pink-500/5 p-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-pink-500/15 flex items-center justify-center">
              <Rocket className="w-4 h-4 text-pink-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground leading-none">{deployments.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Deployments</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dataset Dashboard */}
      {projectDatasets.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Dataset Dashboard</h2>
          
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Datasets */}
            <div className="glass-card rounded-xl p-4 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Datasets</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{datasetStats.total}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {datasetStats.active} active
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Database className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Health Status */}
            <div className={cn(
              "glass-card rounded-xl p-4 border-l-4",
              datasetStats.healthPercentage >= 80 ? "border-green-500" : 
              datasetStats.healthPercentage >= 50 ? "border-amber-500" : "border-red-500"
            )}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Health Status</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{datasetStats.healthPercentage}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {datasetStats.healthy} healthy, {datasetStats.issues} issues
                  </p>
                </div>
                <div className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center",
                  datasetStats.healthPercentage >= 80 ? "bg-green-500/10" : 
                  datasetStats.healthPercentage >= 50 ? "bg-amber-500/10" : "bg-red-500/10"
                )}>
                  {datasetStats.healthPercentage >= 80 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  ) : datasetStats.healthPercentage >= 50 ? (
                    <AlertTriangle className="w-6 h-6 text-amber-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                </div>
              </div>
            </div>

            {/* Storage Usage */}
            <div className="glass-card rounded-xl p-4 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Storage</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {formatBytes(datasetStats.totalSize)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Avg: {formatBytes(datasetStats.avgSize)}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <HardDrive className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Last Updated */}
            <div className="glass-card rounded-xl p-4 border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Last Updated</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {datasetStats.lastUpdated}h
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {datasetStats.lastUpdated < 24 ? 'Recent' : 'Needs attention'}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Metrics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Data Quality Overview */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h3 className="text-sm font-semibold text-foreground">Data Quality</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Completeness</span>
                  <span className="text-sm font-medium text-foreground">95%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '95%' }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Accuracy</span>
                  <span className="text-sm font-medium text-foreground">92%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '92%' }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Consistency</span>
                  <span className="text-sm font-medium text-foreground">88%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '88%' }} />
                </div>
              </div>
            </div>

            {/* Dataset Distribution */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-semibold text-foreground">Distribution by Type</h3>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-xs text-muted-foreground">Relational DB</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">{datasetStats.databaseCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-xs text-muted-foreground">File System</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">{datasetStats.fileCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-purple-500" />
                    <span className="text-xs text-muted-foreground">Object Storage</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">{datasetStats.objectStorageCount}</span>
                </div>
              </div>
            </div>

            {/* Usage & Access */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-semibold text-foreground">Usage & Access</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Total Queries</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">12.4K</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Active Users</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">8</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Avg Response</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">145ms</span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Insights Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Data Freshness */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-yellow-600" />
                <h3 className="text-sm font-semibold text-foreground">Data Freshness</h3>
              </div>
              <div className="space-y-2">
                {projectDatasets.slice(0, 3).map((dataset) => {
                  const hoursAgo = Math.floor(
                    (Date.now() - new Date(dataset.updatedAt || dataset.createdAt).getTime()) / (1000 * 60 * 60)
                  )
                  return (
                    <div key={dataset.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-foreground truncate max-w-[180px]">
                          {dataset.name}
                        </span>
                      </div>
                      <span className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded",
                        hoursAgo < 24 ? "bg-green-500/10 text-green-600" :
                        hoursAgo < 72 ? "bg-amber-500/10 text-amber-600" :
                        "bg-red-500/10 text-red-600"
                      )}>
                        {hoursAgo < 1 ? 'Just now' : `${hoursAgo}h ago`}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Security & Compliance */}
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-semibold text-foreground">Security & Compliance</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Encrypted Datasets</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {datasetStats.total}/{datasetStats.total}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Compliance Issues</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Access Controls</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
          <Button variant="ghost" size="sm" className="text-xs">
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {runs.length > 0 ? (
            runs.slice(0, 5).map((run: any, index: number) => (
              <div key={run.id || index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors">
                <div className={`p-2 rounded-md ${
                  run.status === 'completed' ? 'bg-green-500/10' :
                  run.status === 'running' ? 'bg-blue-500/10' :
                  run.status === 'failed' ? 'bg-red-500/10' :
                  'bg-muted'
                }`}>
                  <Activity className={`w-4 h-4 ${
                    run.status === 'completed' ? 'text-green-500' :
                    run.status === 'running' ? 'text-blue-500' :
                    run.status === 'failed' ? 'text-red-500' :
                    'text-muted-foreground'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    Run: {run.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Status: {run.status} • {new Date(run.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Belum ada aktivitas</p>
              <p className="text-xs">Aktivitas akan muncul setelah Anda membuat run</p>
            </div>
          )}
        </div>
      </div>

      {/* Export & Backup */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Export & Backup</h2>
        <div className="flex flex-wrap gap-3">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const data = {
                project: {
                  id: project.id,
                  name: project.name,
                  description: project.description,
                  tags: project.tags,
                  status: project.status,
                  createdAt: project.createdAt,
                  updatedAt: project.updatedAt,
                },
                statistics: {
                  datasets: datasets.length,
                  trainers: trainers.length,
                  computes: computes.length,
                  runs: runs.length,
                  models: models.length,
                  deployments: deployments.length,
                },
                exportedAt: new Date().toISOString(),
              }
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `${project.name.toLowerCase().replace(/\s+/g, '-')}-config.json`
              a.click()
              URL.revokeObjectURL(url)
              addToast({ title: 'Exported', description: 'Project configuration exported successfully', variant: 'success' })
              notifyEvent({ type_code: 'project', title: 'Export Configuration', body: 'Konfigurasi project berhasil di-export.' })
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Export Configuration
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Export project configuration untuk backup atau migrasi ke environment lain.
        </p>
      </div>

      {/* Danger Zone */}
      <div className="glass-card rounded-2xl p-6 border-destructive/30">
        <h2 className="text-lg font-semibold text-destructive mb-4">Danger Zone</h2>
        <div className="space-y-4">
          {project.status === 'active' ? (
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <h3 className="text-sm font-medium text-foreground">Archive Project</h3>
                <p className="text-xs text-muted-foreground">
                  Project yang diarchive tidak bisa digunakan untuk training baru
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleArchive}>
                <Archive className="w-4 h-4 mr-2" />
                Archive
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 border border-primary/30 rounded-lg bg-primary/5">
              <div>
                <h3 className="text-sm font-medium text-foreground">Restore Project</h3>
                <p className="text-xs text-muted-foreground">
                  Kembalikan project ke status aktif agar bisa digunakan kembali
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleRestore} className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                <RotateCcw className="w-4 h-4 mr-2" />
                Restore
              </Button>
            </div>
          )}
          
          <div className="flex items-center justify-between p-4 border border-destructive/30 rounded-lg bg-destructive/5">
            <div>
              <h3 className="text-sm font-medium text-destructive">Delete Project</h3>
              <p className="text-xs text-muted-foreground">
                Hapus project secara permanen. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              Delete Project
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
