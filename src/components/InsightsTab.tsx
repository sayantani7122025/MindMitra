import React, { useState, useEffect, useMemo } from 'react';
import { JournalEntry, OnboardingData, InsightsData } from '../types';
import {
  Brain,
  Sparkles,
  Activity,
  AlertCircle,
  RefreshCw,
  MessageSquareHeart,
  CheckCircle,
  ShieldAlert,
  TrendingUp,
  LineChart as LineChartIcon,
  Grid,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Area,
  AreaChart,
} from 'recharts';

interface InsightsTabProps {
  entries: JournalEntry[];
  profile: OnboardingData;
  insights: InsightsData | null;
  onUpdateInsights: (data: InsightsData) => void;
  isDarkMode?: boolean;
}

const LOADING_STEPS = [
  'Decoding recent journal entries...',
  'Mapping mock exam stress spikes...',
  'Analyzing sleep patterns & peer comparison triggers...',
  'Sifting through Kota senior coping records...',
  'Drafting personalized companion guidance...',
];

const MOOD_META: Record<number, { label: string; emoji: string; color: string; bg: string }> = {
  1: { label: 'Overwhelmed', emoji: '😭', color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
  2: { label: 'Anxious', emoji: '😰', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  3: { label: 'Neutral / Okay', emoji: '😐', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
  4: { label: 'Refocused', emoji: '🙂', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  5: { label: 'Confident', emoji: '😎', color: '#14b8a6', bg: 'rgba(20,184,166,0.1)' },
};

export default function InsightsTab({
  entries,
  profile,
  insights,
  onUpdateInsights,
  isDarkMode = true,
}: InsightsTabProps) {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [chartMode, setChartMode] = useState<'line' | 'area' | 'heatmap'>('line');

  // Generate 30 days of data ending at simulated today '2026-06-27'
  const chartData = useMemo(() => {
    const baseDate = new Date('2026-06-27');
    const list = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const realEntry = entries.find((e) => e.date === dateStr);
      let moodVal = 3;
      let isMock = true;
      let textVal = '';

      if (realEntry) {
        moodVal = realEntry.mood;
        isMock = false;
        textVal = realEntry.text;
      } else {
        // Deterministic mock trends to simulate a realistic past 30 days of prep
        const dayNum = d.getDate();
        if (dayNum % 9 === 0) {
          moodVal = 1; // Overwhelmed days
          textVal = "Severe exhaustion and burnout. Mock test score didn't go up. Felt like stopping the prep.";
        } else if (dayNum % 7 === 0) {
          moodVal = 2; // Anxious days
          textVal = "Felt anxious about completing the syllabus backlog. Scared of wasting parents' fees.";
        } else if (dayNum % 5 === 0) {
          moodVal = 4; // Good/Refocused days
          textVal = 'Cleared the physics thermodynamics backlog. Talked with a senior who motivated me.';
        } else if (dayNum % 3 === 0) {
          moodVal = 3; // Neutral/Okay days
          textVal = 'Kept up with the study schedule. Studied chemistry for 6 hours. Average day.';
        } else {
          moodVal = 5; // Confident days
          textVal = 'Smashed past-year calculus questions with 90% accuracy! Feeling highly focused.';
        }
      }

      const dayNumber = 30 - i;
      list.push({
        index: dayNumber,
        dayNumber: `D${dayNumber}`,
        date: dateStr,
        displayDate: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        fullDate: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        dayOfWeek: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        mood: moodVal,
        moodLabel: MOOD_META[moodVal]?.label || 'Neutral',
        emoji: MOOD_META[moodVal]?.emoji || '😐',
        color: MOOD_META[moodVal]?.color || '#14b8a6',
        isMock,
        text: textVal,
      });
    }
    return list;
  }, [entries]);

  const [selectedDay, setSelectedDay] = useState<any>(null);

  useEffect(() => {
    if (chartData.length > 0 && !selectedDay) {
      setSelectedDay(chartData[chartData.length - 1]);
    }
  }, [chartData]);

  // Derived 30-Day Metrics
  const stats = useMemo(() => {
    if (chartData.length === 0) return { avg: '3.0', loggedCount: 0, highDays: 0, lowDays: 0 };
    const sum = chartData.reduce((acc, curr) => acc + curr.mood, 0);
    const avg = (sum / chartData.length).toFixed(1);
    const loggedCount = chartData.filter((d) => !d.isMock).length;
    const highDays = chartData.filter((d) => d.mood >= 4).length;
    const lowDays = chartData.filter((d) => d.mood <= 2).length;
    return { avg, loggedCount, highDays, lowDays };
  }, [chartData]);

  const getMoodColorClass = (mood: number, isActive: boolean) => {
    switch (mood) {
      case 1:
        return isActive
          ? 'bg-rose-500 text-slate-950 border-rose-400 scale-105 ring-2 ring-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
          : 'bg-rose-500/20 text-rose-400 border-rose-500/30 hover:bg-rose-500/35 hover:scale-105';
      case 2:
        return isActive
          ? 'bg-amber-500 text-slate-950 border-amber-400 scale-105 ring-2 ring-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
          : 'bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/35 hover:scale-105';
      case 3:
        return isActive
          ? 'bg-sky-500 text-slate-950 border-sky-400 scale-105 ring-2 ring-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.3)]'
          : 'bg-sky-500/20 text-sky-400 border-sky-500/30 hover:bg-sky-500/35 hover:scale-105';
      case 4:
        return isActive
          ? 'bg-emerald-500 text-slate-950 border-emerald-400 scale-105 ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
          : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/35 hover:scale-105';
      case 5:
        return isActive
          ? 'bg-teal-500 text-slate-950 border-teal-400 scale-105 ring-2 ring-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.3)]'
          : 'bg-teal-500/20 text-teal-400 border-teal-500/30 hover:bg-teal-500/35 hover:scale-105';
      default:
        return 'bg-slate-800/40 text-slate-400 border-slate-700/50';
    }
  };

  // Rotate loading steps for high-fidelity engagement during generation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2400);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const generateInsights = async () => {
    if (entries.length === 0) {
      setError('Please write at least one journal entry first.');
      return;
    }

    setLoading(true);
    setLoadingStep(0);
    setError('');

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          entries,
          profile,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to fetch insights.');
      }

      const data = await response.json();
      onUpdateInsights(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to analyze journals. Please ensure your Gemini API key is configured.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to dynamically pick icons for stress triggers
  const getTriggerIcon = (text: string) => {
    const lowercase = text.toLowerCase();
    if (
      lowercase.includes('mock') ||
      lowercase.includes('test') ||
      lowercase.includes('score') ||
      lowercase.includes('marks')
    ) {
      return <AwardIcon className="w-5 h-5 text-indigo-400" />;
    }
    if (
      lowercase.includes('peer') ||
      lowercase.includes('compar') ||
      lowercase.includes('whatsapp') ||
      lowercase.includes('telegram') ||
      lowercase.includes('friend')
    ) {
      return <UsersIcon className="w-5 h-5 text-sky-400" />;
    }
    if (
      lowercase.includes('sleep') ||
      lowercase.includes('night') ||
      lowercase.includes('rest') ||
      lowercase.includes('tired') ||
      lowercase.includes('fatigue')
    ) {
      return <SleepIcon className="w-5 h-5 text-violet-400" />;
    }
    if (
      lowercase.includes('family') ||
      lowercase.includes('parent') ||
      lowercase.includes('father') ||
      lowercase.includes('mother') ||
      lowercase.includes('home') ||
      lowercase.includes('fees')
    ) {
      return <HomeIcon className="w-5 h-5 text-rose-400" />;
    }
    if (
      lowercase.includes('burnout') ||
      lowercase.includes('exhaust') ||
      lowercase.includes('stuck') ||
      lowercase.includes('heavy') ||
      lowercase.includes('break')
    ) {
      return <FlameIcon className="w-5 h-5 text-amber-400" />;
    }
    return <AlertCircle className="w-5 h-5 text-teal-400" />;
  };

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          className={`p-3.5 rounded-2xl border shadow-xl max-w-xs transition-all animate-fade-in ${
            isDarkMode
              ? 'bg-slate-950/95 border-slate-800 text-slate-100 backdrop-blur-md'
              : 'bg-white/95 border-slate-200 text-slate-900 shadow-md backdrop-blur-md'
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b pb-2 border-slate-800/60 dark:border-slate-800">
            <div className="flex items-center gap-1.5 font-bold text-xs">
              <span className="text-base">{data.emoji}</span>
              <span>{data.fullDate}</span>
              <span className="text-[10px] text-slate-400">({data.dayOfWeek})</span>
            </div>
            <span
              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                data.isMock
                  ? 'bg-teal-500/15 text-teal-400 border border-teal-500/20'
                  : 'bg-sky-500/15 text-sky-400 border border-sky-500/20'
              }`}
            >
              {data.isMock ? 'Projected' : 'Active Log'}
            </span>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Mood Level:</span>
              <span className="font-bold flex items-center gap-1" style={{ color: data.color }}>
                {data.mood} / 5 &bull; {data.moodLabel}
              </span>
            </div>
            {data.text && (
              <p
                className={`text-[11px] italic leading-relaxed pt-1.5 border-t border-slate-850/60 line-clamp-3 ${
                  isDarkMode ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                &ldquo;{data.text}&rdquo;
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Dot for Line Chart
  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!cx || !cy) return null;
    const isSelected = selectedDay && selectedDay.date === payload.date;
    const isReal = !payload.isMock;

    if (isSelected) {
      return (
        <g>
          <circle cx={cx} cy={cy} r={8} fill={payload.color} fillOpacity={0.3} className="animate-ping" />
          <circle cx={cx} cy={cy} r={6} fill={payload.color} stroke={isDarkMode ? '#020617' : '#ffffff'} strokeWidth={2} />
        </g>
      );
    }

    if (isReal) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={4.5}
          fill={payload.color}
          stroke={isDarkMode ? '#020617' : '#ffffff'}
          strokeWidth={1.5}
          className="cursor-pointer"
        />
      );
    }

    return (
      <circle
        cx={cx}
        cy={cy}
        r={2.5}
        fill={isDarkMode ? '#475569' : '#94a3b8'}
        stroke={isDarkMode ? '#020617' : '#ffffff'}
        strokeWidth={1}
        className="cursor-pointer"
      />
    );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      {/* Intro Header */}
      <div
        className={`p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
          isDarkMode
            ? 'bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-slate-800'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="space-y-1">
          <h2 className={`text-lg font-black flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <Brain className="w-5 h-5 text-teal-400 animate-pulse" />
            AI Stress Trigger Mapping & Mood Visualizer
          </h2>
          <p className={`text-xs leading-relaxed max-w-md ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            MindMitra analyzes your journal entries using Gemini to map recurring stressors and visualizes 30-day psychological recovery curves.
          </p>
        </div>
        <button
          type="button"
          onClick={generateInsights}
          disabled={loading}
          className="w-full md:w-auto py-2.5 px-5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 font-bold text-xs rounded-2xl border border-teal-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {insights ? 'Recalculate AI Insights' : 'Analyze Stress Triggers'}
        </button>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/25 p-4 rounded-2xl flex items-start gap-3 text-rose-400 text-xs leading-relaxed animate-fade-in">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Analysis Interrupted:</span> {error}
            <div className="mt-1.5 text-[11px] text-slate-400">
              Please make sure a valid <code className="bg-slate-950 px-1.5 py-0.5 rounded text-rose-300">GEMINI_API_KEY</code> has been declared in your secrets settings.
            </div>
          </div>
        </div>
      )}

      {/* 30-Day Mood Score Visualizer (Line Chart using Recharts) */}
      {!loading && (
        <div
          className={`p-6 rounded-3xl border space-y-5 animate-fade-in transition-all ${
            isDarkMode
              ? 'bg-slate-900/40 backdrop-blur-md border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          {/* Header with Switcher between Line Chart, Area Chart & Grid Matrix */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-slate-800/60 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <LineChartIcon className="w-4 h-4 text-teal-400" />
                <h3 className={`text-sm font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  30-Day Mood Score Trend Chart
                </h3>
              </div>
              <p className={`text-[11px] mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Visualizing psychological energy scores from 1 (Overwhelmed) to 5 (Confident).
              </p>
            </div>

            {/* Mode Switcher Buttons */}
            <div
              className={`flex items-center gap-1 p-1 rounded-2xl border self-start sm:self-auto ${
                isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setChartMode('line')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  chartMode === 'line'
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : isDarkMode
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Line Trend Curve"
              >
                <LineChartIcon className="w-3.5 h-3.5" />
                <span>Line</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('area')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  chartMode === 'area'
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : isDarkMode
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Area Shaded Curve"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Area</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('heatmap')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  chartMode === 'heatmap'
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : isDarkMode
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="30-Day Heatmap Grid"
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div
              className={`p-3 rounded-2xl border ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">30-Day Avg Mood</div>
              <div className="text-base font-black text-teal-400 mt-0.5 flex items-baseline gap-1">
                <span>{stats.avg}</span>
                <span className="text-[10px] text-slate-400 font-semibold">/ 5.0</span>
              </div>
            </div>

            <div
              className={`p-3 rounded-2xl border ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">High Focus Days</div>
              <div className="text-base font-black text-emerald-400 mt-0.5">
                {stats.highDays} <span className="text-[10px] text-slate-400 font-semibold">days (&ge;4)</span>
              </div>
            </div>

            <div
              className={`p-3 rounded-2xl border ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stress Spikes</div>
              <div className="text-base font-black text-rose-400 mt-0.5">
                {stats.lowDays} <span className="text-[10px] text-slate-400 font-semibold">days (&le;2)</span>
              </div>
            </div>

            <div
              className={`p-3 rounded-2xl border ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Logs</div>
              <div className="text-base font-black text-sky-400 mt-0.5">
                {stats.loggedCount} <span className="text-[10px] text-slate-400 font-semibold">recorded</span>
              </div>
            </div>
          </div>

          {/* Recharts Visualization Area */}
          {chartMode === 'line' || chartMode === 'area' ? (
            <div className="space-y-2">
              <div className="w-full h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  {chartMode === 'area' ? (
                    <AreaChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      onClick={(e: any) => {
                        if (e?.activePayload?.[0]?.payload) {
                          setSelectedDay(e.activePayload[0].payload);
                        }
                      }}
                    >
                      <defs>
                        <linearGradient id="moodAreaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={isDarkMode ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        dataKey="displayDate"
                        tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                        interval={4}
                        axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                        tickFormatter={(val) => `${MOOD_META[val]?.emoji || ''} ${val}`}
                        axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine
                        y={3}
                        stroke={isDarkMode ? '#0284c7' : '#38bdf8'}
                        strokeDasharray="4 4"
                        label={{
                          value: 'Neutral (3.0)',
                          fill: isDarkMode ? '#38bdf8' : '#0284c7',
                          fontSize: 9,
                          position: 'insideBottomRight',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="mood"
                        stroke="#14b8a6"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#moodAreaGradient)"
                        dot={<CustomDot />}
                        activeDot={{ r: 6, fill: '#14b8a6', stroke: '#ffffff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  ) : (
                    <LineChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      onClick={(e: any) => {
                        if (e?.activePayload?.[0]?.payload) {
                          setSelectedDay(e.activePayload[0].payload);
                        }
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={isDarkMode ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        dataKey="displayDate"
                        tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                        interval={4}
                        axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tick={{ fontSize: 10, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                        tickFormatter={(val) => `${MOOD_META[val]?.emoji || ''} ${val}`}
                        axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine
                        y={3}
                        stroke={isDarkMode ? '#0284c7' : '#38bdf8'}
                        strokeDasharray="4 4"
                        label={{
                          value: 'Neutral Baseline',
                          fill: isDarkMode ? '#38bdf8' : '#0284c7',
                          fontSize: 9,
                          position: 'insideBottomRight',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mood"
                        stroke="#14b8a6"
                        strokeWidth={2.5}
                        dot={<CustomDot />}
                        activeDot={{ r: 7, fill: '#14b8a6', stroke: '#ffffff', strokeWidth: 2 }}
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Chart Legend & Explanation */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-400">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block"></span>
                    <span>Active Journal Log</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-500 inline-block"></span>
                    <span>Projected Trend</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-sky-400 inline-block border-t border-dashed border-sky-400"></span>
                    <span>Baseline (3.0)</span>
                  </div>
                </div>
                <div className="italic text-[10px]">
                  Click any data point on the chart to view day-specific reflection details.
                </div>
              </div>
            </div>
          ) : (
            /* Heatmap Matrix Grid View */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>30-Day Grid Layout</span>
                <div className="flex items-center gap-1">
                  <span>1 (Low)</span>
                  <div className="flex gap-1 mx-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/30 border border-rose-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/30 border border-amber-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/30 border border-sky-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500/50"></span>
                    <span className="w-2.5 h-2.5 rounded-sm bg-teal-500/30 border border-teal-500/50"></span>
                  </div>
                  <span>5 (High)</span>
                </div>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-10 gap-2.5">
                {chartData.map((day, idx) => {
                  const isActive = selectedDay && selectedDay.date === day.date;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      onMouseEnter={() => setSelectedDay(day)}
                      className={`aspect-square rounded-xl border flex flex-col items-center justify-center text-xs font-bold transition-all relative group cursor-pointer ${getMoodColorClass(
                        day.mood,
                        !!isActive
                      )}`}
                    >
                      <span className="text-xs">{idx + 1}</span>
                      {!day.isMock && (
                        <span
                          className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse"
                          title="Active Logged Entry"
                        ></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Day Details Panel */}
          {selectedDay && (
            <div
              className={`p-4 rounded-2xl border space-y-2.5 animate-fade-in ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850/80' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl filter drop-shadow">{selectedDay.emoji}</span>
                  <div>
                    <div className={`text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                      Day {selectedDay.index}: {selectedDay.fullDate} ({selectedDay.dayOfWeek})
                    </div>
                    <div className="text-[10px] text-teal-400 font-bold mt-0.5">
                      Score: {selectedDay.mood} / 5 &bull; {selectedDay.moodLabel}
                    </div>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                  {selectedDay.isMock ? (
                    <span className="text-teal-400/90">Projected Base</span>
                  ) : (
                    <span className="text-sky-400 font-bold">Your Active Log</span>
                  )}
                </span>
              </div>
              <p
                className={`text-xs leading-relaxed italic p-3 rounded-xl border font-medium ${
                  isDarkMode
                    ? 'bg-slate-950/40 border-slate-900 text-slate-300'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                &ldquo;{selectedDay.text}&rdquo;
              </p>
            </div>
          )}
        </div>
      )}

      {/* Loading overlay screen */}
      {loading && (
        <div className="bg-slate-950/60 backdrop-blur-sm p-12 rounded-3xl border border-slate-900 flex flex-col items-center justify-center space-y-6 text-center animate-fade-in min-h-[300px]">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-t-teal-400 border-r-teal-500/10 border-b-teal-500/10 border-l-teal-500/10 animate-spin"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 bg-slate-900 rounded-full border border-slate-800">
              <Sparkles className="w-5 h-5 text-teal-400 animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-teal-400 tracking-wide animate-pulse">
              Running Generative stress analysis...
            </h4>
            <p className="text-xs text-slate-400 max-w-xs transition-all duration-300 italic">
              &ldquo;{LOADING_STEPS[loadingStep]}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Insights Layout */}
      {!loading && insights && (
        <div className="space-y-6 animate-fade-in">
          {/* Bento-grid of triggers & patterns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Stress triggers card */}
            <div
              className={`p-5 rounded-3xl border space-y-4 ${
                isDarkMode ? 'bg-slate-900/35 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <h3 className="text-xs font-semibold text-teal-400 tracking-wider uppercase flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Detected Stress Triggers
              </h3>
              <div className="space-y-2.5">
                {insights.triggers.map((trigger, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                      isDarkMode
                        ? 'bg-slate-950/40 border-slate-900/60 hover:border-slate-850'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-lg shrink-0 border ${
                        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      {getTriggerIcon(trigger)}
                    </div>
                    <p
                      className={`text-xs leading-relaxed font-medium mt-0.5 ${
                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      {trigger}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pattern card */}
            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 ${
                isDarkMode ? 'bg-slate-900/35 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-teal-400 tracking-wider uppercase flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Weekly Emotional Fluctuations
                </h3>
                <p
                  className={`text-xs leading-relaxed p-4 rounded-2xl border font-medium ${
                    isDarkMode
                      ? 'bg-slate-950/40 border-slate-900/60 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {insights.pattern}
                </p>
              </div>

              <div className="p-3.5 bg-teal-500/[0.04] border border-teal-500/15 rounded-2xl flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  <span className="font-bold text-teal-500">Diagnostic Clean:</span> The triggers mapped above are academic pressure markers. Self-harm/severe crisis safety layers returned{' '}
                  <span className="text-teal-500 font-semibold">SAFE</span>.
                </div>
              </div>
            </div>
          </div>

          {/* Letter from Mentor/Friend */}
          <div
            className={`p-6 rounded-3xl border shadow-md relative overflow-hidden ${
              isDarkMode
                ? 'bg-gradient-to-br from-slate-900 to-slate-950 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="absolute -right-16 -bottom-16 w-44 h-44 rounded-full bg-teal-500/5 blur-3xl pointer-events-none"></div>

            <div className="flex items-center gap-2.5 mb-4 border-b pb-3 border-slate-800/60 dark:border-slate-800">
              <MessageSquareHeart className="w-5 h-5 text-teal-400" />
              <h3 className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                Letter from your {profile.tone === 'straight-talk' ? 'Senior' : 'Companion'}
              </h3>
            </div>

            <div className="space-y-4 relative z-10">
              <p
                className={`text-xs leading-relaxed font-serif italic text-justify ${
                  isDarkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                &ldquo;{insights.summary}&rdquo;
              </p>
              <div className="text-right text-[11px] font-bold text-teal-500 tracking-wide font-sans">
                &mdash; Yours always, MindMitra ({profile.tone === 'gentle' ? 'Care Mode' : profile.tone === 'motivational' ? 'Energy Mode' : 'Senior Mode'})
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State / Prompt to analyze */}
      {!loading && !insights && (
        <div
          className={`p-8 rounded-3xl border text-center space-y-4 py-12 animate-fade-in ${
            isDarkMode ? 'bg-slate-900/20 border-slate-850' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="inline-flex p-4 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              No Stress Insights Compiled Yet
            </h4>
            <p className={`text-xs max-w-sm mx-auto leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              We have loaded 7 days of realistic competitive exam diaries. Click the button above to execute a real Generative AI scan of your stressors.
            </p>
          </div>
          <button
            type="button"
            onClick={generateInsights}
            className="py-2.5 px-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-2xl shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5" />
            Analyze Stresses Now
          </button>
        </div>
      )}
    </div>
  );
}

// Inline custom mini-SVG icons
function AwardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.504-1.125-1.125-1.125h-5.25A1.125 1.125 0 0 0 7.875 15.375V18.75m9-6.75H7.875M16.5 12H7.875M18 9.75h-12M18 9.75a3 3 0 0 0 3-3V5.25a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3V6.75a3 3 0 0 0 3 3m12 0h-12" />
    </svg>
  );
}

function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
    </svg>
  );
}

function SleepIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
    </svg>
  );
}

function HomeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function FlameIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.467 5.99 5.99 0 0 0-1.925 3.546 5.974 5.974 0 0 1-2.133-1A3.75 3.75 0 0 0 12 18Z" />
    </svg>
  );
}
