import React, { useState } from 'react';
import { CheckCircle2, Lock, Clock, Play } from 'lucide-react';
import { TABLES_CURRICULUM, getMentalTrick } from '../data/tablesData';
import { UserProgressState } from '../types';
import { MathExpr } from './MathExpr';

interface TwoDayPlanProps {
  progress: UserProgressState;
  onSelectTable: (table: number, tab?: 'learn' | 'practice' | 'test') => void;
}

export function TwoDayPlan({ progress, onSelectTable }: TwoDayPlanProps) {
  const [selectedCell, setSelectedCell] = useState<{ a: number; b: number }>({
    a: 1,
    b: 7,
  });

  const day1Tables = [1, 2, 10, 5, 11, 9];
  const day2Tables = [3, 4, 6, 7, 8, 12];

  const getCurriculum = (num: number) =>
    TABLES_CURRICULUM.find((c) => c.table === num) ?? TABLES_CURRICULUM[0];

  const day1Done = day1Tables.filter((t) => progress.tables[t]?.passed).length;
  const day2Done = day2Tables.filter((t) => progress.tables[t]?.passed).length;

  const cellTrick = getMentalTrick(selectedCell.a, selectedCell.b);

  const renderDayColumn = (
    title: string,
    subtitle: string,
    tableList: number[],
    doneCount: number
  ) => (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-sm font-bold text-blue-700 tabular-nums shrink-0">
          {doneCount} / {tableList.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {tableList.map((tNum) => {
          const item = getCurriculum(tNum);
          const state = progress.tables[tNum];
          const isUnlocked = state?.unlocked;
          const isPassed = state?.passed;

          return (
            <div
              key={tNum}
              className={`rounded-lg border p-3.5 flex items-center justify-between gap-3 ${
                isPassed
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : isUnlocked
                  ? 'bg-white border-blue-300'
                  : 'bg-slate-50 border-slate-200 opacity-80'
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    {item.title} · {item.trickName}
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{item.estimatedMinutes} دقيقة</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.targetSeconds}</span>
                </div>
              </div>

              {isPassed ? (
                <button
                  type="button"
                  onClick={() => onSelectTable(tNum, 'test')}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>مُجتاز</span>
                </button>
              ) : isUnlocked ? (
                <button
                  type="button"
                  onClick={() => onSelectTable(tNum, 'learn')}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>ابدأ الآن</span>
                </button>
              ) : (
                <span className="px-3 py-1.5 text-xs font-medium text-slate-500 inline-flex items-center gap-1 shrink-0">
                  <Lock className="w-3.5 h-3.5" />
                  <span>ينتظر جدول {tNum - 1}</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          خطة الإتقان الكامل في أقل من يومين (٤٨ ساعة)
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          تم تقسيم الجداول إلى مسارين ذكيين: اليوم الأول للجداول ذات الأنماط الفورية، واليوم الثاني لجداول المضاعفة والتفكيك مع الحفاظ على شرط فتح كل مستوى باختبار ما قبله.
        </p>
      </div>

      {/* 2-Day Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderDayColumn(
          'اليوم الأول: الجداول التأسيسية السريعة',
          'المدة المقدرة: ٥٢ دقيقة فقط · تمنحك ٧٥٪ من سرعة الضرب اليومية',
          day1Tables,
          day1Done
        )}
        {renderDayColumn(
          'اليوم الثاني: جداول المضاعفة والتفكيك',
          'المدة المقدرة: ١٢٠ دقيقة موزعة · تكمّل الـ ١٢ جدولاً تحت ٥ ثوانٍ',
          day2Tables,
          day2Done
        )}
      </div>

      {/* Interactive 12x12 Multiplication Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              جدول الضرب الشامل التفاعلي (١ × ١ إلى ١٢ × ١٢)
            </h2>
            <p className="text-xs text-slate-500">
              اضغط على أي خانة مفتوحة لعرض حيلتها الذهنية السريعة في أقل من ٥ ثوانٍ.
            </p>
          </div>
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
            <MathExpr className="font-bold text-slate-900 ml-2">
              {selectedCell.a} × {selectedCell.b} = {selectedCell.a * selectedCell.b}
            </MathExpr>
            <span>— {cellTrick.strategyTitle}</span>
          </div>
        </div>

        <div dir="ltr" className="overflow-x-auto pb-2">
          <table className="w-full border-collapse text-center font-mono-num tabular-nums text-xs sm:text-sm min-w-[560px]">
            <thead>
              <tr>
                <th className="p-2 bg-slate-100 border border-slate-200 text-slate-500">×</th>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((col) => (
                  <th
                    key={col}
                    className="p-2 bg-slate-100 border border-slate-200 font-bold text-slate-800"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((row) => {
                const rowUnlocked = progress.tables[row]?.unlocked;
                return (
                  <tr key={row}>
                    <th className="p-2 bg-slate-100 border border-slate-200 font-bold text-slate-800">
                      {row}
                    </th>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((col) => {
                      const isSelected =
                        selectedCell.a === row && selectedCell.b === col;
                      return (
                        <td
                          key={col}
                          onClick={() => {
                            if (rowUnlocked) {
                              setSelectedCell({ a: row, b: col });
                            }
                          }}
                          className={`p-2 border border-slate-200 transition-colors ${
                            !rowUnlocked
                              ? 'bg-slate-50 text-slate-300 select-none'
                              : isSelected
                              ? 'bg-blue-700 text-white font-bold cursor-pointer'
                              : 'bg-white hover:bg-blue-50 text-slate-800 cursor-pointer'
                          }`}
                        >
                          {rowUnlocked ? row * col : '·'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs sm:text-sm text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <strong className="text-slate-900">{cellTrick.strategyTitle}: </strong>
            <span>{cellTrick.summary}</span>
          </div>
          <span className="text-xs font-semibold text-emerald-700 shrink-0">
            الزمن المتوقع: {cellTrick.estimatedSeconds}
          </span>
        </div>
      </section>
    </div>
  );
}
