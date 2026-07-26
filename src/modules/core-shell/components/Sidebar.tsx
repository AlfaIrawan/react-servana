import { 
  LayoutDashboard, 
  Settings, 
  FolderOpen,
  ChevronLeft, 
  ChevronRight,
  Zap,
  Shield,
  Briefcase,
  Package,
  MessageSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLocation, useNavigate } from 'react-router-dom'

interface NavItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  path: string
}

// HYBRID INFORMATION ARCHITECTURE
// Sidebar contains ONLY enterprise-level and global oversight views
// All operational objects (Connectors, Runs, Deployments) are Project-scoped
// Models and Feedback have dual views: global (read-only) and project (operational)
const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: FolderOpen, label: 'Workspaces', path: '/projects' },
  { icon: Package, label: 'Service Catalog', path: '/models' },
  { icon: MessageSquare, label: 'Requests', path: '/feedback' },
  { icon: Shield, label: 'Governance', path: '/governance' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

// FUTURE MODULES (commented - not visible in UI):
// These will be implemented in future modules:
// - Training Module (will implement "Runs" functionality)
// - System/Cross-cutting Module (will implement "Settings" functionality)
// - Analytics (Module 3)
// - Reports (Module 4)
// - Engines Management (Module 5)
// - Data Sources (Module 6)
// - Models (Module 7)
// - History (Module 8)
//
// const futureNavItems: NavItem[] = [
//   { icon: BarChart3, label: 'Analytics', path: '/analytics' },
//   { icon: FileText, label: 'Reports', path: '/reports' },
//   { icon: Cpu, label: 'Engines', path: '/engines' },
//   { icon: Database, label: 'Data Sources', path: '/data' },
//   { icon: Sparkles, label: 'Models', path: '/models' },
//   { icon: FolderOpen, label: 'Projects', path: '/projects' },
//   { icon: History, label: 'History', path: '/history' },
// ]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen glass-sidebar transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between h-12 px-2 border-b border-gray-200">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center">
                <Zap className="h-4 w-4 text-blue-500" />
              </div>
              <h1 className="text-sm font-semibold text-gray-900">Servana</h1>
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-gray-600" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path || 
              (item.path === '/projects' && location.pathname.startsWith('/projects') && !location.pathname.match(/^\/projects\/[^/]+\//)) ||
              (item.path === '/models' && location.pathname === '/models') ||
              (item.path === '/feedback' && location.pathname === '/feedback') ||
              (item.path === '/governance' && location.pathname.startsWith('/governance') && !location.pathname.startsWith('/projects/')) ||
              (item.path === '/portfolio' && location.pathname.startsWith('/portfolio')) ||
              (item.path === '/settings' && location.pathname === '/settings')

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full transition-all',
                  collapsed
                    ? 'flex flex-col items-center justify-center gap-0.5 p-1.5 rounded-md'
                    : 'flex items-center gap-2 p-1.5 rounded-md',
                  'text-xs font-medium hover:bg-gray-50',
                  isActive
                    ? 'bg-blue-50 text-blue-600 border border-blue-200 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900',
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {collapsed ? (
                  <span className="text-[10px] leading-none text-gray-600">
                    {item.label}
                  </span>
                ) : (
                  <span className="flex-1 text-left">{item.label}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-2 py-2 border-t border-border/20">
          {!collapsed && (
            <div className="text-[10px] text-muted-foreground">
              <div className="font-medium text-foreground text-xs">v1.0.0</div>
              <div className="text-[10px] mt-0.5 opacity-70">Module 1: Core Shell</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
