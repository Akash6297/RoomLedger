import clsx from 'clsx';
import { FiLoader } from 'react-icons/fi';

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
};

export default function Button({
  children,
  variant = 'primary',
  loading = false,
  icon: Icon,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button type={type} className={clsx(VARIANTS[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading ? <FiLoader className="animate-spin" /> : Icon ? <Icon className="text-base" /> : null}
      {children}
    </button>
  );
}
