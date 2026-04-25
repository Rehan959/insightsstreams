import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { cn } from '../lib/utils';

interface ChartCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
}

export function ChartCard({
  title,
  description,
  icon,
  badge,
  children,
  className,
  headerAction,
}: ChartCardProps) {
  return (
    <Card
      className={cn(
        'overflow-hidden border-border/50 bg-card transition-all duration-300',
        'hover:border-border/80',
        className
      )}
    >
      <CardHeader className="pb-3 px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shadow-sm">
                <span className="text-primary">{icon}</span>
              </div>
            )}
            <div>
              <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                {title}
              </CardTitle>
              {description && (
                <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {badge && (
              <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-secondary text-secondary-foreground border border-border/50">
                {badge}
              </span>
            )}
            {headerAction}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5">{children}</CardContent>
    </Card>
  );
}