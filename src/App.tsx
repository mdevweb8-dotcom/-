import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppNotification, AppSection, UserProgressState } from './types';
import {
  createInitialProgress,
  getNextTargetTable,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { playTone } from './utils/sound';
import { Header } from './components/Header';
import { LevelMap } from './components/LevelMap';
import { TableWorkspace } from './components/TableWorkspace';
import { SpeedLab } from './components/SpeedLab';
import { MemoryGames } from './components/MemoryGames';
import { TwoDayPlan } from './components/TwoDayPlan';
import { FlutterCodeView } from './components/FlutterCodeView';
import { CelebrationNotifications } from './components/CelebrationNotifications';

export default function App() {
  const [progress, setProgress] = useState<UserProgressState>(() => loadProgress());
  const progressRef = useRef<UserProgressState>(progress);
  const [section, setSection] = useState<AppSection | 'flutter'>('levels');
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<'learn' | 'practice' | 'test'>('learn');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    progressRef.current = progress;
    saveProgress(progress);
  }, [progress]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const pushNotification = useCallback(
    (payload: Omit<AppNotification, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev.slice(-3), { ...payload, id }]);
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 6000);
    },
    []
  );

  const nextTargetTable = getNextTargetTable(progress);

  const handleNavigate = (next: AppSection | 'flutter') => {
    setSection(next);
    if (next !== 'levels') {
      setSelectedTable(null);
    }
  };

  const handleSelectTable = useCallback(
    (table: number, tab: 'learn' | 'practice' | 'test' = 'learn') => {
      if (!progressRef.current.tables[table]?.unlocked) return;
      setSection('levels');
      setSelectedTable(table);
      setWorkspaceTab(tab);
    },
    []
  );

  const handleRecordAnswer = useCallback(
    (table: number, factor: number, correct: boolean, timeMs: number) => {
      const snapshot = progressRef.current;
      const isFastCorrect = correct && timeMs <= 5000;
      const nextUnder5s = snapshot.totalUnder5s + (isFastCorrect ? 1 : 0);

      const prevFastest = snapshot.fastestSingleAnswerMs;
      const isNewSingleRecord =
        isFastCorrect &&
        ((prevFastest === null && snapshot.totalUnder5s >= 2) ||
          (prevFastest !== null && timeMs < prevFastest - 50));

      const nextFastest = isFastCorrect
        ? prevFastest === null
          ? timeMs
          : Math.min(prevFastest, timeMs)
        : prevFastest;

      setProgress((prev) => {
        const key = `${table}_${factor}`;
        const prevFact = prev.factStats[key] ?? {
          attempts: 0,
          correct: 0,
          avgTimeMs: 0,
        };
        const attempts = prevFact.attempts + 1;
        const avgTimeMs = Math.round(
          (prevFact.avgTimeMs * prevFact.attempts + timeMs) / attempts
        );

        const updatedFastest =
          correct && timeMs <= 5000
            ? prev.fastestSingleAnswerMs === null
              ? timeMs
              : Math.min(prev.fastestSingleAnswerMs, timeMs)
            : prev.fastestSingleAnswerMs;

        return {
          ...prev,
          totalSolved: prev.totalSolved + 1,
          totalUnder5s: prev.totalUnder5s + (correct && timeMs <= 5000 ? 1 : 0),
          fastestSingleAnswerMs: updatedFastest,
          factStats: {
            ...prev.factStats,
            [key]: {
              attempts,
              correct: prevFact.correct + (correct ? 1 : 0),
              avgTimeMs,
            },
          },
        };
      });

      if (isNewSingleRecord && nextFastest !== null) {
        playTone('unlock', snapshot.soundEnabled);
        pushNotification({
          kind: 'record',
          title: 'رقم قياسي شخصي في السرعة!',
          message: `أجبت على ${table} × ${factor} بدقة تامة — أسرع استجابة لك حتى الآن.`,
          metric: `${(timeMs / 1000).toFixed(2)} ث`,
        });
      }

      if (isFastCorrect && [10, 25, 50, 100, 200].includes(nextUnder5s)) {
        pushNotification({
          kind: 'milestone',
          title: `إنجاز تشجيعي: ${nextUnder5s} إجابة خاطفة!`,
          message: `وصلت إلى ${nextUnder5s} إجابة صحيحة في أقل من ٥ ثوانٍ. ذاكرتك الرياضية تزداد قوة!`,
          metric: `${nextUnder5s} ⚡`,
        });
      }
    },
    [pushNotification]
  );

  const handleCompleteTest = useCallback(
    (table: number, score: number, avgTimeSec: number, weakFactors: number[]) => {
      const snapshot = progressRef.current;
      const current = snapshot.tables[table];
      if (!current) return;

      const passedNow = score >= 10;
      const newlyUnlockedNext = passedNow && !current.passed && table < 12;
      const completedAll12 = passedNow && !current.passed && table === 12;
      const isNewTableSpeedRecord =
        passedNow &&
        (current.bestAvgTimeSec === null
          ? current.attempts > 0 || avgTimeSec <= 5.0
          : avgTimeSec < current.bestAvgTimeSec - 0.05);

      setProgress((prev) => {
        const cur = prev.tables[table];
        if (!cur) return prev;
        const passed = cur.passed || passedNow;
        const bestScore = Math.max(cur.bestScore, score);
        const bestAvgTimeSec =
          cur.bestAvgTimeSec === null
            ? avgTimeSec
            : Math.min(cur.bestAvgTimeSec, avgTimeSec);
        const fastMastery = cur.fastMastery || (passedNow && avgTimeSec <= 5.0);

        const nextTables = {
          ...prev.tables,
          [table]: {
            ...cur,
            passed,
            bestScore,
            bestAvgTimeSec,
            fastMastery,
            attempts: cur.attempts + 1,
            weakFacts: weakFactors,
            lastPracticedAt: Date.now(),
          },
        };

        // Sequential Unlock: Level N+1 opens ONLY after passing Level N
        if (passedNow && table < 12) {
          nextTables[table + 1] = {
            ...nextTables[table + 1],
            unlocked: true,
          };
        }

        return {
          ...prev,
          tables: nextTables,
        };
      });

      if (newlyUnlockedNext) {
        pushNotification({
          kind: 'unlock',
          title: `مبارك! تم فتح جدول ${table + 1}`,
          message: `أحسنت في اختبار جدول ${table} (${score}/١٢). واصل خطتك لإنهاء كل الجداول في أقل من يومين.`,
          metric: `${avgTimeSec.toFixed(1)} ث`,
          actionLabel: `ابدأ جدول ${table + 1}`,
          actionTable: table + 1,
        });
      } else if (completedAll12) {
        pushNotification({
          kind: 'unlock',
          title: 'إنجاز أسطوري! أتممت الـ ١٢ مستوى',
          message: 'أنهيت جميع جداول الضرب من ١ إلى ١٢ بنجاح. جرّب ألعاب الحفظ ومختبر السرعة للحفاظ على القمة.',
          metric: '١٢ / ١٢',
        });
      }

      if (isNewTableSpeedRecord) {
        pushNotification({
          kind: 'record',
          title: `رقم قياسي جديد في جدول ${table}!`,
          message:
            avgTimeSec <= 5.0
              ? 'حطّمت حاجز الـ ٥ ثوانٍ وحققت أسرع متوسط لك في هذا الجدول.'
              : 'سجلت أسرع متوسط إجابة لك في هذا الجدول حتى الآن.',
          metric: `${avgTimeSec.toFixed(2)} ث`,
        });
      }
    },
    [pushNotification]
  );

  const handleRecordGameResult = useCallback(
    (blitzScore?: number) => {
      const snapshot = progressRef.current;
      const isNewBlitzRecord =
        typeof blitzScore === 'number' &&
        blitzScore > 0 &&
        blitzScore > snapshot.bestBlitzScore;

      setProgress((prev) => ({
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        bestBlitzScore:
          typeof blitzScore === 'number'
            ? Math.max(prev.bestBlitzScore, blitzScore)
            : prev.bestBlitzScore,
      }));

      if (isNewBlitzRecord && typeof blitzScore === 'number') {
        playTone('unlock', snapshot.soundEnabled);
        pushNotification({
          kind: 'record',
          title: 'رقم قياسي في سباق الـ ٦٠ ثانية!',
          message: `رائع! حطّمت رقمك السابق وسجلت ${blitzScore} نقطة في دقيقة واحدة.`,
          metric: `${blitzScore} نقطة`,
        });
      }
    },
    [pushNotification]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <Header
        activeSection={section}
        onNavigate={(next) => {
          handleNavigate(next);
          if (next === 'levels') setSelectedTable(null);
        }}
        nextTargetTable={nextTargetTable}
        onStartNextTest={() => handleSelectTable(nextTargetTable, 'test')}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {section === 'levels' && selectedTable === null && (
          <LevelMap
            progress={progress}
            nextTargetTable={nextTargetTable}
            onSelectTable={handleSelectTable}
            onOpenSpeedLab={() => handleNavigate('speed-lab')}
            onToggleSound={() =>
              setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))
            }
            onToggleVoice={() =>
              setProgress((p) => ({ ...p, voiceEnabled: !p.voiceEnabled }))
            }
            onResetProgress={() => {
              const fresh = createInitialProgress();
              setProgress(fresh);
              setSelectedTable(null);
              setNotifications([]);
            }}
          />
        )}

        {section === 'levels' && selectedTable !== null && (
          <TableWorkspace
            table={selectedTable}
            initialTab={workspaceTab}
            progress={progress}
            onBackToMap={() => setSelectedTable(null)}
            onSelectTable={handleSelectTable}
            onRecordAnswer={handleRecordAnswer}
            onCompleteTest={handleCompleteTest}
          />
        )}

        {section === 'speed-lab' && (
          <SpeedLab
            progress={progress}
            onRecordAnswer={handleRecordAnswer}
          />
        )}

        {section === 'games' && (
          <MemoryGames
            progress={progress}
            onRecordGameResult={handleRecordGameResult}
          />
        )}

        {section === 'plan' && (
          <TwoDayPlan
            progress={progress}
            onSelectTable={handleSelectTable}
          />
        )}

        {section === 'flutter' && <FlutterCodeView />}
      </main>

      <CelebrationNotifications
        notifications={notifications}
        onDismiss={dismissNotification}
        onActionTable={(tbl) => handleSelectTable(tbl, 'learn')}
      />

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>ومضة الضرب · منهج متدرج لإتقان جداول الضرب في أقل من يومين</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('plan')}
              className="hover:text-slate-900 cursor-pointer"
            >
              خطة الـ ٤٨ ساعة
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('flutter')}
              className="hover:text-slate-900 cursor-pointer"
            >
              تصدير كود Dart / Flutter
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
