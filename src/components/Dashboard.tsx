"use client"

import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Table,
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  DollarSign,
  Users,
  ShoppingCart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  DollarSignIcon,
  UserCheck,
  CreditCard,
  Eye,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';
import type { ChartConfig } from './ui/chart';

import { MetricCard } from './ChartMetricCard';
import { ChartCard } from './ChartCard';
import { InsightsPanel, type Insight } from './ChartInsightsPanel';
import { cn } from '../lib/utils';

// ─── Demo data ───────────────────────────────────────────────────────────────
const REVENUE_DATA = [
  { month: 'Jan', revenue: 42000, users: 2400 },
  { month: 'Feb', revenue: 38500, users: 2100 },
  { month: 'Mar', revenue: 52000, users: 3100 },
  { month: 'Apr', revenue: 47800, users: 2800 },
  { month: 'May', revenue: 61000, users: 3600 },
  { month: 'Jun', revenue: 55800, users: 3400 },
  { month: 'Jul', revenue: 72000, users: 4100 },
  { month: 'Aug', revenue: 68500, users: 3900 },
  { month: 'Sep', revenue: 79000, users: 4400 },
  { month: 'Oct', revenue: 84500, users: 4800 },
  { month: 'Nov', revenue: 92000, users: 5200 },
  { month: 'Dec', revenue: 108000, users: 5800 },
];

const REGION_DATA = [
  { region: 'North America', revenue: 385000, fill: 'var(--chart-1)' },
  { region: 'Europe', revenue: 278000, fill: 'var(--chart-2)' },
  { region: 'Asia Pacific', revenue: 196000, fill: 'var(--chart-3)' },
  { region: 'Latin America', revenue: 89000, fill: 'var(--chart-4)' },
  { region: 'Middle East', revenue: 52000, fill: 'var(--chart-5)' },
];

const PIE_DATA = [
  { name: 'Enterprise', value: 45, fill: 'var(--chart-1)' },
  { name: 'Growth', value: 30, fill: 'var(--chart-2)' },
  { name: 'Starter', value: 15, fill: 'var(--chart-3)' },
  { name: 'Free', value: 10, fill: 'var(--chart-4)' },
];

const DEMO_INSIGHTS: Insight[] = [
  { type: 'success', message: 'Revenue grew 18.3% compared to last year — your fastest growth quarter yet.' },
  { type: 'success', message: 'North America is your top-performing region at $385K this year.' },
  { type: 'warning', message: 'Conversion rate dropped 2.1% in September. Consider reviewing onboarding flow.' },
  { type: 'recommendation', message: 'Enterprise tier shows 94% retention. Prioritize upsells from Growth plan users.' },
  { type: 'info', message: 'Mobile traffic is up 31% YoY — consider a mobile-optimized checkout experience.' },
];

// ─── Chart configs ────────────────────────────────────────────────────────────
const revenueChartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  users: { label: 'Users', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const regionChartConfig = {
  'North America': { label: 'North America', color: 'var(--chart-1)' },
  'Europe': { label: 'Europe', color: 'var(--chart-2)' },
  'Asia Pacific': { label: 'Asia Pacific', color: 'var(--chart-3)' },
  'Latin America': { label: 'Latin America', color: 'var(--chart-4)' },
  'Middle East': { label: 'Middle East', color: 'var(--chart-5)' },
} satisfies ChartConfig;

const pieChartConfig = {
  'Enterprise': { label: 'Enterprise', color: 'var(--chart-1)' },
  'Growth': { label: 'Growth', color: 'var(--chart-2)' },
  'Starter': { label: 'Starter', color: 'var(--chart-3)' },
  'Free': { label: 'Free', color: 'var(--chart-4)' },
} satisfies ChartConfig;

// ─── Dashboard ───────────────────────────────────────────────────────────────
interface DashboardProps {
  data: any[];
  insights: string;
  suggestions: any[];
  onReset: () => void;
  isGenerating: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, insights, isGenerating, onReset }) => {
  const headers = data.length > 0 ? Object.keys(data[0]) : [];
  const numericKey = headers.find(h => typeof data[0][h] === 'number');
  const labelKey = headers.find(h => typeof data[0][h] === 'string' && h.toLowerCase().includes('name')) || headers[0];
  const chartData = data.slice(0, 10);

  const hasData = data.length > 0;

  // Stats from uploaded data
  const stats = useMemo(() => {
    if (!numericKey || data.length === 0) return null;
    const values = data.map((d: any) => Number(d[numericKey])).filter((v: number) => !isNaN(v));
    const sum = values.reduce((a: number, b: number) => a + b, 0);
    const avg = sum / values.length;
    return { sum, avg, count: values.length };
  }, [data, numericKey]);

  const chartDataWithLabel = useMemo(() => {
    if (!hasData || !numericKey) return [];
    return data.slice(0, 12).map((d: any) => ({
      [labelKey]: String(d[labelKey] ?? ''),
      [numericKey]: Number(d[numericKey]),
    }));
  }, [hasData, data, labelKey, numericKey]);

  return (
    <div className="dark min-h-screen bg-background transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold tracking-tight font-[family-name:var(--font-display)] text-foreground">
              {hasData ? 'Data Insights' : 'Analytics Overview'}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              {hasData ? (
                <>
                  <Badge variant="secondary" className="text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                    {data.length.toLocaleString()} rows
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                    {headers.length} columns
                  </Badge>
                  {stats && (
                    <Badge variant="outline" className="text-xs font-medium border-border/50 text-muted-foreground">
                      Total: {stats.sum.toLocaleString()}
                    </Badge>
                  )}
                </>
              ) : (
                <>
                  <Badge variant="secondary" className="text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                    Demo data
                  </Badge>
                </>
              )}
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="gap-2 font-medium self-start sm:self-auto shrink-0 border-border/50 hover:border-brand/40 bg-transparent"
          >
            <RefreshCw className="w-4 h-4" />
            Upload Data
          </Button>
        </motion.div>

        {/* Metric Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: hasData ? 'Total Value' : 'Total Revenue',
                value: hasData ? (stats?.sum.toLocaleString() ?? '—') : '$1,000,500',
                trend: hasData ? 12.4 : 18.3,
                icon: <DollarSignIcon className="w-4 h-4" />,
              },
              {
                title: hasData ? 'Average' : 'Active Users',
                value: hasData ? (stats?.avg.toFixed(1) ?? '—') : '4,058',
                trend: hasData ? -2.1 : 12.5,
                trendLabel: hasData ? 'from avg' : 'vs last month',
                icon: <Users className="w-4 h-4" />,
              },
              {
                title: hasData ? 'Records' : 'New Customers',
                value: hasData ? data.length.toLocaleString() : '1,284',
                trend: 8.7,
                icon: <UserCheck className="w-4 h-4" />,
              },
              {
                title: hasData ? `${labelKey} Count` : 'Conversion Rate',
                value: hasData ? stats?.count ?? '—' : '3.2%',
                trend: hasData ? 0 : 4.1,
                trendLabel: hasData ? 'data points' : 'this month',
                icon: <CreditCard className="w-4 h-4" />,
              },
            ].map((metric, i) => (
              <motion.div
                key={metric.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.05 }}
              >
                <MetricCard {...metric} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Main charts row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Revenue over time — 2 cols */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="xl:col-span-2"
          >
            <Card className="overflow-hidden border-border/50 bg-card glow-border">
              <CardHeader className="pb-2 px-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--chart-1)]/15 flex items-center justify-center shadow-sm">
                      <TrendingUp className="w-5 h-5 text-[var(--chart-1)]" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                        {hasData ? `${numericKey || labelKey} Over Time` : 'Revenue Over Time'}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {hasData ? `Top ${chartDataWithLabel.length} entries` : 'Monthly performance — last 12 months'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-medium border-border/50 text-muted-foreground">
                      Area
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <AnimatePresence mode="wait">
                  {isGenerating ? (
                    <motion.div
                      key="skeleton"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-3"
                    >
                      <Skeleton className="skeleton-shimmer h-[200px] w-full rounded-xl" />
                      <div className="flex gap-4">
                        <Skeleton className="skeleton-shimmer h-3 w-20 rounded-full" />
                        <Skeleton className="skeleton-shimmer h-3 w-20 rounded-full" />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="chart"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChartContainer config={revenueChartConfig} className="min-h-[240px] w-full">
                        <AreaChart
                          data={hasData ? chartDataWithLabel : REVENUE_DATA}
                          margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
                          accessibilityLayer
                        >
                          <defs>
                            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.25} />
                              <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis
                            dataKey={hasData ? labelKey : 'month'}
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'DM Sans' }}
                          />
                          <YAxis
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'DM Sans' }}
                            tickFormatter={(v: number) => hasData ? v.toLocaleString() : `$${(v / 1000).toFixed(0)}k`}
                          />
                          <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                          <Area
                            type="monotone"
                            dataKey={hasData ? numericKey : 'revenue'}
                            fill="url(#revenueGradient)"
                            stroke="var(--chart-1)"
                            strokeWidth={2.5}
                          />
                          {!hasData && (
                            <Area
                              type="monotone"
                              dataKey="users"
                              fill="url(#usersGradient)"
                              stroke="var(--chart-2)"
                              strokeWidth={2}
                            />
                          )}
                        </AreaChart>
                      </ChartContainer>
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-sm bg-[var(--chart-1)]" />
                          <span className="text-xs text-muted-foreground">
                            {hasData ? numericKey || labelKey : 'Revenue'}
                          </span>
                        </div>
                        {!hasData && (
                          <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-sm bg-[var(--chart-2)]" />
                            <span className="text-xs text-muted-foreground">Users</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right column — donut + region */}
          <div className="xl:col-span-1 space-y-6">
            {/* Donut */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              <Card className="border-border/50 bg-card overflow-hidden">
                <CardHeader className="pb-3 px-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--chart-2)]/15 flex items-center justify-center">
                      <PieChartIcon className="w-5 h-5 text-[var(--chart-2)]" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                        {hasData ? 'Data Distribution' : 'Revenue by Plan'}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {hasData ? 'Value breakdown' : 'Subscription tier split'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <AnimatePresence mode="wait">
                    {isGenerating ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <Skeleton className="skeleton-shimmer h-[160px] w-full rounded-full" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="donut"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        {hasData ? (
                          // Pie chart for uploaded data — one slice
                          <ChartContainer config={{ value: { label: numericKey || 'Value', color: 'var(--chart-1)' } } satisfies ChartConfig} className="min-h-[160px] w-full">
                            <PieChart>
                              <Pie
                                data={chartDataWithLabel}
                                dataKey={numericKey || 'value'}
                                nameKey={labelKey}
                                stroke="var(--card)"
                                strokeWidth={2}
                                cornerRadius={4}
                              >
                                {chartDataWithLabel.map((_, i) => (
                                  <Cell key={i} fill={`hsl(${200 + i * 30}, 70%, 55%)`} />
                                ))}
                              </Pie>
                              <ChartTooltip content={<ChartTooltipContent />} />
                            </PieChart>
                          </ChartContainer>
                        ) : (
                          // Donut for demo data
                          <div className="relative flex items-center justify-center">
                            <ChartContainer config={pieChartConfig} className="min-h-[160px] w-full">
                              <PieChart>
                                <Pie
                                  data={PIE_DATA}
                                  dataKey="value"
                                  nameKey="name"
                                  stroke="var(--card)"
                                  strokeWidth={2}
                                  innerRadius={52}
                                  cornerRadius={4}
                                >
                                  {PIE_DATA.map((entry) => (
                                    <Cell key={entry.name} fill={entry.fill} />
                                  ))}
                                </Pie>
                                <ChartTooltip content={<ChartTooltipContent />} />
                              </PieChart>
                            </ChartContainer>
                            {/* Center label */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                              <span className="text-2xl font-extrabold font-[family-name:var(--font-display)] text-foreground">
                                {hasData ? stats?.sum.toLocaleString() : '$1.0M'}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                                {hasData ? numericKey || 'Total' : 'Total'}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Legend */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 pt-3 border-t border-border/50">
                          {(hasData ? chartDataWithLabel : PIE_DATA).slice(0, 4).map((item: any, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{ backgroundColor: hasData ? `hsl(${200 + i * 30}, 70%, 55%)` : item.fill.replace('var(--chart-', 'hsl(').replace(')', '%, 50%)') }}
                              />
                              <span className="text-xs text-muted-foreground truncate">
                                {hasData ? item[labelKey] : item.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>

            {/* Revenue by region (horizontal bar) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            >
              <Card className="border-border/50 bg-card overflow-hidden">
                <CardHeader className="pb-3 px-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--chart-3)]/15 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-[var(--chart-3)]" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold font-[family-name:var(--font-display)]">
                        {hasData ? 'Value by Category' : 'Revenue by Region'}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {hasData ? 'Distribution by category' : 'Geographic breakdown'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <AnimatePresence mode="wait">
                    {isGenerating ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                        {[1, 2, 3, 4].map((i) => (
                          <Skeleton key={i} className="skeleton-shimmer h-10 w-full rounded-lg" />
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div key="bars" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                        {/* Horizontal bars */}
                        <ChartContainer config={regionChartConfig} className="min-h-[180px] w-full">
                          <BarChart
                            data={hasData
                              ? chartDataWithLabel.map((d: any, i: number) => ({
                                  name: d[labelKey],
                                  value: d[numericKey],
                                  fill: `hsl(${200 + i * 30}, 70%, 55%)`,
                                }))
                              : REGION_DATA}
                            layout="vertical"
                            margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                            accessibilityLayer
                          >
                            <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
                            <XAxis
                              type="number"
                              tickLine={false}
                              tickMargin={8}
                              axisLine={false}
                              tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontFamily: 'DM Sans' }}
                              tickFormatter={(v: number) => hasData ? v.toLocaleString() : `$${(v / 1000).toFixed(0)}k`}
                            />
                            <YAxis
                              type="category"
                              dataKey={hasData ? labelKey : 'region'}
                              tickLine={false}
                              tickMargin={8}
                              axisLine={false}
                              tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'DM Sans' }}
                              width={80}
                            />
                            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                            <Bar
                              dataKey={hasData ? numericKey : 'revenue'}
                              radius={[0, 6, 6, 0]}
                              maxBarSize={22}
                            >
                              {(hasData ? chartDataWithLabel : REGION_DATA).map((entry: any, i: number) => (
                                <Cell key={i} fill={hasData ? `hsl(${200 + i * 30}, 70%, 55%)` : entry.fill} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ChartContainer>

                        {/* Value labels */}
                        <div className="space-y-2 mt-4">
                          {(hasData ? chartDataWithLabel.slice(0, 4) : REGION_DATA.slice(0, 4)).map((entry: any, i: number) => {
                            const name = hasData ? entry[labelKey] : entry.region;
                            const value = hasData ? entry[numericKey] : entry.revenue;
                            const fill = hasData ? `hsl(${200 + i * 30}, 70%, 55%)` : entry.fill;
                            return (
                              <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: fill }} />
                                  <span className="text-xs text-muted-foreground truncate max-w-[80px]">{name}</span>
                                </div>
                                <span className="text-xs font-semibold font-mono text-foreground">
                                  {value.toLocaleString()}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Bottom section: Insights + AI Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Insights panel */}
            <div className="lg:col-span-7">
              <InsightsPanel insights={hasData ? [] : DEMO_INSIGHTS} />
            </div>

            {/* AI Analysis card */}
            <div className="lg:col-span-5">
              <Card className="bg-[var(--card)] border-border/50 overflow-hidden relative min-h-[280px]">
                {/* Ambient glow orbs */}
                <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full animate-pulse-glow pointer-events-none"
                  style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.18) 0%, transparent 70%)' }} />
                <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full pointer-events-none"
                  style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)' }} />

                <CardContent className="relative z-10 p-5 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-bold uppercase tracking-widest">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L14.5 9H22L16 13.5L18 21L12 16.5L6 21L8 13.5L2 9H9.5L12 2Z" fill="currentColor" />
                      </svg>
                      AI Analysis
                    </div>
                  </div>

                  <h3 className="text-xl font-extrabold mb-4 font-[family-name:var(--font-display)] leading-tight text-foreground">
                    Executive<br />Insights
                  </h3>

                  <AnimatePresence mode="wait">
                    {isGenerating ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 flex-1">
                        <Skeleton className="skeleton-shimmer h-3.5 rounded-full w-full" />
                        <Skeleton className="skeleton-shimmer h-3.5 rounded-full w-5/6" />
                        <Skeleton className="skeleton-shimmer h-3.5 rounded-full w-4/6" />
                        <Skeleton className="skeleton-shimmer h-3.5 rounded-full w-full mt-2" />
                        <Skeleton className="skeleton-shimmer h-3.5 rounded-full w-3/6" />
                        <Progress value={65} className="h-1 mt-2 [&>div]:bg-[var(--primary)]" />
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex-1"
                      >
                        <div className="text-sm leading-relaxed text-[var(--muted-foreground)] whitespace-pre-line">
                          {hasData
                            ? (insights || 'Upload data to get AI-powered insights about your dataset.')
                            : 'Revenue is trending upward with a strong December finish. North America continues to lead growth. Consider expanding EMEA infrastructure ahead of Q1 demand.'}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>

        {/* Data table */}
        {hasData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
          >
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-4 px-5">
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
              <CardContent className="p-0 px-5 pb-5">
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border/50 bg-secondary/30">
                        {headers.map((h, i) => (
                          <th key={h} className="px-4 py-3 font-medium text-muted-foreground text-xs tracking-wide first:pl-4 last:pr-4">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {data.slice(0, 5).map((row: any, rowIdx: number) => (
                        <tr key={rowIdx} className="hover:bg-secondary/20 transition-colors">
                          {headers.map((h) => (
                            <td key={h} className={cn(
                              "px-4 py-3 whitespace-nowrap text-sm first:pl-4 last:pr-4",
                              typeof row[h] === 'number' && "font-mono text-right tabular-nums",
                              "text-foreground"
                            )}>
                              {String(row[h] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {data.length > 5 && (
                  <p className="text-xs text-muted-foreground mt-3 px-4">
                    + {data.length - 5} more rows in dataset
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};