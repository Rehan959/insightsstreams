import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { getInsights, suggestCharts, predictColumn } from './lib/groq';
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
  const [prompt, setPrompt] = useState("");
  const [predictionResult, setPredictionResult] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);

  const handleDataLoaded = async (newData: any[]) => {
    setData(newData);
    setIsGenerating(true);
    setPredictionResult("");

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
    setPredictionResult("");
    setPrompt("");
  };

  const goHome = () => {
    reset();
  };

  const handleAskPrediction = async () => {
    if (!prompt.trim() || data.length === 0) return;

    setIsPredicting(true);
    setPredictionResult("");

    try {
      const headers = Object.keys(data[0]);
      const sampleRows = data.slice(0, 10);
      const summary = `Columns: ${headers.join(", ")}\nTotal Rows: ${data.length}\nSample Data: ${JSON.stringify(sampleRows)}`;

      // Parse tag name and optional column from prompt
      // Supports formats like: "sales", "revenue/profit", "age column"
      const parts = prompt.trim().split(/[\s/,]+/);
      const tagName = prompt.trim();
      const columnName = headers.find(h => 
        h.toLowerCase().includes(parts[0].toLowerCase()) ||
        parts.some(p => h.toLowerCase().includes(p.toLowerCase()))
      ) || parts[0];

      const prediction = await predictColumn(summary, tagName, columnName);
      setPredictionResult(prediction);
    } catch (error) {
      setPredictionResult("Failed to generate prediction. Please try again.");
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand/10">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Left: Title + Home redirect */}
          <div className="flex items-center gap-4">
            <button
              onClick={goHome}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              title="Go to Home"
            >
              <span className="font-bold text-lg font-[family-name:var(--font-display)] text-[#0F172A]">
                InsightStream
                <span className="text-brand ml-1 font-medium">AI</span>
              </span>
            </button>
            {data.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={goHome}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Back to Home
              </Button>
            )}
          </div>

          {/* Right: Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center shadow-lg glow-brand">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 18L8 10L12 14L16 6L20 12" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main>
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
            </div>

            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight font-[family-name:var(--font-display)] text-[#0F172A] mb-3">
                  InsightStream
                  <span className="text-brand ml-2 font-medium">AI</span>
                </h1>
                <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
                  Upload your raw data tables and let AI reveal the hidden stories within.
                  High-impact visualizations and data summaries in seconds.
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

                {/* Prediction input */}
                <div className="mt-4 space-y-2">
                  <label className="text-sm font-medium text-muted-foreground pl-1">
                    Predict by Tag / Column Name
                  </label>
                  <p className="text-xs text-muted-foreground pl-1">
                    Upload data first, then enter a tag or column name to get predictions about it
                  </p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. revenue, age, sales_region"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="flex-1 h-10 rounded-xl"
                      disabled={true}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && prompt.trim()) {
                          handleAskPrediction();
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      className="h-10 px-4 bg-[#0F172A] hover:bg-[#0F172A]/90 text-white shrink-0 rounded-xl"
                      disabled={true}
                    >
                      Predict
                    </Button>
                  </div>
                </div>

                {/* Feature grid - no emojis/icons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
                  {[
                    {
                      title: 'Simple Upload',
                      desc: 'Supports CSV and JSON file formats seamlessly.',
                      color: 'bg-brand/10 text-brand',
                      delay: '0.15s',
                    },
                    {
                      title: 'Auto-Charts',
                      desc: 'AI suggests the best visualization for your data.',
                      color: 'bg-blue-500/10 text-blue-500',
                      delay: '0.2s',
                    },
                    {
                      title: 'Smart Summaries',
                      desc: 'Key patterns and summaries generated by AI instantly.',
                      color: 'bg-purple-500/10 text-purple-500',
                      delay: '0.25s',
                    },
                  ].map((feature, i) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: parseFloat(feature.delay) }}
                    >
                      <Card className="hover:border-brand/30 transition-colors border-border/60 group cursor-default rounded-2xl">
                        <CardContent className="p-5">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-sm font-bold", feature.color)}>
                            {feature.title.charAt(0)}
                          </div>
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
              <>
                <Dashboard
                  data={data}
                  insights={insights}
                  isGenerating={isGenerating}
                  suggestions={suggestions}
                  onReset={reset}
                />

                {/* Prediction section - below dashboard */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                  className="mt-8"
                >
                  <Card className="border-border/50 bg-card overflow-hidden rounded-2xl">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-bold font-[family-name:var(--font-display)] text-foreground mb-2">
                        Predict by Tag / Column Name
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Enter a tag name or column name from your data to get AI-powered predictions and analysis about it.
                        <br />
                        <span className="text-xs">
                          Available columns: {Object.keys(data[0] || {}).join(', ')}
                        </span>
                      </p>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g. revenue, age, sales_region"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          className="flex-1 h-11 rounded-xl"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && prompt.trim()) {
                              handleAskPrediction();
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          className="h-11 px-6 bg-[#0F172A] hover:bg-[#0F172A]/90 text-white shrink-0 rounded-xl"
                          disabled={!prompt.trim() || isPredicting}
                          onClick={handleAskPrediction}
                        >
                          {isPredicting ? 'Analyzing...' : 'Predict'}
                        </Button>
                      </div>

                      {/* Prediction result */}
                      {(predictionResult || isPredicting) && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-5 p-4 rounded-xl bg-secondary/50 border border-border/50"
                        >
                          {isPredicting ? (
                            <div className="space-y-2">
                              <div className="h-3 bg-muted rounded-full w-full animate-pulse" />
                              <div className="h-3 bg-muted rounded-full w-4/5 animate-pulse" />
                              <div className="h-3 bg-muted rounded-full w-3/5 animate-pulse" />
                            </div>
                          ) : (
                            <div className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                              {predictionResult}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}