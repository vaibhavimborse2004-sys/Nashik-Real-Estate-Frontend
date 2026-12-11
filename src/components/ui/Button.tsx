import { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'orange';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  fullWidth?: boolean;
  icon?: ReactNode;
  loading?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-navy text-white hover:bg-navy-light active:bg-navy-dark shadow-sm',
  secondary: 'bg-navy-50 text-navy hover:bg-navy-100 border border-navy-100',
  outline: 'bg-white text-navy border border-slate-200 hover:border-navy hover:bg-navy-50',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-navy',
  danger: 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100',
  orange: 'bg-orange text-white hover:bg-orange-dark active:bg-orange-dark shadow-sm',
};

const sizeClasses: Record<Size, string> = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2 gap-2',
  lg: 'text-base px-6 py-3 gap-2.5',
};

export function Button({ variant = 'primary', size = 'md', children, fullWidth, icon, loading, className = '', disabled, ...props }: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? <span className="shrink-0 w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden /> : icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
