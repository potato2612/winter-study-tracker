# Project memory

## Product intent & audience

- "寒假学习打卡" (Winter Study Check-in) — a purely front-end habit-tracking web app; audience: students tracking daily study during winter break.
- Zero backend; all data persisted in browser `localStorage`, must survive refresh. Vite + React stack.

## Brand personality & voice

- Minimalist, modern dark theme; concise friendly Chinese UI copy.

## Visual design & UX direction

- Dark minimal style; header shows title + current date (including weekday).
- Stats cards for "连续打卡 X 天" (streak) and "累计打卡 X 天" (total).
- Prominent green "今日打卡" button; once checked in, becomes disabled "今日已打卡" and input locks (no duplicate same-day check-ins).
- History list sorted by date descending, each entry deletable; "清空全部" requires confirmation before wiping.
- Responsive for mobile and desktop.

## Decisions, constraints & rationale

- Front-end only by explicit requirement — no server, no backend deps; localStorage chosen for persistence.
- Simple, clean code structure favored; duplicate check-in prevented at UI/logic level (locked input + button state).
- Follows `.bolt/prompt` conventions (JSX + Tailwind, lucide-react icons, `@/` alias, no extra UI packages).

## Open questions & assumptions

- Streak counted by consecutive calendar days of records; timezone assumed to be user's local day.
- No auth/multi-user isolation; data is per-browser only.
- Edit of existing entries not yet requested/implemented — may surface later.