'use strict';

(function (root) {
  // Shared by the event detail and saved-event export. No calendar service calls.
  function foldLine(line) {
    const encoder = new TextEncoder();
    let folded = '', bytes = 0;
    for (const char of line) {
      const length = encoder.encode(char).length;
      if (bytes + length > 75) { folded += '\r\n '; bytes = 1; }
      folded += char;
      bytes += length;
    }
    return folded;
  }

  const dateStamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const escapeText = text => text.replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n');

  function makeCalendar(events, now = new Date()) {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DevCircle//Portfolio Demo//EN'];
    for (const event of events) {
      lines.push(
        'BEGIN:VEVENT',
        'UID:'+event.id+'-2027@devcircle-demo.invalid',
        'DTSTAMP:'+dateStamp(now),
        'DTSTART:'+dateStamp(new Date(event.date)),
        'DTEND:'+dateStamp(new Date(Date.parse(event.date)+event.duration*60000)),
        'SUMMARY:'+escapeText('[DEMO] '+event.title),
        'DESCRIPTION:'+escapeText('Fictional event. No registration.\n'+event.summary),
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR', '');
    return lines.map(foldLine).join('\r\n');
  }

  const api = { makeCalendar, foldLine };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DevCircleCalendar = api;
})(globalThis);
