import React, { useState } from 'react';
import { JournalEntry, OnboardingData } from '../types';
import BreathingPlayer from './BreathingPlayer';
import { Sparkles, CheckCircle2, Circle, AlertCircle, Heart, Trophy, Compass, Flame, Smile } from 'lucide-react';

interface MindfulTabProps {
  entries: JournalEntry[];
  profile: OnboardingData;
}

interface StressExercise {
  id: string;
  title: string;
  timeNeeded: string;
  description: string;
  instruction: string;
}

export default function MindfulTab({ entries, profile }: MindfulTabProps) {
  // Determine latest mood from entries
  const latestEntry = entries[0];
  const latestMood = latestEntry ? latestEntry.mood : 3; // Default to neutral

  // Track completed exercise IDs
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [sessionStreak, setSessionStreak] = useState(() => {
    const saved = localStorage.getItem('mindmitra_mindful_streak');
    return saved ? parseInt(saved, 10) : 3; // Default motivational base streak
  });
  const [claimedToday, setClaimedToday] = useState(false);

  // Return customized list of stress relief actions based on current emotional state
  const getExercisesForMood = (mood: number): { category: string; description: string; icon: React.ReactNode; list: StressExercise[] } => {
    switch (mood) {
      case 1: // Overwhelmed
        return {
          category: 'Emergency Calm Down Protocol',
          description: 'High levels of exam pressure detected. Stop studying immediately and complete these de-escalation actions.',
          icon: <Flame className="w-5 h-5 text-rose-400 animate-pulse" />,
          list: [
            {
              id: 'overwhelmed-vagus',
              title: 'Vagus Nerve Reset',
              timeNeeded: '2 mins',
              description: 'Triggers deep autonomic nervous system cooling.',
              instruction: 'Gently place your palms over your warm eyelids. Take a deep breath. Keeping your head still, shift your eyes completely to the extreme right for 30 seconds, then repeat to the extreme left. Breathe deeply.',
            },
            {
              id: 'overwhelmed-grounding',
              title: '5-4-3-2-1 Grounding Shield',
              timeNeeded: '3 mins',
              description: 'Stops runaway adrenaline by redirecting sensory focus.',
              instruction: 'Look around your desk and name: 5 things you can see, 4 things you can physically touch, 3 distinct sounds you can hear, 2 things you can smell, and 1 positive affirmation about your worth beyond exam marks.',
            },
            {
              id: 'overwhelmed-unplug',
              title: 'Mute Study Noise',
              timeNeeded: '5 mins',
              description: 'Eliminates toxic comparison and panic in study forums.',
              instruction: 'Close all Telegram, WhatsApp, and Reddit exam discussion threads. Lock your screen. Lie down on the floor flat on your back and let your stomach rise and fall naturally for 5 minutes.',
            },
          ],
        };
      case 2: // Anxious
        return {
          category: 'Somatic Anxiety Release',
          description: 'Anxiety is a physical response built up in the body. Let us discharge it so your cognitive brain can take back control.',
          icon: <AlertCircle className="w-5 h-5 text-amber-400" />,
          list: [
            {
              id: 'anxious-pmr',
              title: 'Progressive Muscle Release',
              timeNeeded: '3 mins',
              description: 'Physically discharges stored tension from sitting.',
              instruction: 'Inhale deeply and shrug your shoulders up to your ears. Tense them as tight as you can for 5 seconds. Now exhale and drop them fully. Repeat 4 times. Feel the release of physical weight.',
            },
            {
              id: 'anxious-microtask',
              title: 'The "Single Topic" Syllabus Filter',
              timeNeeded: '2 mins',
              description: 'Eliminates paralysis by analysis.',
              instruction: 'Open a blank scrap paper. Write down exactly ONE topic, formula, or concept you can work on for just 15 minutes. Put everything else out of sight. Restricting your horizon reduces fear.',
            },
            {
              id: 'anxious-coldwater',
              title: 'Cold Water Somatic Shock',
              timeNeeded: '1 min',
              description: 'Stimulates the Mammalian Dive Reflex to instantly lower heart rate.',
              instruction: 'Go to the washroom and splash cold tap water onto your face and wrists 3 or 4 times. Take a slow, smooth breath. Notice the immediate thermal reset.',
            },
          ],
        };
      case 3: // Neutral / Okay
        return {
          category: 'Focus Tuning & Mental Recharge',
          description: 'You are doing fine. Let us optimize your posture, hydration, and hemisphere alignment to sustain your stamina.',
          icon: <Compass className="w-5 h-5 text-sky-400" />,
          list: [
            {
              id: 'neutral-nadi',
              title: 'Alternate Nostril Balancing (Nadi Shodhana)',
              timeNeeded: '3 mins',
              description: 'Balances logical and intuitive hemispheres for deep reading.',
              instruction: 'Block your right nostril with your thumb, inhale slowly through the left. Now block your left, open the right and exhale. Inhale through the right, block it, open and exhale left. Repeat for 2 minutes.',
            },
            {
              id: 'neutral-hydrate',
              title: 'Cognitive Hydration Boost',
              timeNeeded: '1 min',
              description: 'Fights physical fatigue and brain shrink.',
              instruction: 'Stand up, go grab a glass of pure drinking water. Sip it slowly while looking out of a window. Physical movement and hydration prevent cognitive drop-offs during long prep shifts.',
            },
            {
              id: 'neutral-stretch',
              title: 'Spinal Alignment Stretch',
              timeNeeded: '2 mins',
              description: 'Re-oxygenates the spine and neck muscles.',
              instruction: 'Inhale and raise both arms to the ceiling, interlocking your fingers. Reach as high as you can. Bend gently to the left, then to the right. Roll your head in gentle circles to release sub-occipital fatigue.',
            },
          ],
        };
      case 4: // Good
        return {
          category: 'Positive Momentum Amplification',
          description: 'Excellent energy. Let us lock this positive study state into your long-term psychological memory.',
          icon: <Smile className="w-5 h-5 text-emerald-400" />,
          list: [
            {
              id: 'good-winlog',
              title: 'The Daily "Smashed It" Entry',
              timeNeeded: '2 mins',
              description: 'Reinforces the feeling of competence.',
              instruction: 'Write down exactly one difficult concept, mock question, or topic backlog you confidently solved today. Acknowledge your hard work in tackling it.',
            },
            {
              id: 'good-anchor',
              title: 'Gratitude Spark Anchor',
              timeNeeded: '1 min',
              description: 'Balances academic goals with life connection.',
              instruction: 'Think of one person, friend, teacher, or family member who has supported you or made you smile recently. Send them a quick 1-sentence text saying thanks, or just send them a silent wish of peace.',
            },
          ],
        };
      case 5: // Confident / Peak Focus
      default:
        return {
          category: 'Peak State Mental Anchor',
          description: 'You are in the zone! Let us anchor this feeling so you can replicate it on the actual day of the exam.',
          icon: <Trophy className="w-5 h-5 text-teal-400 text-shadow" />,
          list: [
            {
              id: 'confident-viz',
              title: 'The Exam-Hall Champion Rehearsal',
              timeNeeded: '2 mins',
              description: 'Neurologically conditions the brain to feel safe in the exam room.',
              instruction: 'Close your eyes. Imagine walking into the exam room, looking at the question paper, and feeling this EXACT calm, focused, supreme confidence. Breathe and anchor this somatic feeling.',
            },
            {
              id: 'confident-teach',
              title: 'Feynman Explanation Challenge',
              timeNeeded: '3 mins',
              description: 'Cement deep, active-recall retrieval.',
              instruction: 'Imagine you are explaining the hardest concept you studied today to a 10-year-old child. Speak out loud for 1 minute, explaining it in simple, non-jargon terms. Active teaching makes it permanent.',
            },
          ],
        };
    }
  };

  const exerciseSuite = getExercisesForMood(latestMood);

  const toggleExercise = (id: string) => {
    if (completedExercises.includes(id)) {
      setCompletedExercises(completedExercises.filter((x) => x !== id));
    } else {
      setCompletedExercises([...completedExercises, id]);
    }
  };

  const handleClaimStreak = () => {
    if (claimedToday) return;
    const newStreak = sessionStreak + 1;
    setSessionStreak(newStreak);
    localStorage.setItem('mindmitra_mindful_streak', newStreak.toString());
    setClaimedToday(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner introducing Mindful Space & Streak counter */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 shadow-md relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-36 h-36 rounded-full bg-teal-500/[0.03] blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Oasis</span>
            </div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-teal-400" />
              Somatic Wellness Space
            </h2>
            <p className="text-xs text-slate-400">
              Your customized mental workout zone. Scientific breathing rhythms and grounding exercises to regulate exam cortisol.
            </p>
          </div>

          {/* Streak Counter */}
          <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-850 shrink-0 flex items-center gap-3">
            <div className="p-2 bg-amber-500/15 border border-amber-500/25 text-amber-400 rounded-xl animate-pulse">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Zen Streak</div>
              <div className="text-sm font-black text-slate-100 flex items-center gap-1.5">
                {sessionStreak} Days Active
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RHYTHMIC BREATHING EXERCISE SECTION */}
      <BreathingPlayer />

      {/* MOOD-BASED SOMATIC EXERCISES */}
      <div className="bg-slate-900/30 backdrop-blur-md p-6 rounded-3xl border border-slate-850 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-850 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {exerciseSuite.icon}
              <h3 className="text-sm font-black text-slate-100 uppercase tracking-wide">
                {exerciseSuite.category}
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              {exerciseSuite.description} Recommended based on your last logged mood.
            </p>
          </div>

          <div className="text-xs font-bold text-slate-400 shrink-0 bg-slate-950/60 border border-slate-850 px-2.5 py-1.5 rounded-xl">
            Latest Mood:{' '}
            <span className="text-teal-400">
              {latestMood === 1 ? 'Overwhelmed' : latestMood === 2 ? 'Anxious' : latestMood === 3 ? 'Neutral' : latestMood === 4 ? 'Good' : 'Confident'}
            </span>
          </div>
        </div>

        {/* Exercises Lists */}
        <div className="space-y-4">
          {exerciseSuite.list.map((item) => {
            const isCompleted = completedExercises.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  isCompleted
                    ? 'bg-emerald-500/[0.02] border-emerald-500/20'
                    : 'bg-slate-950/30 border-slate-850 hover:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExercise(item.id)}
                      className="mt-0.5 text-slate-500 hover:text-teal-400 transition-colors cursor-pointer shrink-0"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-700 hover:text-slate-500" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`text-xs font-bold ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                          {item.title}
                        </h4>
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-950 border border-slate-850 rounded-md text-slate-400">
                          {item.timeNeeded}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    </div>
                  </div>
                </div>

                {/* Instruction detail step (only fully visible or styled beautifully) */}
                <div className="pl-8 text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-xl border border-slate-900/80 font-medium">
                  {item.instruction}
                </div>
              </div>
            );
          })}
        </div>

        {/* Milestone Claim */}
        {completedExercises.length === exerciseSuite.list.length && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-200">Daily Somatic Protocol Complete!</h4>
                <p className="text-[10px] text-slate-400">You completed all recommended stress-relief activities for your mood.</p>
              </div>
            </div>

            <button
              onClick={handleClaimStreak}
              disabled={claimedToday}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all ${
                claimedToday
                  ? 'bg-slate-950 text-slate-500 border border-slate-850 cursor-default'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow cursor-pointer font-black'
              }`}
            >
              {claimedToday ? 'Claimed Today' : '+1 Daily Zen Streak'}
            </button>
          </div>
        )}
      </div>

      {/* Wellness Disclaimer Badge */}
      <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-850 flex gap-2.5 items-start">
        <Heart className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-500 leading-relaxed">
          MindMitra somatic exercises are grounded in mindfulness-based stress reduction (MBSR) principles. While effective for everyday academic and exam stress regulation, they are not a replacement for medical care. Consult a physician or reach out to our emergency helplines in the Profile tab for immediate critical help.
        </p>
      </div>
    </div>
  );
}
