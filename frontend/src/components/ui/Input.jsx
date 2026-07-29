import { forwardRef } from 'react';
import clsx from 'clsx';

const Input = forwardRef(function Input({ label, error, className, id, icon: Icon, ...props }, ref) {
  // Falls back to the react-hook-form `name` so <label htmlFor> stays correct
  // even when callers don't pass an explicit id.
  const inputId = id || props.name;
  return (
    <div>
      {label && (
        <label className="label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />}
        <input
          ref={ref}
          id={inputId}
          className={clsx('input', Icon && 'pl-10', error && 'border-red-400 focus:border-red-500 focus:ring-red-500/10', className)}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

export default Input;
