import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

export function Spinner({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={`animate-spin text-navy ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" role="status" aria-label="Loading">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LoadingState({ message = 'Loading…', className = 'py-20' }: { message?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${className}`}>
      <Spinner size={28} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry, className = 'py-16' }: { message: string; onRetry?: () => void; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`} role="alert">
      <div className="text-4xl mb-3">⚠️</div>
      <h3 className="text-lg font-semibold text-navy font-display">Something went wrong</h3>
      <p className="text-slate-500 text-sm mt-1 max-w-sm">{message}</p>
      {onRetry && <Button variant="outline" className="mt-4" onClick={onRetry}>Try Again</Button>}
    </div>
  );
}

export function EmptyState({ icon = '🏘️', title, description, action, className = 'py-16' }: {
  icon?: string; title: string; description?: string; action?: ReactNode; className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-navy font-display">{title}</h3>
      {description && <p className="text-slate-500 text-sm mt-2 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Renders loading → error → empty → content for any API-driven region. */
export function AsyncContent({ loading, error, onRetry, isEmpty, empty, loadingMessage, children, hasData }: {
  loading: boolean; error: string | null; onRetry?: () => void; isEmpty: boolean; empty: ReactNode;
  loadingMessage?: string; children: ReactNode; hasData: boolean;
}) {
  if (loading && !hasData) return <LoadingState message={loadingMessage} />;
  if (error && !hasData) return <ErrorState message={error} onRetry={onRetry} />;
  if (isEmpty) return <>{empty}</>;
  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'} aria-busy={loading}>
      {children}
    </div>
  );
}
