import type { HTMLAttributes, ReactNode } from 'react';

interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  refract?: boolean;
}

export function Glass1({ children, className = '', ...rest }: GlassProps) {
  return (
    <div
      className={`glass-1 rounded-[var(--radius-card)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Glass2({ children, className = '', ...rest }: GlassProps) {
  return (
    <div
      className={`glass-2 rounded-[var(--radius-sheet)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Glass3({
  children,
  className = '',
  refract = false,
  ...rest
}: GlassProps) {
  return (
    <div
      className={`glass-3 rounded-[var(--radius-sheet)] ${refract ? 'liquid-refract' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

