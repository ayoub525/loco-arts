import clsx from 'clsx';

const statusColors = {
  PENDING: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  CONFIRMED: 'bg-sky-500/15 text-sky-300 border border-sky-500/30',
  PREPARING: 'bg-purple-500/15 text-purple-300 border border-purple-500/30',
  SHIPPED: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30',
  DELIVERED: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  CANCELLED: 'bg-red-500/15 text-red-300 border border-red-500/30',
  RETURNED: 'bg-neutral-800 text-neutral-300 border border-neutral-700',
  success: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  danger: 'bg-red-500/15 text-red-300 border border-red-500/30',
  neutral: 'bg-neutral-800 text-neutral-300 border border-neutral-700',
  new: 'bg-white text-black',
};

export default function Badge({ variant = 'neutral', children, className }) {
  return (
    <span className={clsx('inline-block px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide', statusColors[variant] || statusColors.neutral, className)}>
      {children}
    </span>
  );
}
