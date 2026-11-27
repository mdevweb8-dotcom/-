import React, { useState } from 'react';
import { Lock, CheckCircle2, Play, Volume2, VolumeX, Mic, RotateCcw, ArrowLeft, Zap } from 'lucide-react';
import { TABLES_CURRICULUM } from '../data/tablesData';
import { UserProgressState } from '../types';
import { MathExpr } from './MathExpr';

interface LevelMapProps {
  progress: UserProgressState;
  nextTargetTable: number;
  onSelectTable: (table: number, initialTab?: 'learn' | 'practice' | 'test') => void;
  onOpenSpeedLab: () => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onResetProgress: () => void;
}

export function LevelMap({
  progress,
  nextTargetTable,
  onSelectTable,
  onOpenSpeedLab,
  onToggleSound,
  onToggleVoice,
  onResetProgress,
}: LevelMapProps) {
  const [lockedNoticeTable, setLockedNoticeTable] = useState<number | null>(null);
  const [shakingTable, setShakingTable] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedCount = Object.values(progress.tables).filter((t) => t.unlocked).length;
  const passedTables = Object.values(progress.tables).filter((t) => t.passed);
  const passedCount = passedTables.length;

  const avgTimes = passedTables
    .map((t) => t.bestAvgTimeSec)
    .filter((v): v is number => v !== null);
  const overallAvgSec =
    avgTimes.length > 0
      ? (avgTimes.reduce((acc, v) => acc + v, 0) / avgTimes.length).toFixed(2)
      : null;

  const under5Rate =
    progress.totalSolved > 0
      ? Math.round((progress.totalUnder5s / progress.totalSolved) * 100)
      : 0;

  const nextCurriculum = TABLES_CURRICULUM.find((c) => c.table === nextTargetTable) ?? TABLES_CURRICULUM[0];

  const handleCardClick = (table: number, unlocked: boolean) => {
    if (unlocked) {
      setLockedNoticeTable(null);
      onSelectTable(table, 'learn');
    } else {
      setLockedNoticeTable(table);
      setShakingTable(table);
      setTimeout(() => setShakingTable(null), 380);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-blue-700 tracking-wide">
              برنامج الحفظ السريع · ١٢ مستوى متسلسل
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight [text-wrap:balance]">
              أتقن جداول الضرب في أقل من يومين واحسب أي ناتج في أقل من ٥ ثوانٍ
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              تعلّم الحيلة الذهنية لكل جدول عبر تمثيلات بصرية وتدريبات تفاعلية، ثم اجتز اختبار السرعة لفتح المستوى التالي تدريجياً من جدول ١ حتى جدول ١٢.
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTable(nextTargetTable, 'learn')}
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>ابدأ {nextCurriculum.title} الآن</span>
            </button>
            <button
              type="button"
              onClick={onOpenSpeedLab}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-blue-700" />
              <span>مختبر أي ضرب &lt; ٥ ث</span>
            </button>
          </div>
        </div>

        {/* Active Focus Card */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>هدفك التالي الآن</span>
              <span>{nextCurriculum.dayOrderLabel}</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              {nextCurriculum.title}: {nextCurriculum.trickName}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {nextCurriculum.trickSummary}
            </p>
          </div>

          <div className="my-5 bg-slate-800/80 border border-slate-700 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400 mb-1">مثال سريع</div>
              <MathExpr className="text-xl font-semibold text-white">
                {nextCurriculum.keyExample.a} × {nextCurriculum.keyExample.b} ={' '}
                {nextCurriculum.keyExample.a * nextCurriculum.keyExample.b}
              </MathExpr>
            </div>
            <div className="text-left">
              <div className="text-xs text-slate-400 mb-1">زمن الحل المستهدف</div>
              <div className="text-sm font-semibold text-emerald-400">
                {nextCurriculum.targetSeconds}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectTable(nextTargetTable, 'test')}
            className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span>تقدّم لاختبار فتح جدول {Math.min(nextTargetTable + 1, 12)}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 mb-1">المستويات المفتوحة</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {unlockedCount} <span className="text-sm font-normal text-slate-400">/ ١٢</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 mb-1">الجداول المجتازة</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {passedCount} <span className="text-sm font-normal text-slate-400">/ ١٢</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 mb-1">متوسط سرعة الحل</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {overallAvgSec ? `${overallAvgSec} ث` : '—'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 mb-1">أسرع إجابة قياسية</div>
          <div className="text-2xl font-bold text-blue-700 tabular-nums">
            {progress.fastestSingleAnswerMs !== null
              ? `${(progress.fastestSingleAnswerMs / 1000).toFixed(2)} ث`
              : progress.totalSolved > 0
              ? `${under5Rate}%`
              : '—'}
          </div>
          {progress.fastestSingleAnswerMs !== null && progress.totalSolved > 0 && (
            <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              {under5Rate}% من إجاباتك تحت ٥ ث
            </div>
          )}
        </div>
      </section>

      {/* Level Grid Controls & Locked Warning */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              خريطة المستويات المتدرجة (١ إلى ١٢)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              لا يُفتح أي جدول إلا بعد اجتياز اختبار الجدول الذي يسبقه بنسبة ١٠ من ١٢ فأكثر.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-blue-700" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>{progress.soundEnabled ? 'الصوت مفعّل' : 'الصوت مكتوم'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVoice}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <Mic className={`w-3.5 h-3.5 ${progress.voiceEnabled ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>{progress.voiceEnabled ? 'النطق العربي مفعّل' : 'تفعيل النطق العربي'}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 text-slate-600 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير التقدم</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1 text-xs">
                <span className="text-red-800 font-medium">تأكيد التصفير؟</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-2 py-0.5 bg-red-600 text-white rounded font-semibold cursor-pointer"
                >
                  نعم
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 bg-white text-slate-700 border border-slate-200 rounded cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Locked Notice Banner */}
        {lockedNoticeTable !== null && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-amber-900">
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>جدول {lockedNoticeTable} مقفل حالياً.</strong> يجب اجتياز اختبار{' '}
                <strong>جدول {lockedNoticeTable - 1}</strong> أولاً لفتحه تلقائياً.
              </span>
            </div>
            {progress.tables[lockedNoticeTable - 1]?.unlocked && (
              <button
                type="button"
                onClick={() => onSelectTable(lockedNoticeTable - 1, 'test')}
                className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                اذهب لاختبار جدول {lockedNoticeTable - 1}
              </button>
            )}
          </div>
        )}

        {/* 12 Level Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TABLES_CURRICULUM.map((item) => {
            const state = progress.tables[item.table];
            const isUnlocked = state?.unlocked ?? item.table === 1;
            const isPassed = state?.passed ?? false;
            const isShaking = shakingTable === item.table;
            const isCurrentFocus = isUnlocked && !isPassed && item.table === nextTargetTable;

            return (
              <div
                key={item.table}
                onClick={() => handleCardClick(item.table, isUnlocked)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(item.table, isUnlocked);
                  }
                }}
                className={`rounded-xl p-5 transition-all cursor-pointer select-none flex flex-col justify-between min-h-[176px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isShaking ? 'animate-shake' : ''
                } ${
                  !isUnlocked
                    ? 'bg-slate-100/80 border border-slate-200 text-slate-500 hover:border-slate-300'
                    : isCurrentFocus
                    ? 'bg-white border-2 border-blue-700 shadow-sm'
                    : 'bg-white border border-slate-200 hover:border-blue-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-lg font-bold ${
                        !isUnlocked ? 'text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </span>

                    {!isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        <span>مقفل</span>
                      </span>
                    ) : isPassed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>مُجتاز</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-blue-700">
                        {isCurrentFocus ? 'المستوى النشط' : 'مفتوح'}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-sm font-semibold mb-1.5 ${
                      !isUnlocked ? 'text-slate-600' : 'text-slate-800'
                    }`}
                  >
                    {item.trickName}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {isUnlocked
                      ? item.trickSummary
                      : `يُفتح تلقائياً بعد إتمام اختبار جدول ${item.table - 1}.`}
                  </p>
                </div>

                {/* Unboxed metadata footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  {isUnlocked ? (
                    <>
                      <span>
                        {state.attempts > 0
                          ? `أفضل نتيجة: ${state.bestScore}/١٢`
                          : item.targetSeconds}
                      </span>
                      {state.bestAvgTimeSec !== null && (
                        <span>
                          {state.bestAvgTimeSec.toFixed(1)} ث
                          {state.fastMastery ? ' · سرعة فائقة' : ''}
                        </span>
                      )}
                    </>
                  ) : (
                    <span>المتطلب: اجتياز جدول {item.table - 1}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
