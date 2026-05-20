import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export function Button({ as: Tag = 'button', variant = 'primary', size = 'md', className, children, ...props }) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: '', lg: 'px-5 py-3 text-base' };
  return (
    <Tag className={cn(variants[variant], sizes[size], className)} {...props}>
      {children}
    </Tag>
  );
}

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn('input', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn('input min-h-[100px]', className)} {...props} />;
});

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select ref={ref} className={cn('input pr-8', className)} {...props}>
      {children}
    </select>
  );
});

export function Card({ className, children, ...props }) {
  return <div className={cn('card p-5', className)} {...props}>{children}</div>;
}

export function Badge({ tone = 'sage', children, className }) {
  const map = { sage: 'badge-sage', amber: 'badge-amber', rose: 'badge-rose', neutral: 'badge-neutral' };
  return <span className={cn(map[tone], className)}>{children}</span>;
}

export function Avatar({ src, name = '', size = 40, className }) {
  const initials = name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  if (src)
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className={cn('rounded-full object-cover', className)}
      />
    );
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className={cn('rounded-full bg-sage-200 text-sage-900 flex items-center justify-center font-semibold', className)}
    >
      {initials || '?'}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('skeleton', className)} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-16 px-4">
      {Icon && (
        <div className="mx-auto w-16 h-16 rounded-2xl bg-sage-100 dark:bg-sage-900/40 text-sage-600 dark:text-sage-300 flex items-center justify-center mb-4">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="text-sm text-neutral-500 mt-1.5 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
