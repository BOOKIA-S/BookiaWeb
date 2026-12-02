// "Abierto hasta las 20:00" / "Cerrado · abre a las 9:00" from free-text store hours such as
// "Lun-Sáb 9:00-20:00, Dom 10:00-14:00". Returns null when the text cannot be read.

const DAYS = { dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6 };

function dayIndex(text) {
  const key = String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().slice(0, 3);
  return DAYS[key];
}

function toMinutes(time) {
  const [h, m = '0'] = time.split(':');
  return Number(h) * 60 + Number(m);
}

// [{ days: Set<number>, open: minutes, close: minutes, label: { open, close } }]
export function parseSchedule(text) {
  const blocks = [];
  for (const part of String(text ?? '').split(/[,;]/)) {
    const match = part
      .trim()
      .match(
        /^([A-Za-zÁÉÍÓÚáéíóú]+)(?:\s*-\s*([A-Za-zÁÉÍÓÚáéíóú]+))?\.?\s+(\d{1,2}(?::\d{2})?)\s*-\s*(\d{1,2}(?::\d{2})?)$/,
      );
    if (!match) continue;
    const [, from, to = from, start, end] = match;
    const a = dayIndex(from);
    const b = dayIndex(to);
    if (a === undefined || b === undefined) continue;
    const days = new Set();
    for (let d = a; ; d = (d + 1) % 7) {
      days.add(d);
      if (d === b) break;
    }
    blocks.push({
      days,
      open: toMinutes(start),
      close: toMinutes(end),
      label: { open: start, close: end },
    });
  }
  return blocks;
}

const pad = (time) => (time.includes(':') ? time : `${time}:00`);

// Day and minutes in Huauchinango, whatever the visitor's own time zone is.
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const localFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Mexico_City',
  weekday: 'short',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

export function localClock(now) {
  const parts = Object.fromEntries(localFormat.formatToParts(now).map((p) => [p.type, p.value]));
  return {
    day: WEEKDAYS.indexOf(parts.weekday),
    minutes: (Number(parts.hour) % 24) * 60 + Number(parts.minute),
  };
}

export function openStatus(text, now = new Date()) {
  const blocks = parseSchedule(text);
  if (blocks.length === 0) return null;
  const { day, minutes } = localClock(now);
  const today = blocks.filter((block) => block.days.has(day));
  const current = today.find((block) => minutes >= block.open && minutes < block.close);
  if (current) return { open: true, label: `Abierto hasta las ${pad(current.label.close)}` };
  const later = today.filter((block) => minutes < block.open).sort((x, y) => x.open - y.open)[0];
  if (later) return { open: false, label: `Cerrado · abre a las ${pad(later.label.open)}` };
  return { open: false, label: 'Cerrado ahora' };
}
