import type { SVGProps } from 'react';

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true,
});

export const SearchIcon = ({ size = 15, className }: { size?: number; className?: string }) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
);
export const TrashIcon = ({ size = 13 }: { size?: number }) => (
  <svg {...base(size)}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
);
export const PlusIcon = ({ size = 14 }: { size?: number }) => (
  <svg {...base(size)} strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
);
export const PinIcon = ({ size = 12 }: { size?: number }) => (
  <svg {...base(size)}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
);
export const EditIcon = ({ size = 13 }: { size?: number }) => (
  <svg {...base(size)}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
);
export const HeartIcon = ({ size = 16, filled = false, color = 'currentColor' }: { size?: number; filled?: boolean; color?: string }) => (
  <svg {...base(size)} fill={filled ? color : 'none'} stroke={color}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
export const MenuIcon = ({ size = 20 }: { size?: number }) => (
  <svg {...base(size)}><path d="M3 12h18M3 6h18M3 18h18" /></svg>
);
export const CloseIcon = ({ size = 20 }: { size?: number }) => (
  <svg {...base(size)}><path d="M18 6L6 18M6 6l12 12" /></svg>
);
export const CheckIcon = ({ size = 13 }: { size?: number }) => (
  <svg {...base(size)}><path d="M20 6L9 17l-5-5" /></svg>
);
export const XIcon = ({ size = 13 }: { size?: number }) => (
  <svg {...base(size)}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
);
export const MailIcon = () => (
  <svg {...base(15)}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
);
export const LockIcon = () => (
  <svg {...base(15)}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
);
export const UserIcon = () => (
  <svg {...base(15)}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);
