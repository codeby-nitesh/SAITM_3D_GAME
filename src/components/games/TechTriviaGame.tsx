import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Timer, Trophy, XCircle } from 'lucide-react';
import { soundManager } from '../../audio/SoundManager';
import { useGameStore } from '../../store/useGameStore';

interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  tag: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    q: 'Which data structure operates on the LIFO (Last-In, First-Out) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Binary Heap'],
    correct: 1,
    tag: 'Computer Science',
  },
  {
    q: 'What is the time complexity of Binary Search on a sorted array of N elements?',
    options: ['O(N)', 'O(N log N)', 'O(log N)', 'O(1)'],
    correct: 2,
    tag: 'Algorithms',
  },
  {
    q: 'Which hostel is NOT one of the three residences in SAITM Campus Adventure?',
    options: ['Columbus Hostel', 'Xavier Boys Hostel', 'Girls Hostel', 'Everest Hostel'],
    correct: 3,
    tag: 'SAITM Campus',
  },
  {
    q: 'Which HTTP status code means "Not Found"?',
    options: ['200', '301', '404', '500'],
    correct: 2,
    tag: 'Web Dev',
  },
  {
    q: 'In Three.js / WebGL, what does PBR stand for in realistic materials?',
    options: [
      'Physically Based Rendering',
      'Pixel Buffer Ratio',
      'Polygon Bit Rate',
      'Procedural Brick Render',
    ],
    correct: 0,
    tag: '3D Graphics',
  },
  {
    q: 'What is the flagship Academic Block where Room A-101 is located at SAITM?',
    options: ['Block C', 'Block E', 'Block A', 'Block D'],
    correct: 2,
    tag: 'SAITM Campus',
  },
  {
    q: 'Which programming language is primarily used to write React Three Fiber components?',
    options: ['COBOL', 'TypeScript / JavaScript', 'Assembly', 'Fortran'],
    correct: 1,
    tag: 'Frontend',
  },
  {
    q: 'Which Indian space mission successfully soft-landed near the lunar south pole in 2023?',
    options: ['Mangalyaan', 'Chandrayaan-3', 'Aditya-L1', 'Gaganyaan'],
    correct: 1,
    tag: 'Science & Tech',
  },
];

export const TechTriviaGame: React.FC = () => {
  const rewardMiniGame = useGameStore((s) => s.rewardMiniGame);
  const bestScore = useGameStore((s) => s.miniGameHighScores['trivia'] ?? 0);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[idx];

  useEffect(() => {
    if (finished || picked !== null) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, finished, picked]);

  const handleAnswer = (optIndex: number) => {
    if (picked !== null || finished) return;
    setPicked(optIndex);
    const isRight = optIndex === current.correct;
    const nextStreak = isRight ? streak + 1 : 0;
    const pts = isRight ? 100 + timeLeft * 5 + (nextStreak > 1 ? 30 : 0) : 0;
    const nextScore = score + pts;

    setStreak(nextStreak);
    setScore(nextScore);

    if (isRight) soundManager.playCollect();
    else soundManager.playClick();

    setTimeout(() => {
      if (idx + 1 >= QUESTIONS.length) {
        setFinished(true);
        const xp = Math.max(30, Math.round(nextScore * 0.25));
        const coins = Math.max(20, Math.round(nextScore * 0.15));
        rewardMiniGame('trivia', nextScore, xp, coins, false);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
        setTimeLeft(12);
      }
    }, 900);
  };

  const reset = () => {
    setIdx(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(12);
    setPicked(null);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="p-6 rounded-2xl glass-gold text-center space-y-4 animate-popIn">
        <div className="text-5xl">🎓⚡</div>
        <h3 className="font-display font-black text-2xl text-white">SAITM Tech Fest Quiz Complete!</h3>
        <div className="text-3xl font-black text-amber-300">{score} Points</div>
        <p className="text-xs text-slate-300">
          XP & SAITM Coins have been added to your student profile. Best Score: {Math.max(bestScore, score)} pts.
        </p>
        <button
          onClick={reset}
          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Play Quiz Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-indigo-500/25 text-indigo-300 border border-indigo-400/40">
            Q {idx + 1} / {QUESTIONS.length} • {current.tag}
          </span>
          {streak >= 2 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-500/25 text-orange-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {streak}x Streak!
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full flex items-center gap-1 ${
              timeLeft <= 4 ? 'bg-rose-500/30 text-rose-300 animate-pulse' : 'bg-slate-800 text-amber-300'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> {timeLeft}s
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {score} pts
          </span>
        </div>
      </div>

      {/* Question Card */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-700">
        <h3 className="font-display font-bold text-lg text-white leading-snug">{current.q}</h3>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt, oi) => {
            const isCorrect = oi === current.correct;
            const isPicked = picked === oi;
            let cls =
              'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-100';
            if (picked !== null) {
              if (isCorrect) {
                cls = 'bg-emerald-600/35 border-emerald-400 text-emerald-100';
              } else if (isPicked) {
                cls = 'bg-rose-600/35 border-rose-400 text-rose-100';
              } else {
                cls = 'bg-slate-900/50 border-slate-800 text-slate-500';
              }
            }
            return (
              <button
                key={oi}
                disabled={picked !== null}
                onClick={() => handleAnswer(oi)}
                className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition flex items-center justify-between gap-2 cursor-pointer ${cls}`}
              >
                <span>
                  <strong className="text-amber-300 mr-1.5">{String.fromCharCode(65 + oi)}.</strong>
                  {opt}
                </span>
                {picked !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                {picked !== null && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
