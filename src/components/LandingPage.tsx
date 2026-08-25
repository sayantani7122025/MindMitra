import React from 'react';
import { Sparkles, ArrowRight, Shield, Heart, HelpCircle, Lock, BookOpen, Brain, Activity } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-teal-500/30 flex flex-col font-sans">
      
      {/* Top minimalistic header */}
      <header className="border-b border-slate-900/80 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50">
        <div className="w-full max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-black tracking-tight bg-gradient-to-r from-teal-400 to-cyan-500 bg-clip-text text-transparent">
                MindMitra
              </span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block -mt-0.5">Exam Wellness</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-900/60 border border-slate-850 px-3 py-1.5 rounded-xl">
            🇮🇳 Built for Aspirants
          </div>
        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-6 py-10 space-y-16 pb-20">

        {/* HERO SECTION */}
        <section className="text-center space-y-6 pt-4 animate-fade-in" id="hero-section">
          {/* Subtle exam target badges */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            <span className="px-2.5 py-1 bg-slate-900/60 border border-slate-850 rounded-lg">JEE</span>
            <span className="px-2.5 py-1 bg-slate-900/60 border border-slate-850 rounded-lg">NEET</span>
            <span className="px-2.5 py-1 bg-slate-900/60 border border-slate-850 rounded-lg">UPSC</span>
            <span className="px-2.5 py-1 bg-slate-900/60 border border-slate-850 rounded-lg">CAT</span>
            <span className="px-2.5 py-1 bg-slate-900/60 border border-slate-850 rounded-lg">GATE</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-100 leading-tight">
              A companion who gets the weight of{' '}
              <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                Kota, backlogs, and mock tests.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
              MindMitra is a private, supportive workspace designed specifically for Indian competitive exam students. Track your patterns, release somatic tension, and talk things out without judgment.
            </p>
          </div>

          {/* Call To Action Button Block */}
          <div className="space-y-3 pt-4">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-[0_4px_20px_rgba(20,184,166,0.25)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer inline-flex items-center justify-center gap-2 tracking-wide uppercase"
              id="cta-start-btn"
            >
              Start Your Wellness Journal
              <ArrowRight className="w-4.5 h-4.5 stroke-[2.5px]" />
            </button>
            <p className="text-[10px] text-slate-500 font-bold tracking-wide uppercase">
              🔒 100% Free &bull; Fully Private &bull; Setup Takes 2 Minutes
            </p>
          </div>
        </section>

        {/* PROBLEM FRAMING SECTION */}
        <section className="bg-slate-900/30 p-6 rounded-3xl border border-slate-850 relative overflow-hidden" id="problem-framing">
          <div className="absolute -right-10 -bottom-10 w-28 h-28 rounded-full bg-teal-500/[0.02] blur-2xl pointer-events-none"></div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-pulse"></span>
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">The Reality of Prep</h3>
            </div>
            
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                &ldquo;You are trying to study 12 hours a day, but your brain is frozen over mock test performance. You look at online study forums, and the peer comparison makes your heart race. Your parents ask for updates, and the guilt feels heavy. You are tired of being told to just 'study harder.'&rdquo;
              </p>
              <div className="h-px bg-slate-850/80 my-2"></div>
              <p className="text-xs text-slate-400 leading-relaxed">
                We built MindMitra because competitive exams are tough enough. Your mental stamina shouldn't be the price you pay to clear them.
              </p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (3-STEP VISUAL) */}
        <section className="space-y-6" id="how-it-works">
          <div className="text-center space-y-1">
            <h3 className="text-xs font-black uppercase text-teal-400 tracking-widest">How It Works</h3>
            <h2 className="text-base font-black text-slate-200">Three simple tools built for late-night study breaks</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="p-5 bg-slate-950/40 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-xs">
                  01
                </div>
                <h4 className="text-xs font-bold text-slate-200">Journal Freely</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Log your daily studies, mock anxiety, or family expectations without holding back.
                </p>
              </div>
              <div className="text-[10px] text-teal-500 font-bold uppercase tracking-wider flex items-center gap-1.5 pt-1">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-5 bg-slate-950/40 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-xs">
                  02
                </div>
                <h4 className="text-xs font-bold text-slate-200">AI Spotlights Patterns</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  MindMitra visualizes your mood cycles, highlighting stress triggers before major mock exam days.
                </p>
              </div>
              <div className="text-[10px] text-cyan-500 font-bold uppercase tracking-wider flex items-center gap-1.5 pt-1">
                <Brain className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-5 bg-slate-950/40 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
                  03
                </div>
                <h4 className="text-xs font-bold text-slate-200">Targeted Somatics</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Trigger immediate physical stress-relief with rhythmic breathing and quick somatic breaks.
                </p>
              </div>
              <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1.5 pt-1">
                <Activity className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </section>

        {/* TRUST AND SAFETY SIGNAL SECTION */}
        <section className="bg-slate-900/10 border border-slate-900 p-5 rounded-2xl flex flex-col sm:flex-row gap-4 items-start" id="trust-safety">
          <div className="p-2.5 bg-teal-500/10 border border-teal-500/25 text-teal-400 rounded-xl shrink-0">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              Strict Privacy & Support Desk
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              We never share your personal journal or exam targets. MindMitra is a supportive self-care companion, not a medical diagnostic tool or psychiatric service. If you are ever feeling severe crisis, we point you to professional student counseling helplines on our Profile tab instantly.
            </p>
          </div>
        </section>

        {/* FINAL CALL TO ACTION SECTION */}
        <section className="text-center py-6 space-y-5 border-t border-slate-900/80 pt-10" id="final-cta">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase text-teal-400 tracking-wider">Ready to check-in?</h4>
            <p className="text-xs text-slate-400">Give your brain a dedicated safety cushion today.</p>
          </div>

          <button
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer inline-flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Enter MindMitra Setup
            <ArrowRight className="w-4.5 h-4.5 stroke-[2.5px]" />
          </button>
        </section>

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-slate-900/80 bg-slate-950/40 py-5 text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-auto">
        &copy; {new Date().getFullYear()} MindMitra &bull; Clean Minds, Confident Aspirants
      </footer>

    </div>
  );
}
