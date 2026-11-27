import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  RotateCcw,
  Lock,
  Clock,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import {
  TABLES_CURRICULUM,
  generateSmartChoices,
  getMentalTrick,
} from '../data/tablesData';
import { UserProgressState } from '../types';
import { playTone, speakArabicMath } from '../utils/sound';
import { instantPressProps } from '../utils/instantPress';
import { MathExpr } from './MathExpr';
import { VisualTrickSimulator } from './VisualTrickSimulator';

interface TableWorkspaceProps {
  table: number;
  initialTab: 'learn' | 'practice' | 'test';
  progress: UserProgressState;
  onBackToMap: () => void;
  onSelectTable: (table: number, tab?: 'learn' | 'practice' | 'test') => void;
  onRecordAnswer: (
    table: number,
    factor: number,
    correct: boolean,
    timeMs: number
  ) => void;
  onCompleteTest: (
    table: number,
    score: number,
    avgTimeSec: number,
    weakFactors: number[]
  ) => void;
}

type WorkspaceTab = 'learn' | 'practice' | 'test';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function TableWorkspace({
  table,
  initialTab,
  progress,
  onBackToMap,
  onSelectTable,
  onRecordAnswer,
  onCompleteTest,
}: TableWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [selectedFactor, setSelectedFactor] = useState<number>(
    TABLES_CURRICULUM.find((c) => c.table === table)?.keyExample.b ?? 7
  );
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedFactor(
      TABLES_CURRICULUM.find((c) => c.table === table)?.keyExample.b ?? 7
    );
    setRevealedCards({});
  }, [table, initialTab]);

  const curriculum =
    TABLES_CURRICULUM.find((c) => c.table === table) ?? TABLES_CURRICULUM[0];
  const tableState = progress.tables[table];
  const nextTableState = progress.tables[table + 1];

  const handleFactCardClick = (f: number) => {
    setSelectedFactor(f);
    if (hideAnswers) {
      setRevealedCards((prev) => ({ ...prev, [f]: !prev[f] }));
    }
    playTone('click', progress.soundEnabled);
    speakArabicMath(`${table} في ${f} يساوي ${table * f}`, progress.voiceEnabled);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Level Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 text-slate-700 whitespace-nowrap cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>خريطة المستويات</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {curriculum.title}: {curriculum.trickName}
            </h1>
            <p className="text-xs text-slate-500">
              {curriculum.dayOrderLabel} · الهدف: {curriculum.targetSeconds}
              {tableState?.passed ? ' · مجتاز ✓' : ''}
            </p>
          </div>
        </div>

        {/* Segmented Workspace Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          {(
            [
              { id: 'learn', label: '١. افهم الحيلة' },
              { id: 'practice', label: '٢. تدريب البطاقات' },
              { id: 'test', label: '٣. اختبار الفتح' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Learn & Interactive Visualizer */}
      {activeTab === 'learn' && (
        <div className="space-y-6">
          <VisualTrickSimulator
            table={table}
            factor={selectedFactor}
            onChangeFactor={setSelectedFactor}
          />

          {/* Interactive 12-Fact Grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  جدول {table} التفاعلي الكامل (اضغط على أي بطاقة لتجربتها)
                </h3>
                <p className="text-xs text-slate-500">
                  اضغط على أي معادلة لتحديث المحاكي بالأعلى، أو أخفِ النواتج لاختبار حفظك السريع.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHideAnswers((v) => !v);
                  setRevealedCards({});
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {hideAnswers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hideAnswers ? 'إظهار كل النواتج' : 'إخفاء النواتج للاختبار الذاتي'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((f) => {
                const isSelected = selectedFactor === f;
                const isVisible = !hideAnswers || revealedCards[f];
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => handleFactCardClick(f)}
                    className={`p-3 rounded-lg border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 text-slate-800'
                    }`}
                  >
                    <MathExpr className="text-sm sm:text-base font-bold">
                      {table} × {f} = {isVisible ? table * f : '؟'}
                    </MathExpr>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                جاهز لتثبيت الحفظ قبل الاختبار الرسمي؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('practice')}
                  className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  تدرّب بالبطاقات أولاً
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('test')}
                  className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg whitespace-nowrap cursor-pointer"
                >
                  انتقل لاختبار فتح جدول {Math.min(table + 1, 12)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Flashcards & Guided Memory Drill */}
      {activeTab === 'practice' && (
        <FlashcardPractice
          table={table}
          soundEnabled={progress.soundEnabled}
          voiceEnabled={progress.voiceEnabled}
          onFinishToTest={() => setActiveTab('test')}
        />
      )}

      {/* Tab 3: Official 5-Second Unlock Quiz */}
      {activeTab === 'test' && (
        <UnlockQuizView
          table={table}
          hasNextTable={table < 12}
          nextTableUnlocked={Boolean(nextTableState?.unlocked)}
          soundEnabled={progress.soundEnabled}
          onRecordAnswer={onRecordAnswer}
          onCompleteTest={onCompleteTest}
          onGoToNextTable={() => onSelectTable(table + 1, 'learn')}
          onBackToMap={onBackToMap}
        />
      )}
    </div>
  );
}

function FlashcardPractice({
  table,
  soundEnabled,
  voiceEnabled,
  onFinishToTest,
}: {
  table: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  onFinishToTest: () => void;
}) {
  const [deck, setDeck] = useState<number[]>(() =>
    shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  );
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showTrickHint, setShowTrickHint] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);

  const currentFactor = deck[index];
  const trick = getMentalTrick(table, currentFactor);
  const isDone = index >= deck.length;

  const resetDeck = () => {
    setDeck(shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
    setIndex(0);
    setFlipped(false);
    setShowTrickHint(false);
    setMasteredCount(0);
  };

  const handleGrade = (knewFast: boolean) => {
    playTone(knewFast ? 'correct' : 'click', soundEnabled);
    if (knewFast) {
      setMasteredCount((c) => c + 1);
    } else {
      // Re-queue slow card at the end for spaced repetition
      setDeck((prev) => [...prev, currentFactor]);
    }
    setFlipped(false);
    setShowTrickHint(false);
    setIndex((i) => i + 1);
  };

  if (isDone) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4 max-w-xl mx-auto">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="text-xl font-bold text-slate-900">
          أنهيت جولة البطاقات لجدول {table}!
        </h3>
        <p className="text-sm text-slate-600">
          أجبت بسرعة على {masteredCount} بطاقة. الآن أنت جاهز لاجتياز الاختبار الرسمي وفتح المستوى التالي.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={resetDeck}
            className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>جولة بطاقات جديدة</span>
          </button>
          <button
            type="button"
            onClick={onFinishToTest}
            className="px-5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg cursor-pointer"
          >
            ابدأ اختبار فتح المستوى الآن
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>
          بطاقة {index + 1} من {deck.length}
        </span>
        <span>متقنة في هذه الجلسة: {masteredCount}</span>
      </div>

      {/* Interactive Flashcard */}
      <div
        onClick={() => {
          setFlipped((f) => !f);
          playTone('click', soundEnabled);
          if (!flipped) {
            speakArabicMath(`${table} في ${currentFactor} يساوي ${table * currentFactor}`, voiceEnabled);
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-8 sm:p-12 text-center cursor-pointer transition-colors space-y-4"
      >
        <div className="text-xs font-medium text-slate-400">
          {flipped ? 'الجواب الصحيح' : 'اضغط على البطاقة لإظهار الناتج'}
        </div>
        <MathExpr className="text-4xl sm:text-5xl font-extrabold text-slate-900">
          {flipped
            ? `${table} × ${currentFactor} = ${table * currentFactor}`
            : `${table} × ${currentFactor} = ؟`}
        </MathExpr>
        {flipped && (
          <p className="text-xs sm:text-sm text-emerald-700 font-medium">
            الحيلة: {trick.summary}
          </p>
        )}
      </div>

      {/* Hint toggle & Grading Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowTrickHint((h) => !h)}
          className="px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer"
        >
          {showTrickHint ? 'إخفاء التلميح' : 'تذكّر الحيلة الذهنية'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleGrade(false)}
            className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 rounded-lg cursor-pointer"
          >
            احتجت تفكيراً طويلاً (كررها لاحقاً)
          </button>
          <button
            type="button"
            onClick={() => handleGrade(true)}
            className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg cursor-pointer"
          >
            تذكرتها تحت ٥ ثوانٍ ✓
          </button>
        </div>
      </div>

      {showTrickHint && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs sm:text-sm text-blue-900 space-y-1">
          <div className="font-bold">{trick.strategyTitle}</div>
          <div>{trick.summary}</div>
        </div>
      )}
    </div>
  );
}

interface QuestionOutcome {
  factor: number;
  userAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  timeSec: number;
  timedOut: boolean;
}

function UnlockQuizView({
  table,
  hasNextTable,
  nextTableUnlocked,
  soundEnabled,
  onRecordAnswer,
  onCompleteTest,
  onGoToNextTable,
  onBackToMap,
}: {
  table: number;
  hasNextTable: boolean;
  nextTableUnlocked: boolean;
  soundEnabled: boolean;
  onRecordAnswer: (
    table: number,
    factor: number,
    correct: boolean,
    timeMs: number
  ) => void;
  onCompleteTest: (
    table: number,
    score: number,
    avgTimeSec: number,
    weakFactors: number[]
  ) => void;
  onGoToNextTable: () => void;
  onBackToMap: () => void;
}) {
  const [phase, setPhase] = useState<'ready' | 'running' | 'summary'>('ready');
  const [strict5s, setStrict5s] = useState(false);
  const [inputMode, setInputMode] = useState<'choices' | 'keypad'>('choices');
  const [autoSubmitKeypad, setAutoSubmitKeypad] = useState(true);
  const [questions, setQuestions] = useState<number[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [typedValue, setTypedValue] = useState('');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [feedback, setFeedback] = useState<QuestionOutcome | null>(null);
  const [outcomes, setOutcomes] = useState<QuestionOutcome[]>([]);

  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const outcomesRef = useRef<QuestionOutcome[]>([]);
  const autoAdvanceRef = useRef<number | null>(null);

  const currentFactor = questions[qIndex] ?? 1;
  const correctAnswer = table * currentFactor;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  }, []);

  const startQuestionTimer = useCallback(() => {
    stopTimer();
    startTimeRef.current = performance.now();
    setElapsedMs(0);
    timerRef.current = window.setInterval(() => {
      const now = performance.now() - startTimeRef.current;
      setElapsedMs(now);
    }, 50);
  }, [stopTimer]);

  useEffect(() => {
    return () => {
      stopTimer();
      clearAutoAdvance();
    };
  }, [stopTimer, clearAutoAdvance]);

  const advanceNext = useCallback(() => {
    clearAutoAdvance();
    if (qIndex + 1 >= questions.length) {
      stopTimer();
      const finalOutcomes = outcomesRef.current;
      const score = finalOutcomes.filter((o) => o.isCorrect).length;
      const avgTimeSec =
        finalOutcomes.length > 0
          ? finalOutcomes.reduce((acc, o) => acc + o.timeSec, 0) / finalOutcomes.length
          : 0;
      const weakFactors = finalOutcomes
        .filter((o) => !o.isCorrect || o.timeSec > 5)
        .map((o) => o.factor);

      onCompleteTest(table, score, avgTimeSec, weakFactors);
      if (score >= 10) {
        playTone('unlock', soundEnabled);
      }
      setPhase('summary');
      return;
    }

    const nextIdx = qIndex + 1;
    const nextFactor = questions[nextIdx];
    setQIndex(nextIdx);
    setFeedback(null);
    setTypedValue('');
    setChoices(generateSmartChoices(table * nextFactor, table));
    startQuestionTimer();
  }, [clearAutoAdvance, qIndex, questions, stopTimer, onCompleteTest, table, soundEnabled, startQuestionTimer]);

  const submitAnswer = useCallback(
    (answer: number | null, timedOut = false) => {
      if (feedback) return;
      stopTimer();
      const timeMs = Math.max(120, Math.round(performance.now() - startTimeRef.current));
      const timeSec = Number((timeMs / 1000).toFixed(2));
      const isCorrect = !timedOut && answer === correctAnswer;

      playTone(isCorrect ? 'correct' : 'wrong', soundEnabled);
      onRecordAnswer(table, currentFactor, isCorrect, timeMs);

      const outcome: QuestionOutcome = {
        factor: currentFactor,
        userAnswer: answer,
        correctAnswer,
        isCorrect,
        timeSec,
        timedOut,
      };
      const updated = [...outcomesRef.current, outcome];
      outcomesRef.current = updated;
      setFeedback(outcome);
      setOutcomes(updated);

      if (isCorrect) {
        clearAutoAdvance();
        autoAdvanceRef.current = window.setTimeout(() => {
          advanceNext();
        }, 480);
      }
    },
    [feedback, stopTimer, correctAnswer, soundEnabled, onRecordAnswer, table, currentFactor, clearAutoAdvance, advanceNext]
  );

  // Strict 5-second cutoff handler
  useEffect(() => {
    if (phase === 'running' && strict5s && !feedback && elapsedMs >= 5000) {
      submitAnswer(null, true);
    }
  }, [phase, strict5s, feedback, elapsedMs, submitAnswer]);

  const startQuiz = () => {
    clearAutoAdvance();
    const order = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    outcomesRef.current = [];
    setQuestions(order);
    setQIndex(0);
    setOutcomes([]);
    setFeedback(null);
    setTypedValue('');
    setChoices(generateSmartChoices(table * order[0], table));
    setPhase('running');
    startQuestionTimer();
  };

  const handleDigitInput = useCallback(
    (digit: string) => {
      if (feedback) return;
      playTone('click', soundEnabled);
      setTypedValue((prev) => {
        if (prev.length >= 3) return prev;
        const nextVal = prev + digit;
        const targetLen = String(correctAnswer).length;
        if (autoSubmitKeypad && nextVal.length >= targetLen) {
          queueMicrotask(() => submitAnswer(Number(nextVal), false));
        }
        return nextVal;
      });
    },
    [feedback, soundEnabled, correctAnswer, autoSubmitKeypad, submitAnswer]
  );

  // Keyboard shortcuts during running quiz
  useEffect(() => {
    if (phase !== 'running') return;
    const handleKey = (e: KeyboardEvent) => {
      if (feedback) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceNext();
        }
        return;
      }

      if (inputMode === 'keypad') {
        if (/^[0-9]$/.test(e.key)) {
          handleDigitInput(e.key);
        } else if (e.key === 'Backspace') {
          setTypedValue((v) => v.slice(0, -1));
        } else if (e.key === 'Enter' && typedValue.length > 0) {
          e.preventDefault();
          submitAnswer(Number(typedValue), false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, feedback, inputMode, typedValue, advanceNext, submitAnswer, handleDigitInput]);

  if (phase === 'ready') {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-blue-700">
            اختبار اجتياز جدول {table}
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            ١٢ سؤالاً لفتح {hasNextTable ? `جدول ${table + 1}` : 'إتمام كل المستويات'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            أجب على ١٠ أسئلة صحيحة على الأقل من أصل ١٢ لفتح المستوى التالي. إذا كان متوسط سرعتك تحت ٥ ثوانٍ ستحصل على وسام السرعة الفائقة.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-700">طريقة الإجابة</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setInputMode('choices')}
                className={`py-2 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                  inputMode === 'choices'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                ٤ خيارات سريعة
              </button>
              <button
                type="button"
                onClick={() => setInputMode('keypad')}
                className={`py-2 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                  inputMode === 'keypad'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                كتابة الرقم
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-700">نظام المؤقت</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setStrict5s(false)}
                className={`py-2 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                  !strict5s
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                مؤقت قياس حر
              </button>
              <button
                type="button"
                onClick={() => setStrict5s(true)}
                className={`py-2 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                  strict5s
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                حد صارم (٥ ث)
              </button>
            </div>
          </div>
        </div>

        {inputMode === 'keypad' && (
          <label className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-700 cursor-pointer">
            <span>إرسال الإجابة تلقائياً فور كتابة الرقم الأخير (بدون انتظار ضغط تأكيد)</span>
            <input
              type="checkbox"
              checked={autoSubmitKeypad}
              onChange={(e) => setAutoSubmitKeypad(e.target.checked)}
              className="w-4 h-4 accent-blue-700 cursor-pointer"
            />
          </label>
        )}

        <button
          type="button"
          onClick={startQuiz}
          className="w-full py-4 px-6 bg-blue-700 hover:bg-blue-800 text-white text-base font-bold rounded-xl transition-colors cursor-pointer"
        >
          ابدأ الاختبار الآن
        </button>
      </div>
    );
  }

  if (phase === 'summary') {
    const score = outcomes.filter((o) => o.isCorrect).length;
    const passed = score >= 10;
    const avgSec =
      outcomes.length > 0
        ? outcomes.reduce((acc, o) => acc + o.timeSec, 0) / outcomes.length
        : 0;
    const fastMastery = passed && avgSec <= 5.0;
    const slowOrWrong = outcomes.filter((o) => !o.isCorrect || o.timeSec > 5.0);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 text-center space-y-4">
          {passed ? (
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          ) : (
            <Lock className="w-12 h-12 text-amber-600 mx-auto" />
          )}

          <h2 className="text-2xl font-extrabold text-slate-900">
            {passed
              ? hasNextTable
                ? `ممتاز! تم فتح جدول ${table + 1}`
                : 'مبروك! أتممت جدول ١٢ بنجاح'
              : `تحتاج ١٠ إجابات صحيحة لفتح جدول ${table + 1}`}
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-6 py-2 text-sm tabular-nums">
            <div>
              <div className="text-xs text-slate-500">النتيجة</div>
              <div className="text-2xl font-bold text-slate-900">{score} / ١٢</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">متوسط السرعة</div>
              <div
                className={`text-2xl font-bold ${
                  avgSec <= 5 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {avgSec.toFixed(2)} ث
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">التصنيف</div>
              <div className="text-base font-bold text-blue-700 mt-1">
                {fastMastery
                  ? 'سرعة فائقة (< ٥ ثوانٍ)'
                  : passed
                  ? 'حفظ متقن'
                  : 'يحتاج إعادة سريعة'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startQuiz}
              className="px-4 py-2.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>أعد الاختبار لتحسين السرعة</span>
            </button>

            {passed && hasNextTable && (
              <button
                type="button"
                onClick={onGoToNextTable}
                className="px-5 py-2.5 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>انتقل إلى جدول {table + 1} الآن</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            {!passed && nextTableUnlocked && hasNextTable && (
              <button
                type="button"
                onClick={onGoToNextTable}
                className="px-4 py-2.5 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg cursor-pointer"
              >
                افتح جدول {table + 1}
              </button>
            )}

            <button
              type="button"
              onClick={onBackToMap}
              className="px-4 py-2.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer"
            >
              العودة لخريطة المستويات
            </button>
          </div>
        </div>

        {/* Review slow or wrong answers with mental tricks */}
        {slowOrWrong.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              مراجعة الأسئلة التي استغرقت أكثر من ٥ ثوانٍ أو أخطأت فيها
            </h3>
            <div className="divide-y divide-slate-100">
              {slowOrWrong.map((item, idx) => {
                const trick = getMentalTrick(table, item.factor);
                return (
                  <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MathExpr className="text-base font-bold text-slate-900">
                          {table} × {item.factor} = {item.correctAnswer}
                        </MathExpr>
                        <span
                          className={`text-xs font-semibold ${
                            item.isCorrect ? 'text-amber-700' : 'text-red-700'
                          }`}
                        >
                          {item.timedOut
                            ? 'انتهت الـ ٥ ثوانٍ'
                            : item.isCorrect
                            ? `صحيحة لكن ببطء (${item.timeSec} ث)`
                            : `إجابتك: ${item.userAnswer}`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{trick.summary}</p>
                    </div>
                    <span className="text-xs font-mono-num text-slate-500 shrink-0">
                      {item.timeSec} ث
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Running quiz view
  const secondsLeft = Math.max(0, 5 - elapsedMs / 1000);
  const progressPct = Math.min(100, (elapsedMs / 5000) * 100);
  const isOver5 = elapsedMs > 5000;
  const trick = getMentalTrick(table, currentFactor);

  return (
    <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
      {/* Top Status */}
      <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
        <span className="font-semibold">
          سؤال {qIndex + 1} من {questions.length}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-mono-num font-bold ${
            isOver5 ? 'text-amber-700' : secondsLeft <= 1.5 ? 'text-red-600' : 'text-blue-700'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          {strict5s
            ? `${secondsLeft.toFixed(1)} ث متبقية`
            : `${(elapsedMs / 1000).toFixed(1)} ث / هدف ٥.٠ ث`}
        </span>
      </div>

      {/* 5-Second Target Progress Bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-75 ${
            isOver5 ? 'bg-amber-500' : secondsLeft <= 1.5 ? 'bg-red-600' : 'bg-blue-700'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Equation Prompt */}
      <div className="py-6 text-center space-y-2">
        <MathExpr className="text-4xl sm:text-5xl font-extrabold text-slate-900">
          {table} × {currentFactor} = {feedback ? correctAnswer : typedValue || '؟'}
        </MathExpr>
      </div>

      {/* Input Area or Immediate Feedback */}
      {!feedback ? (
        inputMode === 'choices' ? (
          <div className="grid grid-cols-2 gap-4">
            {choices.map((choice) => (
              <button
                key={choice}
                type="button"
                {...instantPressProps(() => submitAnswer(choice, false))}
                className="min-h-[92px] sm:min-h-[112px] px-6 py-5 bg-slate-50 hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] border-2 border-slate-200 hover:border-blue-600 rounded-2xl text-3xl sm:text-4xl font-extrabold font-mono-num text-slate-900 transition-transform cursor-pointer touch-manipulation select-none"
              >
                {choice}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3 max-w-xl mx-auto w-full">
            <div dir="ltr" className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  {...instantPressProps(() => handleDigitInput(String(digit)))}
                  className="min-h-[72px] sm:min-h-[84px] bg-slate-50 hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] border-2 border-slate-200 hover:border-blue-500 rounded-2xl text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 cursor-pointer touch-manipulation select-none transition-transform"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                {...instantPressProps(() => setTypedValue((v) => v.slice(0, -1)))}
                className="min-h-[72px] sm:min-h-[84px] bg-slate-100 hover:bg-slate-200 active:scale-[0.98] border-2 border-slate-200 rounded-2xl text-base sm:text-lg font-bold text-slate-700 cursor-pointer touch-manipulation select-none transition-transform"
              >
                مسح
              </button>
              <button
                type="button"
                {...instantPressProps(() => handleDigitInput('0'))}
                className="min-h-[72px] sm:min-h-[84px] bg-slate-50 hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] border-2 border-slate-200 hover:border-blue-500 rounded-2xl text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 cursor-pointer touch-manipulation select-none transition-transform"
              >
                0
              </button>
              <button
                type="button"
                disabled={typedValue.length === 0}
                {...instantPressProps(
                  () => submitAnswer(Number(typedValue), false),
                  typedValue.length === 0
                )}
                className="min-h-[72px] sm:min-h-[84px] bg-blue-700 hover:bg-blue-800 active:scale-[0.98] disabled:opacity-40 text-white rounded-2xl text-base sm:text-lg font-bold cursor-pointer touch-manipulation select-none transition-transform"
              >
                تأكيد
              </button>
            </div>
          </div>
        )
      ) : (
        <div
          className={`rounded-xl p-4 sm:p-5 border space-y-3 ${
            feedback.isCorrect
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              {feedback.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span className="text-emerald-900">
                    إجابة صحيحة في {feedback.timeSec} ثانية
                    {feedback.timeSec <= 5 ? ' · ممتاز (تحت ٥ ث)!' : ' · حاول أسرع بالمرة القادمة'}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-700" />
                  <span className="text-red-900">
                    {feedback.timedOut
                      ? `انتهت الـ ٥ ثوانٍ! الناتج الصحيح ${correctAnswer}`
                      : `الإجابة الصحيحة هي ${correctAnswer}`}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-700 bg-white/80 rounded-lg p-3 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">{trick.strategyTitle}: </span>
              <span>{trick.summary}</span>
            </div>
          </div>

          <button
            type="button"
            {...instantPressProps(advanceNext)}
            className="w-full min-h-[56px] py-3.5 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-base font-bold rounded-xl cursor-pointer touch-manipulation select-none"
          >
            {qIndex + 1 >= questions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي فوراً'}
          </button>
        </div>
      )}
    </div>
  );
}
