import { JournalEntry } from './types';

export const EXAMS = [
  { id: 'JEE', name: 'JEE (Main & Advanced)', category: 'Engineering Aspirant', defaultDate: '2027-04-15', description: 'Physics, Chemistry & Mathematics for IITs & NITs' },
  { id: 'NEET', name: 'NEET UG (Medical)', category: 'Medical Aspirant', defaultDate: '2027-05-03', description: 'Biology, Physics & Chemistry for MBBS / BDS' },
  { id: 'UPSC', name: 'UPSC Civil Services (CSE)', category: 'Civil Services Aspirant', defaultDate: '2027-05-31', description: 'General Studies, CSAT & Optional Papers' },
  { id: 'CAT', name: 'CAT (Management)', category: 'MBA Aspirant', defaultDate: '2026-11-29', description: 'VARC, DILR & QA for IIMs and Top B-Schools' },
  { id: 'GATE', name: 'GATE (Engineering/PSU)', category: 'Postgraduate / PSU Aspirant', defaultDate: '2027-02-07', description: 'Technical Specialization & Engineering Mathematics' },
  { id: 'CUET', name: 'CUET UG (University)', category: 'Undergraduate Aspirant', defaultDate: '2027-05-15', description: 'Domain Subjects & General Aptitude' },
];

export const TONES = [
  {
    id: 'gentle',
    name: 'Gentle & Comforting',
    emoji: '🌸',
    tagline: 'Care Mode • Soft, empathetic & soothing',
    description: 'A soothing companion who validates your struggles, listens warmly, and helps you calm down without judgment.',
    previewQuote: 'I hear how heavy this mock score feels right now, bacha. Remember, a test measures one day’s strategy, not your worth or your future. Let’s take a slow deep breath together...',
  },
  {
    id: 'motivational',
    name: 'Motivational & Fueling',
    emoji: '⚡',
    tagline: 'Cheerleader Mode • High-energy & resilience',
    description: 'A cheerleading friend who sparks your inner drive, reminds you of your potential, and pushes you forward.',
    previewQuote: 'Hey, bad mock tests are just data points, not destiny! You have conquered tough backlogs before. Shake off the dust, drink water, and let’s smash the next 30-minute study sprint!',
  },
  {
    id: 'straight-talk',
    name: 'Straight-Talk Senior',
    emoji: '🎯',
    tagline: 'Senior Mentor Mode • Direct, realistic & tactical',
    description: 'A grounded, direct senior who went through the grind. No fluff, just practical strategies and honest guidance.',
    previewQuote: 'Look, panicking over peer scores won’t add marks to your OMR sheet. Close Telegram. Isolate your error log from today’s test, fix 3 concepts, and sleep by 11 PM. Keep it simple.',
  },
];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'sample-1',
    date: '2026-06-20',
    text: "Gave the weekly full-length mock test today. Got 480/720. My target is 620+ for a decent govt medical college. Seeing my score stuck here makes me want to scream. Everyone on the coaching group is posting 600+ scores. Feel like I'm just not built for NEET.",
    mood: 2,
    isSample: true,
  },
  {
    id: 'sample-2',
    date: '2026-06-21',
    text: "Mom called today from home. She didn't say anything bad, just asked how my prep is going and mentioned how much they are spending on my hostel fees in Kota. It felt like a heavy weight on my chest. I couldn't sleep until 3 AM thinking about what if I fail and waste their hard-earned money.",
    mood: 1,
    isSample: true,
  },
  {
    id: 'sample-3',
    date: '2026-06-22',
    text: "Decided to block out the noise today. Focused purely on physical chemistry thermodynamics, which has been my weak spot. Actually solved 15 past-year questions without looking at the solutions! Still tired, but at least some organic concepts are starting to click.",
    mood: 3,
    isSample: true,
  },
  {
    id: 'sample-4',
    date: '2026-06-23',
    text: "Spent too much time on Telegram today looking at 'peer study trackers'. Some guy is studying 14 hours a day and has finished the entire syllabus twice. I barely managed 6 hours today and my neck hurts. Instant self-doubt. Am I doing enough? I feel so far behind.",
    mood: 2,
    isSample: true,
  },
  {
    id: 'sample-5',
    date: '2026-06-24',
    text: "Forced myself to go out for a 20-minute walk in the evening without my phone. The weather was breezy. Came back and solved maths calculus pyqs. My accuracy was 80%. It's small progress, but it made me feel like I am still in the game.",
    mood: 4,
    isSample: true,
  },
  {
    id: 'sample-6',
    date: '2026-06-25',
    text: "Utter burnout. Woke up with a bad headache. Tried reading biology plant physiology but my brain refused to absorb a single word. Ended up just staring at the fan for two hours. Feeling guilty for wasting a whole day, but my body just gave up.",
    mood: 2,
    isSample: true,
  },
  {
    id: 'sample-7',
    date: '2026-06-26',
    text: "Had a long talk with Amit bhaiya (senior who cleared JEE last year). He told me he also went through weeks where he scored low or couldn't study. He advised me to prioritize sleep and stop comparing my day-10 with someone else's day-100. Slept early, feeling slightly refocused today.",
    mood: 4,
    isSample: true,
  },
];
