import React, { useState } from 'react';
import { OnboardingData, JournalEntry } from '../types';
import { EXAMS, TONES } from '../data';
import {
  User,
  Phone,
  Shield,
  Sparkles,
  AlertCircle,
  Check,
  Heart,
  Edit3,
  Sun,
  Moon,
  Calendar,
  Clock,
  Download,
  Trash2,
  RotateCcw,
  CheckCircle2,
  MessageSquare,
  Flame,
  Award,
  ChevronRight,
  HelpCircle,
  ExternalLink,
  BookOpen,
} from 'lucide-react';

interface ProfileTabProps {
  profile: OnboardingData;
  onUpdateProfile: (data: OnboardingData) => void;
  isDarkMode: boolean;
  onToggleDarkMode: (value?: boolean) => void;
  onClearChatHistory?: () => void;
  onResetData?: () => void;
  entriesCount?: number;
  entries?: JournalEntry[];
}

export default function ProfileTab({
  profile,
  onUpdateProfile,
  isDarkMode,
  onToggleDarkMode,
  onClearChatHistory,
  onResetData,
  entriesCount = 0,
  entries = [],
}: ProfileTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [exam, setExam] = useState(profile.exam);
  const [examDate, setExamDate] = useState(profile.examDate);
  const [checkInTime, setCheckInTime] = useState(profile.checkInTime);
  const [tone, setTone] = useState(profile.tone);
  const [previewTone, setPreviewTone] = useState(profile.tone);
  const [successMsg, setSuccessMsg] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  const currentSimulatedDate = '2026-06-27';

  // Calculate live countdown to exam
  const calculateDaysRemaining = (targetDateStr: string) => {
    const today = new Date(currentSimulatedDate);
    const target = new Date(targetDateStr);
    const diff = target.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = calculateDaysRemaining(profile.examDate);
  const editingDaysRemaining = calculateDaysRemaining(examDate);

  const selectedExamData = EXAMS.find((e) => e.id === (isEditing ? exam : profile.exam)) || EXAMS[0];
  const activeToneData = TONES.find((t) => t.id === (isEditing ? tone : profile.tone)) || TONES[0];
  const previewToneData = TONES.find((t) => t.id === previewTone) || TONES[0];

  const handleExamChange = (examId: OnboardingData['exam']) => {
    setExam(examId);
    const selected = EXAMS.find((e) => e.id === examId);
    if (selected) {
      setExamDate(selected.defaultDate);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onUpdateProfile({
      name: name.trim(),
      exam,
      examDate,
      checkInTime,
      tone,
    });
    setIsEditing(false);
    setPreviewTone(tone);
    setSuccessMsg('Settings and profile updated successfully! All changes are live.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleCancelEdit = () => {
    setName(profile.name);
    setExam(profile.exam);
    setExamDate(profile.examDate);
    setCheckInTime(profile.checkInTime);
    setTone(profile.tone);
    setPreviewTone(profile.tone);
    setIsEditing(false);
  };

  const handleExportJournal = () => {
    try {
      const content = JSON.stringify(
        {
          student: profile.name,
          exam: profile.exam,
          examDate: profile.examDate,
          tone: profile.tone,
          exportDate: new Date().toISOString(),
          journalEntries: entries,
        },
        null,
        2
      );

      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MindMitra_${profile.name}_${profile.exam}_Reflections.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportNotice('Reflections exported successfully as JSON backup!');
      setTimeout(() => setExportNotice(''), 4000);
    } catch (err) {
      console.error(err);
      setExportNotice('Failed to export reflections. Please try again.');
    }
  };

  // Format date helper (e.g. May 3, 2027)
  const formatReadableDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* 1. Main Aspirant Profile Overview Card */}
      <div
        className={`p-6 rounded-3xl border transition-all shadow-md relative overflow-hidden ${
          isDarkMode
            ? 'bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-slate-800'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-teal-500/[0.04] blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 border-slate-800/60 dark:border-slate-800/80">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md shrink-0">
              {profile.name ? profile.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className={`text-lg font-black tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                  {profile.name}
                </h2>
                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-lg bg-teal-500/15 text-teal-400 border border-teal-500/25">
                  {profile.exam} Aspirant
                </span>
              </div>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Targeting <span className="font-semibold text-teal-400">{selectedExamData.name}</span> on{' '}
                <span className="font-semibold">{formatReadableDate(profile.examDate)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-xs font-bold text-teal-400 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 transition-all cursor-pointer shadow-sm"
              >
                <Edit3 className="w-4 h-4" />
                Edit Settings
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancelEdit}
                className={`text-xs font-bold flex items-center gap-1.5 px-3.5 py-2 rounded-xl border transition-all cursor-pointer ${
                  isDarkMode
                    ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Status Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {/* Target Countdown */}
          <div
            className={`p-3 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/50 border-slate-850' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-teal-400" />
              Countdown
            </div>
            <div className={`text-xs font-black mt-1 ${daysRemaining > 0 ? 'text-teal-400' : 'text-amber-400'}`}>
              {daysRemaining > 0 ? `${daysRemaining} Days Left` : daysRemaining === 0 ? 'Exam is Today!' : 'Exam Passed'}
            </div>
          </div>

          {/* Active Companion Tone */}
          <div
            className={`p-3 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/50 border-slate-850' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-teal-400" />
              Companion Tone
            </div>
            <div className={`text-xs font-bold mt-1 truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              {activeToneData.emoji} {activeToneData.name.split(' ')[0]}
            </div>
          </div>

          {/* Check-in reminder */}
          <div
            className={`p-3 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/50 border-slate-850' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3 text-teal-400" />
              Check-In Time
            </div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              {profile.checkInTime} Daily
            </div>
          </div>

          {/* Journal Entries Count */}
          <div
            className={`p-3 rounded-2xl border ${
              isDarkMode ? 'bg-slate-950/50 border-slate-850' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-teal-400" />
              Reflections
            </div>
            <div className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              {entriesCount} Logged
            </div>
          </div>
        </div>

        {/* Success Feedback Banner */}
        {successMsg && (
          <div className="mt-4 p-3.5 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl text-emerald-400 text-xs flex items-center gap-2.5 font-bold animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Export Notification */}
        {exportNotice && (
          <div className="mt-4 p-3.5 bg-teal-500/10 border border-teal-500/25 rounded-2xl text-teal-400 text-xs flex items-center gap-2.5 font-bold animate-fade-in">
            <Download className="w-4 h-4 shrink-0 text-teal-400" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* 2. Theme & Appearance Settings (Always accessible toggle) */}
      <div
        className={`p-6 rounded-3xl border transition-all space-y-4 ${
          isDarkMode
            ? 'bg-slate-900/40 border-slate-800/80'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-3 border-slate-800/60 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              {isDarkMode ? <Moon className="w-4 h-4 text-teal-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              Appearance & Theme Mode
            </h3>
            <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Switch between midnight dark for late-night study and daylight light mode.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleDarkMode(!isDarkMode)}
            className={`p-2.5 rounded-2xl border transition-all flex items-center gap-2 cursor-pointer ${
              isDarkMode
                ? 'bg-slate-950 border-slate-800 text-amber-400 hover:text-amber-300'
                : 'bg-slate-100 border-slate-200 text-indigo-600 hover:text-indigo-500'
            }`}
            title="Toggle theme mode"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="text-xs font-bold hidden sm:inline">
              {isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
            </span>
          </button>
        </div>

        {/* Theme Cards Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Midnight Dark Card */}
          <button
            type="button"
            onClick={() => onToggleDarkMode(true)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
              isDarkMode
                ? 'bg-slate-950 border-teal-500/50 shadow-[0_0_20px_rgba(20,184,166,0.1)]'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-slate-900 text-teal-400 border border-slate-800">
                  <Moon className="w-4 h-4" />
                </div>
                <div>
                  <div className={`text-xs font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                    Midnight Dark
                  </div>
                  <div className="text-[10px] text-teal-400 font-bold">Default Aspirant Theme</div>
                </div>
              </div>
              {isDarkMode && <Check className="w-4 h-4 text-teal-400" />}
            </div>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              Deep slate & obsidian tones tailored for late-night study sessions with zero blue-light glare.
            </p>
          </button>

          {/* Warm Daylight Card */}
          <button
            type="button"
            onClick={() => onToggleDarkMode(false)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
              !isDarkMode
                ? 'bg-white border-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.15)] ring-2 ring-teal-500/20'
                : 'bg-slate-950/40 border-slate-850 hover:border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <div className={`text-xs font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                    Warm Daylight
                  </div>
                  <div className="text-[10px] text-amber-500 font-bold">High Contrast Reading</div>
                </div>
              </div>
              {!isDarkMode && <Check className="w-4 h-4 text-teal-600" />}
            </div>
            <p className={`text-[11px] mt-2 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Soft off-white canvas with sharp typography for daytime revisions and reading focus.
            </p>
          </button>
        </div>
      </div>

      {/* 3. Editable Profile & Settings Form or Structured View */}
      {isEditing ? (
        <form
          onSubmit={handleSave}
          className={`p-6 rounded-3xl border transition-all space-y-6 animate-fade-in ${
            isDarkMode
              ? 'bg-slate-900/40 border-slate-800'
              : 'bg-white border-slate-200 shadow-md'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-800/60 dark:border-slate-800/80">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              <Edit3 className="w-4 h-4 text-teal-400" />
              Edit Exam Target & Companion Preferences
            </h3>
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
              Editing Mode
            </span>
          </div>

          {/* Aspirant Name / Nickname */}
          <div className="space-y-1.5">
            <label className={`text-xs font-bold block ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              Aspirant Name / Nickname
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name or nickname..."
              className={`w-full rounded-2xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all ${
                isDarkMode
                  ? 'bg-slate-950 border border-slate-800 text-slate-100 focus:border-teal-500'
                  : 'bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-500'
              }`}
            />
          </div>

          {/* Exam Category Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Target Competitive Exam
              </label>
              <span className="text-[10px] text-teal-400 font-bold">
                {selectedExamData.category}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXAMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleExamChange(item.id as OnboardingData['exam'])}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    exam === item.id
                      ? 'bg-teal-500/15 border-teal-500 text-teal-400 shadow-sm'
                      : isDarkMode
                      ? 'bg-slate-950/60 border-slate-850 text-slate-400 hover:text-slate-200'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">{item.id}</span>
                    {exam === item.id && <Check className="w-3.5 h-3.5 text-teal-400" />}
                  </div>
                  <div className="text-[10px] opacity-80 mt-0.5 truncate">{item.name}</div>
                </button>
              ))}
            </div>
            <p className={`text-[11px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {selectedExamData.description}
            </p>
          </div>

          {/* Date & Check-in Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Exam Target Date */}
            <div className="space-y-1.5">
              <label className={`text-xs font-bold flex items-center justify-between ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                <span>Target Exam Date</span>
                <span className="text-[10px] text-teal-400 font-semibold">
                  {editingDaysRemaining > 0 ? `${editingDaysRemaining} days remaining` : 'Target set'}
                </span>
              </label>
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className={`w-full rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                  isDarkMode
                    ? 'bg-slate-950 border border-slate-800 text-slate-100 focus:border-teal-500'
                    : 'bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-500'
                }`}
              />
            </div>

            {/* Daily Check-in Alert Time */}
            <div className="space-y-1.5">
              <label className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Daily Evening Reflection Time
              </label>
              <input
                type="time"
                required
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className={`w-full rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                  isDarkMode
                    ? 'bg-slate-950 border border-slate-800 text-slate-100 focus:border-teal-500'
                    : 'bg-slate-50 border border-slate-300 text-slate-900 focus:border-teal-500'
                }`}
              />
            </div>
          </div>

          {/* Preferred Companion Tone Selector */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className={`text-xs font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                Preferred Companion Tone Mode
              </label>
              <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider">
                Selects AI Personality
              </span>
            </div>

            <div className="space-y-2.5">
              {TONES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTone(item.id as OnboardingData['tone']);
                    setPreviewTone(item.id as OnboardingData['tone']);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                    tone === item.id
                      ? 'bg-teal-500/10 border-teal-500 shadow-sm'
                      : isDarkMode
                      ? 'bg-slate-950/60 border-slate-850 hover:border-slate-800'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xl shrink-0 mt-0.5">{item.emoji}</div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className={`text-xs font-black ${tone === item.id ? 'text-teal-400' : isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {item.name}
                      </div>
                      {tone === item.id ? (
                        <div className="w-5 h-5 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-700"></div>
                      )}
                    </div>
                    <div className="text-[10px] font-semibold text-teal-400/90">{item.tagline}</div>
                    <div className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Live Interactive Companion Voice Preview */}
            <div
              className={`p-4 rounded-2xl border mt-3 space-y-2 ${
                isDarkMode ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span className="text-[10px] font-black uppercase text-teal-400 tracking-wider">
                  Live Voice Preview &bull; {previewToneData.name}
                </span>
              </div>
              <p className={`text-xs italic leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                &ldquo;{previewToneData.previewQuote.replace('bacha', name || 'bacha')}&rdquo;
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              className={`flex-1 py-3 border rounded-2xl text-xs font-bold transition-all cursor-pointer text-center ${
                isDarkMode
                  ? 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-300'
                  : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer text-center"
            >
              Save All Changes
            </button>
          </div>
        </form>
      ) : (
        /* View Mode Details Card */
        <div
          className={`p-6 rounded-3xl border transition-all space-y-6 ${
            isDarkMode
              ? 'bg-slate-900/40 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-slate-800/60 dark:border-slate-800/80">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              <BookOpen className="w-4 h-4 text-teal-400" />
              Your Active Exam Roadmap & Tone
            </h3>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-[11px] font-bold text-teal-400 hover:underline cursor-pointer flex items-center gap-1"
            >
              Edit <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-2xl border space-y-1.5 ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Exam Category</div>
              <div className={`text-sm font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                {selectedExamData.name}
              </div>
              <div className="text-[11px] text-teal-400 font-semibold">{selectedExamData.category}</div>
              <p className={`text-[10px] leading-relaxed pt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {selectedExamData.description}
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border space-y-1.5 ${
                isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Companion Tone</div>
              <div className={`text-sm font-black flex items-center gap-1.5 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
                <span>{activeToneData.emoji}</span>
                <span>{activeToneData.name}</span>
              </div>
              <div className="text-[11px] text-teal-400 font-semibold">{activeToneData.tagline}</div>
              <p className={`text-[10px] leading-relaxed pt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {activeToneData.description}
              </p>
            </div>
          </div>

          {/* Active Voice Preview Quote */}
          <div
            className={`p-4 rounded-2xl border space-y-1.5 ${
              isDarkMode ? 'bg-slate-950/70 border-slate-850' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="text-[10px] text-teal-400 font-black uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              How MindMitra Talks To You Right Now
            </div>
            <p className={`text-xs italic leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              &ldquo;{activeToneData.previewQuote.replace('bacha', profile.name || 'bacha')}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* 4. Aspirant Data & Privacy Management Tools */}
      <div
        className={`p-6 rounded-3xl border transition-all space-y-4 ${
          isDarkMode
            ? 'bg-slate-900/40 border-slate-800'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-3 border-slate-800/60 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <h3 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
              <Shield className="w-4 h-4 text-teal-400" />
              Data Management & Privacy Controls
            </h3>
            <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Your study reflections and conversation logs remain 100% private in your browser.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Export reflections */}
          <button
            type="button"
            onClick={handleExportJournal}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
              isDarkMode
                ? 'bg-slate-950/60 border-slate-850 hover:border-teal-500/30'
                : 'bg-slate-50 border-slate-200 hover:border-teal-500/30'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <div className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  Export Reflections Backup
                </div>
                <div className="text-[10px] text-slate-400">Download formatted JSON/text logs</div>
              </div>
            </div>
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider self-end">
              Download File &rarr;
            </span>
          </button>

          {/* Clear AI Conversation */}
          {onClearChatHistory && (
            <button
              type="button"
              onClick={onClearChatHistory}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                isDarkMode
                  ? 'bg-slate-950/60 border-slate-850 hover:border-amber-500/30'
                  : 'bg-slate-50 border-slate-200 hover:border-amber-500/30'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <div className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                    Clear AI Chat History
                  </div>
                  <div className="text-[10px] text-slate-400">Start a fresh conversation thread</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider self-end">
                Clear Messages &rarr;
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 5. Verified Emergency Student Mental Health Help Desk */}
      <div
        className={`p-6 rounded-3xl border space-y-4 ${
          isDarkMode
            ? 'bg-rose-500/[0.02] border-rose-500/15'
            : 'bg-rose-50/50 border-rose-200'
        }`}
      >
        <div className="flex items-center gap-2.5 border-b pb-3 border-rose-500/10">
          <Heart className="w-5 h-5 text-rose-400 animate-pulse" />
          <div>
            <h3 className="text-sm font-black text-rose-500 dark:text-rose-400">
              Emergency Student Support & Crisis Help Desk
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Free &bull; 100% Confidential &bull; Verified National Helplines
            </p>
          </div>
        </div>

        <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          High-stakes competitive exam preparation in India can be overwhelming. If you ever feel exhausted, isolated, or in acute distress, please remember: your life and well-being are infinitely more valuable than any exam rank. Professional counselors are ready to support you 24/7.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {/* Tele-MANAS (Govt of India) */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h4 className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                  Tele-MANAS (Govt of India)
                </h4>
                <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
                  24/7 Toll-Free
                </span>
              </div>
              <p className={`text-[10px] mt-1 leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Ministry of Health initiative with 20+ regional Indian languages support.
              </p>
            </div>
            <a
              href="tel:14416"
              className="w-full text-center py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl font-black text-xs tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Call 14416 / 1800-891-4416
            </a>
          </div>

          {/* iCall (TISS) */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h4 className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                  iCall Psychological Helpline
                </h4>
                <span className="text-[9px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/20 px-1.5 py-0.5 rounded-md">
                  TISS Mumbai
                </span>
              </div>
              <p className={`text-[10px] mt-1 leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Professional counseling for youth, exam stress, loneliness, and career anxiety.
              </p>
            </div>
            <a
              href="tel:9152987821"
              className="w-full text-center py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl font-black text-xs tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Call 9152987821
            </a>
          </div>

          {/* Vandrevala Foundation */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h4 className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                  Vandrevala Foundation
                </h4>
                <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
                  24/7 Available
                </span>
              </div>
              <p className={`text-[10px] mt-1 leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Trained psychological counselors providing immediate confidential support.
              </p>
            </div>
            <a
              href="tel:9999666555"
              className="w-full text-center py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl font-black text-xs tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Call 9999-666-555
            </a>
          </div>

          {/* KIRAN National Helpline */}
          <div
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h4 className={`text-xs font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                  KIRAN Mental Health Line
                </h4>
                <span className="text-[9px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded-md">
                  Govt Helpline
                </span>
              </div>
              <p className={`text-[10px] mt-1 leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Depression, anxiety, stress management, and emotional support.
              </p>
            </div>
            <a
              href="tel:18005990019"
              className="w-full text-center py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl font-black text-xs tracking-wide uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Call 1800-599-0019
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
