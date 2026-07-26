import { Database, FolderOpen, MoreVertical, Edit, Trash2, Calendar, FileText, Cloud } from 'lucide-react'
import type { Dataset } from '@/modules/datasets'
import { cn } from '@/lib/utils'
import { DatasetBrandIconSvg, getDatasetBrandIcon } from '@/modules/datasets/utils/datasetBrandIcon'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/modules/projects'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import type { LucideIcon } from 'lucide-react'

interface DatasetCardProps {
  dataset: Dataset
  onEdit?: (dataset: Dataset) => void
  onDelete?: (dataset: Dataset) => void
  /** 'card' = default grid card (Project-style), 'list' = compact row for list view */
  variant?: 'card' | 'list'
  isSelected?: boolean
  onSelect?: (datasetId: string, selected: boolean, shiftKey?: boolean) => void
  onDoubleClick?: () => void
}

const borderColorValues = [
  '#3b82f6',
  '#a855f7',
  '#10b981',
  '#f97316',
  '#ec4899',
  '#06b6d4',
  '#6366f1',
  '#14b8a6',
  '#f43f5e',
  '#f59e0b',
  '#84cc16',
  '#8b5cf6',
] as const

function getColorIndex(key: string) {
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return hash
}

function getDatasetBorderColor(datasetId: string): string {
  const idx = getColorIndex(datasetId) % borderColorValues.length
  return borderColorValues[idx]!
}

function formatDate(dateString: string) {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateString
  }
}

function getTypeIcon(type: Dataset['type']): LucideIcon {
  if (type === 'file') return FileText
  if (type === 'object-storage') return Cloud
  return Database
}

function getTypeLabel(type: Dataset['type']) {
  const typeLabels: Record<string, string> = {
    database: 'Relational Database',
    file: 'File',
    'object-storage': 'Object Storage',
  }
  return typeLabels[type] || type || 'Unknown'
}

function statusLabel(status: Dataset['status']) {
  if (status === 'active') return 'Active'
  if (status === 'archived') return 'Archived'
  return 'Inactive'
}

export function DatasetCard({
  dataset,
  onEdit,
  onDelete,
  variant = 'card',
  isSelected = false,
  onSelect,
  onDoubleClick,
}: DatasetCardProps) {
  const navigate = useNavigate()
  const { getProject } = useProjectStore()

  if (!dataset || !dataset.id || !dataset.name) {
    return null
  }

  const project = dataset.projectId ? getProject(dataset.projectId) : null
  const projectName = project?.name
  const cardBorderColor = getDatasetBorderColor(dataset.id)
  const TypeIcon = getTypeIcon(dataset.type)
  const brandIcon = getDatasetBrandIcon(dataset)

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onEdit?.(dataset)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onDelete?.(dataset)
  }

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[role="menuitem"]')) return
    if (onSelect) onSelect(dataset.id, !isSelected, e.shiftKey)
    else navigate(`/projects/${dataset.projectId}/datasets/${dataset.id}`)
  }

  const handleCardDoubleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[role="menuitem"]')) return
    if (onDoubleClick) onDoubleClick()
    else navigate(`/projects/${dataset.projectId}/datasets/${dataset.id}`)
  }

  const tagPills: string[] = [getTypeLabel(dataset.type)]
  if (dataset.schema?.labelInfo?.classes?.length) {
    tagPills.push(...dataset.schema.labelInfo.classes.slice(0, 3))
  }

  if (variant === 'list') {
    return (
      <div
        className={cn(
          'glass-card rounded-xl px-4 py-3 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer'
        )}
        onClick={handleCardClick}
      >
        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0 flex items-center justify-center">
          {brandIcon ? (
            <DatasetBrandIconSvg icon={brandIcon} size={16} className="shrink-0" />
          ) : (
            <TypeIcon className="w-4 h-4 text-primary" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">{dataset.name}</h3>
          <div className="flex items-center gap-2 flex-wrap text-sm text-muted-foreground">
            <span>{getTypeLabel(dataset.type)}</span>
            {projectName && (
              <>
                <span aria-hidden>·</span>
                <span className="truncate">{projectName}</span>
              </>
            )}
          </div>
        </div>
        <span
          className={cn(
            'text-xs px-2 py-0.5 rounded-md shrink-0',
            dataset.status === 'active'
              ? 'bg-green-500/10 text-green-500'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {statusLabel(dataset.status)}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
  }

  return (
    <div
      data-dataset-card
      className={cn(
        'glass-card rounded-xl p-4 transition-all cursor-pointer relative flex flex-col select-none outline-none focus:outline-none',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2',
        dataset.status === 'archived' && 'opacity-60',
        !isSelected && 'hover:shadow-lg',
        isSelected && 'bg-primary/10'
      )}
      style={{
        borderBottom: `4px solid ${cardBorderColor}`,
        ...(isSelected && {
          border: '2px solid hsl(var(--primary))',
          borderBottom: '2px solid hsl(var(--primary))',
          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.35), 0 20px 40px rgba(0, 0, 0, 0.15)',
        }),
      }}
      onClick={handleCardClick}
      onDoubleClick={handleCardDoubleClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <div className="p-1.5 rounded-lg bg-muted/60 dark:bg-muted/40 flex-shrink-0 flex items-center justify-center">
            {brandIcon ? (
              <DatasetBrandIconSvg icon={brandIcon} size={18} className="shrink-0" />
            ) : (
              <TypeIcon className="w-4 h-4 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-foreground mb-1 truncate">{dataset.name}</h3>
            {dataset.description ? (
              <p className="text-xs text-muted-foreground line-clamp-2 mb-1.5">{dataset.description}</p>
            ) : null}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0 -mt-1" onClick={(e) => e.stopPropagation()}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {projectName && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground pb-1.5">
          <FolderOpen className="w-3 h-3 shrink-0" />
          <span className="truncate">{projectName}</span>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground mt-3 pt-0.5">
        <div className="flex items-center gap-1 min-w-0">
          <Calendar className="w-3 h-3 shrink-0" />
          <span className="truncate">{formatDate(dataset.updatedAt || dataset.createdAt)}</span>
        </div>
        <div
          className={cn(
            'px-1.5 py-0.5 rounded-md text-xs font-medium shrink-0 ml-2',
            dataset.status === 'active'
              ? 'bg-green-500/10 text-green-500'
              : dataset.status === 'archived'
                ? 'bg-muted text-muted-foreground'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
          )}
        >
          {statusLabel(dataset.status)}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {tagPills.slice(0, 4).map((tag, index) => (
          <span key={`${tag}-${index}`} className="px-1.5 py-0.5 text-xs rounded-md bg-accent/50 text-accent-foreground">
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}
