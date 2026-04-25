import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { getInsights, suggestCharts } from './lib/gemini';
import { Database, BrainCircuit, Settings, HelpCircle, Activity, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, CardContent } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Separator } from './components/ui/separator';
import { cn } from './lib/utils';

export default function App() {
  const [data, setData] = useState<any[]>([]);
  const [insights, setInsights] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [prompt, setPrompt] = useState("");

  const handleDataLoaded = async (newData: any[]) => {
    setData(newData);
    setIsGenerating(true);

    try {
      const headers = Object.keys(newData[0]);
      const sampleRows = newData.slice(0, 5);
      const summary = `Columns: ${headers.join(", ")}\nSample Data: ${JSON.stringify(sampleRows)}`;

      const [aiInsights, aiSuggestions] = await Promise.all([
        getInsights(summary),
        suggestCharts(headers, newData)
      ]);

      setInsights(aiInsights);
      setSuggestions(aiSuggestions);
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setData([]);
    setInsights("");
    setSuggestions([]);
  };

  const navItems = [
    { id: 'dashboard', icon: BrainCircuit, label: 'Dashboard' },
    { id: 'data', icon: Database, label: 'Data Sources' },
    { id: 'activity', icon: Activity, label: 'Activity' },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: 'help', icon: HelpCircle, label: 'Help' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand/10">
      <div className="flex">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-[72px] flex-col items-center py-6 bg-white border-r border-border z-50">
          {/* Logo */}
          <div className="mb-8 animate-fade-in stagger-1">
            <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center shadow-lg glow-brand">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 18L8 10L12 14L16 6L20 12" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-2 flex-1">
            {navItems.slice(0, 3).map((item, i) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200 group relative",
                  activeNav === item.id
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                title={item.label}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-transform",
                )} />
                {activeNav === item.id && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute left-0 w-[3px] h-6 bg-brand rounded-r-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </nav>

          {/* Bottom nav */}
          <div className="flex flex-col gap-2">
            {navItems.slice(3).map((item, i) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200",
                  activeNav === item.id
                    ? "bg-[#0F172A] text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                title={item.label}
              >
                <item.icon className="w-5 h-5" />
              </motion.button>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 lg:pl-[72px]">
          <div className="max-w-7xl mx-auto px-6 py-10">
            {/* Hero Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-12"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand mb-4">
                <span className="w-6 h-px bg-brand/40"></span>
                <span>Analytics Platform</span>
                <Zap className="w-3.5 h-3.5 text-brand fill-brand" />
              </div>

              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight font-[family-name:var(--font-display)] text-[#0F172A] mb-3">
                    InsightStream
                    <span className="text-brand ml-2 font-medium">AI</span>
                  </h1>
                  <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
                    Upload your raw data tables and let AI reveal the hidden stories within.
                    High-impact visualizations and executive insights in seconds.
                  </p>
                </div>

                <div className="hidden md:flex items-center gap-3 mt-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-white bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground"
                        style={{ zIndex: 4 - i }}
                      >
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">2,847</span> analyses run
                  </div>
                </div>
              </div>
            </motion.div>

            <Separator className="mb-10" />

            {/* Main section */}
            <section>
              {data.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                  className="max-w-2xl mx-auto mt-8"
                >
                  <FileUpload onDataLoaded={handleDataLoaded} isLoading={isGenerating} />

                  {/* Prompt input */}
                  <div className="mt-4 space-y-2">
                    <label className="text-sm font-medium text-muted-foreground pl-1">
                      Ask about your data
                    </label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g. What are the top 3 trends in this dataset?"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="flex-1 h-10"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && prompt.trim()) {
                            // Future: send to Gemini for custom analysis
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        className="h-10 px-4 bg-[#0F172A] hover:bg-[#0F172A]/90 text-white shrink-0"
                        disabled={!prompt.trim()}
                      >
                        Ask
                      </Button>
                    </div>
                  </div>

                  {/* Feature grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
                    {[
                      {
                        title: 'Simple Upload',
                        desc: 'Supports CSV and JSON file formats seamlessly.',
                        icon: '📁',
                        delay: '0.15s',
                      },
                      {
                        title: 'Auto-Charts',
                        desc: 'AI suggests the best visualization for your data.',
                        icon: '📊',
                        delay: '0.2s',
                      },
                      {
                        title: 'Smart Insights',
                        desc: 'Key trends identified by Gemini AI instantly.',
                        icon: '✨',
                        delay: '0.25s',
                      },
                    ].map((feature, i) => (
                      <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: parseFloat(feature.delay) }}
                      >
                        <Card className="hover:border-brand/30 transition-colors border-border/60 group cursor-default">
                          <CardContent className="p-5">
                            <div className="text-2xl mb-2">{feature.icon}</div>
                            <h4 className="font-semibold text-sm font-[family-name:var(--font-display)] mb-1">
                              {feature.title}
                            </h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {feature.desc}
                            </p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <Dashboard
                  data={data}
                  insights={insights}
                  isGenerating={isGenerating}
                  suggestions={suggestions}
                  onReset={reset}
                />
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white/80 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#0F172A] rounded-lg flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M4 18L8 10L12 14L16 6L20 12" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-bold text-sm font-[family-name:var(--font-display)]">InsightStream</span>
        </div>
        {data.length > 0 && (
          <Button variant="ghost" size="sm" onClick={reset} className="text-xs gap-1.5">
            New
          </Button>
        )}
      </div>
      <div className="lg:hidden h-14" /> {/* Spacer for mobile header */}
    </div>
  );
}