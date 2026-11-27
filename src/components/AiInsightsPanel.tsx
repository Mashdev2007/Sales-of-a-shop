import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  BrainCircuit,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import { DataInsight } from '../types/sales';

interface AiInsightsPanelProps {
  insights: DataInsight[];
  onNavigate?: (page: 'products' | 'regions' | 'analytics') => void;
}

export function AiInsightsPanel({ insights, onNavigate }: AiInsightsPanelProps) {
  if (insights.length === 0) {
    return null;
  }

  return (
    <motion.section
      aria-label="AI Business Insights"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-xl border border-indigo-200/70 bg-gradient-to-br from-slate-900 via-[#0F1A33] to-[#1A1F4B] p-5 text-white dark:border-indigo-500/30"
    >
      {/* Subtle geometric background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30">
            <BrainCircuit className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-white">
              AI Business Insights
            </h2>
            <p className="text-xs text-slate-300">
              Computed directly from active filtered sales records · {insights.length} key findings
            </p>
          </div>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
          >
            <span>Explore Deep Analytics</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="relative mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((insight) => {
          const isWarning = insight.type === 'warning';
          const isPositive = insight.type === 'positive';
          const Icon = isWarning ? AlertTriangle : isPositive ? TrendingUp : Lightbulb;
          const accentText = isWarning
            ? 'text-amber-300'
            : isPositive
              ? 'text-emerald-300'
              : 'text-sky-300';

          return (
            <div
              key={insight.id}
              className="flex flex-col justify-between rounded-lg border border-white/10 bg-white/[0.04] p-4 transition-colors hover:bg-white/[0.07]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-300">
                    <Icon className={`h-3.5 w-3.5 ${accentText}`} />
                    <span>{insight.category}</span>
                  </span>
                  <span className={`font-mono text-xs font-semibold tabular-nums ${accentText}`}>
                    {insight.metric}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-sm font-semibold leading-snug text-white">
                  {insight.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {insight.description}
                </p>
              </div>

              <div className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-slate-300">
                <span className="font-semibold text-blue-300">Recommendation: </span>
                {insight.recommendation}
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
