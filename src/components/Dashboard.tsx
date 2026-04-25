import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Sparkles, TrendingUp, RefreshCw, Table, BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';
import { Progress } from './ui/progress';
import { cn } from '../lib/utils';

const CHART_COLORS = ['#0f172a', '#f97316', '#6366f1', '#10b981', '#ec4899'];

interface DashboardProps {
  data: any[];
  insights: string;
  suggestions: any[];
  onReset: () => void;
  isGenerating: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  data,
  insights,
  suggestions,
  onReset,
  isGenerating
}) => {
  const headers = data.length > 0 ? Object.keys(data[0]) : [];
  const numericKey = headers.find(h => typeof data[0][h] === 'number');
  const labelKey = headers.find(h => typeof data[0][h] === 'string' && h.toLowerCase().includes('name')) || headers[0];
  const chartData = data.slice(0, 10);

  // Numeric stats
  const stats = React.useMemo(() => {
    if (!numericKey || data.length === 0) return null;
    const values = data.map((d: any) => Number(d[numericKey])).filter((v: number) => !isNaN(v));
    const sum = values.reduce((a: number, b: number) => a + b, 0);
    const avg = sum / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    return { sum, avg, max, min, count: values.length };
  }, [data, numericKey]);

  const primaryChartType = suggestions[0]?.type || 'Bar';

  const renderChart = () => {
    if (!numericKey || !chartData.length) return null;

    const gradientId = "colorGradient";

    if (primaryChartType === 'Bar') {
      return (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={1} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(220 13% 91%)" />
            <XAxis
              dataKey={labelKey}
              stroke="hsl(220 9% 46%)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fontFamily: 'DM Sans' }}
            />
            <YAxis
              stroke="hsl(220 9% 46%)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fontFamily: 'DM Sans' }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid hsl(220 13% 91%)',
                background: 'hsl(0 0% 100%)',
                boxShadow: '0 4px 16px -4px rgba(0,0,0,0.08)',
                fontFamily: 'DM Sans',
                fontSize: '13px',
              }}
            />
            <Bar dataKey={numericKey} fill={`url(#${gradientId})`} radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(220 13% 91%)" />
          <XAxis
            dataKey={labelKey}
            stroke="hsl(220 9% 46%)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fontFamily: 'DM Sans' }}
          />
          <YAxis
            stroke="hsl(220 9% 46%)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fontFamily: 'DM Sans' }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid hsl(220 13% 91%)',
              background: 'hsl(0 0% 100%)',
              boxShadow: '0 4px 16px -4px rgba(0,0,0,0.08)',
              fontFamily: 'DM Sans',
              fontSize: '13px',
            }}
          />
          <Area
            type="monotone"
            dataKey={numericKey}
            stroke="#f97316"
            strokeWidth={2.5}
            fillOpacity={1}
            fill={`url(#${gradientId})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  const chartIcon = primaryChartType === 'Bar' ? BarChart3 : LineChartIcon;

  return (
    <div className="space-y-8">
      {/* Header row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight font-[family-name:var(--font-display)] text-[#0F172A]">
            Data Insights
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="text-xs font-medium">
              {data.length.toLocaleString()} rows
            </Badge>
            <Badge variant="secondary" className="text-xs font-medium">
              {headers.length} columns
            </Badge>
            {stats && (
              <Badge variant="outline" className="text-xs font-medium">
                Avg: {stats.avg.toFixed(1)}
              </Badge>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="gap-2 font-medium self-start sm:self-auto shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          New Analysis
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chart Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <Card className="overflow-hidden border-border/60">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0F172A] flex items-center justify-center shadow-sm">
                      {React.createElement(chartIcon, { className: "w-5 h-5 text-white" })}
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                        {numericKey || 'Data'} Distribution
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Top {Math.min(10, data.length)} entries by {numericKey || labelKey}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs font-medium">
                    {primaryChartType} Chart
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                {renderChart()}
              </CardContent>
            </Card>
          </motion.div>

          {/* Data Table Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            <Card className="border-border/60">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center shadow-sm">
                    <Table className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                      Raw Data Preview
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Showing first {Math.min(5, data.length)} rows
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border bg-muted/40">
                        {headers.map((h, i) => (
                          <th
                            key={h}
                            className={cn(
                              "px-4 py-3 font-medium text-muted-foreground text-xs tracking-wide first:rounded-tl-lg first:pl-6 last:rounded-tr-lg last:pr-6",
                              typeof data[0][h] === 'number' && "font-tabular"
                            )}
                            style={{ animationDelay: `${i * 0.05 + 0.3}s` }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.slice(0, 5).map((row: any, rowIdx: number) => (
                        <tr key={rowIdx} className="hover:bg-muted/30 transition-colors">
                          {headers.map((h, colIdx) => (
                            <td
                              key={h}
                              className={cn(
                                "px-4 py-3 whitespace-nowrap text-sm first:pl-6 last:pr-6",
                                typeof row[h] === 'number' && "font-tabular text-right",
                                "text-foreground"
                              )}
                            >
                              {String(row[h] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {data.length > 5 && (
                  <div className="px-6 py-3 text-xs text-muted-foreground border-t border-border">
                    + {data.length - 5} more rows in dataset
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI Insights Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            <Card className="bg-[#0F172A] text-white border-0 overflow-hidden relative min-h-[320px]">
              {/* Gradient orb decoration */}
              <div
                className="absolute -top-12 -right-12 w-48 h-48 rounded-full animate-pulse-glow"
                style={{
                  background: 'radial-gradient(circle, rgba(249,115,22,0.25) 0%, transparent 70%)',
                }}
              />
              <div
                className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10"
                style={{
                  background: 'radial-gradient(circle, rgba(99,102,241,0.5) 0%, transparent 70%)',
                }}
              />

              <CardContent className="relative z-10 p-6 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-4">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-bold uppercase tracking-widest">
                    <Sparkles className="w-3 h-3 text-orange-400" />
                    AI Analysis
                  </div>
                </div>

                <h3 className="text-xl font-extrabold mb-5 font-[family-name:var(--font-display)] leading-tight">
                  Executive<br />Insights
                </h3>

                <AnimatePresence mode="wait">
                  {isGenerating ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-3 flex-1"
                    >
                      <Skeleton className="h-3.5 bg-white/10 rounded-full w-full" />
                      <Skeleton className="h-3.5 bg-white/10 rounded-full w-5/6" />
                      <Skeleton className="h-3.5 bg-white/10 rounded-full w-4/6" />
                      <Skeleton className="h-3.5 bg-white/10 rounded-full w-full mt-4" />
                      <Skeleton className="h-3.5 bg-white/10 rounded-full w-3/6" />
                      <Progress value={65} className="h-1 mt-2 [&>*]:bg-orange-400" />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex-1"
                    >
                      <div className="text-sm leading-relaxed text-white/80 whitespace-pre-line">
                        {insights || "No insights generated yet."}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          {/* Chart Suggestions Card */}
          {suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            >
              <Card className="border-border/60">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold font-[family-name:var(--font-display)]">
                    Chart Suggestions
                  </CardTitle>
                  <CardDescription className="text-xs">
                    AI-recommended visualizations for your data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {suggestions.map((s: any, idx: number) => {
                    const SuggestIcon = s.type === 'Bar' ? BarChart3
                      : s.type === 'Line' ? LineChartIcon
                      : s.type === 'Pie' ? PieChartIcon
                      : BarChart3;
                    return (
                      <div
                        key={idx}
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-xl bg-muted/50 border border-border transition-colors hover:border-brand/30",
                        )}
                      >
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                          idx === 0 ? "bg-brand/10" : "bg-secondary"
                        )}>
                          <SuggestIcon className={cn(
                            "w-4 h-4",
                            idx === 0 ? "text-brand" : "text-muted-foreground"
                          )} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className={cn(
                              "text-xs font-semibold",
                              idx === 0 ? "text-brand" : "text-foreground"
                            )}>
                              {s.type}
                            </span>
                            {idx === 0 && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-medium">
                                Best
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground leading-snug">
                            {s.reason}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};