import React, { useState } from 'react';
import { JournalEntry, OnboardingData } from '../types';
import { INITIAL_JOURNAL_ENTRIES } from '../data';
import { Calendar, Flame, PenTool, RotateCcw, Smile, Heart, CheckCircle2, Award, Clock } from 'lucide-react';

interface JournalTabProps {
  entries: JournalEntry[];
  onAddEntry: (text: string, mood: number) => void;
  onResetEntries: () => void;
  profile: OnboardingData;
  isDarkMode?: boolean;
}

const MOOD_INFO = [
  { value: 1, emoji: '😭', label: 'Overwhelmed', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  { value: 2, emoji: '😰', label: 'Anxious', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { value: 3, emoji: '😐', label: 'Neutral/Okay', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { value: 4, emoji: '🙂', label: 'Good/Refocused', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  { value: 5, emoji: '😎', label: 'Confident', color: 'text-teal-400 bg-teal-500/10 border-teal-500/30' },
];

export default function JournalTab({ entries, onAddEntry, onResetEntries, profile, isDarkMode = true }: JournalTabProps) {
  const [text, setText] = useState('');
  const [mood, setMood] = useState(3);
  const [error, setError] = useState('');

  const currentLocalTime = '2026-06-27'; // Baseline simulated date for calculations

  // 1. Calculate Countdown
  const getCountdown = () => {
    const today = new Date(currentLocalTime);
    const target = new Date(profile.examDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `Exam completed! 🎉`;
    } else if (diffDays === 0) {
      return `Exam is TODAY! You've got this! 🌟`;
    } else {
      return `${diffDays} days to ${profile.exam}`;
    }
  };

  // 2. Calculate Streak
  const getStreak = () => {
    if (entries.length === 0) return 0;
    
    // Sort entries by date descending
    const sorted = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let streak = 0;
    const today = new Date(currentLocalTime);
    today.setHours(0, 0, 0, 0);
    
    // Check if latest logged entry is today or yesterday
    const latestEntryDate = new Date(sorted[0].date);
    latestEntryDate.setHours(0, 0, 0, 0);
    
    const diffTime = today.getTime() - latestEntryDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 1) {
      return 0; // Streak broken because no entry yesterday or today
    }
    
    let currentExpected = new Date(latestEntryDate);
    const checkedDates = new Set<string>();
    
    for (const entry of sorted) {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      const dateStr = entryDate.toISOString().split('T')[0];
      
      if (checkedDates.has(dateStr)) continue;
      
      const expectedStr = currentExpected.toISOString().split('T')[0];
      if (dateStr === expectedStr) {
        streak++;
        checkedDates.add(dateStr);
        currentExpected.setDate(currentExpected.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const streakValue = getStreak();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Please write a short reflection of your day.');
      return;
    }
    setError('');
    onAddEntry(text.trim(), mood);
    setText('');
    setMood(3);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner: Stats */}
      <div className="grid grid-cols-2 gap-3">
        {/* Streak card */}
        <div
          className={`p-4 rounded-3xl border flex items-center gap-3.5 shadow-sm transition-all ${
            isDarkMode
              ? 'bg-slate-900/50 backdrop-blur-md border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="p-2.5 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className={`text-xl font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{streakValue} Days</div>
            <div className={`text-[10px] font-bold tracking-wider uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Consistency Streak</div>
          </div>
        </div>

        {/* Countdown card */}
        <div
          className={`p-4 rounded-3xl border flex items-center gap-3.5 shadow-sm transition-all ${
            isDarkMode
              ? 'bg-slate-900/50 backdrop-blur-md border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="p-2.5 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className={`text-sm font-black line-clamp-1 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>{getCountdown()}</div>
            <div className={`text-[10px] font-bold tracking-wider uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Exam Countdown</div>
          </div>
        </div>
      </div>

      {/* Main Form */}
      <div
        className={`p-6 rounded-3xl border shadow-md transition-all ${
          isDarkMode
            ? 'bg-slate-900/40 backdrop-blur-md border-slate-800'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-base font-bold flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            <PenTool className="w-5 h-5 text-teal-400" />
            How did today feel, {profile.name}?
          </h2>
          <button
            onClick={onResetEntries}
            className={`text-[11px] font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              isDarkMode
                ? 'text-slate-400 hover:text-teal-400 bg-slate-950/40 border-slate-850 hover:border-teal-500/20'
                : 'text-slate-600 hover:text-teal-600 bg-slate-100 border-slate-200 hover:border-teal-500/30'
            }`}
            title="Reset journal history to baseline pre-populated 7 days"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Logs
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Text reflection */}
          <div className="space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Talk about your studies, mock scores, sleep levels, comparisons, family expectations, or any burnout you're feeling... Be honest. MindMitra is listening."
              rows={4}
              className={`w-full rounded-2xl p-4 text-xs leading-relaxed transition-all resize-none focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                isDarkMode
                  ? 'bg-slate-950/80 border border-slate-850 text-slate-100 placeholder-slate-500 focus:border-teal-500'
                  : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-teal-500'
              }`}
            />
            {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
          </div>

          {/* Emoji/Mood picker */}
          <div
            className={`space-y-3 p-4 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/40 border-slate-850/60' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-teal-400 tracking-wider uppercase flex items-center gap-1.5">
                <Smile className="w-4 h-4 text-teal-400" />
                Select Mood State
              </span>
              <span className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {MOOD_INFO.find((m) => m.value === mood)?.label}
              </span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={mood}
              onChange={(e) => setMood(parseInt(e.target.value))}
              className="w-full accent-teal-400 h-2 bg-slate-700/50 rounded-lg cursor-pointer"
            />

            {/* Tap Targets */}
            <div className="grid grid-cols-5 gap-1 pt-1.5">
              {MOOD_INFO.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setMood(item.value)}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer ${
                    mood === item.value
                      ? 'bg-teal-500/10 border-teal-500 text-teal-400 scale-105 shadow-sm'
                      : isDarkMode
                      ? 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                      : 'bg-transparent border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <span className="text-xl filter drop-shadow">{item.emoji}</span>
                  <span className="text-[9px] mt-1 font-bold select-none truncate max-w-full text-center">
                    {item.label.split('/')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit btn */}
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black rounded-2xl shadow-md hover:shadow-teal-500/15 active:scale-[0.99] transition-all cursor-pointer text-center text-xs uppercase tracking-wider"
          >
            Save Journal Log
          </button>
        </form>
      </div>

      {/* Entry Logs Timeline */}
      <div className="space-y-4">
        <h3 className={`text-xs font-bold tracking-wider uppercase flex items-center gap-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          <Calendar className="w-4 h-4 text-teal-400" />
          Your Journal History ({entries.length} entries)
        </h3>

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1.5 scrollbar-thin">
          {entries
            .slice()
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((entry) => {
              const moodObj = MOOD_INFO.find((m) => m.value === entry.mood);
              const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <div
                  key={entry.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isDarkMode
                      ? entry.mood === 1
                        ? 'border-rose-500/20 bg-rose-500/[0.02]'
                        : entry.mood === 2
                        ? 'border-amber-500/20 bg-amber-500/[0.02]'
                        : 'border-slate-800/80 bg-slate-900/40'
                      : entry.mood === 1
                      ? 'border-rose-300 bg-rose-50/50'
                      : entry.mood === 2
                      ? 'border-amber-300 bg-amber-50/50'
                      : 'border-slate-200 bg-white shadow-sm'
                  }`}
                >
                  {/* Metadata line */}
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl filter drop-shadow">{moodObj?.emoji}</span>
                      <div>
                        <div className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>{formattedDate}</div>
                        <div className={`text-[10px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{moodObj?.label}</div>
                      </div>
                    </div>
                    
                    {entry.isSample ? (
                      <span className="text-[9px] font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-lg border border-teal-500/20">
                        Demo Sample
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-lg border border-sky-500/20">
                        Logged
                      </span>
                    )}
                  </div>

                  {/* Reflection Text */}
                  <p className={`text-xs leading-relaxed mt-1 break-words p-3 rounded-xl border ${
                    isDarkMode
                      ? 'bg-slate-950/60 border-slate-900 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}>
                    {entry.text}
                  </p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
