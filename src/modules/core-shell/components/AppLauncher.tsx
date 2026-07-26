import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderOpen,
  Package,
  MessageSquare,
  Shield,
  Briefcase,
  Settings,
  Grid3x3,
  Search,
  BookOpen,
  Database,
  Sparkles,
  Rocket,
  Play,
  Star,
  Code,
  BookMarked,
  Inbox,
  Cog
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

interface AppLauncherItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  description: string
  path: string
}

// Left column items
const leftColumnItems: AppLauncherItem[] = [
  {
    icon: Grid3x3,
    label: 'Workspaces',
    description: 'Access content shared with your team',
    path: '/workspaces'
  },
  {
    icon: FolderOpen,
    label: 'Projects',
    description: 'Browse projects across your instance',
    path: '/projects'
  },
  {
    icon: Package,
    label: 'Dataiku Applications',
    description: 'Browse prepackaged projects',
    path: '/applications'
  },
  {
    icon: Shield,
    label: 'Data Quality',
    description: 'Monitor data quality across your projects',
    path: '/data-quality'
  },
  {
    icon: Database,
    label: 'Data Catalog',
    description: 'Discover data to use in your projects',
    path: '/data-catalog'
  },
  {
    icon: Sparkles,
    label: 'Feature Store',
    description: 'Search feature groups across projects',
    path: '/feature-store'
  },
  {
    icon: Search,
    label: 'Search DSS Items',
    description: 'Search across projects and data sources',
    path: '/search'
  },
  {
    icon: BookOpen,
    label: 'Wikis',
    description: 'Share knowledge with your team',
    path: '/wikis'
  },
]

// Right column items
const rightColumnItems: AppLauncherItem[] = [
  {
    icon: Rocket,
    label: 'Local Deployer',
    description: 'Deploy and monitor models & projects',
    path: '/deployer'
  },
  {
    icon: Play,
    label: 'Automation Monitoring',
    description: 'Monitor all scheduled scenarios',
    path: '/automation'
  },
  {
    icon: Star,
    label: 'Plugins',
    description: 'Install or craft extensions',
    path: '/plugins'
  },
  {
    icon: Code,
    label: 'Global Shared Code',
    description: 'Write custom code & add resources',
    path: '/shared-code'
  },
  {
    icon: BookMarked,
    label: 'Meanings',
    description: 'Define custom meanings',
    path: '/meanings'
  },
  {
    icon: Inbox,
    label: 'Inbox',
    description: 'Read discussions and manage requests',
    path: '/inbox'
  },
  {
    icon: Cog,
    label: 'Administration',
    description: 'Configure instance settings',
    path: '/administration'
  },
]

// Map existing navigation items to app launcher format
const existingNavItems: AppLauncherItem[] = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    description: 'Executive overview and insights',
    path: '/'
  },
  {
    icon: FolderOpen,
    label: 'Projects',
    description: 'Browse projects across your instance',
    path: '/projects'
  },
  {
    icon: Package,
    label: 'Models',
    description: 'Global Registry - read-only',
    path: '/models'
  },
  {
    icon: MessageSquare,
    label: 'Feedback',
    description: 'Global Inbox - read-only',
    path: '/feedback'
  },
  {
    icon: Shield,
    label: 'Governance',
    description: 'Enterprise governance - read-only',
    path: '/governance'
  },
  {
    icon: Briefcase,
    label: 'Portfolio',
    description: 'Executive & value management',
    path: '/portfolio'
  },
  {
    icon: Settings,
    label: 'Settings',
    description: 'Platform-level settings only',
    path: '/settings'
  },
]

export function AppLauncher() {
  const navigate = useNavigate()
  const location = useLocation()

  const handleItemClick = (path: string) => {
    navigate(path)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="topbar-action-btn hover:bg-gray-100/80 rounded-lg transition-all duration-200"
          aria-label="Open app launcher"
        >
          <Grid3x3 className="h-4 w-4 text-gray-700 topbar-action-icon" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={cn(
          'w-[640px] p-0 !glass-card app-launcher-content',
          '!border border-gray-200/80 !shadow-2xl rounded-xl',
          'mt-2 right-0 overflow-hidden',
          '!backdrop-blur-xl !bg-white'
        )}
        style={{
          backgroundColor: 'rgba(255,255,255,0.98)',
          color: '#0f172a',
          backdropFilter: 'none',
        }}
      >
        <div className="grid grid-cols-2 gap-0">
          {/* Left Column */}
          <div className="flex flex-col border-r border-gray-200/60">
            {existingNavItems.slice(0, 4).map((item, index) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path || 
                (item.path === '/projects' && location.pathname.startsWith('/projects') && !location.pathname.match(/^\/projects\/[^/]+\//))
              
              return (
                <button
                  key={index}
                  onClick={() => handleItemClick(item.path)}
                  className={cn(
                    'flex items-start gap-4 p-5 transition-all duration-200',
                    'text-left group relative',
                    'border-b border-gray-100 last:border-b-0',
                    'hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent',
                    isActive && 'bg-gradient-to-r from-blue-50 to-transparent'
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full" />
                  )}
                  
                  <div className={cn(
                    'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center',
                    'transition-all duration-200',
                    'bg-gradient-to-br from-gray-100 to-gray-50',
                    'border border-gray-200/60',
                    'group-hover:from-blue-50 group-hover:to-blue-100/50',
                    'group-hover:border-blue-200/60',
                    'group-hover:scale-105',
                    isActive && 'from-blue-100 to-blue-50 border-blue-200'
                  )}>
                    <Icon className={cn(
                      'h-5 w-5 transition-colors duration-200 text-slate-700',
                      'group-hover:text-blue-600',
                      isActive && 'text-blue-600'
                    )} />
                  </div>
                  
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className={cn(
                      'font-semibold text-sm mb-1 text-slate-900',
                      'group-hover:text-blue-700 transition-colors duration-200',
                      isActive && 'text-blue-700'
                    )}>
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Column */}
          <div className="flex flex-col">
            {existingNavItems.slice(4).map((item, index) => {
              const Icon = item.icon
              const isActive = 
                (item.path === '/governance' && location.pathname.startsWith('/governance') && !location.pathname.startsWith('/projects/')) ||
                (item.path === '/portfolio' && location.pathname.startsWith('/portfolio')) ||
                (item.path === '/settings' && location.pathname === '/settings')
              
              return (
                <button
                  key={index}
                  onClick={() => handleItemClick(item.path)}
                  className={cn(
                    'flex items-start gap-4 p-5 transition-all duration-200',
                    'text-left group relative',
                    'border-b border-gray-100 last:border-b-0',
                    'hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent',
                    isActive && 'bg-gradient-to-r from-blue-50 to-transparent'
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full" />
                  )}
                  
                  <div className={cn(
                    'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center',
                    'transition-all duration-200',
                    'bg-gradient-to-br from-gray-100 to-gray-50',
                    'border border-gray-200/60',
                    'group-hover:from-blue-50 group-hover:to-blue-100/50',
                    'group-hover:border-blue-200/60',
                    'group-hover:scale-105',
                    isActive && 'from-blue-100 to-blue-50 border-blue-200'
                  )}>
                    <Icon className={cn(
                      'h-5 w-5 transition-colors duration-200 text-slate-700',
                      'group-hover:text-blue-600',
                      isActive && 'text-blue-600'
                    )} />
                  </div>
                  
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className={cn(
                      'font-semibold text-sm mb-1 text-slate-900',
                      'group-hover:text-blue-700 transition-colors duration-200',
                      isActive && 'text-blue-700'
                    )}>
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
