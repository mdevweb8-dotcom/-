import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, CheckCircle2, XCircle, Zap, Award } from 'lucide-react';
import { generateSmartChoices } from '../data/tablesData';
import { UserProgressState } from '../types';
import { getUnlockedTablesList } from '../utils/storage';
import { playTone } from '../utils/sound';
import { instantPressProps } from '../utils/instantPress';
import { MathExpr } from './MathExpr';

interface MemoryGamesProps {
  progress: UserProgressState;
  onRecordGameResult: (blitzScore?: number) => void;
}

type GameTab = 'match' | 'blitz' | 'truefalse';

export function MemoryGames({ progress, onRecordGameResult }: MemoryGamesProps) {
  const [gameTab, setGameTab] = useState<GameTab>('match');
  const [scope, setScope] = useState<'unlocked' | 'all'>('unlocked');

  const unlocked = getUnlockedTablesList(progress);
  const poolTables = scope === 'unlocked' ? unlocked : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ألعاب الحفظ السريع والذاكرة
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ألعاب تفاعلية قصيرة لتثبيت جداول الضرب في ذاكرتك طويلة المدى خلال أقل من يومين.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg text-xs self-start">
          <button
            type="button"
            onClick={() => setScope('unlocked')}
            className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
              scope === 'unlocked' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            جداولك المفتوحة ({unlocked.length})
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
              scope === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            كل الجداول (١–١٢)
          </button>
        </div>
      </div>

      {/* Game Selector */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: 'match', label: '١. لعبة مطابقة الأزواج' },
            { id: 'blitz', label: '٢. سباق الـ ٦٠ ثانية' },
            { id: 'truefalse', label: '٣. صح أم خطأ (تحت ٣ ث)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setGameTab(tab.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              gameTab === tab.id
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {gameTab === 'match' && (
        <MemoryMatchGame
          poolTables={poolTables}
          soundEnabled={progress.soundEnabled}
          onComplete={() => onRecordGameResult()}
        />
      )}
      {gameTab === 'blitz' && (
        <SixtySecondBlitzGame
          poolTables={poolTables}
          bestScore={progress.bestBlitzScore}
          soundEnabled={progress.soundEnabled}
          onComplete={(score) => onRecordGameResult(score)}
        />
      )}
      {gameTab === 'truefalse' && (
        <TrueFalseSprintGame
          poolTables={poolTables}
          soundEnabled={progress.soundEnabled}
          onComplete={() => onRecordGameResult()}
        />
      )}
    </div>
  );
}

interface MatchCard {
  id: string;
  pairId: string;
  text: string;
  kind: 'expr' | 'ans';
}

function buildMatchDeck(poolTables: number[]): MatchCard[] {
  const chosenPairs = new Set<string>();
  const cards: MatchCard[] = [];
  let guard = 0;

  while (chosenPairs.size < 6 && guard < 100) {
    guard++;
    const a = poolTables[Math.floor(Math.random() * poolTables.length)];
    const b = Math.floor(Math.random() * 11) + 2;
    const prod = a * b;
    const pairKey = `${prod}`;
    if (chosenPairs.has(pairKey)) continue;
    chosenPairs.add(pairKey);

    cards.push({ id: `e-${pairKey}`, pairId: pairKey, text: `${a} × ${b}`, kind: 'expr' });
    cards.push({ id: `a-${pairKey}`, pairId: pairKey, text: `${prod}`, kind: 'ans' });
  }

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function MemoryMatchGame({
  poolTables,
  soundEnabled,
  onComplete,
}: {
  poolTables: number[];
  soundEnabled: boolean;
  onComplete: () => void;
}) {
  const [cards, setCards] = useState<MatchCard[]>(() => buildMatchDeck(poolTables));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<[string, string] | null>(null);
  const [startMs, setStartMs] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finishedSec, setFinishedSec] = useState<number | null>(null);

  const resetGame = useCallback(() => {
    setCards(buildMatchDeck(poolTables));
    setSelectedId(null);
    setMatchedPairs(new Set());
    setWrongIds(null);
    setStartMs(Date.now());
    setElapsedSec(0);
    setFinishedSec(null);
  }, [poolTables]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  useEffect(() => {
    if (finishedSec !== null) return;
    const iv = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startMs) / 1000));
    }, 250);
    return () => window.clearInterval(iv);
  }, [startMs, finishedSec]);

  const handleCardTap = (card: MatchCard) => {
    if (matchedPairs.has(card.pairId) || wrongIds || finishedSec !== null) return;
    if (selectedId === card.id) {
      setSelectedId(null);
      return;
    }

    if (!selectedId) {
      playTone('click', soundEnabled);
      setSelectedId(card.id);
      return;
    }

    const prevCard = cards.find((c) => c.id === selectedId);
    if (!prevCard) return;

    if (prevCard.pairId === card.pairId && prevCard.id !== card.id) {
      playTone('correct', soundEnabled);
      const nextMatched = new Set(matchedPairs);
      nextMatched.add(card.pairId);
      setMatchedPairs(nextMatched);
      setSelectedId(null);

      if (nextMatched.size === 6) {
        const finalSec = Number(((Date.now() - startMs) / 1000).toFixed(1));
        setFinishedSec(finalSec);
        playTone('unlock', soundEnabled);
        onComplete();
      }
    } else {
      playTone('wrong', soundEnabled);
      setWrongIds([prevCard.id, card.id]);
      setSelectedId(null);
      setTimeout(() => setWrongIds(null), 450);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            طابق كل عملية ضرب مع ناتجها الصحيح
          </h2>
          <p className="text-xs text-slate-500">
            تمت مطابقة {matchedPairs.size} من ٦ أزواج · الزمن: <MathExpr>{elapsedSec} ث</MathExpr>
          </p>
        </div>
        <button
          type="button"
          onClick={resetGame}
          className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>توزيع جديد</span>
        </button>
      </div>

      {finishedSec !== null ? (
        <div className="py-10 text-center space-y-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
          <h3 className="text-xl font-bold text-emerald-950">
            أحسنت! طابقت كل الأزواج خلال {finishedSec} ثانية
          </h3>
          <button
            type="button"
            onClick={resetGame}
            className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            العب جولة أخرى أسرع
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {cards.map((card) => {
            const isMatched = matchedPairs.has(card.pairId);
            const isSelected = selectedId === card.id;
            const isWrong = wrongIds?.includes(card.id);

            return (
              <button
                key={card.id}
                type="button"
                disabled={isMatched}
                {...instantPressProps(() => handleCardTap(card), isMatched)}
                className={`min-h-[92px] sm:min-h-[108px] rounded-2xl border-2 text-center transition-transform active:scale-[0.98] cursor-pointer touch-manipulation select-none flex flex-col items-center justify-center p-3 ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60 cursor-default'
                    : isWrong
                    ? 'bg-red-50 border-red-400 text-red-800 animate-shake'
                    : isSelected
                    ? 'bg-blue-700 border-blue-800 text-white'
                    : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-blue-400 text-slate-900'
                }`}
              >
                <span className="text-[11px] opacity-70 mb-1">
                  {card.kind === 'expr' ? 'العملية' : 'الناتج'}
                </span>
                <MathExpr className="text-xl sm:text-2xl font-extrabold">{card.text}</MathExpr>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SixtySecondBlitzGame({
  poolTables,
  bestScore,
  soundEnabled,
  onComplete,
}: {
  poolTables: number[];
  bestScore: number;
  soundEnabled: boolean;
  onComplete: (score: number) => void;
}) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [qA, setQA] = useState(2);
  const [qB, setQB] = useState(3);
  const [choices, setChoices] = useState<number[]>([]);
  const scoreRef = useRef(0);

  const nextQ = useCallback(() => {
    const a = poolTables[Math.floor(Math.random() * poolTables.length)];
    const b = Math.floor(Math.random() * 12) + 1;
    setQA(a);
    setQB(b);
    setChoices(generateSmartChoices(a * b, a));
  }, [poolTables]);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setStreak(0);
    setTimeLeft(60);
    nextQ();
    setStatus('playing');
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const iv = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(iv);
          setStatus('done');
          playTone('unlock', soundEnabled);
          onComplete(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [status, soundEnabled, onComplete]);

  const answer = (val: number) => {
    if (status !== 'playing') return;
    if (val === qA * qB) {
      playTone('correct', soundEnabled);
      const nextStreak = streak + 1;
      const bonus = nextStreak >= 5 ? 2 : 1;
      scoreRef.current += bonus;
      setScore(scoreRef.current);
      setStreak(nextStreak);
    } else {
      playTone('wrong', soundEnabled);
      setStreak(0);
    }
    nextQ();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-2xl mx-auto">
      {status === 'idle' && (
        <div className="text-center space-y-4 py-6">
          <Zap className="w-10 h-10 text-blue-700 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">سباق الـ ٦٠ ثانية</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            أجب على أكبر عدد ممكن من مسائل الضرب في دقيقة واحدة. ٥ إجابات متتالية تمنحك نقاطاً مضاعفة!
          </p>
          <div className="text-xs text-slate-500">
            أعلى نتيجة مسجلة لك: <strong className="text-slate-900">{bestScore} نقطة</strong>
          </div>
          <button
            type="button"
            onClick={start}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg cursor-pointer"
          >
            ابدأ السباق الآن
          </button>
        </div>
      )}

      {status === 'playing' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-sm font-bold tabular-nums">
            <span className="text-blue-700">النقاط: {score}</span>
            <span className="text-slate-600">سلسلة متتالية: {streak}</span>
            <span className={timeLeft <= 10 ? 'text-red-600' : 'text-slate-900'}>
              {timeLeft} ث
            </span>
          </div>

          <div className="py-6 text-center bg-slate-50 border border-slate-200 rounded-xl">
            <MathExpr className="text-4xl font-extrabold text-slate-900">
              {qA} × {qB} = ؟
            </MathExpr>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {choices.map((c) => (
              <button
                key={c}
                type="button"
                {...instantPressProps(() => answer(c))}
                className="min-h-[92px] sm:min-h-[108px] px-4 py-5 bg-white hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] border-2 border-slate-200 hover:border-blue-600 rounded-2xl text-3xl sm:text-4xl font-extrabold font-mono-num text-slate-900 transition-transform cursor-pointer touch-manipulation select-none"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className="text-center space-y-4 py-6">
          <Award className="w-12 h-12 text-emerald-600 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">
            انتهى الوقت! حققت {score} نقطة
          </h3>
          <p className="text-sm text-slate-600">
            أعلى رقم لك حتى الآن: {Math.max(bestScore, score)} نقطة
          </p>
          <button
            type="button"
            onClick={start}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg cursor-pointer"
          >
            العب جولة أخرى
          </button>
        </div>
      )}
    </div>
  );
}

function TrueFalseSprintGame({
  poolTables,
  soundEnabled,
  onComplete,
}: {
  poolTables: number[];
  soundEnabled: boolean;
  onComplete: () => void;
}) {
  const [round, setRound] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [qA, setQA] = useState(4);
  const [qB, setQB] = useState(6);
  const [shownVal, setShownVal] = useState(24);
  const [isActuallyTrue, setIsActuallyTrue] = useState(true);
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const totalRounds = 10;

  const generateRound = useCallback(() => {
    const a = poolTables[Math.floor(Math.random() * poolTables.length)];
    const b = Math.floor(Math.random() * 11) + 2;
    const real = a * b;
    const makeTrue = Math.random() >= 0.5;
    let displayed = real;
    if (!makeTrue) {
      const deltas = [-a, a, -2, 2, -10, 10].filter((d) => real + d > 0);
      displayed = real + deltas[Math.floor(Math.random() * deltas.length)];
    }
    setQA(a);
    setQB(b);
    setShownVal(displayed);
    setIsActuallyTrue(makeTrue);
    setFeedback(null);
  }, [poolTables]);

  useEffect(() => {
    setRound(0);
    setCorrectCount(0);
    generateRound();
  }, [generateRound]);

  const handleChoice = (userSaysTrue: boolean) => {
    if (feedback) return;
    const ok = userSaysTrue === isActuallyTrue;
    playTone(ok ? 'correct' : 'wrong', soundEnabled);
    if (ok) setCorrectCount((c) => c + 1);
    setFeedback(ok ? 'ok' : 'bad');

    setTimeout(() => {
      if (round + 1 >= totalRounds) {
        setRound(totalRounds);
        onComplete();
      } else {
        setRound((r) => r + 1);
        generateRound();
      }
    }, 550);
  };

  if (round >= totalRounds) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4 max-w-xl mx-auto">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900">
          النتيجة: {correctCount} من {totalRounds}
        </h3>
        <p className="text-sm text-slate-600">
          هذا التمرين يدرّب عينك وعقلك على كشف الأخطاء الحسابية في أجزاء من الثانية.
        </p>
        <button
          type="button"
          onClick={() => {
            setRound(0);
            setCorrectCount(0);
            generateRound();
          }}
          className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg cursor-pointer"
        >
          ابدأ ١٠ جولات جديدة
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>
          جولة {round + 1} من {totalRounds}
        </span>
        <span>إجابات صحيحة: {correctCount}</span>
      </div>

      <div
        className={`py-8 text-center rounded-xl border transition-colors ${
          feedback === 'ok'
            ? 'bg-emerald-50 border-emerald-300'
            : feedback === 'bad'
            ? 'bg-red-50 border-red-300'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <MathExpr className="text-4xl font-extrabold text-slate-900">
          {qA} × {qB} = {shownVal}
        </MathExpr>
        {feedback === 'bad' && (
          <div className="text-xs text-red-700 font-semibold mt-2">
            الصواب: <MathExpr>{qA} × {qB} = {qA * qB}</MathExpr>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
        <button
          type="button"
          {...instantPressProps(() => handleChoice(true))}
          className="min-h-[88px] sm:min-h-[100px] py-4 px-4 bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white rounded-2xl text-base sm:text-lg font-extrabold inline-flex items-center justify-center gap-2 transition-transform cursor-pointer touch-manipulation select-none"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>معادلة صحيحة</span>
        </button>
        <button
          type="button"
          {...instantPressProps(() => handleChoice(false))}
          className="min-h-[88px] sm:min-h-[100px] py-4 px-4 bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white rounded-2xl text-base sm:text-lg font-extrabold inline-flex items-center justify-center gap-2 transition-transform cursor-pointer touch-manipulation select-none"
        >
          <XCircle className="w-5 h-5" />
          <span>خطأ</span>
        </button>
      </div>
    </div>
  );
}
