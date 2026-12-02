// Horários locais de Brasília. A data do evento é 10 de dezembro de 2026.
export const EVENT_DATE = "2026-12-10";
export const TIME_ZONE = "America/Sao_Paulo";
export const EVENT_START = "20:30";
export const EVENT_END = "23:30";

export const releaseTimes = [
  "20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30"
];

function zonedParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(date);
  return Object.fromEntries(parts.map(p => [p.type, p.value]));
}

export function getEventState(now = new Date()) {
  const p = zonedParts(now);
  const today = `${p.year}-${p.month}-${p.day}`;
  const currentMinutes = Number(p.hour) * 60 + Number(p.minute);
  const releases = releaseTimes.map(t => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  });

  if (today < EVENT_DATE) return { status: "before" as const, current: -1, next: 0, minutesToNext: null as number | null };
  if (today > EVENT_DATE) return { status: "ended" as const, current: 6, next: -1, minutesToNext: null as number | null };
  if (currentMinutes < releases[0]) return { status: "before" as const, current: -1, next: 0, minutesToNext: releases[0] - currentMinutes };
  let current = -1;
  for (let i = 0; i < releases.length; i++) if (currentMinutes >= releases[i]) current = i;
  if (current === 6) return { status: "live" as const, current, next: -1, minutesToNext: null as number | null };
  return { status: "live" as const, current, next: current + 1, minutesToNext: releases[current + 1] - currentMinutes };
}

export function formatCountdown(totalSeconds: number) {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map(v => String(v).padStart(2, "0")).join(":");
}
