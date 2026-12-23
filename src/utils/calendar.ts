import { EventItem, WEDDING_EVENTS } from '../data/weddingData';

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function buildEventBlock(event: EventItem): string {
  const uid = `${event.id}-20270211@sribalagurukamatchi.web.app`;
  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    'DTSTAMP:20261223T040000Z',
    `DTSTART;TZID=Asia/Kolkata:${event.startIso}`,
    `DTEND;TZID=Asia/Kolkata:${event.endIso}`,
    `SUMMARY:${escapeIcsText(`${event.englishTitle} — D.K. Sri Balaguru & K. Kamatchi`)}`,
    `DESCRIPTION:${escapeIcsText(`${event.description}\nMap: ${event.mapUrl}`)}`,
    `LOCATION:${escapeIcsText(`${event.venueName}, ${event.address}`)}`,
    `URL:${event.mapUrl}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ].join('\r\n');
}

export function downloadIcs(events: EventItem[] = WEDDING_EVENTS, filename = 'sri-balaguru-kamatchi-wedding.ics'): void {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sri Balaguru & Kamatchi//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
    ...events.map(buildEventBlock),
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getGoogleCalendarUrl(event: EventItem): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.englishTitle} — D.K. Sri Balaguru & K. Kamatchi`,
    dates: `${event.googleStartUtc}/${event.googleEndUtc}`,
    details: `${event.description}\nDirections: ${event.mapUrl}`,
    location: `${event.venueName}, ${event.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
