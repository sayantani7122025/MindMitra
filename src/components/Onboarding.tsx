import React, { useState } from 'react';
import { OnboardingData } from '../types';
import { EXAMS, TONES } from '../data';
import { BookOpen, Sparkles, MessageCircle, Clock, Compass } from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: OnboardingData) => void;
  initialData?: OnboardingData;
}

export default function Onboarding({ onComplete, initialData }: OnboardingProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [exam, setExam] = useState<OnboardingData['exam']>(initialData?.exam || 'NEET');
  const [examDate, setExamDate] = useState(initialData?.examDate || '2027-05-03');
  const [checkInTime, setCheckInTime] = useState(initialData?.checkInTime || '21:00');
  const [tone, setTone] = useState<OnboardingData['tone']>(initialData?.tone || 'gentle');

  const handleExamChange = (selectedExamId: OnboardingData['exam']) => {
    setExam(selectedExamId);
    const selected = EXAMS.find((e) => e.id === selectedExamId);
    if (selected) {
      setExamDate(selected.defaultDate);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onComplete({
      name: name.trim(),
      exam,
      examDate,
      checkInTime,
      tone,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-radial from-slate-900 via-slate-950 to-black text-slate-100">
      <div className="w-full max-w-lg bg-slate-900/65 backdrop-blur-md p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-2">
            <Compass className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
            Meet MindMitra
          </h1>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Your personalized mental wellness companion to help you navigate the intense competitive exam grind.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Nickname */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-teal-400 uppercase tracking-wider">
              1. What should we call you?
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your nickname..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
              />
            </div>
          </div>

          {/* Step 2: Exam */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-teal-400 uppercase tracking-wider">
              2. Which exam are you preparing for?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {EXAMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleExamChange(item.id as OnboardingData['exam'])}
                  className={`py-3 px-2 rounded-2xl border text-xs font-medium transition-all ${
                    exam === item.id
                      ? 'bg-teal-500/10 border-teal-500 text-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.1)]'
                      : 'bg-slate-950/60 border-slate-850 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  {item.id}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Exam Date & Check-in Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-teal-400 uppercase tracking-wider">
                3. Exam Date
              </label>
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-teal-400 uppercase tracking-wider">
                4. Check-in Alert
              </label>
              <input
                type="time"
                required
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-slate-100 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all text-sm"
              />
            </div>
          </div>

          {/* Step 4: Tone Preferance */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-teal-400 uppercase tracking-wider">
              5. Choose Companion Tone
            </label>
            <div className="space-y-2">
              {TONES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTone(item.id as OnboardingData['tone'])}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                    tone === item.id
                      ? 'bg-teal-500/10 border-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.1)]'
                      : 'bg-slate-950/60 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <div className={`p-2 rounded-xl border ${
                    tone === item.id ? 'bg-teal-500/20 border-teal-500/30 text-teal-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    {item.id === 'gentle' ? (
                      <HeartIcon className="w-4 h-4" />
                    ) : item.id === 'motivational' ? (
                      <Sparkles className="w-4 h-4" />
                    ) : (
                      <MessageCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold ${tone === item.id ? 'text-teal-400' : 'text-slate-200'}`}>
                      {item.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold rounded-2xl shadow-lg hover:shadow-teal-500/25 active:scale-[0.98] transition-all cursor-pointer text-center text-sm"
          >
            Start My Wellness Journey
          </button>
        </form>
      </div>
    </div>
  );
}

function HeartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
      />
    </svg>
  );
}
