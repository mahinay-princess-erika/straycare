'use strict';
const menu = document.querySelector('#menu');
if (menu) {
  document.body.classList.add('js-menu');
  menu.addEventListener('click', () => {
    const open = document.querySelector('#navigation').classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
}

function mapSearch(query) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}
const places = {
  poblacion: ['Poblacion Occidental', 10.3767, 123.9565],
  lamac: ['Lamac', 10.3876, 123.9677],
  tayud: ['Tayud', 10.3625, 123.9824]
};
const placeSelect = document.querySelector('#map-place');
if (placeSelect) {
  placeSelect.addEventListener('change', () => {
    const frame = document.querySelector('#local-frame');
    const link = document.querySelector('#map-out');
    const caption = document.querySelector('#map-note');
    if (placeSelect.value === 'clinic') {
      const address = 'TAF Animal Clinic, National Highway, Poblacion Occidental, Consolacion, Cebu';
      frame.src = 'https://maps.google.com/maps?output=embed&q=' + encodeURIComponent(address);
      frame.title = 'Map search for TAF Animal Clinic, Consolacion';
      caption.textContent = 'TAF Animal Clinic, National Highway, Poblacion Occidental. Contact the clinic before bringing an animal.';
      link.href = mapSearch(address);
      return;
    }
    const [name, lat, lon] = places[placeSelect.value];
    const bounds = [lon - 0.009, lat - 0.006, lon + 0.009, lat + 0.006].join(',');
    frame.src = 'https://www.openstreetmap.org/export/embed.html?' + new URLSearchParams({bbox:bounds, layer:'mapnik', marker:[lat,lon].join(',')});
    frame.title = 'Map of ' + name + ', Consolacion';
    caption.textContent = name + ' barangay center. Include a public landmark to narrow down a sighting.';
    link.href = 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon + '#map=16/' + lat + '/' + lon;
  });
}

const profiles = [
  ['Toppoki','Male','Toppoki returned to foster care with Aries after their adopter died. Ask the rescue how he is doing in foster care.'],
  ['Biscuit','Female','Rescued on the eve of Sinulog, Biscuit recovered from a pelvic injury. Her foster describes her as playful and curious around other cats.'],
  ['Arya','Female','The rescue lists Arya as spayed and vaccinated. Ask the foster about her routine and the home that would suit her.'],
  ['Daniel','Male','Daniel is listed as neutered and vaccinated. Contact the rescue to arrange an introduction.']
];
function loadList(key) {
  const value = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(value)) throw new Error('Invalid records');
  return value;
}
function action(label, handler) {
  const button = element('button',label);
  button.type = 'button';
  button.className = 'btn outline';
  button.addEventListener('click',handler);
  return button;
}
const petList = document.querySelector('#pets');
if (petList) {
  const search = document.querySelector('#pet-search');
  search.value = new URLSearchParams(location.search).get('pet') || '';
  const filter = document.querySelector('#pet-filter');
  const status = document.querySelector('#pet-status');
  const dialog = document.querySelector('#pet-dialog');
  let favorites = [];
  let storageWarning = '';
  try { favorites = loadList('straycare.favorites'); } catch { storageWarning = ' Saved profiles are unavailable in this browser.'; }
  function showPets() {
    petList.replaceChildren();
    for (const [name,sex,story] of profiles) {
      const saved = favorites.includes(name);
      if (!name.toLowerCase().includes(search.value.trim().toLowerCase()) || (filter.value === 'Saved profiles' && !saved)) continue;
      const card = element('article','');
      card.className = 'profile';
      const buttons = element('div','');
      buttons.className = 'actions';
      const save = action(saved ? 'Remove from saved' : 'Save profile',() => {
        try {
          const current = loadList('straycare.favorites');
          favorites = saved ? current.filter(item => item !== name) : [...new Set([...current,name])];
          localStorage.setItem('straycare.favorites',JSON.stringify(favorites));
          showPets();
        } catch { status.textContent = 'Could not save your preference on this device.'; }
      });
      buttons.append(action('Read profile',() => {
        dialog.querySelector('img').src = photo.src;
        dialog.querySelector('img').alt = photo.alt;
        dialog.querySelector('h2').textContent = name;
        dialog.querySelector('p').textContent = story;
        dialog.showModal();
      }),save);
      const photo = element('img','');
      photo.alt = name + ' in foster care';
      photo.src = 'assets/' + name.toLowerCase() + '.webp';
      card.append(photo,element('h2',name),element('p',sex + ' cat'),buttons);
      petList.append(card);
    }
    status.textContent = (petList.children.length ? petList.children.length + ' profiles' : 'No matching profiles.') + storageWarning;
  }
  search.addEventListener('input',showPets);
  filter.addEventListener('change',showPets);
  showPets();
}

function noticeText(item, state) {
  const summary = [state, item.pet, item.place, item.date].join(' · ');
  const contact = [item.fullName, item.phone, item.email].filter(Boolean).join(' · ');
  return item.shareContact === 'yes' && contact ? summary + '\nContact: ' + contact : summary;
}

const finder = document.querySelector('#finder-form');
if (finder) {
  const key = 'straycare.finder.v1';
  const query = document.querySelector('#finder-query');
  const filter = document.querySelector('#finder-filter');
  const list = document.querySelector('#notices');
  const status = document.querySelector('#finder-error');
  finder.elements.date.max = calendarDate();
  finder.elements.date.value = calendarDate();
  function notices() {
    list.replaceChildren();
    let records;
    try { records = loadList(key); } catch { list.textContent = 'Saved notices are unavailable in this browser.'; return; }
    for (const item of records) {
      const state = item.reunited ? 'Reunited' : item.kind;
      if (filter.value !== 'All notices' && filter.value !== state) continue;
      if (!(item.pet + ' ' + item.place).toLowerCase().includes(query.value.trim().toLowerCase())) continue;
      const card = element('article','');
      card.className = 'notice';
      const message = noticeText(item, state);
      card.append(element('small',state + ' · ' + item.date),element('h3',item.pet),element('p',item.place));
      if (item.fullName) card.append(element('p', item.fullName));
      for (const [value, prefix] of [[item.phone, 'tel:'], [item.email, 'mailto:']]) {
        if (!value) continue;
        const line = element('p', '');
        const link = element('a', value);
        link.href = prefix + (prefix === 'tel:' ? value.replace(/[^+0-9]/g, '') : encodeURIComponent(value).replace('%40', '@'));
        line.append(link);
        card.append(line);
      }
      card.append(action('Copy notice',async () => {
        try { await navigator.clipboard.writeText(message); status.textContent='Notice copied.'; }
        catch { const box = element('textarea',''); box.value=message; box.readOnly=true; box.setAttribute('aria-label','Notice to copy'); card.append(box); box.select(); }
      }));
      if (!item.reunited) card.append(action('Mark reunited',() => {
        try {
          const current = loadList(key);
          const original = current.find(row => row.id === item.id);
          if (original) original.reunited = true;
          localStorage.setItem(key,JSON.stringify(current)); notices();
        } catch { status.textContent='Could not update the notice.'; }
      }));
      list.append(card);
    }
    if (!list.children.length) list.textContent=records.length ? 'No matching notices.' : 'Your first notice will appear here after you save it.';
  }
  finder.addEventListener('submit',event => {
    event.preventDefault();
    const item = Object.fromEntries(new FormData(finder));
    for (const key of Object.keys(item)) item[key] = item[key].trim();
    if (!validContact(item)) {
      status.textContent = 'Check your phone number or email, or leave the field empty.';
      return;
    }
    if (!item.pet || !item.place) { status.textContent='Add a description and a public landmark.'; return; }
    try {
      item.id=crypto.randomUUID();
      localStorage.setItem(key,JSON.stringify([item,...loadList(key)]));
      finder.reset(); finder.elements.date.value=calendarDate(); query.value=''; filter.selectedIndex=0; notices();
      status.textContent='Saved on this device. Copy the notice to share it.';
    } catch { status.textContent='Could not save this notice in your browser.'; }
  });
  query.addEventListener('input',notices);
  filter.addEventListener('change',notices);
  notices();
}
const quiz = document.querySelector('#quiz');
if (quiz) quiz.addEventListener('submit',event => {
  event.preventDefault();
  const answers = new FormData(quiz);
  const correct = [
    answers.get('answer') === '1',
    answers.get('bite') === 'clinic',
    answers.get('adoption') === 'rescue'
  ];
  const tips = ['Include a marking and a public landmark.', 'After a bite, seek medical care for the person.', 'Check availability directly with the rescue.'];
  const score = correct.filter(Boolean).length;
  document.querySelector('#feedback').textContent = score + ' of 3 correct. ' +
    (score === 3 ? 'You can recognize a useful report, find bite care, and verify a listing.' : tips.filter((tip,index) => !correct[index]).join(' '));
});

const upload = document.querySelector('#photo');
if (upload) {
  const preview = document.querySelector('#photo-preview');
  const submit = form.querySelector('button[type=submit], button:not([type])');
  let revision = 0;
  upload.addEventListener('change', async () => {
    const current = ++revision;
    const file = upload.files[0];
    upload.setCustomValidity('');
    preview.hidden = true;
    preview.removeAttribute('src');
    submit.disabled = Boolean(file);
    if (!file) return;
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('Large image');
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1,720 / Math.max(bitmap.width,bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      if (current !== revision) return;
      preview.src = canvas.toDataURL('image/jpeg',0.72);
      preview.hidden = false;
    } catch {
      if (current === revision) {
        upload.setCustomValidity('Choose a JPG, PNG, or WebP below 12 MB, or remove the photo.');
        upload.reportValidity();
      }
    } finally { if (current === revision) submit.disabled = false; }
  });
}
