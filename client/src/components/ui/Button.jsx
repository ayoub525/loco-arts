import clsx from 'clsx';

const variants = {
  primary: 'bg-white text-black hover:bg-neutral-200 disabled:bg-neutral-700 disabled:text-neutral-400',
  secondary: 'bg-transparent text-white border border-white/40 hover:bg-white hover:text-black disabled:border-neutral-800 disabled:text-neutral-600',
  ghost: 'bg-transparent text-white hover:bg-neutral-900 disabled:text-neutral-600',
  danger: 'bg-red-600 text-white hover:bg-red-500 disabled:bg-red-900/40',
  outline: 'bg-[#0d0d0d] text-white border border-neutral-800 hover:border-white hover:bg-neutral-900 disabled:border-neutral-800 disabled:text-neutral-600',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
  xl: 'px-8 py-4 text-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
