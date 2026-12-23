const test = require('node:test');
const assert = require('node:assert/strict');
const { makeCalendar, foldLine } = require('./calendar.js');

const now = new Date('2026-12-24T00:00:00Z');
const first = { id: 'frontend', title: 'Frontend Fundamentals', date: '2027-02-06T10:30:00+05:30', duration: 75, summary: 'A short workshop.' };
const second = { id: 'dsa', title: 'DSA Sprint Night', date: '2027-02-11T18:30:00+05:30', duration: 90, summary: 'Array and string problems.' };

test('single event has a UTC start, end, and stable demo UID', () => {
  const calendar = makeCalendar([first],now);
  assert.match(calendar,/DTSTART:20270206T050000Z\r\nDTEND:20270206T061500Z/);
  assert.match(calendar,/DTSTAMP:20261224T000000Z/);
  assert.match(calendar,/UID:frontend-2027@devcircle-demo.invalid/);
  assert.match(calendar,/SUMMARY:\[DEMO\] Frontend Fundamentals/);
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
});
test('multiple events share a single calendar, with separate UIDs and labels', () => {
  const calendar = makeCalendar([first,second],now);
  assert.equal((calendar.match(/BEGIN:VCALENDAR/g)||[]).length,1);
  assert.equal((calendar.match(/BEGIN:VEVENT/g)||[]).length,2);
  assert.equal((calendar.match(/END:VEVENT/g)||[]).length,2);
  assert.match(calendar,/UID:dsa-2027@devcircle-demo.invalid/);
  assert.match(calendar,/SUMMARY:\[DEMO\] DSA Sprint Night/);
  assert.equal((calendar.match(/Fictional event\. No registration\./g)||[]).length,2);
});
test('calendar text safely escapes delimiters, backslashes and newlines', () => {
  const event = {...first,title:'A,B;C\\D',summary:'First\r\nSecond; third, fourth\\.'};
  const calendar = makeCalendar([event],now).replace(/\r\n /g,'');
  assert.ok(calendar.includes('SUMMARY:[DEMO] A\\,B\\;C\\\\D'));
  assert.ok(calendar.includes('DESCRIPTION:Fictional event. No registration.\\nFirst\\nSecond\\; third\\, fourth\\\\.'));
});
test('UTF-8 folding preserves text and each physical line is at most 75 bytes', () => {
  const line = 'DESCRIPTION:'+('⚡ café 📚 '.repeat(30));
  const folded = foldLine(line);
  assert.equal(folded.replace(/\r\n /g,''),line);
  assert.ok(folded.split('\r\n').every(part=>Buffer.byteLength(part,'utf8')<=75));
  assert.ok(folded.includes('\r\n '));
});
