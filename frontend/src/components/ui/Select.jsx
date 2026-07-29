import { forwardRef } from 'react';
import clsx from 'clsx';

const Select = forwardRef(function Select({ label, error, className, id, children, ...props }, ref) {
  const selectId = id || props.name;
  return (
    <div>
      {label && (
        <label className="label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select ref={ref} id={selectId} className={clsx('input', className)} {...props}>
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

export default Select;
