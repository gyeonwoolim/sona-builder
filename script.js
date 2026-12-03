const SHEET_W = 1250;
const SHEET_H = 1150;
const BODY_W = 627;
const BODY_H = 1150;

const SHEET = { x: 0, y: 0, w: SHEET_W, h: SHEET_H };
const BODY = { x: 562, y: 88, w: BODY_W * 0.906, h: BODY_H * 0.906 };
const NAME = { x: 322, y: 129, w: 222, h: 32 };
const DOB = { x: 320, y: 187, w: 224, h: 32 };
const BIO = { x: 34, y: 376, w: 488, h: 342, fontSize: 19, lineHeight: 28 };
const BAR_AREA = { x: 20, y: 755, w: 508, h: 288 };

const STATS = [
  { id: 'str', name: 'Strength', left: 27, right: 520, top: 762, bottom: 772 },
  { id: 'dex', name: 'Dexterity', left: 26, right: 518, top: 813, bottom: 823 },
  { id: 'con', name: 'Constitution', left: 27, right: 520, top: 870, bottom: 880 },
  { id: 'int', name: 'Intelligence', left: 26, right: 518, top: 921, bottom: 931 },
  { id: 'wis', name: 'Wisdom', left: 27, right: 520, top: 974, bottom: 984 },
  { id: 'cha', name: 'Charisma', left: 26, right: 518, top: 1025, bottom: 1036 },
];

const SKIN_TONES = [
  { name: 'Porcelain', color: '#fde3c8' },
  { name: 'Fair', color: '#f5c5a3' },
  { name: 'Warm', color: '#e6a77c' },
  { name: 'Tan', color: '#c98552' },
  { name: 'Brown', color: '#9a5a32' },
  { name: 'Deep', color: '#5e3418' },
];
const DEFAULT_SKIN = '#f5c5a3';

const SLOTS = [
  { id: 'outer', label: 'Outerwear', folder: 'outerwear', z: 50 },
  { id: 'neck', label: 'Neckwear', folder: 'neckwear', z: 60 },
  { id: 'top', label: 'Tops', folder: 'shirt', z: 30 },
  { id: 'bottom', label: 'Bottoms', folder: 'bottoms', z: 40 },
  { id: 'socks', label: 'Socks', folder: 'socks', z: 10 },
  { id: 'shoes', label: 'Shoes', folder: 'shoes', z: 44 },
];

const FILES = {
  outer: ['cardiclosed_plaid', 'sweatervest_khaki'],
  neck: ['bowtie_red', 'ribbon_black'],
  top: ['long_ruffled', 'short_basic'],
  bottom: [
    'cargo_black', 'cargo_khaki', 'cargo_plaid', 'cargo_red',
    'loose_black', 'loose_khaki', 'loose_plaid', 'loose_red',
    'shortpleated_black', 'shortpleated_khaki', 'shortpleated_plaid', 'shortpleated_red',
    'shorts_black', 'shorts_khaki', 'shorts_plaid', 'shorts_red',
    'skinny_black', 'skinny_khaki', 'skinny_plaid', 'skinny_red',
    'straight_black', 'straight_khaki', 'straight_plaid', 'straight_red',
    'tightshorts_black', 'tightshorts_khaki', 'tightshorts_plaid', 'tightshorts_red',
  ],
  socks: [
    'ankle_black', 'ankle_white', 'fishnet', 'hidden_black', 'hidden_white',
    'messy_black', 'messy_red', 'messy_white', 'ripped', 'sheer',
    'thighhigh_black', 'thighhigh_red', 'thighhigh_white',
  ],
  shoes: [
    'boots', 'chunkyheels', 'converse', 'flats', 'formalflats',
    'pointyheels', 'slides', 'slipons', 'sneakers', 'tallboots',
  ],
};

const NAMES = {
  cargo: 'Cargo pants',
  loose: 'Loose pants',
  shortpleated: 'Pleated skirt',
  skinny: 'Skinny pants',
  straight: 'Straight pants',
  tightshorts: 'Fitted shorts',
  bowtie: 'Bow tie',
  cardiclosed: 'Closed cardigan',
  sweatervest: 'Sweater vest',
  long: 'Long sleeve',
  short: 'Short sleeve',
  chunkyheels: 'Chunky heels',
  formalflats: 'Formal flats',
  pointyheels: 'Pointy heels',
  slipons: 'Slip-ons',
  tallboots: 'Tall boots',
  ankle: 'Ankle socks',
  fishnet: 'Fishnets',
  hidden: 'No-show socks',
  messy: 'Messy socks',
  ripped: 'Ripped tights',
  sheer: 'Sheer tights',
  thighhigh: 'Thigh-highs',
};

const COLORS = ['black', 'khaki', 'plaid', 'red', 'white'];

const STORAGE_KEY = 'goryeo-sheet';

const $ = id => document.getElementById(id);
const capitalize = word => word[0].toUpperCase() + word.slice(1);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function itemName(file) {
  const [style, variant] = file.split('_');
  const name = NAMES[style] || capitalize(style);
  if (!variant) return name;
  if (COLORS.includes(variant)) return `${name} (${capitalize(variant)})`;
  return `${name}, ${variant}`;
}

for (const slot of SLOTS) {
  slot.items = [
    { name: 'None' },
    ...FILES[slot.id].map(file => ({
      name: itemName(file),
      src: `outfits/${slot.folder}/${file}.png`,
    })),
  ];
}

function defaultState() {
  return {
    name: '',
    dob: '',
    bio: '',
    skin: DEFAULT_SKIN,
    tuckShirt: true,
    tuckShoes: false,
    outfit: Object.fromEntries(SLOTS.map(slot => [slot.id, 0])),
    stats: Object.fromEntries(STATS.map(stat => [stat.id, 50])),
  };
}

function loadState() {
  const state = defaultState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      Object.assign(state, saved, {
        outfit: { ...state.outfit, ...saved.outfit },
        stats: { ...state.stats, ...saved.stats },
      });
    }
  } catch {}
  for (const slot of SLOTS) {
    if (!slot.items[state.outfit[slot.id]]) state.outfit[slot.id] = 0;
  }
  if (!/^#[0-9a-f]{6}$/i.test(state.skin)) state.skin = DEFAULT_SKIN;
  return state;
}

let state = loadState();
let saveTimer;

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, 250);
}

function place(el, box, parent = SHEET) {
  el.style.left = `${(box.x - parent.x) / parent.w * 100}%`;
  el.style.top = `${(box.y - parent.y) / parent.h * 100}%`;
  el.style.width = `${box.w / parent.w * 100}%`;
  el.style.height = `${box.h / parent.h * 100}%`;
}

function trackBox(stat) {
  return {
    x: stat.left - 6,
    y: stat.top - 6,
    w: stat.right - stat.left + 13,
    h: stat.bottom - stat.top + 13,
  };
}

const sheet = $('sheet');
const barCanvas = document.createElement('canvas');
const barBuffer = document.createElement('canvas');
const barLines = new Image();
const barMask = new Image();
const bodyImage = new Image();
const layers = {};

barCanvas.width = barBuffer.width = BAR_AREA.w;
barCanvas.height = barBuffer.height = BAR_AREA.h;

for (const img of [barMask, barLines]) {
  img.addEventListener('load', drawBars);
}
barMask.src = 'assets/bar-mask.png';
barLines.src = 'assets/bar-lines.png';
bodyImage.src = 'assets/base.png';
bodyImage.addEventListener('load', paintSkin);

function buildSheet() {
  place($('figure'), BODY);
  place($('sheetName'), NAME);
  place($('sheetDob'), DOB);
  place($('sheetBio'), BIO);

  barCanvas.className = 'bars';
  place(barCanvas, BAR_AREA);
  sheet.append(barCanvas);

  for (const stat of STATS) {
    buildStatBar(stat);
    buildStatSlider(stat);
  }

  for (const slot of SLOTS) {
    const img = document.createElement('img');
    img.alt = '';
    img.hidden = true;
    layers[slot.id] = img;
    $('layers').append(img);
  }
}

function buildStatBar(stat) {
  const handle = document.createElement('div');
  handle.className = 'bar-handle';
  handle.id = `handle-${stat.id}`;
  handle.tabIndex = 0;
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', stat.name);
  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');
  place(handle, {
    x: stat.left,
    y: stat.top - 10,
    w: stat.right - stat.left + 1,
    h: stat.bottom - stat.top + 21,
  });
  sheet.append(handle);

  const setFromPointer = event => {
    const rect = handle.getBoundingClientRect();
    const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    setStat(stat.id, Math.round(ratio * 100));
  };

  handle.addEventListener('pointerdown', event => {
    handle.setPointerCapture(event.pointerId);
    setFromPointer(event);
  });
  handle.addEventListener('pointermove', event => {
    if (handle.hasPointerCapture(event.pointerId)) setFromPointer(event);
  });
  handle.addEventListener('keydown', event => {
    const step = event.shiftKey ? 10 : 1;
    let value = state.stats[stat.id];
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp': value += step; break;
      case 'ArrowLeft':
      case 'ArrowDown': value -= step; break;
      case 'Home': value = 0; break;
      case 'End': value = 100; break;
      default: return;
    }
    event.preventDefault();
    setStat(stat.id, clamp(value, 0, 100));
  });
}

function buildStatSlider(stat) {
  const row = document.createElement('label');
  row.className = 'slider';
  row.innerHTML = `
    <span></span>
    <input type="range" min="0" max="100" id="slider-${stat.id}">
    <output id="value-${stat.id}"></output>
  `;
  row.querySelector('span').textContent = stat.name;
  row.querySelector('input').addEventListener('input', event => {
    setStat(stat.id, Number(event.target.value));
  });
  $('sliders').append(row);
}

function setStat(id, value) {
  state.stats[id] = value;
  $(`handle-${id}`).setAttribute('aria-valuenow', value);
  $(`slider-${id}`).value = value;
  $(`value-${id}`).textContent = value;
  drawBars();
  save();
}

function setupTextFields() {
  const pairs = [
    ['name', 'sheetName', 'panelName'],
    ['dob', 'sheetDob', 'panelDob'],
    ['bio', 'sheetBio', 'panelBio'],
  ];

  for (const [key, sheetId, panelId] of pairs) {
    const onSheet = $(sheetId);
    const inPanel = $(panelId);
    onSheet.addEventListener('input', () => {
      state[key] = inPanel.value = onSheet.value;
      save();
    });
    inPanel.addEventListener('input', () => {
      state[key] = onSheet.value = inPanel.value;
      save();
    });
  }

  $('sheetBio').addEventListener('input', fitBio);
  $('panelBio').addEventListener('input', fitBio);
}

function fitBio() {
  const box = $('sheetBio');
  while (box.scrollHeight > box.clientHeight + 2 && box.value) {
    box.value = box.value.slice(0, -1);
  }
  if (state.bio !== box.value) {
    state.bio = $('panelBio').value = box.value;
    save();
  }
}

function setupSkinPicker() {
  const custom = $('skinCustom');

  for (const tone of SKIN_TONES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.title = tone.name;
    button.style.background = tone.color;
    button.dataset.color = tone.color;
    button.setAttribute('aria-label', `${tone.name} skin`);
    button.addEventListener('click', () => setSkin(tone.color));
    $('swatches').insertBefore(button, custom.parentElement);
  }

  custom.addEventListener('input', () => setSkin(custom.value));
}

function setSkin(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return;
  state.skin = color;
  $('skinCustom').value = color;
  for (const swatch of document.querySelectorAll('.swatch')) {
    const active = swatch.dataset.color.toLowerCase() === color.toLowerCase();
    swatch.setAttribute('aria-pressed', active);
  }
  renderBody();
  save();
}

function setupWardrobe() {
  for (const slot of SLOTS) {
    const row = document.createElement('div');
    row.className = 'slot';
    row.innerHTML = `
      <div class="slot-label"></div>
      <div class="slot-controls">
        <button class="arrow" type="button">
          <svg width="9" height="14" viewBox="0 0 9 14" fill="none"><path d="M7 2 2 7l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="slot-item">
          <span class="slot-name"></span>
          <span class="slot-count"></span>
        </div>
        <button class="arrow" type="button">
          <svg width="9" height="14" viewBox="0 0 9 14" fill="none"><path d="m2 2 5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    `;
    row.querySelector('.slot-label').textContent = slot.label;

    const [prev, next] = row.querySelectorAll('.arrow');
    prev.setAttribute('aria-label', `Previous ${slot.label.toLowerCase()}`);
    next.setAttribute('aria-label', `Next ${slot.label.toLowerCase()}`);
    prev.addEventListener('click', () => cycle(slot, -1));
    next.addEventListener('click', () => cycle(slot, 1));

    slot.row = row;
    $('wardrobe').append(row);
  }

  $('tuckShirt').addEventListener('change', event => {
    state.tuckShirt = event.target.checked;
    renderBody();
    save();
  });
  $('tuckShoes').addEventListener('change', event => {
    state.tuckShoes = event.target.checked;
    renderBody();
    save();
  });
}

function cycle(slot, direction) {
  const count = slot.items.length;
  state.outfit[slot.id] = (state.outfit[slot.id] + direction + count) % count;
  showSlot(slot);
  renderBody();
  save();
}

function showSlot(slot) {
  const index = state.outfit[slot.id];
  const item = slot.items[index];
  const name = slot.row.querySelector('.slot-name');
  name.textContent = item.name;
  name.classList.toggle('none', !item.src);
  slot.row.querySelector('.slot-count').textContent = `${index + 1}/${slot.items.length}`;
}

function paintSkin() {
  if (!bodyImage.complete || !bodyImage.naturalWidth) return;
  const ctx = $('skin').getContext('2d');
  ctx.clearRect(0, 0, BODY_W, BODY_H);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(bodyImage, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = state.skin;
  ctx.fillRect(0, 0, BODY_W, BODY_H);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(bodyImage, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
}

function layerOrder(slot) {
  if (slot.id === 'top' && !state.tuckShirt) return 46;
  if (slot.id === 'shoes' && state.tuckShoes) return 35;
  return slot.z;
}

function renderBody() {
  paintSkin();
  for (const slot of SLOTS) {
    const img = layers[slot.id];
    const item = slot.items[state.outfit[slot.id]];
    if (item.src) {
      if (img.getAttribute('src') !== item.src) img.src = item.src;
      img.style.zIndex = layerOrder(slot);
      img.hidden = false;
    } else {
      img.hidden = true;
      img.removeAttribute('src');
    }
  }
}

function applyState() {
  $('sheetName').value = $('panelName').value = state.name;
  $('sheetDob').value = $('panelDob').value = state.dob;
  $('sheetBio').value = $('panelBio').value = state.bio;
  $('tuckShirt').checked = state.tuckShirt;
  $('tuckShoes').checked = state.tuckShoes;
  STATS.forEach(stat => setStat(stat.id, state.stats[stat.id]));
  SLOTS.forEach(showSlot);
  setSkin(state.skin);
}

function setupButtons() {
  $('randomButton').addEventListener('click', () => {
    for (const slot of SLOTS) {
      state.outfit[slot.id] = Math.floor(Math.random() * slot.items.length);
      showSlot(slot);
    }
    renderBody();
    save();
  });

  $('resetButton').addEventListener('click', () => {
    state = defaultState();
    applyState();
    save();
  });
}

function setupCollapsible() {
  const card = $('textCard');
  const summary = card.querySelector('summary');
  const content = card.querySelector('.reveal');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let animation = null;

  summary.addEventListener('click', event => {
    event.preventDefault();
    const opening = !card.classList.contains('is-open');
    const from = animation || !opening ? content.getBoundingClientRect().height : 0;

    card.classList.toggle('is-open', opening);
    if (animation) {
      animation.onfinish = null;
      animation.cancel();
      animation = null;
    }

    if (reduceMotion.matches) {
      card.open = opening;
      return;
    }

    card.open = true;
    const to = opening ? content.scrollHeight : 0;
    animation = content.animate(
      [
        { height: `${from}px`, opacity: opening ? 0 : 1 },
        { height: `${to}px`, opacity: opening ? 1 : 0 },
      ],
      { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' },
    );
    animation.onfinish = () => {
      animation = null;
      if (!opening) card.open = false;
    };
  });

  if (matchMedia('(max-width: 900px)').matches) {
    card.open = true;
    card.classList.add('is-open');
  }
}

function wrapText(ctx, text, maxWidth) {
  const lines = [];

  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/(\s+)/)) {
      const attempt = line + word;
      if (ctx.measureText(attempt).width <= maxWidth || !line.trim()) {
        line = attempt;
        continue;
      }
      lines.push(line.trimEnd());
      line = word.trimStart();
    }
    while (ctx.measureText(line).width > maxWidth && line.length > 1) {
      let cut = line.length;
      while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxWidth) cut--;
      lines.push(line.slice(0, cut));
      line = line.slice(cut);
    }
    lines.push(line.trimEnd());
  }

  return lines;
}

function baselineFor(ctx, middle, fontSize) {
  const metrics = ctx.measureText('Hg');
  const ascent = metrics.fontBoundingBoxAscent;
  const descent = metrics.fontBoundingBoxDescent;
  if (ascent && descent) return middle + (ascent - descent) / 2;
  return middle + fontSize * 0.35;
}

function drawBarArt(ctx, img) {
  if (!img.complete || !img.naturalWidth) return;
  if (img.naturalWidth === SHEET_W && img.naturalHeight === SHEET_H) {
    const { x, y, w, h } = BAR_AREA;
    ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
  } else {
    ctx.drawImage(img, 0, 0, BAR_AREA.w, BAR_AREA.h);
  }
}

function drawBars() {
  const barCtx = barBuffer.getContext('2d');
  barCtx.globalCompositeOperation = 'source-over';
  barCtx.clearRect(0, 0, BAR_AREA.w, BAR_AREA.h);

  for (const stat of STATS) {
    const box = trackBox(stat);
    const x = box.x - BAR_AREA.x;
    const y = box.y - BAR_AREA.y;
    const width = box.w * state.stats[stat.id] / 100;

    barCtx.fillStyle = '#000';
    barCtx.fillRect(x, y, box.w, box.h);
    if (width > 0) {
      const gradient = barCtx.createLinearGradient(x, 0, x + width, 0);
      gradient.addColorStop(0, '#761212');
      gradient.addColorStop(1, '#b02020');
      barCtx.fillStyle = gradient;
      barCtx.fillRect(x, y, width, box.h);
    }
  }

  barCtx.globalCompositeOperation = 'multiply';
  drawBarArt(barCtx, barLines);
  barCtx.globalCompositeOperation = 'destination-in';
  drawBarArt(barCtx, barMask);
  barCtx.globalCompositeOperation = 'source-over';

  const ctx = barCanvas.getContext('2d');
  ctx.clearRect(0, 0, BAR_AREA.w, BAR_AREA.h);
  ctx.drawImage(barBuffer, 0, 0);
}

async function renderSheet() {
  await Promise.all([
    document.fonts.load('600 24px "Noto Serif"'),
    document.fonts.load('400 19px "Noto Serif"'),
  ]).catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const ctx = canvas.getContext('2d');

  ctx.drawImage($('background'), 0, 0, SHEET_W, SHEET_H);
  ctx.drawImage($('skin'), BODY.x, BODY.y, BODY.w, BODY.h);

  const worn = SLOTS
    .map(slot => layers[slot.id])
    .filter(img => !img.hidden)
    .sort((a, b) => a.style.zIndex - b.style.zIndex);
  for (const img of worn) {
    await img.decode().catch(() => {});
    ctx.drawImage(img, BODY.x, BODY.y, BODY.w, BODY.h);
  }

  ctx.fillStyle = '#2a1414';
  ctx.font = '600 24px "Noto Serif", Georgia, serif';
  ctx.fillText(state.name, NAME.x + 4, baselineFor(ctx, NAME.y + NAME.h / 2, 24), NAME.w - 8);
  ctx.fillText(state.dob, DOB.x + 4, baselineFor(ctx, DOB.y + DOB.h / 2, 24), DOB.w - 8);

  ctx.font = `400 ${BIO.fontSize}px "Noto Serif", Georgia, serif`;
  const maxLines = Math.floor(BIO.h / BIO.lineHeight);
  wrapText(ctx, state.bio, BIO.w).slice(0, maxLines).forEach((line, i) => {
    const middle = BIO.y + i * BIO.lineHeight + BIO.lineHeight / 2;
    ctx.fillText(line, BIO.x, baselineFor(ctx, middle, BIO.fontSize));
  });

  await Promise.all([barMask.decode(), barLines.decode()]).catch(() => {});
  drawBars();
  ctx.drawImage(barBuffer, BAR_AREA.x, BAR_AREA.y);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

function setupExport() {
  const modal = $('modal');
  const status = $('status');
  const downloadButton = $('downloadButton');
  let imageUrl = null;

  const close = () => { modal.hidden = true; };

  $('exportButton').addEventListener('click', async () => {
    status.textContent = 'Rendering…';
    downloadButton.disabled = true;
    modal.hidden = false;
    try {
      const blob = await renderSheet();
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      imageUrl = URL.createObjectURL(blob);
      $('preview').src = imageUrl;
      downloadButton.disabled = false;
      status.textContent = '';
    } catch {
      status.textContent = 'Could not render the export in this browser.';
    }
  });

  downloadButton.addEventListener('click', () => {
    if (!imageUrl) return;
    const slug = state.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `goryeo-${slug || 'character'}.png`;
    document.body.append(link);
    link.click();
    link.remove();
    status.textContent = 'Saved.';
  });

  $('closeButton').addEventListener('click', close);
  modal.addEventListener('click', event => {
    if (event.target === modal) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) close();
  });
}

function preloadOutfits() {
  for (const slot of SLOTS) {
    for (const item of slot.items) {
      if (item.src) new Image().src = item.src;
    }
  }
}

buildSheet();
setupTextFields();
setupSkinPicker();
setupWardrobe();
setupButtons();
setupCollapsible();
setupExport();
applyState();
window.addEventListener('load', preloadOutfits);
