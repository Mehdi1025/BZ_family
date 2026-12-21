import type { EventItem } from "@/lib/content/types";

export function buildEventIcs(ev: EventItem) {
  const d = new Date(ev.date).toISOString().slice(0, 10).replace(/-/g, "");
  const next = new Date(new Date(ev.date).getTime() + 86400000)
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");
  const esc = (s: string) => s.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BZ Family//FR",
    "BEGIN:VEVENT",
    `UID:${ev.id}@bzfamily`,
    `DTSTAMP:${d}T000000Z`,
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(ev.title)}`,
    `LOCATION:${esc(ev.location)}`,
    `DESCRIPTION:${esc(`${ev.time} — ${ev.description}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}