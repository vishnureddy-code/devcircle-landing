'use strict';

const events = [
  {id:'frontend',category:'Workshop',title:'Frontend Fundamentals',date:'2027-02-06T10:30:00+05:30',duration:75,level:'Beginner',summary:'Build a responsive component with semantic HTML and CSS.',detail:'Start with a single event card. Add a focus state and a layout that works from a small phone to a desktop. Finish by checking it without a mouse.'},
  {id:'dsa',category:'Challenge',title:'DSA Sprint Night',date:'2027-02-11T18:30:00+05:30',duration:90,level:'Beginner',summary:'Solve short array and string problems, then compare approaches.',detail:'Try two warm-up problems, work in pairs on a third, and close with a walkthrough of the edge cases.'},
  {id:'showcase',category:'Meetup',title:'Project Showcase & AMA',date:'2027-02-20T15:00:00+05:30',duration:60,level:'All levels',summary:'Demo a tiny project and trade notes on what you’d improve next.',detail:'Each demo gets five minutes. Show the problem, open the working project, and name one improvement you would make with another afternoon.'},
  {id:'git',category:'Workshop',title:'Git Without the Panic',date:'2027-02-27T11:00:00+05:30',duration:60,level:'Beginner',summary:'Practice branching, reviewing changes, and recovering from mistakes.',detail:'Use a throwaway repo to make a branch, read a diff, and resolve a small conflict before opening a practice pull request.'},
  {id:'devjam',category:'Challenge',title:'DevJam Mini Build',date:'2027-03-06T10:30:00+05:30',duration:180,level:'All levels',summary:'Make one useful thing in three hours and share a working demo.',detail:'Pick a campus problem, sketch one user flow, and build only what you need to demo it. End by writing down what you deliberately left out.'},
  {id:'opensource',category:'Meetup',title:'Open Source First Steps',date:'2027-03-13T15:00:00+05:30',duration:60,level:'Beginner',summary:'Learn how to read a repository and find a small first contribution.',detail:'Compare contribution guides, look for a well-scoped documentation fix, and draft a short explanation of why the change helps.'}
];

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const key = (name) => 'devcircle:v2:' + name;
let storageAvailable = true;
function read(name, fallback) {
  try {
    const value = localStorage.getItem(key(name));
    return value === null ? fallback : JSON.parse(value);
  } catch { return fallback; }
}
function write(name, value) {
  try { localStorage.setItem(key(name), JSON.stringify(value)); }
  catch { storageAvailable = false; }
}
const savedValue = read('saved', []);
const saved = new Set(Array.isArray(savedValue) ? savedValue.filter(id => events.some(event => event.id === id)) : []);
let category = 'All';
let onlySaved = false;
let selectedEvent = null;
let detailTrigger = null;
const search = $('#search');
const list = $('#event-list');
const dialog = $('#event-dialog');
const formatDate = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata', month:'short', day:'numeric', year:'numeric'});
const formatTime = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata', hour:'numeric', minute:'2-digit'});
const eventDate = event => formatDate.format(new Date(event.date));
const eventTime = event => formatTime.format(new Date(event.date)) + ' IST';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(className, text) {
  const node = element('button', className, text);
  node.type = 'button';
  return node;
}
function showSavedState(control, event) {
  const active = saved.has(event.id);
  control.textContent = active ? '★' : '☆';
  control.setAttribute('aria-pressed', String(active));
  control.setAttribute('aria-label', (active ? 'Unsave ' : 'Save ') + event.title);
  control.title = active ? 'Remove from saved events' : 'Save event';
}
function renderCard(event) {
  const card = element('article','event');
  const top = element('div','event-top');
  const badge = element('p','badge '+event.category.toLowerCase(),event.category);
  const save = button('icon','');
  showSavedState(save,event);
  save.addEventListener('click', () => {
    if (saved.has(event.id)) saved.delete(event.id); else saved.add(event.id);
    write('saved',Array.from(saved));
    $('#announce').textContent = event.title + (saved.has(event.id) ? ' saved.' : ' removed from saved events.');
    $('#saved-count').textContent = saved.size;
    if (onlySaved) {
      render();
      ($('#event-list .icon') || $('#saved-only')).focus();
    } else {
      showSavedState(save,event);
    }
  });
  top.append(badge,save);
  const meta = element('p','event-meta');
  const date = element('time','',eventDate(event));
  date.dateTime = event.date;
  meta.append(date,' · '+event.level);
  const foot = element('div','event-foot');
  const open = button('text-btn','Event details ↗');
  open.setAttribute('aria-label','Event details: '+event.title);
  open.addEventListener('click', () => openDetails(event,open));
  foot.append(open);
  card.append(top,meta,element('h3','',event.title),element('p','event-text',event.summary),foot);
  return card;
}
function render() {
  const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = events.filter(event =>
    (category === 'All' || category === event.category) &&
    (!onlySaved || saved.has(event.id)) &&
    terms.every(term => [event.title,event.summary,event.detail,event.category,event.level].join(' ').toLowerCase().includes(term)));
  $('#saved-count').textContent = saved.size;
  $('#results').textContent = matches.length + (matches.length === 1 ? ' demo event' : ' demo events') + ' · sample schedule';
  if (matches.length) {
    list.replaceChildren(...matches.map(renderCard));
  } else {
    const blank = element('div','empty');
    const clear = button('text-btn','Clear filters');
    clear.addEventListener('click',() => {
      search.value = ''; category = 'All'; onlySaved = false;
      updateFilters(); render(); search.focus();
    });
    blank.append(element('h3','',onlySaved && !saved.size ? 'Nothing saved yet.' : 'No matching events.'),element('p','','Clear the filters to see the full sample schedule.'),clear);
    list.replaceChildren(blank);
  }
}
function updateFilters() {
  $('#saved-only').setAttribute('aria-pressed',String(onlySaved));
  document.querySelectorAll('[data-category]').forEach(control => control.setAttribute('aria-pressed',String(control.dataset.category === category)));
}
function openDetails(event,trigger) {
  selectedEvent = event;
  detailTrigger = trigger;
  $('#detail-tag').textContent = event.category + ' / DEMO EVENT';
  $('#detail-title').textContent = event.title;
  $('#detail-meta').textContent = [eventDate(event),eventTime(event),event.duration+' min',event.level].join(' · ');
  $('#detail-body').textContent = event.detail;
  dialog.showModal();
}
dialog.addEventListener('close', () => {
  selectedEvent = null;
  if (detailTrigger?.isConnected) detailTrigger.focus();
  detailTrigger = null;
});
function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let folded = '', bytes = 0;
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) { folded += '\r\n '; bytes = 1; }
    folded += char; bytes += length;
  }
  return folded;
}
$('#calendar').addEventListener('click', () => {
  if (!selectedEvent) return;
  const event = selectedEvent;
  const dateStamp = date => date.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  const description = event.summary.replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/[\r\n]+/g,'\\n');
  const calendar = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DevCircle//Portfolio Demo//EN','BEGIN:VEVENT',
    'UID:'+event.id+'-2027@devcircle-demo.invalid','DTSTAMP:'+dateStamp(new Date()),
    'DTSTART:'+dateStamp(new Date(event.date)),'DTEND:'+dateStamp(new Date(Date.parse(event.date)+event.duration*60000)),
    'SUMMARY:[DEMO] '+event.title,'DESCRIPTION:Fictional event. No registration.\\n'+description,
    'END:VEVENT','END:VCALENDAR',''
  ].map(foldCalendarLine).join('\r\n');
  const url = URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}));
  const link = element('a');
  link.href = url; link.download = 'devcircle-demo-'+event.id+'.ics';
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url),1500);
  $('#announce').textContent = 'Demo calendar file downloaded.';
});
$('#categories').addEventListener('click', ev => {
  const control = ev.target.closest('[data-category]');
  if (!control) return;
  category = control.dataset.category; updateFilters(); render();
});
$('#saved-only').addEventListener('click',() => { onlySaved = !onlySaved; updateFilters(); render(); });
search.addEventListener('input',render);

const theme = $('#theme');
function themeTo(value, save = false) {
  root.dataset.theme = value;
  theme.setAttribute('aria-label','Switch to '+(value === 'light' ? 'dark' : 'light')+' theme');
  if (save) write('theme',value);
}
const lastTheme = read('theme',null);
themeTo(lastTheme === 'light' ? 'light' : 'dark');
theme.addEventListener('click',() => themeTo(root.dataset.theme === 'light' ? 'dark' : 'light',true));
const menu = $('#menu');
const navigation = $('#nav');
function setMenu(open) {
  navigation.dataset.open = String(open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click',() => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  const target = document.querySelector(a.hash);
  if (target) { target.tabIndex = -1; target.focus({preventScroll:true}); }
}));
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
});
const tracks = {
  web:'Start with the Campus event finder in the Build Lab. Build one accessible event card before trying filters.',
  problem:'Try the DSA Sprint Night sample. Solve one array problem, then write down the edge case that surprised you.',
  opensource:'Use the Open-source starter brief. Pick a small project and improve one setup step or example.'
};
const track = $('#track');
function renderTrack(value, save = false) {
  if (!Object.hasOwn(tracks,value)) return;
  track.value = value;
  if (save) write('track',value);
  const output = $('#track-result');
  output.hidden = false;
  output.textContent = tracks[value] + (save && storageAvailable ? ' Saved in this browser.' : '');
}
renderTrack(read('track',null));
$('#track-go').addEventListener('click',() => renderTrack(track.value,true));
render();
root.classList.add('enhanced');
for (const id of ['theme','menu','track-panel','event-controls']) $('#'+id).hidden = false;
