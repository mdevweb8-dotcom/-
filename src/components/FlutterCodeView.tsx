import React, { useState } from 'react';
import { Copy, Check, Download, FileCode2 } from 'lucide-react';

interface FlutterFileSpec {
  path: string;
  label: string;
  description: string;
  code: string;
}

const FLUTTER_FILES: FlutterFileSpec[] = [
  {
    path: 'pubspec.yaml',
    label: 'pubspec.yaml',
    description: 'ملف الحزم والإعدادات الأساسية لتطبيق Flutter مع دعم الحفظ المحلي.',
    code: `name: wamdat_aldarb
description: تطبيق تفاعلي لتعلم وحفظ جداول الضرب في أقل من يومين وحساب الناتج في أقل من 5 ثوانٍ.
publish_to: "none"
version: 1.0.0+1

environment:
  sdk: ">=3.3.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter
  shared_preferences: ^2.3.2

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
`,
  },
  {
    path: 'lib/models/table_progress.dart',
    label: 'lib/models/table_progress.dart',
    description: 'نموذج التقدم والفتح التسلسلي الصارم (جدول ٢ لا يُفتح إلا بعد اجتياز اختبار جدول ١).',
    code: `import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class TableProgress {
  final int table;
  final bool unlocked;
  final bool passed;
  final int bestScore;
  final double? bestAvgTimeSec;

  const TableProgress({
    required this.table,
    required this.unlocked,
    required this.passed,
    required this.bestScore,
    this.bestAvgTimeSec,
  });

  bool get fastMastery =>
      passed && bestAvgTimeSec != null && bestAvgTimeSec! <= 5.0;

  TableProgress copyWith({
    bool? unlocked,
    bool? passed,
    int? bestScore,
    double? bestAvgTimeSec,
  }) {
    return TableProgress(
      table: table,
      unlocked: unlocked ?? this.unlocked,
      passed: passed ?? this.passed,
      bestScore: bestScore ?? this.bestScore,
      bestAvgTimeSec: bestAvgTimeSec ?? this.bestAvgTimeSec,
    );
  }

  Map<String, dynamic> toJson() => {
        'table': table,
        'unlocked': unlocked,
        'passed': passed,
        'bestScore': bestScore,
        'bestAvgTimeSec': bestAvgTimeSec,
      };

  factory TableProgress.fromJson(Map<String, dynamic> json) {
    return TableProgress(
      table: json['table'] as int,
      unlocked: json['unlocked'] as bool? ?? false,
      passed: json['passed'] as bool? ?? false,
      bestScore: json['bestScore'] as int? ?? 0,
      bestAvgTimeSec: (json['bestAvgTimeSec'] as num?)?.toDouble(),
    );
  }
}

class ProgressRepository {
  static const _storageKey = 'wamdat_aldarb_flutter_v1';

  static Map<int, TableProgress> initialProgress() {
    return {
      for (int i = 1; i <= 12; i++)
        i: TableProgress(
          table: i,
          unlocked: i == 1, // جدول 1 فقط مفتوح في البداية
          passed: false,
          bestScore: 0,
        ),
    };
  }

  static Future<Map<int, TableProgress>> load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    final base = initialProgress();
    if (raw == null) return base;

    try {
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      decoded.forEach((key, value) {
        final idx = int.tryParse(key);
        if (idx != null && idx >= 1 && idx <= 12) {
          base[idx] = TableProgress.fromJson(value as Map<String, dynamic>);
        }
      });
      // ضمان القاعدة التسلسلية: جدول n مفتوح فقط إذا اجتاز n-1
      base[1] = base[1]!.copyWith(unlocked: true);
      for (int i = 2; i <= 12; i++) {
        if (base[i - 1]!.passed) {
          base[i] = base[i]!.copyWith(unlocked: true);
        }
      }
    } catch (_) {}
    return base;
  }

  static Future<void> save(Map<int, TableProgress> data) async {
    final prefs = await SharedPreferences.getInstance();
    final encoded = jsonEncode({
      for (final entry in data.entries) '\${entry.key}': entry.value.toJson(),
    });
    await prefs.setString(_storageKey, encoded);
  }
}
`,
  },
  {
    path: 'lib/utils/mental_tricks.dart',
    label: 'lib/utils/mental_tricks.dart',
    description: 'محرك الحيل الذهنية لإيجاد ناتج أي عملية ضرب في أقل من ٥ ثوانٍ.',
    code: `class MentalTrick {
  final String title;
  final String summary;
  final List<String> steps;
  final String targetTime;

  const MentalTrick({
    required this.title,
    required this.summary,
    required this.steps,
    required this.targetTime,
  });
}

class MentalTricksEngine {
  static const Map<int, String> tableHeadline = {
    1: 'قاعدة المرآة: أي عدد × 1 = نفسه',
    2: 'المضاعفة الفورية: اجمع العدد مع نفسه',
    3: 'الضعف + العدد نفسه',
    4: 'ضاعف العدد مرتين متتاليتين',
    5: 'نصف العدد + صفر (زوجي) أو 5 (فردي)',
    6: 'قاعدة 5 + العدد (أو الآحاد=الرقم للزوجي)',
    7: 'تفكيك 7 إلى (5 + 2) ثم الجمع',
    8: '×10 ناقص الضعف (أو ضاعف 3 مرات)',
    9: 'خدعة الأصابع أو المكمل للتسعة',
    10: 'أضف صفراً على يمين العدد',
    11: 'كرّر الرقم أو اجمع الرقمين بالوسط',
    12: 'تفكيك (×10 + ×2) ثم الجمع',
  };

  static MentalTrick explain(int a, int b) {
    final product = a * b;
    int x = a;
    int y = b;

    const easyOrder = [1, 10, 2, 5, 11, 9, 4, 12, 3, 8, 6, 7];
    if (easyOrder.indexOf(y) != -1 &&
        (easyOrder.indexOf(x) == -1 || easyOrder.indexOf(y) < easyOrder.indexOf(x))) {
      x = b;
      y = a;
    }

    switch (x) {
      case 1:
        return MentalTrick(
          title: 'قاعدة الواحد الفورية',
          summary: 'أي عدد × 1 يساوي $y مباشرة.',
          steps: ['1 × $y = $y'],
          targetTime: '0.5 ثانية',
        );
      case 10:
        return MentalTrick(
          title: 'قاعدة الصفر الفوري',
          summary: 'أضف صفراً على يمين $y ليصبح $product.',
          steps: ['$y ← $product'],
          targetTime: '0.5 ثانية',
        );
      case 2:
        return MentalTrick(
          title: 'المضاعفة المباشرة',
          summary: 'اجمع $y مع نفسه فوراً.',
          steps: ['$y + $y = $product'],
          targetTime: '1.2 ثانية',
        );
      case 4:
        final d1 = y * 2;
        return MentalTrick(
          title: 'ضاعف مرتين',
          summary: 'ضاعف $y إلى $d1 ثم ضاعفه إلى $product.',
          steps: ['المضاعفة 1: $y × 2 = $d1', 'المضاعفة 2: $d1 × 2 = $product'],
          targetTime: '2.2 ثانية',
        );
      case 5:
        if (y.isEven) {
          final half = y ~/ 2;
          return MentalTrick(
            title: 'نصف العدد + صفر',
            summary: 'نصف $y هو $half ثم ضع صفراً ← $product.',
            steps: ['$y ÷ 2 = $half', 'أضف 0 ← $product'],
            targetTime: '1.5 ثانية',
          );
        } else {
          final halfPrev = (y - 1) ~/ 2;
          return MentalTrick(
            title: 'نصف السابق + 5',
            summary: 'نصف (\${y - 1}) هو $halfPrev ثم ضع 5 ← $product.',
            steps: ['(\${y - 1}) ÷ 2 = $halfPrev', 'ضع 5 يميناً ← $product'],
            targetTime: '2.0 ثانية',
          );
        }
      case 9:
        if (y <= 10) {
          final tens = y - 1;
          final ones = 9 - tens;
          return MentalTrick(
            title: 'المكمل للتسعة',
            summary: 'اطرح 1 من $y للعشرات ($tens)، والمكمل للـ 9 هو $ones.',
            steps: ['العشرات: $y - 1 = $tens', 'الآحاد: 9 - $tens = $ones', 'الناتج: $product'],
            targetTime: '1.8 ثانية',
          );
        }
        return MentalTrick(
          title: '×10 ناقص العدد',
          summary: '\${10 * y} - $y = $product.',
          steps: ['10 × $y = \${10 * y}', '\${10 * y} - $y = $product'],
          targetTime: '2.5 ثانية',
        );
      case 7:
        final p5 = 5 * y;
        final p2 = 2 * y;
        return MentalTrick(
          title: 'تفكيك السبعة (5 + 2)',
          summary: 'احسب 5×$y ($p5) + 2×$y ($p2) = $product.',
          steps: ['5 × $y = $p5', '2 × $y = $p2', '$p5 + $p2 = $product'],
          targetTime: '3.5 ثانية',
        );
      case 8:
        final p10 = 10 * y;
        final p2 = 2 * y;
        return MentalTrick(
          title: '×10 ناقص الضعف',
          summary: 'احسب $p10 - $p2 = $product.',
          steps: ['10 × $y = $p10', '2 × $y = $p2', '$p10 - $p2 = $product'],
          targetTime: '3.2 ثانية',
        );
      default:
        final p5 = 5 * y;
        final rem = (x - 5) * y;
        return MentalTrick(
          title: 'التفكيك الذهني السريع',
          summary: 'قسّم $x إلى أجزاء سهلة واجمع النواتج لتصل إلى $product.',
          steps: ['5 × $y = $p5', '\${x - 5} × $y = $rem', '$p5 + $rem = $product'],
          targetTime: '3.5 ثانية',
        );
    }
  }
}
`,
  },
  {
    path: 'lib/main.dart',
    label: 'lib/main.dart',
    description: 'نقطة انطلاق التطبيق باللغة العربية RTL وإدارة التنقل بين المستويات والمختبر والألعاب.',
    code: `import 'package:flutter/material.dart';
import 'models/table_progress.dart';
import 'screens/levels_screen.dart';
import 'screens/speed_lab_screen.dart';
import 'screens/games_screen.dart';

void main() {
  runApp(const WamdatAlDarbApp());
}

class WamdatAlDarbApp extends StatelessWidget {
  const WamdatAlDarbApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'ومضة الضرب',
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF1D4ED8),
        scaffoldBackgroundColor: const Color(0xFFF7F8FA),
      ),
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: const HomeShell(),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tabIndex = 0;
  Map<int, TableProgress> _progress = ProgressRepository.initialProgress();

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    final loaded = await ProgressRepository.load();
    if (mounted) {
      setState(() => _progress = loaded);
    }
  }

  Future<void> _onTestCompleted(int table, int score, double avgTimeSec) async {
    final current = _progress[table]!;
    final passed = score >= 10 || current.passed;
    final updated = Map<int, TableProgress>.from(_progress);

    updated[table] = current.copyWith(
      passed: passed,
      bestScore: score > current.bestScore ? score : current.bestScore,
      bestAvgTimeSec: current.bestAvgTimeSec == null
          ? avgTimeSec
          : (avgTimeSec < current.bestAvgTimeSec!
              ? avgTimeSec
              : current.bestAvgTimeSec),
    );

    if (score >= 10 && table < 12) {
      final next = updated[table + 1]!;
      updated[table + 1] = next.copyWith(unlocked: true);
    }

    setState(() => _progress = updated);
    await ProgressRepository.save(updated);
  }

  @override
  Widget build(BuildContext context) {
    final unlockedTables =
        _progress.values.where((e) => e.unlocked).map((e) => e.table).toList();

    final screens = [
      LevelsScreen(progress: _progress, onTestCompleted: _onTestCompleted),
      const SpeedLabScreen(),
      GamesScreen(unlockedTables: unlockedTables),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('ومضة الضرب — أتقن الضرب في أقل من ٥ ثوانٍ'),
        backgroundColor: Colors.white,
      ),
      body: screens[_tabIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.grid_view), label: 'المستويات'),
          NavigationDestination(icon: Icon(Icons.bolt), label: 'مختبر السرعة'),
          NavigationDestination(icon: Icon(Icons.sports_esports), label: 'الألعاب'),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/levels_screen.dart',
    label: 'lib/screens/levels_screen.dart',
    description: 'شاشة المستويات من ١ إلى ١٢ مع القفل التلقائي وخطة الـ ٤٨ ساعة.',
    code: `import 'package:flutter/material.dart';
import '../models/table_progress.dart';
import '../utils/mental_tricks.dart';
import 'table_study_screen.dart';

class LevelsScreen extends StatelessWidget {
  final Map<int, TableProgress> progress;
  final Future<void> Function(int table, int score, double avgTimeSec) onTestCompleted;

  const LevelsScreen({
    super.key,
    required this.progress,
    required this.onTestCompleted,
  });

  @override
  Widget build(BuildContext context) {
    final passedCount = progress.values.where((t) => t.passed).length;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'خطة حفظ الجداول في أقل من يومين',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 6),
                Text('المستويات المجتازة: $passedCount من 12 جدول'),
                const SizedBox(height: 8),
                LinearProgressIndicator(value: passedCount / 12),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            childAspectRatio: 1.15,
          ),
          itemCount: 12,
          itemBuilder: (context, idx) {
            final tableNum = idx + 1;
            final state = progress[tableNum]!;
            final headline = MentalTricksEngine.tableHeadline[tableNum] ?? '';

            return InkWell(
              borderRadius: BorderRadius.circular(14),
              onTap: () {
                if (!state.unlocked) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        'جدول $tableNum مقفل — أتمم اختبار جدول \${tableNum - 1} أولاً لفتحه.',
                      ),
                    ),
                  );
                  return;
                }
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => TableStudyScreen(
                      table: tableNum,
                      onTestCompleted: onTestCompleted,
                    ),
                  ),
                );
              },
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: state.unlocked ? Colors.white : Colors.grey.shade200,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: state.passed
                        ? Colors.green
                        : state.unlocked
                            ? const Color(0xFF1D4ED8)
                            : Colors.grey.shade300,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'جدول $tableNum',
                          style: const TextStyle(
                              fontSize: 18, fontWeight: FontWeight.bold),
                        ),
                        Icon(
                          state.passed
                              ? Icons.check_circle
                              : state.unlocked
                                  ? Icons.lock_open
                                  : Icons.lock,
                          color: state.passed
                              ? Colors.green
                              : state.unlocked
                                  ? const Color(0xFF1D4ED8)
                                  : Colors.grey,
                        ),
                      ],
                    ),
                    Text(
                      headline,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 12, color: Colors.grey.shade700),
                    ),
                    Text(
                      state.unlocked
                          ? 'أفضل درجة: \${state.bestScore}/12'
                          : 'أتمم جدول \${tableNum - 1}',
                      style: const TextStyle(
                          fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}
`,
  },
  {
    path: 'lib/screens/table_study_screen.dart',
    label: 'lib/screens/table_study_screen.dart',
    description: 'شاشة دراسة الجدول + محاكي الحيلة الذهنية + الانتقال لاختبار الـ ٥ ثوانٍ.',
    code: `import 'package:flutter/material.dart';
import '../utils/mental_tricks.dart';
import 'speed_quiz_screen.dart';

class TableStudyScreen extends StatefulWidget {
  final int table;
  final Future<void> Function(int table, int score, double avgTimeSec) onTestCompleted;

  const TableStudyScreen({
    super.key,
    required this.table,
    required this.onTestCompleted,
  });

  @override
  State<TableStudyScreen> createState() => _TableStudyScreenState();
}

class _TableStudyScreenState extends State<TableStudyScreen> {
  int _selectedFactor = 7;

  @override
  Widget build(BuildContext context) {
    final trick = MentalTricksEngine.explain(widget.table, _selectedFactor);

    return Scaffold(
      appBar: AppBar(title: Text('تعلّم جدول \${widget.table}')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(trick.title,
                      style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF1D4ED8))),
                  const SizedBox(height: 8),
                  Directionality(
                    textDirection: TextDirection.ltr,
                    child: Text(
                      '\${widget.table} × $_selectedFactor = \${widget.table * _selectedFactor}',
                      style: const TextStyle(
                          fontSize: 28, fontWeight: FontWeight.w800),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(trick.summary),
                  const Divider(height: 24),
                  ...trick.steps.map((s) => Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Text('• $s'),
                      )),
                  const SizedBox(height: 12),
                  Slider(
                    value: _selectedFactor.toDouble(),
                    min: 1,
                    max: 12,
                    divisions: 11,
                    label: '$_selectedFactor',
                    onChanged: (v) => setState(() => _selectedFactor = v.round()),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => SpeedQuizScreen(
                    table: widget.table,
                    onTestCompleted: widget.onTestCompleted,
                  ),
                ),
              );
            },
            icon: const Icon(Icons.timer),
            label: Text('ابدأ اختبار فتح جدول \${widget.table < 12 ? widget.table + 1 : 12}'),
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/speed_quiz_screen.dart',
    label: 'lib/screens/speed_quiz_screen.dart',
    description: 'شاشة اختبار السرعة (مؤقت ٥ ثوانٍ لكل سؤال) لفتح المستوى التالي.',
    code: `import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';

class SpeedQuizScreen extends StatefulWidget {
  final int table;
  final Future<void> Function(int table, int score, double avgTimeSec) onTestCompleted;

  const SpeedQuizScreen({
    super.key,
    required this.table,
    required this.onTestCompleted,
  });

  @override
  State<SpeedQuizScreen> createState() => _SpeedQuizScreenState();
}

class _SpeedQuizScreenState extends State<SpeedQuizScreen> {
  late List<int> _factors;
  int _index = 0;
  int _score = 0;
  double _totalSec = 0;
  int _elapsedMs = 0;
  Timer? _timer;
  bool _finished = false;

  @override
  void initState() {
    super.initState();
    _factors = List.generate(12, (i) => i + 1)..shuffle(Random());
    _startTimer();
  }

  void _startTimer() {
    _timer?.cancel();
    _elapsedMs = 0;
    _timer = Timer.periodic(const Duration(milliseconds: 100), (_) {
      setState(() => _elapsedMs += 100);
    });
  }

  List<int> _buildChoices(int correct) {
    final set = <int>{correct};
    for (final offset in [widget.table, -widget.table, 1, -1, 2, 10]) {
      if (set.length >= 4) break;
      if (correct + offset > 0) set.add(correct + offset);
    }
    return set.toList()..sort();
  }

  Future<void> _answer(int selected) async {
    _timer?.cancel();
    final factor = _factors[_index];
    final correct = widget.table * factor;
    final sec = _elapsedMs / 1000.0;
    _totalSec += sec;
    if (selected == correct) _score++;

    if (_index + 1 >= _factors.length) {
      final avg = _totalSec / _factors.length;
      await widget.onTestCompleted(widget.table, _score, avg);
      setState(() => _finished = true);
    } else {
      setState(() => _index++);
      _startTimer();
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_finished) {
      final passed = _score >= 10;
      return Scaffold(
        appBar: AppBar(title: Text('نتيجة جدول \${widget.table}')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(passed ? Icons.verified : Icons.lock,
                    size: 64, color: passed ? Colors.green : Colors.orange),
                const SizedBox(height: 16),
                Text(
                  passed
                      ? 'أحسنت! تم فتح المستوى التالي'
                      : 'تحتاج 10 من 12 لفتح المستوى التالي',
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text('الدرجة: $_score / 12 · المتوسط: \${(_totalSec / 12).toStringAsFixed(2)} ث'),
                const SizedBox(height: 20),
                ElevatedButton(
                  onPressed: () => Navigator.of(context).popUntil((r) => r.isFirst),
                  child: const Text('العودة للمستويات'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final factor = _factors[_index];
    final choices = _buildChoices(widget.table * factor);
    final progress = (_elapsedMs / 5000).clamp(0.0, 1.0);

    return Scaffold(
      appBar: AppBar(title: Text('اختبار جدول \${widget.table} (\${_index + 1}/12)')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            LinearProgressIndicator(
              value: progress,
              color: _elapsedMs <= 5000 ? const Color(0xFF1D4ED8) : Colors.amber,
            ),
            const SizedBox(height: 8),
            Text('\${(_elapsedMs / 1000).toStringAsFixed(1)} ث / هدف 5.0 ث'),
            const Spacer(),
            Directionality(
              textDirection: TextDirection.ltr,
              child: Text(
                '\${widget.table} × $factor = ؟',
                style: const TextStyle(fontSize: 42, fontWeight: FontWeight.w900),
              ),
            ),
            const Spacer(),
            GridView.count(
              shrinkWrap: true,
              crossAxisCount: 2,
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 2.2,
              children: choices
                  .map((c) => ElevatedButton(
                        onPressed: () => _answer(c),
                        child: Text('$c', style: const TextStyle(fontSize: 22)),
                      ))
                  .toList(),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/speed_lab_screen.dart',
    label: 'lib/screens/speed_lab_screen.dart',
    description: 'مختبر حساب أي عملية ضرب في أقل من ٥ ثوانٍ.',
    code: `import 'package:flutter/material.dart';
import '../utils/mental_tricks.dart';

class SpeedLabScreen extends StatefulWidget {
  const SpeedLabScreen({super.key});

  @override
  State<SpeedLabScreen> createState() => _SpeedLabScreenState();
}

class _SpeedLabScreenState extends State<SpeedLabScreen> {
  int _a = 7;
  int _b = 8;

  @override
  Widget build(BuildContext context) {
    final trick = MentalTricksEngine.explain(_a, _b);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('مختبر أي ضرب في أقل من 5 ثوانٍ',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Directionality(
                  textDirection: TextDirection.ltr,
                  child: Text('$_a × $_b = \${_a * _b}',
                      style: const TextStyle(
                          fontSize: 32, fontWeight: FontWeight.bold)),
                ),
                Slider(
                  value: _a.toDouble(),
                  min: 1,
                  max: 12,
                  divisions: 11,
                  onChanged: (v) => setState(() => _a = v.round()),
                ),
                Slider(
                  value: _b.toDouble(),
                  min: 1,
                  max: 12,
                  divisions: 11,
                  onChanged: (v) => setState(() => _b = v.round()),
                ),
                const Divider(),
                Text(trick.title,
                    style: const TextStyle(fontWeight: FontWeight.bold)),
                const SizedBox(height: 6),
                Text(trick.summary),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
`,
  },
  {
    path: 'lib/screens/games_screen.dart',
    label: 'lib/screens/games_screen.dart',
    description: 'شاشة ألعاب الحفظ السريع (سباق الـ ٦٠ ثانية).',
    code: `import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';

class GamesScreen extends StatefulWidget {
  final List<int> unlockedTables;
  const GamesScreen({super.key, required this.unlockedTables});

  @override
  State<GamesScreen> createState() => _GamesScreenState();
}

class _GamesScreenState extends State<GamesScreen> {
  final _rng = Random();
  bool _playing = false;
  int _timeLeft = 60;
  int _score = 0;
  int _a = 2;
  int _b = 3;
  Timer? _timer;

  void _nextQuestion() {
    final pool = widget.unlockedTables.isEmpty ? [1] : widget.unlockedTables;
    _a = pool[_rng.nextInt(pool.length)];
    _b = _rng.nextInt(12) + 1;
  }

  void _start() {
    setState(() {
      _score = 0;
      _timeLeft = 60;
      _playing = true;
      _nextQuestion();
    });
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_timeLeft <= 1) {
        t.cancel();
        setState(() => _playing = false);
      } else {
        setState(() => _timeLeft--);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final correct = _a * _b;
    final options = <int>{correct, correct + _a, correct + 2, if (correct > 2) correct - 1}
        .toList()
      ..sort();

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: !_playing
            ? Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('سباق الحفظ في 60 ثانية',
                      style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Text('آخر نتيجة: $_score نقطة'),
                  const SizedBox(height: 16),
                  ElevatedButton(onPressed: _start, child: const Text('ابدأ اللعبة')),
                ],
              )
            : Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('الوقت: $_timeLeft ث · النقاط: $_score',
                      style: const TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(height: 24),
                  Directionality(
                    textDirection: TextDirection.ltr,
                    child: Text('$_a × $_b = ؟',
                        style: const TextStyle(
                            fontSize: 38, fontWeight: FontWeight.bold)),
                  ),
                  const SizedBox(height: 24),
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    children: options
                        .map((o) => ElevatedButton(
                              onPressed: () {
                                setState(() {
                                  if (o == correct) _score++;
                                  _nextQuestion();
                                });
                              },
                              child: Text('$o', style: const TextStyle(fontSize: 20)),
                            ))
                        .toList(),
                  ),
                ],
              ),
      ),
    );
  }
}
`,
  },
];

export function FlutterCodeView() {
  const [selectedPath, setSelectedPath] = useState(FLUTTER_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const currentFile =
    FLUTTER_FILES.find((f) => f.path === selectedPath) ?? FLUTTER_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.path.split('/').pop() ?? 'code.dart';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
          <FileCode2 className="w-4 h-4" />
          <span>مشروع Flutter / Dart الكامل</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          الكود المصدري الكامل بلغة Dart & Flutter
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          بيئة المعاينة المباشرة هنا تعمل على الويب، لذا يمكنك تجربة البرنامج بالكامل تفاعلياً في التبويبات الأخرى، ونسخ أو تحميل ملفات مشروع Flutter أدناه لتشغيله مباشرة عبر{' '}
          <code dir="ltr" className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">
            flutter run
          </code>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* File Tree Sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 space-y-1">
          {FLUTTER_FILES.map((f) => {
            const isActive = f.path === currentFile.path;
            return (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedPath(f.path)}
                className={`w-full text-right px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-700 text-white font-semibold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div dir="ltr" className="font-mono-num text-left truncate">
                  {f.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800">
          <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div dir="ltr" className="text-xs font-mono-num font-semibold text-white">
                {currentFile.path}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {currentFile.description}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="px-3 py-1.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل الملف</span>
              </button>
            </div>
          </div>

          <pre dir="ltr" className="p-4 overflow-x-auto text-xs leading-relaxed font-mono-num text-slate-200 max-h-[540px]">
            <code>{currentFile.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
