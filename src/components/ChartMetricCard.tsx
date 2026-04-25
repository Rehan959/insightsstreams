import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { cn } from '../lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number; // percentage change, e.g. 12.5 for +12.5%
  trendLabel?: string;
  progress?: number; // 0-100 for optional progress bar (e.g. NPS)
  icon?: React.ReactNode;
  className?: string;
}

export function MetricCard({
  title,
  value,
  trend,
  trendLabel,
  progress,
  icon,
  className,
}: MetricCardProps) {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;
  const TrendIcon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;
  const trendColor = isPositive
    ? 'text-green-400'
    : isNegative
    ? 'text-red-400'
    : 'text-muted-foreground';

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-300 hover:scale-[1.01] cursor-default group',
        'bg-card border-border/50 hover:border-brand/30 dark:hover:border-brand/40',
        'hover:shadow-lg hover:shadow-brand/5',
        className
      )}
    >
      <CardContent className="p-5 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {title}
          </p>
          {icon && (
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/15 transition-colors">
              {icon}
            </div>
          )}
        </div>

        {/* Value */}
        <div className="space-y-1">
          <p className="text-2xl font-extrabold tracking-tight font-[family-name:var(--font-display)] text-foreground">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>

          {/* Trend */}
          {trend !== undefined && (
            <div className={cn('flex items-center gap-1 text-xs font-medium', trendColor)}>
              <TrendIcon className="w-3.5 h-3.5" />
              <span>
                {isPositive ? '+' : ''}{trend.toFixed(1)}%
                {trendLabel && <span className="text-muted-foreground ml-1">{trendLabel}</span>}
              </span>
            </div>
          )}
        </div>

        {/* Progress bar (optional) */}
        {progress !== undefined && (
          <div className="space-y-1.5">
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground">{progress}% complete</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}