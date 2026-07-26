import {
  Database,
  Activity,
  Package,
  Rocket,
  Zap,
  MessageSquare,
  Shield,
  ChevronRight,
} from 'lucide-react'
import { useDashboardStore } from '@/modules/dashboard'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const lifecycleStages = [
  {
    id: 'data',
    label: 'Intake',
    icon: Database,
    path: '/projects',
    description: 'Incident and request intake',
    note: 'Workspace view',
  },
  {
    id: 'training',
    label: 'Change',
    icon: Activity,
    path: '/projects',
    description: 'Assessment and planning',
    note: 'Workspace view',
  },
  {
    id: 'model',
    label: 'Catalog',
    icon: Package,
    path: '/models',
    description: 'Service and asset catalog',
    note: 'Global view',
  },
  {
    id: 'deployment',
    label: 'Rollout',
    icon: Rocket,
    path: '/projects',
    description: 'Release and deployment execution',
    note: 'Workspace view',
  },
  {
    id: 'inference',
    label: 'Health',
    icon: Zap,
    path: '/projects',
    description: 'Live service health',
    note: 'Workspace view',
  },
  {
    id: 'feedback',
    label: 'Requests',
    icon: MessageSquare,
    path: '/feedback',
    description: 'Approvals and service requests',
    note: 'Global inbox',
  },
  {
    id: 'governance',
    label: 'Governance',
    icon: Shield,
    path: '/governance',
    description: 'Policy and audit',
    note: 'Enterprise view',
  },
]

export function LifecycleOverview() {
  const getMetrics = useDashboardStore((state) => state.getMetrics)
  const metrics = getMetrics()

  return (
    <div className="glass-card-neon rounded-xl p-3">
      <h2 className="text-xs font-semibold text-gray-900 mb-3">
        ITSM Operating Flow
      </h2>
      
      <div className="flex flex-wrap items-center gap-4 md:gap-6 justify-center md:justify-start">
        {lifecycleStages.map((stage, index) => {
          const Icon = stage.icon
          const count = metrics.lifecycleCounts[stage.id as keyof typeof metrics.lifecycleCounts]
          const isLast = index === lifecycleStages.length - 1
          const isEven = index % 2 === 0
          const iconColor = isEven ? 'text-blue-500' : 'text-purple-500'
          const iconBg = isEven ? 'bg-blue-50 border-blue-200' : 'bg-purple-50 border-purple-200'

          return (
            <div key={stage.id} className="flex items-center gap-4 md:gap-6">
              <Link
                to={stage.path}
                className="group flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
                title={stage.note}
              >
                <div className="relative">
                  <div className={cn(
                    'p-1.5 rounded-md border transition-colors',
                    iconBg,
                    'group-hover:border-opacity-100'
                  )}>
                    <Icon className={cn('h-4 w-4', iconColor)} />
                  </div>
                  {count > 0 && (
                    <div className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-purple-500 text-white text-xs font-bold shadow-md">
                      {count > 99 ? '99+' : count}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-gray-900">
                    {stage.label}
                  </p>
                  <p className="text-[10px] text-gray-600 mt-0.5">
                    {stage.description}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {stage.note}
                  </p>
                </div>
              </Link>
              
              {!isLast && (
                <ChevronRight className="h-4 w-4 text-gray-400 hidden md:block" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
