import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { cn } from '../lib/utils';

export type InsightType = 'success' | 'warning' | 'recommendation' | 'info';

export interface Insight {
  type: InsightType;
  message: string;
}

interface InsightsPanelProps {
  insights: Insight[];
  className?: string;
}

const insightConfig = {
  success: {
    label: 'OK',
    iconColor: 'text-green-400',
    bgColor: 'bg-green-400/10',
    borderColor: 'border-green-400/20',
  },
  warning: {
    label: '!!',
    iconColor: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
    borderColor: 'border-yellow-400/20',
  },
  recommendation: {
    label: 'Tip',
    iconColor: 'text-blue-400',
    bgColor: 'bg-blue-400/10',
    borderColor: 'border-blue-400/20',
  },
  info: {
    label: 'i',
    iconColor: 'text-purple-400',
    bgColor: 'bg-purple-400/10',
    borderColor: 'border-purple-400/20',
  },
};

export function InsightsPanel({ insights, className }: InsightsPanelProps) {
  return (
    <Card className={cn('border-border/50 bg-card', className)}>
      <CardHeader className="pb-3 px-5">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-semibold font-[family-name:var(--font-display)]">
            AI Insights & Alerts
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-2.5">
        {insights.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">
            Upload a dataset to see AI-generated insights.
          </p>
        )}
        {insights.map((insight, i) => {
          const config = insightConfig[insight.type];
          return (
            <div
              key={i}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border transition-colors',
                config.bgColor,
                config.borderColor,
              )}
            >
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-bold', config.bgColor, config.iconColor)}>
                {config.label}
              </div>
              <p className="text-sm text-foreground leading-relaxed pt-0.5">{insight.message}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}