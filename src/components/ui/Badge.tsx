import type { PropertyStatus } from '@/types';

const statusConfig: Record<PropertyStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  sold: { label: 'Sold', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  rented: { label: 'Rented', className: 'bg-blue-50 text-blue-700 border-blue-200' },
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {config.label}
    </span>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  className?: string;
}

const badgeVariants = {
  default: 'bg-slate-100 text-slate-600 border-slate-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  error: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-blue-50 text-blue-700 border-blue-200',
};

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeVariants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: 'user' | 'agent' | 'admin' }) {
  const config = {
    user: 'bg-blue-50 text-blue-700 border-blue-200',
    agent: 'bg-purple-50 text-purple-700 border-purple-200',
    admin: 'bg-navy-50 text-navy border-navy-100',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config[role]}`}>
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  );
}
