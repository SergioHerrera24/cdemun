import { cn } from '@/lib/utils';

type StatusType = 'bien' | 'regular' | 'critico' | 'active' | 'inactive' | 'pending';

interface StatusBadgeProps {
  status: StatusType;
  children?: React.ReactNode;
  className?: string;
}

const statusVariants: Record<StatusType, string> = {
  bien: 'bg-green-100 text-green-800 border-green-300',
  regular: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  critico: 'bg-red-100 text-red-800 border-red-300',
  active: 'bg-green-100 text-green-800 border-green-300',
  inactive: 'bg-gray-100 text-gray-800 border-gray-300',
  pending: 'bg-blue-100 text-blue-800 border-blue-300',
};

const statusLabels: Record<StatusType, string> = {
  bien: 'BIEN',
  regular: 'REGULAR',
  critico: 'CRÍTICO',
  active: 'ACTIVO',
  inactive: 'INACTIVO',
  pending: 'PENDIENTE',
};

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        statusVariants[status],
        className
      )}
    >
      <span className={cn(
        'w-2 h-2 rounded-full mr-1.5',
        status === 'bien' || status === 'active' ? 'bg-green-500' :
        status === 'regular' || status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
      )} />
      {children || statusLabels[status]}
    </span>
  );
}
