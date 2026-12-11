import { SearchIcon } from './Icons';

export function SearchInput({ value, onChange, placeholder, className = 'max-w-sm' }: {
  value: string; onChange: (v: string) => void; placeholder: string; className?: string;
}) {
  return (
    <div className={`relative flex-1 ${className}`}>
      <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy bg-white"
      />
    </div>
  );
}

export const Th = ({ children, align = 'left', className = '' }: { children: React.ReactNode; align?: 'left' | 'right'; className?: string }) => (
  <th scope="col" className={`${align === 'right' ? 'text-right' : 'text-left'} px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide first:pl-6 last:pr-6 ${className}`}>{children}</th>
);
