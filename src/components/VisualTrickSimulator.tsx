import React from 'react';
import { getMentalTrick } from '../data/tablesData';
import { MathExpr } from './MathExpr';

interface VisualTrickSimulatorProps {
  table: number;
  factor: number;
  onChangeFactor: (f: number) => void;
}

export function VisualTrickSimulator({
  table,
  factor,
  onChangeFactor,
}: VisualTrickSimulatorProps) {
  const trick = getMentalTrick(table, factor);
  const product = table * factor;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
      {/* Header + Interactive Factor Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="text-xs font-semibold text-blue-700 mb-1">
            المحاكي البصري التفاعلي · {trick.strategyTitle}
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
            <MathExpr>
              {table} × {factor} = {product}
            </MathExpr>
            <span className="text-xs font-medium text-emerald-700">
              الزمن المتوقع: {trick.estimatedSeconds}
            </span>
          </h3>
        </div>

        {/* Factor slider & quick 1-12 selector */}
        <div className="w-full md:w-72 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <label htmlFor="factor-slider" className="font-medium">
              اختر العدد المضروب فيه:
            </label>
            <MathExpr className="font-bold text-slate-900">{factor}</MathExpr>
          </div>
          <input
            id="factor-slider"
            type="range"
            min={1}
            max={12}
            value={factor}
            onChange={(e) => onChangeFactor(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
          <div className="grid grid-cols-6 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onChangeFactor(num)}
                className={`py-1 text-xs font-mono-num tabular-nums rounded cursor-pointer transition-colors ${
                  factor === num
                    ? 'bg-blue-700 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Specialized Visual Stage per Table */}
      {table === 9 && factor <= 10 ? (
        <NineFingersVisualizer factor={factor} onSelectFactor={onChangeFactor} />
      ) : (table === 2 || table === 4 || table === 8) ? (
        <DoublingChainVisualizer table={table} factor={factor} />
      ) : table === 5 ? (
        <HalvingFiveVisualizer factor={factor} />
      ) : trick.splitParts ? (
        <DecompositionGridVisualizer
          factor={factor}
          leftCount={trick.splitParts.leftCount}
          rightCount={trick.splitParts.rightCount}
          leftLabel={trick.splitParts.leftLabel}
          rightLabel={trick.splitParts.rightLabel}
          leftValue={trick.splitParts.leftValue}
          rightValue={trick.splitParts.rightValue}
          product={product}
        />
      ) : (
        <DigitTransformVisualizer table={table} factor={factor} product={product} />
      )}

      {/* Step-by-step mental math breakdown */}
      <div className="space-y-3 pt-2">
        <div className="text-xs font-semibold text-slate-500">
          خطوات التفكير الذهني في أقل من ٥ ثوانٍ
        </div>
        {trick.commutedNote && (
          <p className="text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3.5 py-2">
            {trick.commutedNote}
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {trick.steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5"
            >
              <div className="text-xs font-semibold text-slate-500">
                {idx + 1}. {step.label}
              </div>
              <MathExpr className="text-base font-bold text-slate-900">
                {step.expression}
              </MathExpr>
              <p className="text-xs text-slate-600 leading-relaxed">{step.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function NineFingersVisualizer({
  factor,
  onSelectFactor,
}: {
  factor: number;
  onSelectFactor: (f: number) => void;
}) {
  const tens = factor - 1;
  const ones = 10 - factor;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>اضغط على أي إصبع من ١ إلى ١٠ لطيّه ورؤية الناتج فوراً:</span>
        <span className="font-semibold text-slate-900">
          إصبع رقم <MathExpr>{factor}</MathExpr> مطوي ← العشرات <MathExpr>{tens}</MathExpr> · الآحاد{' '}
          <MathExpr>{ones}</MathExpr>
        </span>
      </div>

      {/* 10 Interactive Fingers */}
      <div dir="ltr" className="grid grid-cols-10 gap-1.5 sm:gap-2 items-end pt-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => {
          const isFolded = idx === factor;
          const isTens = idx < factor;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectFactor(idx)}
              className={`flex flex-col items-center justify-end rounded-t-xl rounded-b-md border transition-all cursor-pointer py-2 ${
                isFolded
                  ? 'h-12 bg-slate-200 border-slate-300 text-slate-500 translate-y-2'
                  : isTens
                  ? 'h-24 sm:h-28 bg-blue-700 border-blue-800 text-white hover:bg-blue-800'
                  : 'h-24 sm:h-28 bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700'
              }`}
              aria-label={`إصبع رقم ${idx}`}
            >
              <span className="font-mono-num text-xs sm:text-sm font-bold">{idx}</span>
              <span className="text-[10px] opacity-85 mt-1">
                {isFolded ? 'مطوي' : isTens ? 'عشرات' : 'آحاد'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1 text-center">
        <div className="bg-white border border-slate-200 rounded-lg p-3">
          <div className="text-xs text-blue-700 font-semibold">أصابع اليسار (العشرات)</div>
          <div className="text-2xl font-bold text-slate-900 font-mono-num mt-0.5">{tens}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-3">
          <div className="text-xs text-emerald-700 font-semibold">أصابع اليمين (الآحاد)</div>
          <div className="text-2xl font-bold text-slate-900 font-mono-num mt-0.5">{ones}</div>
        </div>
      </div>
    </div>
  );
}

function DoublingChainVisualizer({ table, factor }: { table: number; factor: number }) {
  const x1 = factor;
  const x2 = factor * 2;
  const x4 = factor * 4;
  const x8 = factor * 8;

  const nodes = [
    { mult: 1, val: x1, label: 'العدد الأصلي' },
    { mult: 2, val: x2, label: 'مضاعفة ١ (×٢)' },
    ...(table >= 4 ? [{ mult: 4, val: x4, label: 'مضاعفة ٢ (×٤)' }] : []),
    ...(table === 8 ? [{ mult: 8, val: x8, label: 'مضاعفة ٣ (×٨)' }] : []),
  ];

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
      <div className="text-xs font-medium text-slate-600">
        سلسلة المضاعفة المتدرجة للوصول إلى <MathExpr>{table} × {factor}</MathExpr>:
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {nodes.map((node) => {
          const isTarget = node.mult === table;
          return (
            <div
              key={node.mult}
              className={`rounded-lg p-3.5 border text-center ${
                isTarget
                  ? 'bg-blue-700 text-white border-blue-800'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <div className={`text-xs mb-1 ${isTarget ? 'text-blue-100' : 'text-slate-500'}`}>
                {node.label}
              </div>
              <MathExpr className="text-xl font-bold">{node.val}</MathExpr>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HalvingFiveVisualizer({ factor }: { factor: number }) {
  const isEven = factor % 2 === 0;
  const base = isEven ? factor : factor - 1;
  const half = base / 2;
  const product = 5 * factor;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
      <div className="text-xs font-medium text-slate-600">
        العدد <MathExpr>{factor}</MathExpr> هو عدد{' '}
        <strong className="text-slate-900">{isEven ? 'زوجي' : 'فردي'}</strong>:
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
          <div className="text-xs text-slate-500 mb-1">
            {isEven ? '١. خذ نصف العدد' : `١. نصف العدد السابق (${base})`}
          </div>
          <MathExpr className="text-xl font-bold text-slate-900">{half}</MathExpr>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
          <div className="text-xs text-slate-500 mb-1">٢. أضف على اليمين</div>
          <MathExpr className="text-xl font-bold text-blue-700">{isEven ? '0' : '5'}</MathExpr>
        </div>
        <div className="bg-emerald-700 text-white border border-emerald-800 rounded-lg p-3.5">
          <div className="text-xs text-emerald-100 mb-1">٣. الناتج النهائي</div>
          <MathExpr className="text-xl font-bold">{product}</MathExpr>
        </div>
      </div>
    </div>
  );
}

function DecompositionGridVisualizer({
  factor,
  leftCount,
  rightCount,
  leftLabel,
  rightLabel,
  leftValue,
  rightValue,
  product,
}: {
  factor: number;
  leftCount: number;
  rightCount: number;
  leftLabel: string;
  rightLabel: string;
  leftValue: number;
  rightValue: number;
  product: number;
}) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>شبكة التفكيك الذهني: قسّم المسألة الكبيرة إلى جزأين تحفظهما فوراً</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-700 inline-block" />
            <span>
              <MathExpr>{leftLabel}</MathExpr> = <MathExpr>{leftValue}</MathExpr>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
            <span>
              <MathExpr>{rightLabel}</MathExpr> = <MathExpr>{rightValue}</MathExpr>
            </span>
          </span>
        </div>
      </div>

      {/* Visual Matrix Blocks */}
      <div dir="ltr" className="overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1 min-w-fit">
          {Array.from({ length: leftCount + rightCount }).map((_, rowIdx) => {
            const isLeftGroup = rowIdx < leftCount;
            return (
              <div key={rowIdx} className="flex items-center gap-1">
                {Array.from({ length: factor }).map((__, colIdx) => (
                  <div
                    key={colIdx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 rounded-[3px] transition-colors ${
                      isLeftGroup ? 'bg-blue-700' : 'bg-amber-500'
                    }`}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 bg-white border border-slate-200 rounded-lg py-2.5 px-4 text-sm font-bold text-slate-900">
        <MathExpr>
          {leftValue} + {rightValue} = {product}
        </MathExpr>
      </div>
    </div>
  );
}

function DigitTransformVisualizer({
  table,
  factor,
  product,
}: {
  table: number;
  factor: number;
  product: number;
}) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
          <div className="text-xs text-slate-500 mb-1">العدد الأصلي</div>
          <MathExpr className="text-xl font-bold text-slate-900">{factor}</MathExpr>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-3.5">
          <div className="text-xs text-slate-500 mb-1">العملية الفورية</div>
          <div className="text-sm font-semibold text-blue-700 mt-1">
            {table === 1
              ? 'يبقى كما هو'
              : table === 10
              ? 'أضف صفراً على اليمين'
              : factor <= 9
              ? 'كرّر الرقم مرتين'
              : 'اجمع الخانتين بالوسط'}
          </div>
        </div>
        <div className="bg-emerald-700 text-white border border-emerald-800 rounded-lg p-3.5">
          <div className="text-xs text-emerald-100 mb-1">الناتج الفوري</div>
          <MathExpr className="text-xl font-bold">{product}</MathExpr>
        </div>
      </div>
    </div>
  );
}
