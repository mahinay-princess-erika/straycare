'use strict';

const storageKey = 'straycare.sightings.v1';
const examples = [
  {animal: 'Dog', area: 'Poblacion Occidental', place: 'Public market entrance', date: '2026-12-05', detail: 'Tan dog with one white forepaw resting beside the covered walkway.'},
  {animal: 'Cat', area: 'Lamac', place: 'School gate', date: '2026-12-04', detail: 'Black and white cat sitting on the low wall across from the school.'},
  {animal: 'Dog', area: 'Tayud', place: 'Barangay hall', date: '2026-12-03', detail: 'Small brown dog with a curled tail walking along the roadside.'}
];
function calendarDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function validContact(note) {
  return (note.fullName === undefined || (typeof note.fullName === 'string' && note.fullName.length <= 100))
    && (note.phone === undefined || (typeof note.phone === 'string' && (!note.phone || (/^[+0-9 ().-]{1,32}$/.test(note.phone) && /^\d{5,15}$/.test(note.phone.replace(/\D/g, ''))))))
    && (note.email === undefined || (typeof note.email === 'string' && (!note.email || (note.email.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(note.email)))));
}
function validNote(note) {
  if (!note || !['Dog', 'Cat'].includes(note.animal)) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(note.date) || note.date > calendarDate()) return false;
  const parsed = new Date(note.date + 'T12:00:00Z');
  if (isNaN(parsed) || parsed.toISOString().slice(0, 10) !== note.date) return false;
  if (note.condition !== undefined && !['Roaming', 'Appears injured', 'Unsure'].includes(note.condition)) return false;
  if (!validContact(note)) return false;
  const limits = {area: [1,70], place: [1,100], detail: [10,500]};
  return Object.entries(limits).every(([key, [min,max]]) =>
    typeof note[key] === 'string' && note[key].trim().length >= min && note[key].length <= max
  );
}
function readNotes() {
  const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(data) || !data.every(validNote)) throw new Error('Unreadable notes');
  return data;
}
const form = document.querySelector('#report');
if (form) {
  form.elements.date.max = calendarDate();
  form.elements.date.value = calendarDate();
  form.addEventListener('submit', event => {
    event.preventDefault();
    const note = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(note)) note[key] = note[key].trim();
    if (!validContact(note)) {
      document.querySelector('#error').textContent = 'Check your phone number or email, or leave the field empty.';
      return;
    }
    if (!validNote(note)) {
      document.querySelector('#error').textContent = 'Enter a barangay, a landmark, and at least 10 characters describing the animal.';
      return;
    }
    note.ref = 'SC-' + crypto.randomUUID().slice(0,8).toUpperCase();
    const preview = document.querySelector('#photo-preview');
    if (preview && !preview.hidden) note.photo = preview.src;
    try {
      localStorage.setItem(storageKey, JSON.stringify([note, ...readNotes()]));
      location.assign('board.html?saved=1');
    } catch {
      document.querySelector('#error').textContent = 'Your browser could not save this note. Copy your details before leaving, or try a browser with storage enabled.';
    }
  });
}
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function shareNote(note, container, button) {
  const url = new URL('board.html', location.href);
  const {animal,area,place,date,detail,ref,condition} = note;
  const shared = {animal,area,place,date,detail,ref,condition};
  if (note.shareContact === 'yes') {
    shared.shareContact = 'yes';
    for (const key of ['fullName','phone','email']) {
      if (note[key]) shared[key] = note[key];
    }
  }
  url.hash = new URLSearchParams({note: JSON.stringify(shared)}).toString();
  let input = container.querySelector('input');
  if (!input) {
    input = element('input', '');
    input.readOnly = true;
    input.setAttribute('aria-label', 'Shareable sighting link');
    container.append(input);
  }
  input.value = url.href;
  input.select();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url.href).then(
      () => { button.textContent = 'Link copied'; },
      () => { button.textContent = 'Select and copy the link below'; }
    );
  } else button.textContent = 'Select and copy the link below';
}
function renderNote(note, source, open = false) {
  const card = document.createElement('details');
  card.className = 'note';
  card.open = open;
  const title = element('summary', note.animal + ' near ' + note.place);
  const date = new Date(note.date + 'T12:00:00').toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'});
  title.append(element('small', [note.area, date, source].join(' · ')));
  card.append(title, element('p', 'Animal condition: ' + (note.condition || 'Not recorded')), element('p', note.detail));
  if ((source === 'Your report' || note.shareContact === 'yes') && (note.fullName || note.phone || note.email)) {
    card.append(element('h3', 'Reporter contact'));
    if (note.fullName) card.append(element('p', note.fullName));
    for (const [value, prefix] of [[note.phone, 'tel:'], [note.email, 'mailto:']]) {
      if (!value) continue;
      const link = element('a', value);
      link.href = prefix + (prefix === 'tel:' ? value.replace(/[^+0-9]/g, '') : encodeURIComponent(value).replace('%40', '@'));
      const line = element('p', '');
      line.append(link);
      card.append(line);
    }
  }
  if (typeof note.ref === 'string' && /^SC-[0-9A-F]{8}$/.test(note.ref)) card.append(element('p',note.ref));
  if (source === 'Your report' && typeof note.photo === 'string' && note.photo.startsWith('data:image/jpeg;base64,')) {
    const image = document.createElement('img');
    image.alt = 'Photo saved with this sighting';
    image.src = note.photo;
    card.append(image);
  }
  if (source === 'Your report') {
    const remove = element('button','Delete report');
    remove.className = 'btn outline';
    remove.addEventListener('click', () => {
      if (!window.confirm('Delete this sighting from this browser?')) return;
      try {
        const records = readNotes();
        const index = records.findIndex(record => note.ref ? record.ref === note.ref : JSON.stringify(record) === JSON.stringify(note));
        if (index >= 0) records.splice(index,1);
        localStorage.setItem(storageKey,JSON.stringify(records));
        location.replace('board.html');
      } catch { card.append(element('p','Could not delete this report.')); }
    });
    card.append(remove);
  }
  if (source !== 'Example') {
    const button = element('button', 'Copy sighting link');
    button.className = 'btn outline';
    button.addEventListener('click', () => shareNote(note, card, button));
    card.append(button);
  }
  return card;
}
const results = document.querySelector('#results');
if (results) {
  const query = document.querySelector('#query');
  const animal = document.querySelector('#animal-filter');
  const source = document.querySelector('#source');
  let own = [];
  let warning = '';
  try { own = readNotes(); } catch { warning = 'Saved notes are unavailable in this browser. '; }
  const saved = new URLSearchParams(location.search).get('saved') === '1' && own.length > 0;
  if (saved) source.value = 'My reports';
  function refresh() {
    const notes = [
      ...own.map(note => ({note, type:'My reports'})),
      ...examples.map(note => ({note, type:'Examples'}))
    ];
    const phrase = query.value.trim().toLowerCase();
    results.replaceChildren();
    const matches = notes.filter(({note, type}) =>
      (animal.value === 'All animals' || note.animal === animal.value) &&
      (source.value === 'All notes' || source.value === type) &&
      [note.place, note.area, note.detail, note.animal].join(' ').toLowerCase().includes(phrase)
    );
    for (const {note, type} of matches) {
      results.append(renderNote(note, type === 'Examples' ? 'Example' : 'Your report', saved && note === own[0]));
    }
    document.querySelector('#count').textContent = warning + (saved ? 'Sighting saved. ' : '') +
      matches.length + (matches.length === 1 ? ' note' : ' notes');
    if (!matches.length) results.append(element('p', 'No matching sightings. Try another filter or record a new sighting.'));
  }
  query.addEventListener('input', refresh);
  for (const select of [animal, source]) select.addEventListener('change', refresh);
  refresh();
  function displayShared() {
    const panel = document.querySelector('#shared');
    panel.replaceChildren();
    panel.hidden = !location.hash;
    if (panel.hidden) return;
    try {
      const note = JSON.parse(new URLSearchParams(location.hash.slice(1)).get('note'));
      if (!validNote(note)) throw new Error('Invalid note');
      panel.append(element('h2', 'Shared sighting'), renderNote(note, 'Shared by link', true));
    } catch { panel.append(element('p', 'This sighting link is incomplete or invalid. Ask the sender for a new copy.')); }
  }
  displayShared();
  window.addEventListener('hashchange', displayShared);
}
