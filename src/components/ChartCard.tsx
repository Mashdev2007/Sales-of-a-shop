import { ReactNode } from 'react';
import { motion } from 'motion/react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  delay = 0,
}: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col rounded-xl border border-slate-200/90 bg-white p-5 transition-colors dark:border-slate-800 dark:bg-slate-900/90 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="flex-1 min-h-0">{children}</div>
    </motion.div>
  );
}
