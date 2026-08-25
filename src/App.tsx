import React, { useState, useEffect } from 'react';
import { OnboardingData, JournalEntry, ChatMessage, InsightsData } from './types';
import { INITIAL_JOURNAL_ENTRIES } from './data';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import JournalTab from './components/JournalTab';
import InsightsTab from './components/InsightsTab';
import CompanionTab from './components/CompanionTab';
import ProfileTab from './components/ProfileTab';
import MindfulTab from './components/MindfulTab';
import { BookOpen, Brain, MessageSquare, User, Sun, Moon, Sparkles, Compass } from 'lucide-react';

export default function App() {
  // 1. Core State
  const [profile, setProfile] = useState<OnboardingData | null>(() => {
    const saved = localStorage.getItem('mindmitra_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [showOnboarding, setShowOnboarding] = useState(false);

  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('mindmitra_entries');
    return saved ? JSON.parse(saved) : INITIAL_JOURNAL_ENTRIES;
  });

  const [insights, setInsights] = useState<InsightsData | null>(() => {
    const saved = localStorage.getItem('mindmitra_insights');
    return saved ? JSON.parse(saved) : null;
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('mindmitra_chat');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'journal' | 'insights' | 'mindful' | 'companion' | 'profile'>('journal');
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('mindmitra_dark_mode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // 2. LocalStorage Persistence Syncing
  useEffect(() => {
    if (profile) {
      localStorage.setItem('mindmitra_profile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('mindmitra_profile');
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('mindmitra_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (insights) {
      localStorage.setItem('mindmitra_insights', JSON.stringify(insights));
    } else {
      localStorage.removeItem('mindmitra_insights');
    }
  }, [insights]);

  useEffect(() => {
    localStorage.setItem('mindmitra_chat', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('mindmitra_dark_mode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // 3. Callback Handlers
  const handleOnboardingComplete = (data: OnboardingData) => {
    setProfile(data);
    setActiveTab('journal');
  };

  const handleAddEntry = (text: string, mood: number) => {
    const newEntry: JournalEntry = {
      id: 'entry-' + Date.now(),
      date: '2026-06-27', // Use today's simulated baseline date
      text,
      mood,
    };
    setEntries((prev) => [newEntry, ...prev]);
  };

  const handleResetEntries = () => {
    if (window.confirm('Are you sure you want to revert your journal to the original 7-day demo entries? This will delete your custom logged items.')) {
      setEntries(INITIAL_JOURNAL_ENTRIES);
      setInsights(null);
    }
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
    setChatHistory((prev) => [...prev, msg]);
  };

  const handleClearChatHistory = () => {
    if (window.confirm('Do you want to clear your conversation history with MindMitra?')) {
      setChatHistory([]);
    }
  };

  const handleUpdateProfile = (updated: OnboardingData) => {
    setProfile(updated);
  };

  const handleLogOut = () => {
    if (window.confirm('Reset all MindMitra applet data and clear local session state?')) {
      setProfile(null);
      setShowOnboarding(false);
      setEntries(INITIAL_JOURNAL_ENTRIES);
      setInsights(null);
      setChatHistory([]);
      setActiveTab('journal');
    }
  };

  // If onboarding is not completed, enforce the landing / onboarding wizard
  if (!profile) {
    if (showOnboarding) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
    }
    return <LandingPage onStart={() => setShowOnboarding(true)} />;
  }

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 ${
        isDarkMode
          ? 'bg-slate-950 text-slate-100 selection:bg-teal-500/30'
          : 'bg-[#f8fafc] text-slate-900 selection:bg-teal-500/20'
      }`}
    >
      {/* Container wrapper centering content on desktop, mobile-first design */}
      <div className="w-full max-w-2xl mx-auto flex flex-col min-h-screen relative pb-28">
        
        {/* Upper Header Nav */}
        <header
          className={`flex items-center justify-between px-6 py-4 border-b transition-colors ${
            isDarkMode ? 'border-slate-900 bg-slate-950/80' : 'border-slate-200/80 bg-white/80'
          } sticky top-0 z-40 backdrop-blur-md`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black tracking-tight bg-gradient-to-r from-teal-400 to-cyan-500 bg-clip-text text-transparent">
                  MindMitra
                </h1>
                <span className="text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  {profile.exam}
                </span>
              </div>
              <p className={`text-[9px] font-semibold tracking-wider uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Student Wellness Companion
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle in Header */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isDarkMode
                  ? 'border-slate-850 bg-slate-900/50 text-amber-400 hover:text-amber-300'
                  : 'border-slate-200 bg-slate-100 text-indigo-600 hover:text-indigo-500'
              }`}
              title={isDarkMode ? 'Switch to Warm Light Theme' : 'Switch to Midnight Dark Theme'}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Quick Profile / Settings shortcut */}
            <button
              onClick={() => setActiveTab('profile')}
              className={`text-xs font-bold px-3 py-2 border rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                  : isDarkMode
                  ? 'border-slate-850 bg-slate-900/40 text-slate-300 hover:text-teal-400'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:text-teal-600'
              }`}
              title="Open Profile & Settings"
            >
              <User className="w-3.5 h-3.5" />
              <span>{profile.name.split(' ')[0]}</span>
            </button>
          </div>
        </header>

        {/* Tab Contents */}
        <main className="flex-1 p-5 overflow-x-hidden">
          {activeTab === 'journal' && (
            <JournalTab
              entries={entries}
              onAddEntry={handleAddEntry}
              onResetEntries={handleResetEntries}
              profile={profile}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsTab
              entries={entries}
              profile={profile}
              insights={insights}
              onUpdateInsights={setInsights}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'mindful' && (
            <MindfulTab entries={entries} profile={profile} />
          )}

          {activeTab === 'companion' && (
            <CompanionTab
              entries={entries}
              profile={profile}
              chatHistory={chatHistory}
              onAddChatMessage={handleAddChatMessage}
              onClearChatHistory={handleClearChatHistory}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              isDarkMode={isDarkMode}
              onToggleDarkMode={setIsDarkMode}
              onClearChatHistory={handleClearChatHistory}
              onResetData={handleLogOut}
              entriesCount={entries.length}
              entries={entries}
            />
          )}
        </main>

        {/* Bottom Tab Navigation Bar - 5 responsive tab items */}
        <nav
          className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 py-3 border-t backdrop-blur-lg flex justify-around items-center z-40 transition-colors ${
            isDarkMode ? 'bg-slate-950/90 border-slate-900' : 'bg-white/90 border-slate-200'
          }`}
        >
          {/* Tab 1: Journal */}
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex flex-col items-center gap-1 py-1 transition-all flex-1 cursor-pointer ${
              activeTab === 'journal'
                ? 'text-teal-500 dark:text-teal-400'
                : isDarkMode
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold">Journal</span>
          </button>

          {/* Tab 2: Insights */}
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex flex-col items-center gap-1 py-1 transition-all flex-1 cursor-pointer ${
              activeTab === 'insights'
                ? 'text-teal-500 dark:text-teal-400'
                : isDarkMode
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Brain className="w-5 h-5" />
            <span className="text-[10px] font-bold">Insights</span>
          </button>

          {/* Tab 3: Mindful */}
          <button
            onClick={() => setActiveTab('mindful')}
            className={`flex flex-col items-center gap-1 py-1 transition-all flex-1 cursor-pointer ${
              activeTab === 'mindful'
                ? 'text-teal-500 dark:text-teal-400'
                : isDarkMode
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[10px] font-bold">Mindful</span>
          </button>

          {/* Tab 4: Companion */}
          <button
            onClick={() => setActiveTab('companion')}
            className={`flex flex-col items-center gap-1 py-1 transition-all flex-1 cursor-pointer ${
              activeTab === 'companion'
                ? 'text-teal-500 dark:text-teal-400'
                : isDarkMode
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" />
              {chatHistory.length === 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-teal-400 border border-slate-950 rounded-full animate-ping"></span>
              )}
            </div>
            <span className="text-[10px] font-bold">Companion</span>
          </button>

          {/* Tab 5: Profile & Settings */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 py-1 transition-all flex-1 cursor-pointer ${
              activeTab === 'profile'
                ? 'text-teal-500 dark:text-teal-400'
                : isDarkMode
                ? 'text-slate-500 hover:text-slate-300'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold">Profile</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
