import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ActivityLog } from '@/types';
import { UserPlus, AlertTriangle, BarChart3, FileText, MessageSquare } from 'lucide-react';

interface ActivityFeedProps {
  activities: ActivityLog[];
  maxItems?: number;
}

const actionIcons: Record<string, React.ReactNode> = {
  'Registro de simpatizante': <UserPlus className="w-4 h-4" />,
  'Actualización de sección': <AlertTriangle className="w-4 h-4" />,
  'Análisis de sentimiento': <BarChart3 className="w-4 h-4" />,
  'Reporte generado': <FileText className="w-4 h-4" />,
  'Comentario': <MessageSquare className="w-4 h-4" />,
};

const actionColors: Record<string, string> = {
  'Registro de simpatizante': 'bg-green-100 text-green-600',
  'Actualización de sección': 'bg-yellow-100 text-yellow-600',
  'Análisis de sentimiento': 'bg-blue-100 text-blue-600',
  'Reporte generado': 'bg-purple-100 text-purple-600',
  'Comentario': 'bg-gray-100 text-gray-600',
};

export function ActivityFeed({ activities, maxItems = 10 }: ActivityFeedProps) {
  const displayActivities = activities.slice(0, maxItems);

  return (
    <ScrollArea className="h-[400px] pr-4">
      <div className="space-y-4">
        {displayActivities.map((activity) => (
          <div key={activity.id} className="flex gap-3 items-start">
            <Avatar className="w-8 h-8">
              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activity.userId}`} />
              <AvatarFallback>{activity.userName.charAt(0)}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{activity.userName}</span>
                <span className="text-xs text-gray-500">
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true, locale: es })}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mt-1">
                <div className={cn('p-1.5 rounded', actionColors[activity.action] || 'bg-gray-100')}>
                  {actionIcons[activity.action] || <FileText className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-gray-500 truncate">{activity.details}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {displayActivities.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No hay actividad reciente</p>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

import { cn } from '@/lib/utils';
