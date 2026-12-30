import { useEffect, useMemo, useState } from 'react';
import { Trash2, CheckCircle2, Flame, CalendarDays, CalendarCheck, AlertTriangle } from 'lucide-react';

interface Record {
  date: string; // YYYY-MM-DD
  content: string;
  createdAt: number;
}

const STORAGE_KEY = 'winter-study-checkin-records';

function loadRecords(): Record[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r: unknown): r is Record =>
        !!r &&
        typeof (r as Record).date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test((r as Record).date) &&
        typeof (r as Record).content === 'string'
    );
  } catch {
    return [];
  }
}

function todayStr(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dt.getDay()];
  return `${m}月${d}日 · ${week}`;
}

function computeStreak(dates: Set<string>): { streak: number; total: number } {
  const total = dates.size;
  let streak = 0;
  const d = new Date();
  // 允许昨天没打卡今天补的情况：从今天开始，若今天没打卡则从昨天算起
  if (!dates.has(todayStr())) d.setDate(d.getDate() - 1);
  for (;;) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!dates.has(key)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return { streak, total };
}

export default function App() {
  const [records, setRecords] = useState<Record[]>(() => loadRecords());
  const [content, setContent] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const dates = useMemo(() => new Set(records.map((r) => r.date)), [records]);
  const { streak, total } = useMemo(() => computeStreak(dates), [dates]);
  const todayDone = dates.has(todayStr());
  const sorted = useMemo(() => [...records].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), [records]);

  function handleCheckIn() {
    if (todayDone || !content.trim()) return;
    setRecords((prev) => [
      ...prev,
      { date: todayStr(), content: content.trim(), createdAt: Date.now() },
    ]);
    setContent('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  }

  function handleDelete(date: string) {
    setRecords((prev) => prev.filter((r) => r.date !== date));
  }

  function handleClearAll() {
    setRecords([]);
    setConfirmClear(false);
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <div className="mx-auto max-w-lg px-4 pb-16">
        {/* Header */}
        <header className="pt-10 pb-8 text-center">
          <h1 className="text-3xl font-bold tracking-wide">寒假学习打卡</h1>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-zinc-400">
            <CalendarDays className="h-4 w-4" />
            {formatDate(todayStr())}
          </p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <div className="flex items-center gap-2 text-zinc-400 text-sm">
              <Flame className="h-4 w-4 text-amber-500" />
              连续打卡
            </div>
            <p className="mt-1 text-3xl font-bold">
              {streak}
              <span className="ml-1 text-base font-normal text-zinc-500">天</span>
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <div className="flex items-center gap-2 text-zinc-400 text-sm">
              <CalendarCheck className="h-4 w-4 text-emerald-500" />
              累计打卡
            </div>
            <p className="mt-1 text-3xl font-bold">
              {total}
              <span className="ml-1 text-base font-normal text-zinc-500">天</span>
            </p>
          </div>
        </div>

        {/* Check-in */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <label htmlFor="study-input" className="block text-sm font-medium text-zinc-300">
            今天学了什么？
          </label>
          <textarea
            id="study-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            disabled={todayDone}
            placeholder={todayDone ? '今天已经打卡啦，明天继续加油！' : '记录一下今天的学习内容…'}
            className="mt-2 w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 transition-colors"
          />
          {todayDone ? (
            <button
              disabled
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600/20 py-3.5 font-semibold text-emerald-400 cursor-not-allowed"
            >
              <CheckCircle2 className="h-5 w-5" />
              今日已打卡
            </button>
          ) : (
            <button
              onClick={handleCheckIn}
              disabled={!content.trim()}
              className="mt-3 w-full rounded-xl bg-emerald-500 py-3.5 font-semibold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              今日打卡
            </button>
          )}
          {justSaved && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              打卡成功，继续坚持！
            </p>
          )}
        </section>

        {/* History */}
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">打卡记录</h2>
            {records.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="flex items-center gap-1 text-red-400">
                    <AlertTriangle className="h-4 w-4" />
                    确认清空全部记录？
                  </span>
                  <button
                    onClick={handleClearAll}
                    className="rounded-lg bg-red-500/20 px-3 py-1 text-red-400 hover:bg-red-500/30 transition-colors"
                  >
                    清空
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg bg-zinc-800 px-3 py-1 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  className="text-sm text-zinc-500 hover:text-red-400 transition-colors"
                >
                  清空全部
                </button>
              )
            )}
          </div>

          {sorted.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-zinc-800 py-10 text-center text-sm text-zinc-600">
              还没有打卡记录，从今天开始吧！
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {sorted.map((r) => (
                <li
                  key={r.date}
                  className="group flex items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 transition-colors hover:border-zinc-700"
                >
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-zinc-800 text-center leading-none">
                    <span className="text-base font-bold">{Number(r.date.slice(5, 7))}月</span>
                    <span className="mt-0.5 text-xs text-zinc-400">{Number(r.date.slice(8, 10))}日</span>
                  </div>
                  <p className="min-w-0 flex-1 whitespace-pre-wrap break-words pt-0.5 text-sm leading-relaxed text-zinc-200">
                    {r.content}
                  </p>
                  <button
                    onClick={() => handleDelete(r.date)}
                    aria-label={`删除 ${formatDate(r.date)} 的记录`}
                    className="shrink-0 rounded-lg p-2 text-zinc-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
