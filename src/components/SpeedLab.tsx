import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, Zap, Shuffle, CheckCircle2, XCircle } from 'lucide-react';
import { generateSmartChoices, getMentalTrick } from '../data/tablesData';
import { UserProgressState } from '../types';
import { getUnlockedTablesList } from '../utils/storage';
import { playTone } from '../utils/sound';
import { instantPressProps } from '../utils/instantPress';
import { MathExpr } from './MathExpr';

interface SpeedLabProps {
  progress: UserProgressState;
  onRecordAnswer: (table: number, factor: number, correct: boolean, timeMs: number) => void;
}

export function SpeedLab({ progress, onRecordAnswer }: SpeedLabProps) {
  const [numA, setNumA] = useState(7);
  const [numB, setNumB] = useState(8);

  // Live 5-second sprint state
  const [scope, setScope] = useState<'unlocked' | 'all'>('unlocked');
  const [sprintActive, setSprintActive] = useState(false);
  const [qA, setQA] = useState(7);
  const [qB, setQB] = useState(8);
  const [choices, setChoices] = useState<number[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [resultMsg, setResultMsg] = useState<{
    correct: boolean;
    timeSec: number;
    trickTitle: string;
    trickSummary: string;
    answer: number;
  } | null>(null);

  const startRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const trick = getMentalTrick(numA, numB);
  const unlockedList = getUnlockedTablesList(progress);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  const spawnQuestion = useCallback(() => {
    const pool = scope === 'unlocked' ? unlockedList : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const a = pool[Math.floor(Math.random() * pool.length)];
    const b = Math.floor(Math.random() * 11) + 2; // 2..12
    setQA(a);
    setQB(b);
    setChoices(generateSmartChoices(a * b, a));
    setResultMsg(null);
    setSprintActive(true);
    stopTimer();
    startRef.current = performance.now();
    setElapsedMs(0);
    timerRef.current = window.setInterval(() => {
      setElapsedMs(performance.now() - startRef.current);
    }, 40);
  }, [scope, unlockedList, stopTimer]);

  const handleSprintChoice = (val: number) => {
    if (resultMsg) return;
    stopTimer();
    const timeMs = Math.max(100, Math.round(performance.now() - startRef.current));
    const timeSec = Number((timeMs / 1000).toFixed(2));
    const correctVal = qA * qB;
    const isCorrect = val === correctVal;
    const qTrick = getMentalTrick(qA, qB);

    playTone(isCorrect ? 'correct' : 'wrong', progress.soundEnabled);
    if (qA <= 12) {
      onRecordAnswer(qA, qB, isCorrect, timeMs);
    }

    setResultMsg({
      correct: isCorrect,
      timeSec,
      trickTitle: qTrick.strategyTitle,
      trickSummary: qTrick.summary,
      answer: correctVal,
    });
  };

  const hardExamples = [
    { a: 7, b: 8 },
    { a: 9, b: 7 },
    { a: 6, b: 8 },
    { a: 4, b: 9 },
    { a: 12, b: 7 },
    { a: 14, b: 6 },
    { a: 11, b: 12 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          مختبر أي ضرب في أقل من ٥ ثوانٍ
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          اختر أي عددين لتكتشف أسرع طريقة ذهنية لحساب ناتجهما، ثم اختبر سرعتك بالمللي ثانية.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Primary Zone (7 cols): Interactive Any-Number Trick Solver */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">محلّل الحيل الذهنية الفوري</h2>
            <button
              type="button"
              onClick={() => {
                const pick = hardExamples[Math.floor(Math.random() * hardExamples.length)];
                setNumA(pick.a);
                setNumB(pick.b);
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>مسألة عشوائية</span>
            </button>
          </div>

          {/* Sliders for A and B */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <label htmlFor="slider-a" className="font-semibold">
                  العدد الأول (١ إلى ٢٠)
                </label>
                <MathExpr className="text-sm font-bold text-slate-900">{numA}</MathExpr>
              </div>
              <input
                id="slider-a"
                type="range"
                min={1}
                max={20}
                value={numA}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <label htmlFor="slider-b" className="font-semibold">
                  العدد الثاني (١ إلى ١٢)
                </label>
                <MathExpr className="text-sm font-bold text-slate-900">{numB}</MathExpr>
              </div>
              <input
                id="slider-b"
                type="range"
                min={1}
                max={12}
                value={numB}
                onChange={(e) => setNumB(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Equation Result Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="text-xs font-semibold text-blue-700 mb-1">
                {trick.strategyTitle}
              </div>
              <MathExpr className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                {numA} × {numB} = {trick.product}
              </MathExpr>
            </div>
            <div className="text-right sm:text-left">
              <div className="text-xs text-slate-500">الزمن الذهني المتوقع</div>
              <div className="text-base font-bold text-emerald-700">
                {trick.estimatedSeconds}
              </div>
            </div>
          </div>

          {trick.commutedNote && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-900">
              {trick.commutedNote}
            </div>
          )}

          {/* Visual Steps */}
          <div className="space-y-3">
            {trick.steps.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3.5"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-500">
                    الخطوة {idx + 1}: {s.label}
                  </div>
                  <div className="text-xs text-slate-600">{s.note}</div>
                </div>
                <MathExpr className="text-base font-bold text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-md shrink-0">
                  {s.expression}
                </MathExpr>
              </div>
            ))}
          </div>
        </div>

        {/* Right/Secondary Zone (5 cols): Live 5-Second Stopwatch Challenge */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Timer className="w-5 h-5 text-blue-700" />
              <span>ساعة تحدي الـ ٥ ثوانٍ</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => {
                setScope('unlocked');
                setSprintActive(false);
                stopTimer();
              }}
              className={`py-1.5 font-semibold rounded-md cursor-pointer ${
                scope === 'unlocked'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              المستويات المفتوحة
            </button>
            <button
              type="button"
              onClick={() => {
                setScope('all');
                setSprintActive(false);
                stopTimer();
              }}
              className={`py-1.5 font-semibold rounded-md cursor-pointer ${
                scope === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              كل الجداول (١–١٢)
            </button>
          </div>

          {!sprintActive ? (
            <div className="py-10 text-center space-y-4">
              <Zap className="w-10 h-10 text-blue-700 mx-auto" />
              <p className="text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                اضغط للبدء، وحاول حل المسألة التي تظهر أمامك باستخدام الحيلة الذهنية قبل وصول العداد إلى ٥.٠٠ ثوانٍ.
              </p>
              <button
                type="button"
                onClick={spawnQuestion}
                className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold rounded-lg cursor-pointer"
              >
                اطرح مسألة الآن
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="text-slate-500">الزمن المنقضي</span>
                <span
                  className={`font-bold text-base ${
                    elapsedMs <= 5000 ? 'text-blue-700' : 'text-amber-700'
                  }`}
                >
                  {(elapsedMs / 1000).toFixed(2)} ث
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    elapsedMs <= 5000 ? 'bg-blue-700' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(100, (elapsedMs / 5000) * 100)}%` }}
                />
              </div>

              <div className="py-5 text-center bg-slate-50 border border-slate-200 rounded-xl">
                <MathExpr className="text-4xl font-extrabold text-slate-900">
                  {qA} × {qB} = {resultMsg ? resultMsg.answer : '؟'}
                </MathExpr>
              </div>

              {!resultMsg ? (
                <div className="grid grid-cols-2 gap-3.5">
                  {choices.map((c) => (
                    <button
                      key={c}
                      type="button"
                      {...instantPressProps(() => handleSprintChoice(c))}
                      className="min-h-[88px] sm:min-h-[100px] px-4 py-4 bg-white hover:bg-blue-50 active:bg-blue-100 active:scale-[0.98] border-2 border-slate-200 hover:border-blue-600 rounded-2xl text-3xl sm:text-4xl font-extrabold font-mono-num text-slate-900 transition-transform cursor-pointer touch-manipulation select-none"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className={`rounded-xl p-4 border space-y-3 ${
                    resultMsg.correct
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {resultMsg.correct ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                        <span className="text-emerald-900">
                          صحيح خلال {resultMsg.timeSec} ث
                          {resultMsg.timeSec <= 5 ? ' (نجاح تحت ٥ ث!)' : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-700" />
                        <span className="text-red-900">
                          الناتج الصحيح: {resultMsg.answer}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>{resultMsg.trickTitle}: </strong>
                    {resultMsg.trickSummary}
                  </p>
                  <button
                    type="button"
                    {...instantPressProps(spawnQuestion)}
                    className="w-full min-h-[54px] py-3.5 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-base font-bold rounded-xl cursor-pointer touch-manipulation select-none"
                  >
                    مسألة جديدة فوراً
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
