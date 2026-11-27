import { MentalTrickBreakdown, TableCurriculum } from '../types';

export const TABLES_CURRICULUM: TableCurriculum[] = [
  {
    table: 1,
    title: 'جدول ١',
    trickName: 'قاعدة المرآة الفورية',
    trickSummary: 'أي عدد يُضرب في ١ يخرج كما هو دون أي حساب.',
    targetSeconds: 'أقل من ١ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ١',
    estimatedMinutes: 5,
    visualKind: 'identity',
    keyExample: { a: 1, b: 8 },
  },
  {
    table: 2,
    title: 'جدول ٢',
    trickName: 'المضاعفة الذهنية الفورية',
    trickSummary: 'اجمع العدد مع نفسه مباشرة بدلاً من العد.',
    targetSeconds: 'أقل من ٢ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ٢',
    estimatedMinutes: 10,
    visualKind: 'doubling',
    keyExample: { a: 2, b: 7 },
  },
  {
    table: 3,
    title: 'جدول ٣',
    trickName: 'الضعف + العدد نفسه',
    trickSummary: 'احسب ضعف العدد أولاً ثم أضف إليه العدد مرة واحدة.',
    targetSeconds: 'أقل من ٣ ثوانٍ',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ١',
    estimatedMinutes: 15,
    visualKind: 'split',
    keyExample: { a: 3, b: 8 },
  },
  {
    table: 4,
    title: 'جدول ٤',
    trickName: 'ضاعف مرتين متتاليتين',
    trickSummary: 'ضاعف الرقم، ثم ضاعف الناتج فوراً لتصل للحل في ثانيتين.',
    targetSeconds: 'أقل من ٣ ثوانٍ',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ٢',
    estimatedMinutes: 15,
    visualKind: 'doubling',
    keyExample: { a: 4, b: 7 },
  },
  {
    table: 5,
    title: 'جدول ٥',
    trickName: 'نصف العدد + صفر أو ٥',
    trickSummary: 'للزوجي: نصفه وبجانبه صفر. للفردي: نصف السابق وبجانبه ٥.',
    targetSeconds: 'أقل من ٢ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ٤',
    estimatedMinutes: 10,
    visualKind: 'halving',
    keyExample: { a: 5, b: 7 },
  },
  {
    table: 6,
    title: 'جدول ٦',
    trickName: 'خدعة ٥ + ١ وقاعدة الزوجي',
    trickSummary: 'للزوجي (٢، ٤، ٦، ٨): الآحاد هو الرقم نفسه والعشرات نصفه! وللباقي: ٥×الرقم + الرقم.',
    targetSeconds: 'أقل من ٤ ثوانٍ',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ٣',
    estimatedMinutes: 20,
    visualKind: 'split',
    keyExample: { a: 6, b: 8 },
  },
  {
    table: 7,
    title: 'جدول ٧',
    trickName: 'تفكيك السبعة إلى (٥ + ٢)',
    trickSummary: 'اضرب في ٥ (سهل) واضرب في ٢ (سهل)، ثم اجمع الناتجين فوراً.',
    targetSeconds: 'أقل من ٤.٥ ثانية',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ٤',
    estimatedMinutes: 25,
    visualKind: 'split',
    keyExample: { a: 7, b: 8 },
  },
  {
    table: 8,
    title: 'جدول ٨',
    trickName: '×١٠ ناقص الضعف (أو ضاعف ٣ مرات)',
    trickSummary: 'أضف صفراً للعدد ثم اطرح ضعفه، أو ضاعفه ٣ مرات بسرعة.',
    targetSeconds: 'أقل من ٤.٥ ثانية',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ٥',
    estimatedMinutes: 25,
    visualKind: 'doubling',
    keyExample: { a: 8, b: 6 },
  },
  {
    table: 9,
    title: 'جدول ٩',
    trickName: 'الأصابع السحرية والمكمل للتسعة',
    trickSummary: 'اطرح ١ للعشرات، والباقي لتكملة مجموع الرقمين إلى ٩ هو الآحاد.',
    targetSeconds: 'أقل من ٢ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ٦',
    estimatedMinutes: 12,
    visualKind: 'fingers9',
    keyExample: { a: 9, b: 7 },
  },
  {
    table: 10,
    title: 'جدول ١٠',
    trickName: 'قاعدة الصفر الفوري',
    trickSummary: 'ضع صفراً على يمين أي عدد لتحصل على الجواب في نصف ثانية.',
    targetSeconds: 'أقل من ١ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ٣',
    estimatedMinutes: 5,
    visualKind: 'tens',
    keyExample: { a: 10, b: 9 },
  },
  {
    table: 11,
    title: 'جدول ١١',
    trickName: 'تكرار الرقم أو جمع الوسط',
    trickSummary: 'من ١ إلى ٩: كرر الرقم (١١×٧=٧٧). من ١٠ فأعلى: اجمع الرقمين في الوسط.',
    targetSeconds: 'أقل من ٢ ثانية',
    dayGroup: 1,
    dayOrderLabel: 'اليوم الأول · الجلسة ٥',
    estimatedMinutes: 10,
    visualKind: 'eleven',
    keyExample: { a: 11, b: 12 },
  },
  {
    table: 12,
    title: 'جدول ١٢',
    trickName: 'تفكيك (×١٠ + ×٢)',
    trickSummary: 'أضف صفراً للعدد ثم اجمع معه ضعفه لتحصل على الناتج في ٣ ثوانٍ.',
    targetSeconds: 'أقل من ٤ ثوانٍ',
    dayGroup: 2,
    dayOrderLabel: 'اليوم الثاني · الجلسة ٦',
    estimatedMinutes: 20,
    visualKind: 'split',
    keyExample: { a: 12, b: 7 },
  },
];

// Prioritize easiest tricks when choosing which factor to anchor on
const TRICK_PRIORITY: Record<number, number> = {
  1: 100,
  10: 99,
  2: 95,
  5: 92,
  11: 90,
  9: 88,
  4: 80,
  12: 75,
  3: 70,
  8: 65,
  6: 60,
  7: 55,
};

export function getMentalTrick(rawA: number, rawB: number): MentalTrickBreakdown {
  const product = rawA * rawB;
  let a = rawA;
  let b = rawB;
  let commutedNote: string | undefined;

  // Swap if b has a faster/easier mental trick than a (and both <= 12 or b <= 12)
  const pA = TRICK_PRIORITY[rawA] ?? 10;
  const pB = TRICK_PRIORITY[rawB] ?? 10;
  if (pB > pA) {
    a = rawB;
    b = rawA;
    commutedNote = `بما أن الضرب إبدالي، اقلب ${rawA} × ${rawB} إلى ${a} × ${b} لتطبيق أسرع حيلة!`;
  }

  if (a === 1) {
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'قاعدة الواحد (المرآة)',
      estimatedSeconds: '٠.٥ ثانية',
      summary: `الضرب في ١ لا يغيّر العدد أبداً.`,
      commutedNote,
      steps: [
        { label: 'الخطوة الوحيدة', expression: `${a} × ${b} = ${b}`, note: 'أبقِ العدد كما هو فوراً.' },
      ],
    };
  }

  if (a === 10) {
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'قاعدة الصفر الفوري',
      estimatedSeconds: '٠.٥ ثانية',
      summary: `أضف صفراً على يمين ${b}.`,
      commutedNote,
      steps: [
        { label: 'أضف ٠ لليمين', expression: `${b} ← ${product}`, note: 'النتيجة جاهزة فوراً بدون حساب.' },
      ],
    };
  }

  if (a === 2) {
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'المضاعفة الفورية',
      estimatedSeconds: '١.٢ ثانية',
      summary: `اجمع ${b} مع نفسه مباشرة.`,
      commutedNote,
      steps: [
        { label: 'اجمع مرتين', expression: `${b} + ${b} = ${product}`, note: `ضعف ${b} هو ${product}.` },
      ],
      splitParts: {
        leftLabel: `١ × ${b}`,
        leftCount: 1,
        leftValue: b,
        rightLabel: `١ × ${b}`,
        rightCount: 1,
        rightValue: b,
      },
    };
  }

  if (a === 5) {
    if (b % 2 === 0) {
      const half = b / 2;
      return {
        a: rawA,
        b: rawB,
        product,
        strategyTitle: 'قاعدة النصف والصفر (عدد زوجي)',
        estimatedSeconds: '١.٥ ثانية',
        summary: `لأن ${b} زوجي: خذ نصفه (${half}) وضع صفراً بجانبه.`,
        commutedNote,
        steps: [
          { label: 'خذ النصف', expression: `${b} ÷ 2 = ${half}`, note: `نصف ${b} يساوي ${half}.` },
          { label: 'أضف صفراً', expression: `${half}0 = ${product}`, note: 'ضع صفراً على اليمين ليصبح الجواب كاملاً.' },
        ],
      };
    } else {
      const prev = b - 1;
      const half = prev / 2;
      return {
        a: rawA,
        b: rawB,
        product,
        strategyTitle: 'قاعدة النصف والخمسة (عدد فردي)',
        estimatedSeconds: '٢.٠ ثانية',
        summary: `لأن ${b} فردي: خذ نصف (${b} - ١) أي ${half}، وضع ٥ بجانبه.`,
        commutedNote,
        steps: [
          { label: 'نصف السابق', expression: `(${b} - 1) ÷ 2 = ${half}`, note: `العدد الزوجي السابق هو ${prev} ونصفه ${half}.` },
          { label: 'ضع ٥ على اليمين', expression: `${half === 0 ? '' : half}5 = ${product}`, note: 'الآحاد دائماً ٥ عند ضرب ٥ في عدد فردي.' },
        ],
      };
    }
  }

  if (a === 9 && b >= 1 && b <= 10) {
    const tens = b - 1;
    const ones = 9 - tens;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'المكمل للتسعة (أو خدعة الأصابع)',
      estimatedSeconds: '١.٨ ثانية',
      summary: `اطرح ١ من ${b} للعشرات، ثم كمّل الرقم إلى ٩ للآحاد.`,
      commutedNote,
      steps: [
        { label: 'رقم العشرات', expression: `${b} - 1 = ${tens}`, note: `اطرح واحداً من ${b} فتحصل على ${tens}.` },
        { label: 'رقم الآحاد', expression: `9 - ${tens} = ${ones}`, note: `كم نحتاج لنكمل ${tens} إلى ٩؟ الإجابة ${ones}.` },
        { label: 'ركّب الرقمين', expression: `${tens === 0 ? '' : tens}${ones} = ${product}`, note: `تأكيد سريع: ${tens} + ${ones} = 9.` },
      ],
    };
  }

  if (a === 9) {
    const tenTimes = 10 * b;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'قاعدة (×١٠ ناقص العدد)',
      estimatedSeconds: '٢.٥ ثانية',
      summary: `اضرب ${b} في ١٠ ثم اطرح ${b} واحدة.`,
      commutedNote,
      steps: [
        { label: 'اضرب في ١٠', expression: `10 × ${b} = ${tenTimes}`, note: 'أضف صفراً فقط.' },
        { label: `اطرح ${b}`, expression: `${tenTimes} - ${b} = ${product}`, note: 'خطوة طرح واحدة سريعة.' },
      ],
    };
  }

  if (a === 11 && b >= 1 && b <= 9) {
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'تكرار الرقم الفوري',
      estimatedSeconds: '٠.٨ ثانية',
      summary: `كرر الرقم ${b} مرتين ليصبح ${product}.`,
      commutedNote,
      steps: [
        { label: 'نسخ الرقم مرتين', expression: `${b} ← ${product}`, note: 'كل مضاعفات ١١ من ١ إلى ٩ هي الرقم مكرراً.' },
      ],
    };
  }

  if (a === 11 && b >= 10 && b <= 99) {
    const tensDigit = Math.floor(b / 10);
    const onesDigit = b % 10;
    const mid = tensDigit + onesDigit;
    if (mid < 10) {
      return {
        a: rawA,
        b: rawB,
        product,
        strategyTitle: 'افتح الرقمين واجمعهما في الوسط',
        estimatedSeconds: '٢.٢ ثانية',
        summary: `افصل ${tensDigit} و ${onesDigit} وضع مجموعهما (${mid}) بينهما.`,
        commutedNote,
        steps: [
          { label: 'اجمع الخانتين', expression: `${tensDigit} + ${onesDigit} = ${mid}`, note: 'احسب مجموع خانتي العدد.' },
          { label: 'ضعه في الوسط', expression: `${tensDigit}[${mid}]${onesDigit} = ${product}`, note: `الجواب يتشكل مباشرة: ${product}.` },
        ],
      };
    } else {
      return {
        a: rawA,
        b: rawB,
        product,
        strategyTitle: 'جمع الوسط مع الترحيل',
        estimatedSeconds: '٣.٠ ثوانٍ',
        summary: `اجمع ${tensDigit} + ${onesDigit} = ${mid}، ضع ${mid % 10} بالوسط وارفع ١ لليسار.`,
        commutedNote,
        steps: [
          { label: 'اجمع الخانتين', expression: `${tensDigit} + ${onesDigit} = ${mid}`, note: `المجموع أكبر من ٩ لذا نرفع ١ للعشرات.` },
          { label: 'التجميع النهائي', expression: `${tensDigit + 1}${mid % 10}${onesDigit} = ${product}`, note: 'نتيجة دقيقة وسريعة.' },
        ],
      };
    }
  }

  if (a === 4) {
    const step1 = b * 2;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'ضاعف مرتين (×٢ ثم ×٢)',
      estimatedSeconds: '٢.٢ ثانية',
      summary: `ضاعف ${b} لتحصل على ${step1}، ثم ضاعفها فوراً.`,
      commutedNote,
      steps: [
        { label: 'المضاعفة الأولى', expression: `${b} × 2 = ${step1}`, note: `ضعف ${b} هو ${step1}.` },
        { label: 'المضاعفة الثانية', expression: `${step1} × 2 = ${product}`, note: `ضعف ${step1} هو ${product}.` },
      ],
      splitParts: {
        leftLabel: `٢ × ${b}`,
        leftCount: 2,
        leftValue: step1,
        rightLabel: `٢ × ${b}`,
        rightCount: 2,
        rightValue: step1,
      },
    };
  }

  if (a === 3) {
    const doubled = b * 2;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'الضعف + العدد نفسه',
      estimatedSeconds: '٢.٥ ثانية',
      summary: `احسب ضعف ${b} (${doubled}) ثم أضف ${b} مرة واحدة.`,
      commutedNote,
      steps: [
        { label: 'احسب الضعف', expression: `2 × ${b} = ${doubled}`, note: `الخطوة الأسهل: ضعف ${b}.` },
        { label: `أضف ${b}`, expression: `${doubled} + ${b} = ${product}`, note: 'جمع واحد سريع يوصلك للناتج.' },
      ],
      splitParts: {
        leftLabel: `٢ × ${b}`,
        leftCount: 2,
        leftValue: doubled,
        rightLabel: `١ × ${b}`,
        rightCount: 1,
        rightValue: b,
      },
    };
  }

  if (a === 6) {
    const fiveTimes = 5 * b;
    if (b >= 2 && b <= 8 && b % 2 === 0) {
      return {
        a: rawA,
        b: rawB,
        product,
        strategyTitle: 'خدعة ٦ × العدد الزوجي',
        estimatedSeconds: '١.٨ ثانية',
        summary: `ضع ${b} في الآحاد ونصفه (${b / 2}) في العشرات مباشرة!`,
        commutedNote,
        steps: [
          { label: 'الآحاد = الرقم نفسه', expression: `الآحاد = ${b}`, note: `لأن ${b} زوجي من ٢ إلى ٨، الآحاد يطابقه.` },
          { label: 'العشرات = نصفه', expression: `العشرات = ${b} ÷ 2 = ${b / 2}`, note: `نركبهما معاً ليصبح الناتج ${product}.` },
        ],
        splitParts: {
          leftLabel: `٥ × ${b}`,
          leftCount: 5,
          leftValue: fiveTimes,
          rightLabel: `١ × ${b}`,
          rightCount: 1,
          rightValue: b,
        },
      };
    }
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'تفكيك (٥ × العدد) + العدد',
      estimatedSeconds: '٣.٠ ثوانٍ',
      summary: `احسب ٥ × ${b} = ${fiveTimes} ثم أضف ${b}.`,
      commutedNote,
      steps: [
        { label: 'اضرب في ٥', expression: `5 × ${b} = ${fiveTimes}`, note: 'نستخدم قاعدة جدول ٥ السريعة.' },
        { label: `أضف ${b}`, expression: `${fiveTimes} + ${b} = ${product}`, note: 'اجمع العدد مرة واحدة فقط.' },
      ],
      splitParts: {
        leftLabel: `٥ × ${b}`,
        leftCount: 5,
        leftValue: fiveTimes,
        rightLabel: `١ × ${b}`,
        rightCount: 1,
        rightValue: b,
      },
    };
  }

  if (a === 7) {
    const fiveTimes = 5 * b;
    const twoTimes = 2 * b;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'تفكيك ٧ إلى (٥ + ٢)',
      estimatedSeconds: '٣.٥ ثانية',
      summary: `قسّم ٧ إلى ٥ و ٢: احسب ${fiveTimes} + ${twoTimes} = ${product}.`,
      commutedNote,
      steps: [
        { label: 'الجزء الأول (×٥)', expression: `5 × ${b} = ${fiveTimes}`, note: 'جدول ٥ سهل وسريع جداً.' },
        { label: 'الجزء الثاني (×٢)', expression: `2 × ${b} = ${twoTimes}`, note: 'ضعف العدد مباشرة.' },
        { label: 'اجمع الجزأين', expression: `${fiveTimes} + ${twoTimes} = ${product}`, note: `مجموعهما يساوي ${product} بدقة.` },
      ],
      splitParts: {
        leftLabel: `٥ × ${b}`,
        leftCount: 5,
        leftValue: fiveTimes,
        rightLabel: `٢ × ${b}`,
        rightCount: 2,
        rightValue: twoTimes,
      },
    };
  }

  if (a === 8) {
    const tenTimes = 10 * b;
    const twoTimes = 2 * b;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'قاعدة (×١٠ ناقص الضعف)',
      estimatedSeconds: '٣.٢ ثانية',
      summary: `أضف صفراً (${tenTimes}) ثم اطرح ضعف ${b} (${twoTimes}).`,
      commutedNote,
      steps: [
        { label: 'اضرب في ١٠', expression: `10 × ${b} = ${tenTimes}`, note: 'أضف صفراً على اليمين.' },
        { label: 'احسب الضعف', expression: `2 × ${b} = ${twoTimes}`, note: `ضعف ${b} هو ${twoTimes}.` },
        { label: 'اطرح الضعف', expression: `${tenTimes} - ${twoTimes} = ${product}`, note: `أو ضاعف ٣ مرات: ${b} ← ${b * 2} ← ${b * 4} ← ${product}.` },
      ],
    };
  }

  if (a === 12) {
    const tenTimes = 10 * b;
    const twoTimes = 2 * b;
    return {
      a: rawA,
      b: rawB,
      product,
      strategyTitle: 'تفكيك ١٢ إلى (١٠ + ٢)',
      estimatedSeconds: '٣.٠ ثوانٍ',
      summary: `احسب ١٠ × ${b} (${tenTimes}) + ٢ × ${b} (${twoTimes}).`,
      commutedNote,
      steps: [
        { label: 'العشرات (×١٠)', expression: `10 × ${b} = ${tenTimes}`, note: 'أضف صفراً للعدد.' },
        { label: 'الضعف (×٢)', expression: `2 × ${b} = ${twoTimes}`, note: 'اجمع العدد مع نفسه.' },
        { label: 'اجمع الناتجين', expression: `${tenTimes} + ${twoTimes} = ${product}`, note: `الناتج النهائي هو ${product}.` },
      ],
      splitParts: {
        leftLabel: `١٠ × ${b}`,
        leftCount: 10,
        leftValue: tenTimes,
        rightLabel: `٢ × ${b}`,
        rightCount: 2,
        rightValue: twoTimes,
      },
    };
  }

  // Fallback for numbers > 12 (e.g. 13..20 in Speed Lab)
  const tensPart = Math.floor(a / 10) * 10;
  const onesPart = a % 10;
  const part1 = tensPart * b;
  const part2 = onesPart * b;
  return {
    a: rawA,
    b: rawB,
    product,
    strategyTitle: `تفكيك العشرات والآحاد (${tensPart} + ${onesPart})`,
    estimatedSeconds: '٣.٨ ثانية',
    summary: `قسّم ${a} إلى ${tensPart} و ${onesPart} ثم اجمع الناتجين.`,
    commutedNote,
    steps: [
      { label: `اضرب في ${tensPart}`, expression: `${tensPart} × ${b} = ${part1}`, note: 'اضرب في العشرات وأضف صفراً.' },
      { label: `اضرب في ${onesPart}`, expression: `${onesPart} × ${b} = ${part2}`, note: 'اضرب الآحاد بسرعة.' },
      { label: 'اجمع الناتجين', expression: `${part1} + ${part2} = ${product}`, note: 'تجميع مباشر.' },
    ],
    splitParts: {
      leftLabel: `${tensPart} × ${b}`,
      leftCount: tensPart,
      leftValue: part1,
      rightLabel: `${onesPart} × ${b}`,
      rightCount: onesPart,
      rightValue: part2,
    },
  };
}

export function generateSmartChoices(correct: number, table: number): number[] {
  const candidates = new Set<number>([correct]);
  const offsets = [
    table,
    -table,
    1,
    -1,
    2,
    -2,
    10,
    -10,
    table + 1,
    table - 1,
  ];

  // Reverse digits if 2-digit number (common mental slip)
  if (correct >= 12 && correct <= 98) {
    const swapped = (correct % 10) * 10 + Math.floor(correct / 10);
    if (swapped !== correct && swapped > 0) {
      candidates.add(swapped);
    }
  }

  for (const offset of offsets) {
    if (candidates.size >= 4) break;
    const val = correct + offset;
    if (val > 0 && val !== correct) {
      candidates.add(val);
    }
  }

  let fallback = 1;
  while (candidates.size < 4) {
    if (correct + fallback > 0) candidates.add(correct + fallback);
    fallback++;
  }

  return Array.from(candidates).slice(0, 4).sort((x, y) => x - y);
}
