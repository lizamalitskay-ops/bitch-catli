'use strict';
/* ═══════════════ Bitch Catli ═══════════════ */

// ── утиліти ──
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const monthKey = s => s.slice(0, 7);
const addMonths = (mk, n) => { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return ymd(d).slice(0, 7); };
const lastDay = mk => { const [y, m] = mk.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// текст як рядок JS усередині onclick="…" (з апострофом теж)
const jsq = s => esc(JSON.stringify(String(s ?? '')));
const money = n => Math.round(n || 0).toLocaleString('uk-UA') + ' ₴';
const num = v => { const x = parseFloat(String(v).replace(',', '.').replace(/\s/g, '')); return isFinite(x) ? x : 0; };
const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const MONTHS_G = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const WDAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', "п'ятниця", 'субота'];
const fmtDate = s => { const d = parseD(s); return `${d.getDate()} ${MONTHS_G[d.getMonth()]}`; };
const plural = (n, a, b, c) => { n = Math.abs(n); const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); };
const days = n => `${n} ${plural(n, 'день', 'дні', 'днів')}`;

// ── довідники ──
const TASK_CATS = { 'Навчання': '#8d7fe0', 'Робота': '#6f9fd8', "Здоров'я": '#86b26b', 'Коти': '#d1a05a', 'Дім': '#c98a6b', 'Купити': '#d4b05a', 'Фінанси': '#5fb29a', 'Хобі': '#d97aa0', 'Книги': '#7aa7d1', 'Цифровий порядок': '#a8a29a', 'Краса': '#e08aa8', 'Друзі': '#d99a4e', 'Подорожі': '#6fb8c9', 'Цілі': '#e07a8e', 'Інше': '#9a9290' };
const PRIOS = { urgent: ['Терміново', 'bad'], soon: ['Скоро', 'warn'], someday: ['Колись', 'info'] };
const TIERS = { global: ['Глобальні цілі', '#c23d5c', 'Великі, на які піде найбільше часу'], medium: ['Середні цілі', '#d9798c', 'Те, що потрібно для життя'], small: ['Маленькі цілі', '#efb7c1', 'Просто хочу 💫'] };
const EXP_CATS = {
  'Їжа': ['Основне', 'Смаколики', 'Доставка / кафе', 'Алкоголь', 'Рецепт на спробу'],
  'Гігієна': ['Основне', 'Фарба для волосся', 'Засоби гігієни'],
  'Косметика': ['Догляд', 'Декоративна', 'Манікюр / лак'],
  'Догляд за собою': ['Процедури', 'Салон'],
  'Хімія для дому': [],
  'Кіт': ['Корм', 'Наповнювач', 'Ветеринар', 'Іграшки'],
  'Оренда': [], 'Комунальні': [], 'Інтернет': [], 'Київстар': [],
  'Проїзд': [], 'Навчання': [],
  'Книги': ['Потрібні', 'Хотіла', 'Спонтанно'],
  'Одяг': ['Потрібний', 'Хотілка'],
  'Онлайн покупки': ['AliExpress', 'Temu', 'Інші магазини'],
  'Хобі': [], 'Дозвілля': [], 'Подорожі': [], 'Подарунки': [], "Здоров'я": [], 'Спорт': [],
  'Ремонт / дім': [], "Сім'я": [], 'Кредит': [], 'Неочікуване': [], 'Інше': []
};
const INC_CATS = ['Зарплата', 'Подарунки', 'Продаж книг', 'Продаж речей', 'Інвестиції', 'Інше'];
const SPEND = { must: ['✅ Необхідно', 'ok'], want: ['💖 Хотілка', 'info'], spontan: ['⚡ Спонтанно', 'warn'] };
const URGENCY = ["Термінове / регулярне / обов'язково", 'Можна відкласти', 'Коли будуть вільні гроші', 'Взагалі не треба — просто хочу', 'Ти єбобо на це витрачатися?'];
const ACCS = { cash: 'Готівка', mono: 'Monobank', privat: 'Приват', transit: 'Проїзний' };
const ACC_COLORS = { cash: '#9aa77a', mono: '#4a4144', privat: '#7d9a78', transit: '#c0975a' };
const accIcon = (k, s = 30) => k === 'cash'
  ? `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><rect x="3" y="9" width="26" height="15" rx="3" fill="${ACC_COLORS.cash}"/><circle cx="16" cy="16.5" r="4" fill="none" stroke="#f3efe3" stroke-width="1.6"/><circle cx="7.5" cy="16.5" r="1.2" fill="#f3efe3"/><circle cx="24.5" cy="16.5" r="1.2" fill="#f3efe3"/></svg>`
  : `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="3.5" fill="${ACC_COLORS[k]}"/><rect x="3" y="11" width="26" height="3.2" fill="rgba(0,0,0,.28)"/><rect x="6.5" y="18" width="7" height="3" rx="1" fill="rgba(255,255,255,.55)"/></svg>`;

// ── стан ──
const STORE = 'bc_state_v2';
const APP_VERSION = 31;
function defaultBudget() {
  const env = n => ({ id: uid(), name: n, amount: 0, carry: 0 });
  const envs = ['Оренда', 'Комуналка', "Інтернет і зв'язок", 'Їжа', 'Кіт', 'Проїзд', 'Гігієна і дім', 'Наступний місяць'].map(env);
  const E = n => envs.find(e => e.name === n).id;
  const mk = monthKey(today());
  return {
    accounts: { cash: 0, mono: 0, privat: 0, transit: 0 },
    envelopes: envs,
    txs: [],
    recurring: [],
    payments: [],
    savings: [{ id: uid(), name: 'Фінансова подушка', target: 60000, saved: 0, cushion: true }],
    debts: [],
    monthStart: null,
    limits: { spontan: 2000 },
    payday: 27,
  };
}
function defaultState() {
  return { v: 2, updated: 0, migrated: false, tasks: [], notes: [], goals: [], pinned: [], quotesExtra: [], ui: { view: 'today', bsub: 'day', theme: 'auto', fold: {}, pick: {}, sec: {} }, budget: defaultBudget() };
}
const B = () => S.budget;
let S = (() => { try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.v === 2) return s; } catch (e) { } return null; })();

function persist(sync = true) {
  if (sync) S.updated = Date.now();   // лише справжні зміни даних (не згортання папок тощо)
  try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { }
  if (sync && window.Sync) window.Sync.push();
}

/* ── дані для хмари: без налаштувань вигляду цього пристрою, ключі завжди в одному порядку ── */
function stable(x) {
  if (Array.isArray(x)) return '[' + x.map(v => v === undefined ? 'null' : stable(v)).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}';
  return JSON.stringify(x === undefined ? null : x);
}
const LOCAL_ONLY = ['ui', 'updated', 'cloudSynced'];
function syncData() { const o = {}; Object.keys(S).forEach(k => { if (!LOCAL_ONLY.includes(k)) o[k] = S[k]; }); return stable(o); }

/* ── злиття змін з двох пристроїв відносно останнього спільного стану ── */
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const jeq = (a, b) => stable(a) === stable(b);
const DELTA_KEYS = new Set(['cash', 'mono', 'privat', 'transit', 'saved', 'repaid', 'qty']);
function merge3(b, l, r, k, coll) {
  if (jeq(l, b)) return r;
  if (jeq(r, b)) return l;
  if (jeq(l, r)) return l;
  if (typeof l === 'number' && typeof r === 'number' && typeof b === 'number' && (DELTA_KEYS.has(k) || (k === 'amount' && coll === 'envelopes'))) return Math.round((r + l - b) * 100) / 100;
  if (Array.isArray(l) && Array.isArray(r)) {
    const byId = a => a.every(x => isObj(x) && x.id != null);
    if (byId(l) && byId(r) && (l.length || r.length)) return mergeById(Array.isArray(b) ? b.filter(isObj) : [], l, r, k);
    if (k === 'pinned') { const bs = new Set(b || []); const out = r.filter(x => l.includes(x) || !bs.has(x)); l.forEach(x => { if (!out.includes(x) && !bs.has(x)) out.push(x); }); return out; }
    return l;
  }
  if (isObj(l) && isObj(r)) {
    const bo = isObj(b) ? b : {}, out = {};
    new Set([...Object.keys(r), ...Object.keys(l)]).forEach(key => {
      if (!(key in l) && key in bo) return;   // видалили тут
      if (!(key in r) && key in bo) return;   // видалили там
      out[key] = merge3(bo[key], l[key], r[key], key, coll);
    });
    return out;
  }
  return l;
}
function mergeById(b, l, r, coll) {
  const bm = new Map(b.map(x => [x.id, x])), lm = new Map(l.map(x => [x.id, x])), rm = new Map(r.map(x => [x.id, x])), out = [];
  r.forEach(x => { if (!lm.has(x.id)) { if (!bm.has(x.id)) out.push(x); return; } out.push(merge3(bm.get(x.id), lm.get(x.id), x, null, coll)); });
  l.forEach(x => { if (!rm.has(x.id) && !bm.has(x.id)) out.push(x); });
  return out;
}

/* ── резервні копії на цьому пристрої ── */
const BK_KEY = 'bc_backups';
function backups() { try { return JSON.parse(localStorage.getItem(BK_KEY)) || []; } catch (e) { return []; } }
function backup(reason, acct) {
  let list = backups(); list.push({ t: Date.now(), reason, data: syncData(), ...(acct ? { acct } : {}) });
  list = list.slice(-12);
  while (list.length) { try { localStorage.setItem(BK_KEY, JSON.stringify(list)); break; } catch (e) { list.shift(); } }
}
function commit() { persist(); render(); }

// ── міграція зі старого «Мій простір» ──
function migrateFrom(get) {
  const T = today();
  let any = false;
  const ot = safeJSON(get('liza_tasks'));
  if (Array.isArray(ot) && ot.length) {
    any = true;
    S.tasks = ot.map(t => ({ id: 't' + t.id, text: t.text, cat: t.cat || 'Інше', priority: t.priority || 'someday', deadline: t.deadlineDate || null, done: !!t.done, doneAt: t.done ? T : null, inFolder: true, today: (t.todaySelected && !t.done) ? T : null, star: !!t.starred, goalId: null, created: T }));
  }
  const on = safeJSON(get('liza_notes'));
  if (Array.isArray(on)) S.notes = on.map(n => ({ id: uid(), text: n.text, created: n.date || T }));
  const og = safeJSON(get('liza_goals'));
  if (Array.isArray(og) && og.length) {
    any = true;
    S.goals = og.map((g, i) => ({ id: g.id || uid(), name: g.name, desc: g.desc || '', tier: i === 0 ? 'global' : 'medium', created: T, doneAt: null }));
    og.forEach(g => (g.tasks || []).forEach(gt => (gt.subtasks || []).forEach(sub => {
      S.tasks.push({ id: uid(), text: sub.text, cat: 'Цілі', priority: 'someday', deadline: null, done: !!sub.done, doneAt: sub.done ? T : null, inFolder: true, today: null, star: false, goalId: g.id, created: T });
    })));
    S.pinned = S.goals.slice(0, 3).map(g => g.id);
  }
  const ob = safeJSON(get('liza_budget_v1'));
  if (ob && typeof ob === 'object') {
    any = true;
    const b = B();
    const bal = ob.balances || {};
    b.accounts = { cash: num(bal.cash), mono: num(bal.mono), privat: num(bal.privat), transit: 0 };
    b.txs = (ob.transactions || []).map(t => ({ id: uid(), type: t.type === 'saving' ? 'save_legacy' : t.type, amount: num(t.amount), account: t.payMethod || 'mono', cat: t.cat || 'Інше', sub: '', desc: t.desc || '', spend: t.spendType || 'must', date: t.date || T, legacy: true }));
    b.payments = (ob.payments || []).filter(p => p.status !== 'paid' && p.date >= addDays(T, -31)).map(p => ({ id: uid(), name: p.name, amount: num(p.amount), date: p.date, cat: p.cat || 'Інше', envId: null, status: 'planned' }));
    (ob.savingTargets || []).forEach(st => {
      const ex = b.savings.find(s => s.name === st.cat);
      if (ex) { ex.target = num(st.target) || ex.target; ex.saved = num(st.saved); }
      else b.savings.push({ id: uid(), name: st.cat, target: num(st.target), saved: num(st.saved) });
    });
  }
  if (any) S.migrated = true;
  return any;
}
function safeJSON(s) { try { return typeof s === 'string' ? JSON.parse(s) : s; } catch (e) { return null; } }
function migrateLocal() { if (migrateFrom(k => localStorage.getItem(k))) persist(false); }
if (!S) { S = defaultState(); migrateLocal(); }

// ── синхронізація (викликається з sync.js) ──
window.App = {
  setSync(text, kind, user) { const was = App._authKnown && !!App._user; App._user = user; App._authKnown = true; if (was !== !!user || !App._bannerDone) { App._bannerDone = 1; setTimeout(render, 0); } const el = $('#sync'); if (el) { el.textContent = user ? text : (kind === 'busy' ? text : 'Не увійшла · натисни, щоб увійти'); el.className = 'sync ' + (user ? kind : 'warn') + (user ? '' : ' login'); el.onclick = user ? null : () => window.Sync && Sync.signIn(); } },
  markSynced() { if (App._user && !S.cloudSynced) { S.cloudSynced = true; try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { } } },
  needsMigration: () => !S.migrated && S.tasks.length === 0,
  migrateFromCloud(d) { if (migrateFrom(k => d[k] ?? null)) { persist(); render(); toast('Підтягнула твої дані зі старої версії 💾'); } },
  exportForSync: () => ({ _ts: S.updated || Date.now(), state: JSON.stringify(S) }),
  getData: () => syncData(),
  isPristine: () => !S.tasks.length && !S.notes.length && !S.goals.length && !S.budget.txs.length && !(S.stock && S.stock.items.length) && Object.values(S.budget.accounts).every(v => !v),
  merge(b, l, r) { try { return stable(merge3(JSON.parse(b), JSON.parse(l), JSON.parse(r), null, null)); } catch (e) { console.warn('merge', e); return l; } },
  backup: r => backup(r),
  switchAccount(email) {
    if (!App.isPristine()) backup('дані акаунта ' + email, email);
    const ui = S.ui; S = defaultState(); S.ui = ui; S.ui.carryAsk = 1;
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { }
    render();
  },
  apply(str) {
    const d = safeJSON(str); if (!d || d.v !== 2) return;
    const ui = S.ui, upd = S.updated; S = d; S.ui = ui; S.updated = upd; S.cloudSynced = true;
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { }
    const ae = document.activeElement;
    if (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ($('#view').contains(ae) || $('#ov'))) { if (!App._waitR) { App._waitR = 1; ae.addEventListener('blur', () => { App._waitR = 0; setTimeout(render, 50); }, { once: true }); } }
    else render();
  },
  saved() { const d = new Date(); App.setSync(`Збережено о ${pad(d.getHours())}:${pad(d.getMinutes())}`, 'ok', App._user); },
  onRemote(d, initial) {
    const rs = safeJSON(d.state);
    if (!rs || rs.v !== 2) return;
    // Новий/очищений пристрій ще ніколи не синхронізувався: завжди беремо дані з хмари, а не перезаписуємо їх
    const fresh = initial && App._user && !S.cloudSynced;
    if (fresh || (rs.updated || 0) > (S.updated || 0)) {
      if (App._user) rs.cloudSynced = true;
      const ui = S.ui; S = rs; S.ui = { ...rs.ui, view: ui.view, bsub: ui.bsub };
      try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { }
      render();
    } else if ((rs.updated || 0) < (S.updated || 0)) window.Sync && window.Sync.push();
  },
  toast: m => toast(m),
};

/* ═══════════════ МОДАЛКИ / ТОСТ ═══════════════ */
// back — куди повертатись при закритті (×, Esc, клік повз), щоб вікна відкривались «одне в одному»
let modalBack = null;
function openModal(html, onOpen, back) {
  const prev = $('#ov'); prev && prev.remove();
  modalBack = back || null;
  const o = document.createElement('div');
  o.className = 'overlay'; o.id = 'ov';
  o.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
  o.addEventListener('mousedown', e => { if (e.target === o) closeModal(); });
  document.body.appendChild(o);
  const f = o.querySelector('[autofocus]'); if (f) setTimeout(() => { if (!o.contains(document.activeElement)) f.focus(); }, 50);
  onOpen && onOpen(o);
}
function closeModal() { const o = $('#ov'); o && o.remove(); const b = modalBack; modalBack = null; if (b) b(); }
function closeAllModals() { modalBack = null; const o = $('#ov'); o && o.remove(); }
let toastT;
function toast(msg, undoFn) {
  const old = $('#toast'); old && old.remove(); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast'; t.id = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>${undoFn ? '<button>Скасувати</button>' : ''}`;
  if (undoFn) t.querySelector('button').onclick = () => { undoFn(); t.remove(); };
  document.body.appendChild(t);
  toastT = setTimeout(() => t.remove(), undoFn ? 5000 : 3000);
}
function snapshot() { const s = JSON.stringify(S); return () => { const ui = S.ui; S = JSON.parse(s); S.ui = ui; commit(); }; }
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
const checked = id => !!(document.getElementById(id) || {}).checked;
const segVal = id => { const b = document.querySelector(`#${id} button.on`); return b ? b.dataset.v : null; };
function seg(id, opts, cur) { return `<div class="seg" id="${id}">${Object.entries(opts).map(([k, v]) => `<button type="button" data-v="${k}" class="${k === cur ? 'on' : ''}" onclick="segPick(this)">${v}</button>`).join('')}</div>`; }
window.segPick = b => { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); b.parentNode.dispatchEvent(new Event('change')); };
const opts = (list, cur) => list.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}" ${x[0] === cur ? 'selected' : ''}>${esc(x[1])}</option>` : `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('');

/* ═══════════════ ТЕМА ═══════════════ */
function applyTheme() {
  const t = S.ui.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : S.ui.theme;
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]'); m && m.setAttribute('content', '#3a0814');
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => S.ui.theme === 'auto' && applyTheme());

/* ═══════════════ ЗАДАЧІ: логіка ═══════════════ */
const catColor = c => TASK_CATS[c] || '#b79aa0';
const allCats = () => [...new Set([...Object.keys(TASK_CATS), ...S.tasks.map(t => t.cat)])];
const findTask = id => S.tasks.find(t => t.id === id);
const todayTasks = () => S.tasks.filter(t => t.today && !t.done);

function taskBadges(t, ctx) {
  const T = today(), b = [];
  if (t.deadline) {
    const d = daysBetween(T, t.deadline);
    if (d < 0) b.push(`<span class="chip bad">прострочено на ${days(-d)} 😬</span>`);
    else if (d === 0) b.push(`<span class="chip warn">дедлайн сьогодні</span>`);
    else b.push(`<span class="chip ${d <= 3 ? 'warn' : ''}">до ${fmtDate(t.deadline)}</span>`);
  }
  if (ctx === 'today' && t.today && t.today < T) {
    const d = daysBetween(t.today, T);
    b.push(`<span class="chip bad">${d === 1 ? 'з учора' : 'висить уже ' + days(d)}</span>`);
  }
  if (ctx !== 'today' && t.today && !t.done) b.push(`<span class="chip warn">☀ на сьогодні</span>`);
  if (ctx !== 'today' && t.priority && PRIOS[t.priority]) b.push(`<span class="chip ${PRIOS[t.priority][1]}">${PRIOS[t.priority][0]}</span>`);
  if (t.goalId) { const g = S.goals.find(g => g.id === t.goalId); g && b.push(`<span class="chip">🎯 ${esc(g.name)}</span>`); }
  if (ctx === 'today' && !t.inFolder) b.push(`<span class="chip">лише сьогодні</span>`);
  return b.join('');
}

window.T = {
  toggle(id) {
    const t = findTask(id); if (!t) return;
    const undo = snapshot();
    if (!t.done) {
      t.done = true; t.doneAt = today();
      if (!t.inFolder && !t.goalId) S.tasks = S.tasks.filter(x => x !== t);
      commit(); toast('Готово ✨ ' + t.text.slice(0, 40), undo);
    } else { t.done = false; t.doneAt = null; commit(); }
  },
  star(id) { const t = findTask(id); t.star = !t.star; commit(); },
  removeToday(id) {
    const t = findTask(id); const undo = snapshot();
    if (!t.inFolder && !t.goalId) S.tasks = S.tasks.filter(x => x !== t); else t.today = null;
    commit(); toast('Прибрала з задач дня', undo);
  },
  toggleToday(id) { const t = findTask(id); t.today = t.today ? null : today(); commit(); },
  del(id) { const t = findTask(id); const undo = snapshot(); S.tasks = S.tasks.filter(x => x !== t); commit(); toast('Задачу видалено', undo); },
  clearDeadline(id) { const t = findTask(id); const undo = snapshot(); t.deadline = null; commit(); toast('Прибрала з дедлайнів', undo); },
  gcal(id) {
    const t = findTask(id); const d = (t.deadline || today()).replace(/-/g, ''); const e = addDays(t.deadline || today(), 1).replace(/-/g, '');
    window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(t.text)}&dates=${d}/${e}&details=${encodeURIComponent('[' + t.cat + ']')}`, '_blank');
  },
  edit(id, ctx, preset = {}) {
    const t = id ? findTask(id) : { text: '', cat: preset.cat || 'Інше', priority: 'soon', deadline: preset.deadline || null, inFolder: ctx !== 'today', today: ctx === 'today' ? today() : null, goalId: preset.goalId || null };
    const cats = allCats();
    openModal(`<h3>${id ? 'Редагувати задачу' : (preset.deadline === '' ? 'Новий дедлайн' : 'Нова задача')}</h3>
      <div class="field"><label>Що треба зробити</label><textarea id="f-text" rows="2" autofocus>${esc(t.text)}</textarea></div>
      <div class="row2">
        <div class="field"><label>Категорія (папка)</label><select id="f-cat" onchange="if(this.value==='__new'){const n=prompt('Назва нової категорії');if(n){const o=new Option(n,n,true,true);this.add(o,0);}else this.value='Інше'}">${opts(cats, t.cat)}<option value="__new">+ Нова категорія…</option></select></div>
        <div class="field"><label>Дедлайн</label><input type="date" id="f-dl" value="${t.deadline || ''}"></div>
      </div>
      <div class="field"><label>Терміновість</label>${seg('f-prio', { urgent: 'Терміново', soon: 'Скоро', someday: 'Колись' }, t.priority)}</div>
      <div class="field"><label>Прив'язати до цілі</label><select id="f-goal"><option value="">— без цілі —</option>${S.goals.filter(g => !g.doneAt).map(g => `<option value="${g.id}" ${g.id === t.goalId ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></div>
      <div class="field"><label>Куди додати</label><div class="checks">
        <label><input type="checkbox" id="f-today" ${t.today ? 'checked' : ''}> ☀ На сьогодні</label>
        <label><input type="checkbox" id="f-folder" ${t.inFolder ? 'checked' : ''}> 📁 У папку (вкладка «Задачі»)</label></div></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="T.del('${id}');closeModal()">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="T.save('${id || ''}')">Зберегти</button></div>`, null, preset.back || null);
  },
  save(id) {
    const text = val('f-text'); if (!text) return toast('Напиши, що треба зробити');
    const inToday = checked('f-today'), inFolder = checked('f-folder');
    if (!inToday && !inFolder) return toast('Обери: на сьогодні, у папку або обидва');
    const data = { text, cat: val('f-cat') || 'Інше', deadline: val('f-dl') || null, priority: segVal('f-prio') || 'soon', goalId: val('f-goal') || null, inFolder };
    if (id) { const t = findTask(id); Object.assign(t, data); t.today = inToday ? (t.today || today()) : null; }
    else S.tasks.push({ id: uid(), ...data, today: inToday ? today() : null, done: false, doneAt: null, star: false, created: today() });
    closeModal(); commit();
  },
  pick() {
    const cats = allCats().filter(c => S.tasks.some(t => t.cat === c && t.inFolder && !t.done));
    const body = () => cats.map(c => {
      const list = S.tasks.filter(t => t.cat === c && t.inFolder && !t.done);
      const closed = S.ui.pick[c] !== false && S.ui.pick[c] !== undefined ? true : (S.ui.pick[c] === undefined ? true : false);
      const sel = list.filter(t => t.today).length;
      return `<div class="folder ${closed ? 'closed' : ''}"><button class="folder-h" onclick="T.pickFold(${jsq(c)})"><span class="dot" style="background:${catColor(c)}"></span>${esc(c)}<span class="cnt">${sel ? '☀ ' + sel + ' · ' : ''}${list.length}</span><span class="chev">▾</span></button>
        <div class="folder-b">${list.map(t => `<div class="trow" onclick="T.pickToggle('${t.id}')"><span class="check ${t.today ? 'on' : ''}"></span><div class="body"><div class="txt">${esc(t.text)}</div><div class="meta">${taskBadges(t, 'pick')}</div></div></div>`).join('')}</div></div>`;
    }).join('') || '<div class="empty">У папках поки немає невиконаних задач</div>';
    openModal(`<h3>📂 Обери задачі на сьогодні</h3>
      <div class="toolbar"><button class="btn ghost sm" onclick="T.pickAll(false)">Розгорнути все</button><button class="btn ghost sm" onclick="T.pickAll(true)">Згорнути все</button></div>
      <div id="pick-body">${body()}</div><div class="m-foot"><button class="btn" onclick="closeModal()">Готово ✓</button></div>`);
    T._pickBody = body;
  },
  _repick() { const el = $('#pick-body'); if (el) el.innerHTML = T._pickBody(); },
  pickFold(c) { const cur = S.ui.pick[c] === undefined ? true : S.ui.pick[c]; S.ui.pick[c] = !cur; persist(false); T._repick(); },
  pickAll(close) { allCats().forEach(c => S.ui.pick[c] = close); persist(false); T._repick(); },
  pickToggle(id) { const t = findTask(id); t.today = t.today ? null : today(); persist(); T._repick(); render(); },
  fold(c) { S.ui.fold[c] = !S.ui.fold[c]; persist(false); render(); },
  foldAll(close) { allCats().forEach(c => S.ui.fold[c] = close); persist(false); render(); },
  clearDone() {
    const n = S.tasks.filter(t => t.done).length; if (!n) return toast('Виконаних немає');
    if (!confirm(`Видалити ${n} виконаних задач назавжди?`)) return;
    const undo = snapshot(); S.tasks = S.tasks.filter(t => !t.done || t.goalId); commit(); toast('Прибрала виконані', undo);
  },
};

/* ═══════════════ НОТАТКИ ═══════════════ */
window.N = {
  add() { const el = $('#note-inp'); const v = el.value.trim(); if (!v) return; S.notes.unshift({ id: uid(), text: v, created: today() }); commit(); setTimeout(() => $('#note-inp') && $('#note-inp').focus(), 0); },
  edit(id) {
    const n = S.notes.find(x => x.id === id);
    openModal(`<h3>Нотатка</h3><div class="field"><textarea id="f-note" rows="4" autofocus>${esc(n.text)}</textarea></div>
      <div class="m-foot"><button class="btn danger" onclick="N.del('${id}');closeModal()">Видалити</button><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="N.save('${id}')">Зберегти</button></div>`);
  },
  save(id) { const n = S.notes.find(x => x.id === id); n.text = val('f-note') || n.text; closeModal(); commit(); },
  del(id) { const undo = snapshot(); const n = S.notes.find(x => x.id === id); if (n) toTrash('note', n); S.notes = S.notes.filter(x => x.id !== id); commit(); toast('Нотатку видалено (є в кошику Записника)', undo); },
};

/* ═══════════════ ЦИТАТИ ═══════════════ */
// Кожне відкриття — нова цитата; йдемо по перемішаному списку, поки не покажемо всі
function quotes() { return [...(window.QUOTES || []), ...S.quotesExtra]; }
function quoteOrder() {
  const n = quotes().length;
  let o = S.ui.qOrder;
  if (!Array.isArray(o) || o.length !== n || (S.ui.qPos || 0) >= n) {
    o = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    S.ui.qOrder = o; S.ui.qPos = 0;
  }
  return o;
}
function quoteOfDay() {
  const q = quotes(); if (!q.length) return null;
  const o = quoteOrder();
  return q[o[S.ui.qPos || 0]] || q[0];
}
function nextQuote() { quoteOrder(); S.ui.qPos = (S.ui.qPos || 0) + 1; quoteOrder(); try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { } }
window.Q = {
  next() { nextQuote(); render(); },
  add() {
    openModal(`<h3>Своя цитата</h3><div class="field"><label>Фраза (мовою оригіналу)</label><textarea id="q-q" rows="2" autofocus></textarea></div>
      <div class="row2"><div class="field"><label>Хто каже</label><input id="q-who"></div><div class="field"><label>Звідки</label><input id="q-src" placeholder="Arcane"></div></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Q.save()">Додати</button></div>`);
  },
  save() { const q = val('q-q'); if (!q) return; S.quotesExtra.push({ q, who: val('q-who'), src: val('q-src') }); S.ui.qOrder = null; quoteOrder(); S.ui.qPos = S.ui.qOrder.indexOf(quotes().length - 1); closeModal(); commit(); toast('Цитату додано'); },
};

/* ═══════════════ ЦІЛІ ═══════════════ */
const goalSteps = g => S.tasks.filter(t => t.goalId === g.id);
const goalPct = g => { const s = goalSteps(g); if (g.doneAt) return 100; return s.length ? Math.round(s.filter(t => t.done).length / s.length * 100) : 0; };
function ring(p, size = 64, color = 'var(--accent)') {
  const r = 26, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--raised)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/></svg><span class="pct">${p}%</span></div>`;
}
function goalTile(g, small) {
  const s = goalSteps(g), p = goalPct(g);
  return `<div class="gtile t-${g.tier}" onclick="G.open('${g.id}')">${S.pinned.includes(g.id) && !small ? '<span class="pin">📌</span>' : ''}${ring(p, small ? 56 : 64, TIERS[g.tier][1])}<div><div class="gname">${esc(g.emoji ? g.emoji + ' ' : '')}${esc(g.name)}</div><div class="gsub">${s.filter(t => t.done).length}/${s.length} кроків</div></div></div>`;
}
function pinnedGoals() {
  const act = S.goals.filter(g => !g.doneAt);
  let p = S.pinned.map(id => act.find(g => g.id === id)).filter(Boolean);
  return p.slice(0, 3);
}
window.G = {
  open(id) {
    const g = S.goals.find(x => x.id === id); if (!g) return;
    const steps = goalSteps(g).sort((a, b) => a.done - b.done);
    openModal(`<div class="card-h"><h3 style="margin:0">${esc(g.emoji || '')} ${esc(g.name)}</h3><span class="chip" style="background:${TIERS[g.tier][1]};color:#2a0a12">${TIERS[g.tier][0].replace(' цілі', '')}</span></div>
      ${g.desc ? `<p class="muted small" style="margin-bottom:10px">${esc(g.desc)}</p>` : ''}
      <div style="display:flex;justify-content:center;margin:6px 0 12px">${ring(goalPct(g), 84, TIERS[g.tier][1])}</div>
      <div class="add-inline"><input id="g-step" placeholder="Новий крок…" onkeydown="if(event.key==='Enter')G.addStep('${id}')"><button class="btn" onclick="G.addStep('${id}')">+</button></div>
      <div>${steps.map(t => `<div class="trow ${t.done ? 'done' : ''}"><span class="check ${t.done ? 'on' : ''}" onclick="G.stepToggle('${t.id}','${id}')"></span><div class="body"><div class="txt">${esc(t.text)}</div><div class="meta"><span class="chip"><span class="dot" style="background:${catColor(t.cat)}"></span>${esc(t.cat)}</span>${t.today && !t.done ? '<span class="chip warn">☀ сьогодні</span>' : ''}</div></div>
        <div class="acts"><button class="act" title="На сьогодні" onclick="T.toggleToday('${t.id}');G.open('${id}')">☀</button><button class="act" title="Відв'язати від цілі" onclick="G.unlink('${t.id}','${id}')">⛓</button><button class="act x" title="Видалити" onclick="T.del('${t.id}');G.open('${id}')">×</button></div></div>`).join('') || '<div class="empty">Кроків ще немає. Додай новий або обери з папок.</div>'}</div>
      <button class="btn ghost sm" style="margin-top:10px" onclick="G.link('${id}')">🔗 Обрати задачі з папок</button>
      <div class="m-foot">
        <button class="btn danger" onclick="G.del('${id}')">Видалити</button>
        <button class="btn ghost" onclick="G.edit('${id}')">✎ Змінити</button>
        <button class="btn ghost" onclick="G.pin('${id}')">${S.pinned.includes(id) ? '📌 Прибрати з «Сьогодні»' : '📌 На «Сьогодні»'}</button>
        ${g.doneAt ? `<button class="btn ghost" onclick="G.undone('${id}')">↺ Повернути в активні</button>` : `<button class="btn" onclick="G.done('${id}')">✓ Досягнуто!</button>`}
      </div>`);
  },
  addStep(id) { const v = val('g-step'); if (!v) return; S.tasks.push({ id: uid(), text: v, cat: 'Цілі', priority: 'someday', deadline: null, done: false, doneAt: null, inFolder: true, today: null, star: false, goalId: id, created: today() }); commit(); G.open(id); },
  stepToggle(tid, gid) { const t = findTask(tid); t.done = !t.done; t.doneAt = t.done ? today() : null; commit(); G.open(gid); },
  unlink(tid, gid) { findTask(tid).goalId = null; commit(); G.open(gid); },
  link(gid) {
    const list = S.tasks.filter(t => !t.done && t.goalId !== gid && t.inFolder);
    const cats = [...new Set(list.map(t => t.cat))];
    openModal(`<h3>🔗 Додати до цілі</h3><p class="muted small" style="margin-bottom:8px">Натисни на задачі, які належать до цієї цілі.</p>
      ${cats.map(c => `<div class="group-h"><span class="dot" style="background:${catColor(c)}"></span>${esc(c)}</div>${list.filter(t => t.cat === c).map(t => `<div class="trow" onclick="findTask('${t.id}').goalId='${gid}';persist();this.remove()"><span class="check"></span><div class="body"><div class="txt">${esc(t.text)}</div>${t.goalId ? '<div class="meta"><span class="chip">зараз в іншій цілі</span></div>' : ''}</div></div>`).join('')}`).join('') || '<div class="empty">Немає задач у папках</div>'}
      <div class="m-foot"><button class="btn" onclick="closeModal()">Готово</button></div>`, null, () => { render(); G.open(gid); });
  },
  edit(id) {
    const g = id ? S.goals.find(x => x.id === id) : { name: '', desc: '', tier: 'medium', emoji: '' };
    openModal(`<h3>${id ? 'Змінити ціль' : 'Нова ціль'}</h3>
      <div class="row2" style="grid-template-columns:70px 1fr"><div class="field"><label>Емодзі</label><input id="g-emoji" value="${esc(g.emoji || '')}" maxlength="4" placeholder="🎯"></div><div class="field"><label>Назва</label><input id="g-name" value="${esc(g.name)}" autofocus></div></div>
      <div class="field"><label>Опис (необов'язково)</label><input id="g-desc" value="${esc(g.desc || '')}"></div>
      <div class="field"><label>Рівень</label>${seg('g-tier', { global: '🔥 Глобальна', medium: '🌷 Середня', small: '💫 Маленька' }, g.tier)}</div>
      ${id ? '' : `<label class="checks"><label><input type="checkbox" id="g-pin" ${S.pinned.length < 3 ? 'checked' : ''}> 📌 Показувати на «Сьогодні»</label></label>`}
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="G.save('${id || ''}')">Зберегти</button></div>`, null, id ? () => G.open(id) : null);
  },
  save(id) {
    const name = val('g-name'); if (!name) return toast('Назви ціль');
    const d = { name, desc: val('g-desc'), emoji: val('g-emoji'), tier: segVal('g-tier') || 'medium' };
    if (id) Object.assign(S.goals.find(x => x.id === id), d);
    else { const g = { id: uid(), ...d, created: today(), doneAt: null }; S.goals.push(g); if (checked('g-pin')) S.pinned = [...S.pinned, g.id].slice(-3); id = g.id; }
    commit(); G.open(id);
  },
  pin(id) {
    if (S.pinned.includes(id)) S.pinned = S.pinned.filter(x => x !== id);
    else { if (S.pinned.length >= 3) { toast('На «Сьогодні» вже 3 цілі. Замінила найстарішу.'); S.pinned.shift(); } S.pinned.push(id); }
    commit(); G.open(id);
  },
  done(id) { const g = S.goals.find(x => x.id === id); g.doneAt = today(); S.pinned = S.pinned.filter(x => x !== id); closeAllModals(); commit(); toast('Ціль досягнуто! 🎉 Ти неймовірна'); },
  undone(id) { S.goals.find(x => x.id === id).doneAt = null; commit(); G.open(id); },
  del(id) {
    if (!confirm('Видалити ціль? Кроки залишаться в папках.')) return;
    const undo = snapshot();
    S.goals = S.goals.filter(x => x.id !== id); S.pinned = S.pinned.filter(x => x !== id);
    S.tasks.forEach(t => { if (t.goalId === id) t.goalId = null; });
    closeModal(); commit(); toast('Ціль видалено', undo);
  },
  choosePin() {
    const act = S.goals.filter(g => !g.doneAt && !S.pinned.includes(g.id));
    openModal(`<h3>Яку ціль показувати?</h3><div class="goal-grid">${act.map(g => `<div onclick="S.pinned.push('${g.id}');S.pinned=S.pinned.slice(-3);closeModal();commit()">${goalTile(g, true).replace(/onclick="[^"]*"/, '')}</div>`).join('')}</div>
      ${act.length ? '' : '<div class="empty">Усі активні цілі вже на «Сьогодні»</div>'}
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Закрити</button><button class="btn" onclick="G.edit()">+ Нова ціль</button></div>`);
  },
};

/* ═══════════════ БЮДЖЕТ: логіка ═══════════════ */
const balance = () => Object.values(B().accounts).reduce((a, b) => a + b, 0);
const reserved = () => B().envelopes.reduce((a, e) => a + Math.max(0, e.amount), 0);
const freeMoney = () => balance() - reserved();
const savedTotal = () => B().savings.reduce((a, s) => a + s.saved, 0);
const bMonthStart = () => B().monthStart || (monthKey(today()) + '-01');
const txIn = (from, to) => B().txs.filter(t => t.date >= from && t.date <= to);
const sumT = (list, type) => list.filter(t => t.type === type).reduce((a, t) => a + t.amount, 0);
const spentSince = from => sumT(txIn(from, '9999'), 'expense');
const spontanSince = from => txIn(from, '9999').filter(t => t.type === 'expense' && t.spend === 'spontan').reduce((a, t) => a + t.amount, 0);
const envById = id => B().envelopes.find(e => e.id === id);
const goalById = id => B().savings.find(s => s.id === id);

function nextPayday() {
  const b = B(), T = today();
  let mk = monthKey(T);
  const dateFor = m => `${m}-${pad(Math.min(b.payday, lastDay(m)))}`;
  let d = dateFor(mk);
  if (d < T || (b.monthStart && daysBetween(b.monthStart, d) < 15)) d = dateFor(addMonths(mk, 1));
  return d;
}

// Генерація постійних платежів на поточний і 2 наступні місяці
function ensureRecurring() {
  const b = B(), mk0 = monthKey(today());
  let changed = false;
  for (let i = 0; i < 3; i++) {
    const mk = addMonths(mk0, i);
    b.recurring.forEach(r => {
      if (r.from && mk < r.from) return;
      if (b.payments.some(p => p.recurringId === r.id && monthKey(p.date) === mk)) return;
      const date = `${mk}-${pad(Math.min(r.day, lastDay(mk)))}`;
      if (mk === r.from && date < today()) return; // минулі дати першого місяця не створюємо
      b.payments.push({ id: uid(), name: r.name, amount: r.amount, date: `${mk}-${pad(Math.min(r.day, lastDay(mk)))}`, cat: r.cat, envId: r.envId, status: 'planned', recurringId: r.id, approx: r.approx });
      changed = true;
    });
  }
  return changed;
}
// Розподіл грошей конверта між неоплаченими платежами (за датою)
function coverage() {
  const map = {};
  const b = B();
  b.envelopes.forEach(e => {
    let left = Math.max(0, e.amount);
    b.payments.filter(p => p.envId === e.id && p.status === 'planned').sort((a, c) => a.date.localeCompare(c.date)).forEach(p => {
      const c = Math.min(left, p.amount); map[p.id] = c; left -= c;
    });
  });
  return map;
}
function payStatus(p, cov) {
  if (p.status === 'paid') return ['Оплачено ✓', 'ok'];
  const c = cov[p.id] || 0;
  if (c >= p.amount) return ['Відкладено', 'ok'];
  if (c > 0) return [`Збираю ${Math.round(c / p.amount * 100)}%`, 'warn'];
  return ['Не відкладено', 'bad'];
}
const visiblePayments = () => B().payments.filter(p => p.status !== 'skipped');

// Застосування транзакції до рахунків (sign=+1 застосувати, -1 відкотити)
function applyTx(t, sign) {
  const b = B(), a = t.amount * sign;
  const acc = k => { if (k && b.accounts[k] !== undefined) return k; return 'mono'; };
  switch (t.type) {
    case 'income': b.accounts[acc(t.account)] += a; break;
    case 'expense': b.accounts[acc(t.account)] -= a;
      if (t.envId) { const e = envById(t.envId); if (e) { if (sign > 0) { t.envTaken = Math.min(Math.max(0, e.amount), t.amount); e.amount -= t.envTaken; } else e.amount += (t.envTaken || 0); } }
      break;
    case 'save': b.accounts[acc(t.account)] -= a; { const g = goalById(t.goalId); g && (g.saved += a); } break;
    case 'unsave': b.accounts[acc(t.account)] += a; { const g = goalById(t.goalId); g && (g.saved -= a); } break;
    case 'repay': b.accounts[acc(t.account)] -= a; { const g = goalById(t.goalId); g && (g.saved += a); const d = b.debts.find(x => x.id === t.debtId); d && (d.repaid += a); } break;
    case 'transfer': b.accounts[acc(t.account)] -= a; b.accounts[acc(t.to)] += a; break;
  }
}
function addTx(t) { t.id = t.id || uid(); applyTx(t, 1); B().txs.push(t); return t; }
function removeTx(id) { const b = B(); const t = b.txs.find(x => x.id === id); if (!t) return; if (!t.legacy) applyTx(t, -1); b.txs = b.txs.filter(x => x !== t); b.payments.forEach(p => { if (p.txId === id) { p.status = 'planned'; p.txId = null; } }); }

const accSeg = (id, cur) => seg(id, Object.fromEntries(Object.entries(ACCS).map(([k, v]) => [k, v])), cur || 'mono');
const envSelect = (cur, label = '— не з конверта —') => `<select id="f-env"><option value="">${label}</option>${B().envelopes.map(e => `<option value="${e.id}" ${e.id === cur ? 'selected' : ''}>${esc(e.name)} · ${money(e.amount)}</option>`).join('')}</select>`;
const savSelect = cur => `<select id="f-goal">${B().savings.map(s => `<option value="${s.id}" ${s.id === cur ? 'selected' : ''}>${esc(s.name)} · ${money(s.saved)}</option>`).join('')}</select>`;

window.Bd = {
  sub(s) { S.ui.bsub = s; persist(false); render(); },
  sec(k) { S.ui.sec[k] = !S.ui.sec[k]; persist(false); render(); },
  // ── транзакції ──
  tx(type, id, preset = {}) {
    const b = B(); const t = id ? b.txs.find(x => x.id === id) : { type, amount: '', account: 'mono', cat: type === 'income' ? 'Зарплата' : '', sub: '', desc: '', spend: 'must', urgency: URGENCY[0], date: preset.date || today(), envId: '', goalId: b.savings[0] && b.savings[0].id, ...preset };
    type = t.type;
    const title = { income: 'Надходження', expense: 'Витрата', save: 'Відкладаю в заощадження', unsave: 'Беру із заощаджень' }[type];
    let f = `<h3>${id ? '✎ ' : '+ '}${title}</h3>
      <div class="row2"><div class="field"><label>Сума, ₴</label><input id="f-amt" inputmode="decimal" value="${t.amount || ''}" autofocus></div><div class="field"><label>Дата</label><input type="date" id="f-date" value="${t.date}"></div></div>`;
    if (type === 'income') f += `<div class="field"><label>Звідки</label><select id="f-cat">${opts(INC_CATS, t.cat)}</select></div>
      <div class="field"><label>Куди прийшло</label>${accSeg('f-acc', t.account)}</div>
      ${id ? '' : `<label class="checks" id="f-ms-wrap"><label><input type="checkbox" id="f-ms" checked> 🗓 Це зарплата: почати новий бюджетний місяць</label></label>`}`;
    if (type === 'expense') {
      const cats = Object.keys(EXP_CATS);
      f += `<div class="field"><label>Категорія</label><select id="f-cat" onchange="Bd._subs();Bd._partsRefresh()"><option value="">— обери —</option>${opts(cats, t.cat)}</select></div>
        <div class="field" id="f-subw"></div>
        <div class="field" id="f-spendw"><label>Тип</label>${seg('f-spend', { must: SPEND.must[0], want: SPEND.want[0], spontan: SPEND.spontan[0] }, t.spend)}</div>
        ${id ? '' : `<div class="field"><div id="f-parts"></div><button type="button" class="btn ghost sm" id="f-splitbtn" onclick="Bd._addPart()">✂ Розбити чек на частини</button><p class="muted tiny" style="margin-top:4px">Напр. в АТБ: 400 основне, 150 смаколики, 200 алкоголь. Кожна частина рахується окремо.</p></div>`}
        <div class="field"><label>Чим платила</label>${accSeg('f-acc', t.account)}</div>
        <div class="field"><label>Взяти з конверта</label>${envSelect(t.envId)}</div>
        <div class="field"><label>Терміновість</label><select id="f-urg">${opts(URGENCY, t.urgency)}</select></div>`;
    }
    if (type === 'save' || type === 'unsave') f += `<div class="field"><label>${type === 'save' ? 'На що відкладаю' : 'З якої цілі беру'}</label>${savSelect(t.goalId)}</div>
      <div class="field"><label>${type === 'save' ? 'З якого рахунку' : 'На який рахунок'}</label>${accSeg('f-acc', t.account)}</div>
      ${type === 'unsave' && !id ? `<label class="checks"><label><input type="checkbox" id="f-debt" checked> 🔁 Записати як борг, який я поверну</label></label>` : ''}`;
    f += `<div class="field"><label>Опис (необов'язково)</label><input id="f-desc" value="${esc(t.desc || '')}"></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Bd.delTx('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveTx('${type}','${id || ''}')">Зберегти</button></div>`;
    openModal(f, () => { if (type === 'expense') Bd._subs(t.sub); if (type === 'income') { const c = $('#f-cat'), w = $('#f-ms-wrap'); if (c && w) { const upd = () => w.classList.toggle('hidden', c.value !== 'Зарплата'); c.onchange = upd; upd(); } } });
  },
  _subs(cur) {
    const w = $('#f-subw'); if (!w) return; const list = EXP_CATS[val('f-cat')] || [];
    w.innerHTML = list.length ? `<label>Що саме</label>${seg('f-sub', Object.fromEntries([...list.map(x => [x, x]), ['', 'Інше']]), list.includes(cur) ? cur : (cur === '' ? '' : list[0]))}` : '';
    w.classList.toggle('hidden', !list.length || !!document.querySelector('#f-parts .part'));
  },
  _partSubs() { const list = EXP_CATS[val('f-cat')] || []; return list.length ? list : ['Основне']; },
  _addPart() {
    const box = $('#f-parts'); const d = document.createElement('div'); d.className = 'part';
    d.innerHTML = `<select class="p-sub">${opts(Bd._partSubs())}</select><input class="p-amt" inputmode="decimal" placeholder="₴" oninput="Bd._partsSum()"><select class="p-sp">${opts([['must', '✅'], ['want', '💖'], ['spontan', '⚡']], 'must')}</select><button type="button" class="act x" onclick="this.parentNode.remove();Bd._partsSum()">×</button>`;
    box.appendChild(d); if (box.children.length === 1) Bd._addPart();
    $('#f-subw').classList.add('hidden'); $('#f-spendw').classList.add('hidden'); $('#f-splitbtn').textContent = '+ Ще частина'; Bd._partsSum();
  },
  _partsRefresh() { document.querySelectorAll('#f-parts .p-sub').forEach(s => { const v = s.value; s.innerHTML = opts(Bd._partSubs(), v); }); },
  _partsSum() {
    const rows = document.querySelectorAll('#f-parts .part'); const amt = $('#f-amt');
    if (!rows.length) { amt.disabled = false; $('#f-subw') && Bd._subs(); $('#f-spendw').classList.remove('hidden'); return; }
    let s = 0; rows.forEach(r => s += num(r.querySelector('.p-amt').value)); amt.value = s || ''; amt.disabled = true;
  },
  saveTx(type, id) {
    const b = B();
    const amount = num(val('f-amt')); if (amount <= 0) return toast('Вкажи суму');
    const t = { id: id || uid(), type, amount, date: val('f-date') || today(), account: segVal('f-acc') || 'mono', desc: val('f-desc') };
    if (type === 'income') t.cat = val('f-cat');
    if (type === 'expense') { t.cat = val('f-cat'); t.sub = segVal('f-sub') || ''; t.spend = segVal('f-spend') || 'must'; t.envId = val('f-env') || null; t.urgency = val('f-urg'); t.unsorted = !t.cat; }
    if (type === 'save' || type === 'unsave') t.goalId = val('f-goal');
    const flags = { ms: checked('f-ms'), debt: checked('f-debt') };
    // розбитий чек → кілька записів
    let list = [t];
    const rows = [...document.querySelectorAll('#f-parts .part')].map(r => ({ sub: r.querySelector('.p-sub').value, amount: num(r.querySelector('.p-amt').value), spend: r.querySelector('.p-sp').value })).filter(r => r.amount > 0);
    if (type === 'expense' && rows.length) { const rid = uid(); list = rows.map(r => ({ ...t, id: uid(), receipt: rid, sub: r.sub, amount: r.amount, spend: r.spend })); }
    const spNew = list.filter(x => x.type === 'expense' && x.spend === 'spontan').reduce((s, x) => s + x.amount, 0);
    if (spNew) {
      const old = id ? (b.txs.find(x => x.id === id) || {}) : {};
      const was = spontanSince(bMonthStart()) - (old.spend === 'spontan' && old.date >= bMonthStart() ? old.amount : 0);
      if (was + spNew > b.limits.spontan) return Bd.warn(was, spNew, () => Bd._commitTx(list, id, flags));
    }
    Bd._commitTx(list, id, flags);
  },
  _commitTx(list, id, flags) {
    if (!Array.isArray(list)) list = [list];
    const b = B(), t = list[0], type = t.type, amount = list.reduce((s, x) => s + x.amount, 0);
    const undo = snapshot();
    if (id) { const old = b.txs.find(x => x.id === id); if (old && !old.legacy) applyTx(old, -1); b.txs = b.txs.filter(x => x.id !== id); }
    list.forEach(addTx);
    let msg = list.length > 1 ? `Збережено: чек розбито на ${list.length} ${plural(list.length, 'частину', 'частини', 'частин')}` : 'Збережено';
    if (type === 'income' && !id && t.cat === 'Зарплата' && flags.ms) { Bd.startMonth(t.date); msg = 'Новий бюджетний місяць почався 🌙'; }
    if (type === 'unsave' && !id && flags.debt) { const g = goalById(t.goalId); b.debts.push({ id: uid(), goalId: t.goalId, name: 'Повернути в «' + (g ? g.name : '') + '»', amount, repaid: 0, date: t.date, reason: t.desc }); }
    closeModal(); commit();
    if (type === 'expense' && list.some(x => x.spend === 'spontan')) { const s = spontanSince(bMonthStart()), l = b.limits.spontan; if (s >= l * .8 && s <= l) msg = `Спонтанне: ${money(s)} з ${money(l)} — вже близько до ліміту 👀`; }
    toast(msg, undo);
    if (msg.startsWith('Новий')) setTimeout(() => Bd.distribute(), 400);
  },
  warn(was, amount, go) {
    const l = B().limits.spontan;
    Bd._go = go;
    openModal(`<div class="warn-pop"><div class="e">🤔</div><h3>А чи справді це треба?</h3>
      <p>Цього місяця на спонтанне вже пішло <b>${money(was)}</b> з ліміту <b>${money(l)}</b>.<br>З цією покупкою буде <b class="bad">${money(was + amount)}</b>.</p>
      <div class="m-foot" style="justify-content:center"><button class="btn ghost" onclick="closeModal()">Ні, не треба 💪</button><button class="btn" onclick="Bd._go()">Так, треба</button></div></div>`);
  },
  delTx(id) { const undo = snapshot(); removeTx(id); closeModal(); commit(); toast('Запис видалено', undo); },
  quick() {
    openModal(`<h3>⚡ Швидка витрата</h3>
      <div class="field"><label>Сума, ₴</label><input id="f-amt" inputmode="decimal" autofocus></div>
      <div class="field">${seg('f-spend', { must: SPEND.must[0], want: SPEND.want[0], spontan: SPEND.spontan[0] }, 'must')}</div>
      <div class="field">${accSeg('f-acc', 'mono')}</div>
      <div class="field"><input id="f-desc" placeholder="Що купила (можна пізніше)"></div>
      <input type="hidden" id="f-date" value="${today()}">
      <p class="muted tiny">Категорію допишеш увечері: запис буде позначено «не розібрано».</p>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveTx('expense','')">Зберегти</button></div>`);
  },
  startMonth(date) {
    const b = B(); b.monthStart = date;
    b.envelopes.forEach(e => e.carry = Math.max(0, e.amount));
  },
  // ── конверти ──
  distribute() {
    const b = B(), cov = coverage();
    const until = addMonths(monthKey(nextPayday()), 0) + '-31';
    const need = {};
    visiblePayments().filter(p => p.status === 'planned' && p.envId && p.date <= until).forEach(p => need[p.envId] = (need[p.envId] || 0) + p.amount);
    openModal(`<h3>💌 Розкласти по конвертах</h3>
      <p class="muted small">Впиши, <b>скільки всього має лежати</b> в кожному конверті (не скільки додати). Під назвою підказка: скільки треба на оплати до наступної зарплати.</p>
      ${b.envelopes.map(e => { const n = need[e.id] || 0; return `<div class="env">${folderImg(envPrint(e), 30)}<div class="n">${esc(e.name)}${n ? `<div class="tiny muted">на оплати треба ~${money(n)}</div>` : ''}</div><input style="width:120px" inputmode="decimal" data-env="${e.id}" data-need="${n}" value="${Math.round(e.amount) || ''}" placeholder="0" oninput="Bd._dsum()"></div>`; }).join('')}
      <div class="kv"><span>Усього в конвертах</span><b id="d-sum"></b></div>
      <div class="kv"><span>Вільних лишиться</span><b id="d-free"></b></div>
      <div class="m-foot"><button class="btn ghost sm" onclick="document.querySelectorAll('[data-env]').forEach(i=>{const n=+i.dataset.need;if(n>num(i.value))i.value=n});Bd._dsum()">Заповнити за підказками</button><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveDistribute()">Розкласти</button></div>`);
  },
  _dsum() { let s = 0; document.querySelectorAll('[data-env]').forEach(i => s += num(i.value)); const f = balance() - s; $('#d-sum').textContent = money(s); $('#d-free').textContent = money(f); $('#d-free').className = f < 0 ? 'bad' : 'ok'; },
  saveDistribute() { const undo = snapshot(); document.querySelectorAll('[data-env]').forEach(i => { const e = envById(i.dataset.env); e.amount = Math.max(0, num(i.value)); }); closeModal(); commit(); toast('Конверти оновлено 💌', undo); },
  env(id) {
    const e = id ? envById(id) : { name: '', amount: 0 };
    openModal(`<h3>${id ? 'Конверт' : 'Новий конверт'}</h3>
      <div class="field"><label>Назва</label><input id="e-name" value="${esc(e.name)}" autofocus></div>
      <div class="field"><label>Скільки всього лежить у конверті, ₴</label><input id="e-delta" inputmode="decimal" value="${Math.round(e.amount) || ''}" placeholder="0"></div>
      <p class="muted tiny">Ці гроші «зайняті»: вони лишаються на твоїх рахунках, але не рахуються у «Вільно».</p>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Bd.delEnv('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveEnv('${id || ''}')">Зберегти</button></div>`);
  },
  saveEnv(id) {
    const name = val('e-name'); if (!name) return toast('Назви конверт');
    const d = num(val('e-delta'));
    if (id) { const e = envById(id); e.name = name; e.amount = Math.max(0, d); }
    else B().envelopes.push({ id: uid(), name, amount: Math.max(0, d), carry: 0 });
    closeModal(); commit();
  },
  delEnv(id) { if (!confirm('Видалити конверт? Гроші з нього стануть вільними.')) return; const b = B(); b.envelopes = b.envelopes.filter(e => e.id !== id); b.recurring.forEach(r => r.envId === id && (r.envId = null)); b.payments.forEach(p => p.envId === id && (p.envId = null)); closeModal(); commit(); },
  // ── рахунки ──
  acc(k) {
    openModal(`<h3>${accIcon(k, 26)} ${ACCS[k]}</h3><p class="muted small" style="margin-bottom:10px">Якщо сума в додатку не збігається з реальною, просто впиши, скільки там зараз.</p>
      <div class="field"><label>Зараз на рахунку, ₴</label><input id="a-v" inputmode="decimal" value="${Math.round(B().accounts[k] * 100) / 100}" autofocus></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="B().accounts['${k}']=num(val('a-v'));closeModal();commit()">Зберегти</button></div>`);
  },
  transfer(preset = {}) {
    openModal(`<h3>↔ Переказ між рахунками</h3>
      <div class="field"><label>Звідки</label>${accSeg('t-from', preset.from || 'mono')}</div>
      <div class="field"><label>Куди</label>${accSeg('t-to', preset.to || 'cash')}</div>
      <div class="field"><label>Сума, ₴</label><input id="t-amt" inputmode="decimal" autofocus></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.doTransfer()">Перевести</button></div>`);
  },
  doTransfer() {
    const from = segVal('t-from'), to = segVal('t-to'), a = num(val('t-amt'));
    if (!a || from === to) return toast('Обери різні рахунки й суму');
    const undo = snapshot(); addTx({ type: 'transfer', amount: a, account: from, to, date: today(), desc: `${ACCS[from]} → ${ACCS[to]}` }); closeModal(); commit(); toast(`↔ ${money(a)}: ${ACCS[from]} → ${ACCS[to]}`, undo);
  },
  ride() {
    openModal(`<h3>🚌 Поїздка</h3><div class="field"><label>Скільки списати з проїзного, ₴</label><input id="r-amt" inputmode="decimal" value="${S.ui.ride || ''}" autofocus></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveRide()">Списати</button></div>`);
  },
  saveRide() { const a = num(val('r-amt')); if (!a) return; S.ui.ride = a; const undo = snapshot(); addTx({ type: 'expense', amount: a, account: 'transit', cat: 'Проїзд', spend: 'must', date: today(), desc: 'Поїздка' }); closeModal(); commit(); toast(`🚌 −${money(a)} з проїзного`, undo); },
  // ── оплати ──
  pay(id, preset = {}) {
    const p = id ? B().payments.find(x => x.id === id) : { name: '', amount: '', date: preset.date || today(), cat: 'Інше', envId: '' };
    openModal(`<h3>${id ? 'Оплата' : 'Нова оплата'}</h3>
      <div class="field"><label>Назва</label><input id="p-name" value="${esc(p.name)}" autofocus placeholder="напр. Подарунок Каті"></div>
      <div class="row2"><div class="field"><label>Сума${p.approx ? ' (орієнтовно)' : ''}, ₴</label><input id="p-amt" inputmode="decimal" value="${p.amount}"></div><div class="field"><label>Дата</label><input type="date" id="p-date" value="${p.date}"></div></div>
      <div class="row2"><div class="field"><label>Категорія витрати</label><select id="p-cat">${opts(Object.keys(EXP_CATS), p.cat)}</select></div><div class="field"><label>З якого конверта</label>${envSelect(p.envId, '— без конверта —')}</div></div>
      ${!id ? `<label class="checks"><label><input type="checkbox" id="p-rec"> 🔁 Повторювати щомісяця</label></label>` : (p.recurringId ? '<p class="muted tiny">Це постійний платіж: зміни стосуються лише цього місяця. Змінити назавжди можна в ⚙ → Постійні платежі.</p>' : '')}
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Bd.delPay('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.savePay('${id || ''}')">Зберегти</button></div>`);
  },
  savePay(id) {
    const b = B(); const name = val('p-name'), amount = num(val('p-amt')), date = val('p-date');
    if (!name || !date) return toast('Заповни назву й дату');
    const d = { name, amount, date, cat: val('p-cat'), envId: val('f-env') || null };
    if (id) Object.assign(b.payments.find(x => x.id === id), d, { approx: false });
    else if (checked('p-rec')) { b.recurring.push({ id: uid(), name, amount, day: parseD(date).getDate(), cat: d.cat, envId: d.envId, approx: false, from: monthKey(date) }); ensureRecurring(); }
    else b.payments.push({ id: uid(), ...d, status: 'planned' });
    closeModal(); commit();
  },
  delPay(id) {
    const b = B(); const p = b.payments.find(x => x.id === id); const undo = snapshot();
    if (p.txId) removeTx(p.txId);
    if (p.recurringId) p.status = 'skipped'; else b.payments = b.payments.filter(x => x !== p);
    closeModal(); commit(); toast('Оплату прибрано', undo);
  },
  markPaid(id) {
    const p = B().payments.find(x => x.id === id);
    openModal(`<h3>✓ Оплатила «${esc(p.name)}»</h3>
      <div class="row2"><div class="field"><label>Скільки фактично, ₴</label><input id="f-amt" inputmode="decimal" value="${p.amount}" autofocus></div><div class="field"><label>Дата</label><input type="date" id="f-date" value="${today()}"></div></div>
      <div class="field"><label>Чим платила</label>${accSeg('f-acc', 'mono')}</div>
      <div class="field"><label>З конверта</label>${envSelect(p.envId)}</div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.savePaid('${id}')">Оплачено</button></div>`);
  },
  savePaid(id) {
    const p = B().payments.find(x => x.id === id); const undo = snapshot();
    const amount = num(val('f-amt')) || p.amount;
    const t = addTx({ type: 'expense', amount, account: segVal('f-acc'), cat: p.cat, desc: p.name, spend: 'must', envId: val('f-env') || null, date: val('f-date') || today(), urgency: URGENCY[0] });
    p.status = 'paid'; p.txId = t.id; p.paidAmount = amount;
    const e = t.envId && envById(t.envId);
    closeModal(); commit();
    toast(e && e.amount > 0 ? `Оплачено ✓ У конверті «${e.name}» лишилось ${money(e.amount)}: переходить далі` : 'Оплачено ✓', undo);
  },
  unpay(id) { const p = B().payments.find(x => x.id === id); const undo = snapshot(); if (p.txId) removeTx(p.txId); p.status = 'planned'; commit(); toast('Позначку «оплачено» знято', undo); },
  // ── заощадження ──
  sav(id) {
    const s = id ? goalById(id) : { name: '', target: '', saved: 0 };
    openModal(`<h3>${id ? 'Ціль накопичення' : 'Нова ціль накопичення'}</h3>
      <div class="field"><label>Назва</label><input id="s-name" value="${esc(s.name)}" autofocus placeholder="Тату, зуби, подушка…"></div>
      <div class="row2"><div class="field"><label>Скільки треба, ₴</label><input id="s-target" inputmode="decimal" value="${s.target}"></div><div class="field"><label>Вже є, ₴</label><input id="s-saved" inputmode="decimal" value="${s.saved}"></div></div>
      <p class="muted tiny">«Вже є» міняй вручну, лише якщо гроші вже десь лежать. Нові внески краще робити кнопкою «+ Відкласти».</p>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Bd.delSav('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveSav('${id || ''}')">Зберегти</button></div>`);
  },
  saveSav(id) { const name = val('s-name'); if (!name) return; const d = { name, target: num(val('s-target')), saved: num(val('s-saved')) }; if (id) Object.assign(goalById(id), d); else B().savings.push({ id: uid(), ...d }); closeModal(); commit(); },
  delSav(id) { if (!confirm('Видалити ціль накопичення?')) return; const b = B(); b.savings = b.savings.filter(s => s.id !== id); closeModal(); commit(); },
  calc(id) {
    const s = goalById(id), a = num(document.getElementById('c-' + id).value), per = document.getElementById('cp-' + id).value;
    const out = document.getElementById('co-' + id); S.ui['calc_' + id] = [a, per]; persist(false);
    const left = Math.max(0, s.target - s.saved);
    if (!left) { out.textContent = 'Ціль уже закрита 🎉'; return; }
    if (!a) { out.textContent = ''; return; }
    const n = Math.ceil(left / a); const step = { day: 1, week: 7, month: 30 }[per];
    const end = addDays(today(), n * step);
    const unit = { day: ['день', 'дні', 'днів'], week: ['тиждень', 'тижні', 'тижнів'], month: ['місяць', 'місяці', 'місяців'] }[per];
    out.innerHTML = `→ закриєш за <b>${n} ${plural(n, ...unit)}</b> (≈ ${fmtDate(end)}${end.slice(0, 4) !== today().slice(0, 4) ? ' ' + end.slice(0, 4) : ''})`;
  },
  repay(debtId) {
    const d = B().debts.find(x => x.id === debtId);
    openModal(`<h3>🔁 ${esc(d.name)}</h3><p class="muted small">Лишилось повернути ${money(d.amount - d.repaid)}</p>
      <div class="field"><label>Сума, ₴</label><input id="f-amt" inputmode="decimal" value="${d.amount - d.repaid}" autofocus></div>
      <div class="field"><label>З якого рахунку</label>${accSeg('f-acc', 'mono')}</div>
      <div class="m-foot"><button class="btn danger" onclick="B().debts=B().debts.filter(x=>x.id!=='${debtId}');closeModal();commit()">Списати борг</button><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Bd.saveRepay('${debtId}')">Повернути</button></div>`);
  },
  saveRepay(debtId) {
    const d = B().debts.find(x => x.id === debtId); const a = num(val('f-amt')); if (!a) return;
    const undo = snapshot(); addTx({ type: 'repay', amount: a, account: segVal('f-acc'), goalId: d.goalId, debtId, date: today(), desc: d.name });
    if (d.repaid >= d.amount - 0.5) B().debts = B().debts.filter(x => x !== d);
    closeModal(); commit(); toast('Повернула в заощадження 💚', undo);
  },
  // ── календар ──
  calNav(n) { S.ui.calM = n === 0 ? monthKey(today()) : addMonths(S.ui.calM || monthKey(today()), n); S.ui.calSel = null; persist(false); render(); },
  calSel(d) { S.ui.calSel = d; persist(false); render(); },
  monNav(n) { S.ui.monM = n === 0 ? monthKey(today()) : addMonths(S.ui.monM || monthKey(today()), n); persist(false); render(); },
};

/* ═══════════════ НАЛАШТУВАННЯ ═══════════════ */
window.Set_ = {
  open() {
    const b = B(), u = App._user;
    openModal(`<h3>⚙ Налаштування</h3>
      <div class="field"><label>Тема</label>${seg('s-theme', { auto: '🌗 Як на пристрої', light: '☀ Денна', dark: '🌙 Нічна' }, S.ui.theme)}</div>
      <div class="card" style="box-shadow:none"><div class="card-h"><h3>Акаунт і синхронізація</h3></div>
        ${u ? `<p class="small">Увійшла як <b>${esc(u.email)}</b></p><button class="btn ghost sm" style="margin-top:8px" onclick="Sync.signOut()">Вийти</button>` : `<p class="small muted">Увійди через Google, щоб дані були захищені й однакові на всіх пристроях.</p><button class="btn sm" style="margin-top:8px" onclick="Sync.signIn()">Увійти через Google</button>`}</div>
      <div class="card"><div class="card-h"><h3>Бюджет</h3></div>
        <div class="row2"><div class="field"><label>Ліміт на спонтанне / міс, ₴</label><input id="s-lim" inputmode="decimal" value="${b.limits.spontan}"></div><div class="field"><label>Зарплата зазвичай приходить</label><input id="s-pay" inputmode="numeric" value="${b.payday}"></div></div>
        <button class="btn sm" onclick="W.open()">💸 Майстер налаштування</button> <button class="btn ghost sm" onclick="Set_.wipe()">🧹 Обнулити бюджет</button> <button class="btn ghost sm" onclick="Set_.recurring()">🔁 Постійні платежі (${b.recurring.length})</button>
        <button class="btn ghost sm" onclick="closeModal();Bd.env()">+ Новий конверт</button></div>
      ${backups().some(b => b.acct) ? `<div class="card"><div class="card-h"><h3>📦 Дані з інших акаунтів</h3></div><p class="muted tiny" style="margin-bottom:6px">Коли ти входиш в інший Google-акаунт, дані попереднього зберігаються тут. Їх можна перенести в поточний.</p>
        ${backups().map((b, i) => b.acct ? `<div class="pay"><div class="body"><div class="small"><b>${esc(b.acct)}</b></div><div class="tiny muted">задач ${((safeJSON(b.data) || {}).tasks || []).length} · ${new Date(b.t).getDate()} ${MONTHS_G[new Date(b.t).getMonth()]}</div></div><button class="btn sm" onclick="Set_.carry(${i})">Перенести сюди…</button></div>` : '').reverse().join('')}</div>` : ''}
      <div class="card"><div class="card-h"><h3>Автоматичні копії на цьому пристрої</h3></div><p class="muted tiny" style="margin-bottom:6px">Робляться самі щодня і перед кожною синхронізацією, яка щось замінює.</p>
        ${backups().slice().reverse().map((b, i, arr) => { const d = safeJSON(b.data) || {}; const dt = new Date(b.t); return `<div class="pay"><div class="body"><div class="small">${dt.getDate()} ${MONTHS_G[dt.getMonth()]}, ${pad(dt.getHours())}:${pad(dt.getMinutes())}</div><div class="tiny muted">${esc(b.reason)} · задач ${(d.tasks || []).length} · записів бюджету ${((d.budget || {}).txs || []).length} · запасів ${((d.stock || {}).items || []).length}</div></div><button class="btn ghost sm" onclick="Set_.restoreBk(${arr.length - 1 - i})">Відновити</button></div>`; }).join('') || '<div class="empty">Ще немає</div>'}</div>
      <div class="card"><div class="card-h"><h3>Резервна копія</h3></div><p class="muted tiny" style="margin-bottom:8px">Файл з усіма твоїми даними, про всяк випадок.</p>
        <button class="btn ghost sm" onclick="Set_.export()">⬇ Завантажити</button> <label class="btn ghost sm">⬆ Відновити<input type="file" accept=".json" class="hidden" onchange="Set_.import(this.files[0])"></label></div>
      <p class="muted tiny" style="margin-top:12px">Версія додатку: ${APP_VERSION} · зайнято місця в хмарі: ${Math.max(1, Math.round(JSON.stringify(S).length / 10485.76))}%</p><div class="m-foot"><button class="btn" onclick="Set_.save()">Готово</button></div>`);
  },
  save() { S.ui.theme = segVal('s-theme') || 'auto'; const b = B(); b.limits.spontan = num(val('s-lim')) || 2000; b.payday = Math.min(31, Math.max(1, parseInt(val('s-pay')) || 27)); applyTheme(); closeAllModals(); commit(); },
  wipe() {
    const row = (k, t, d, on = true) => `<label class="wipe-row"><input type="checkbox" id="w-${k}" ${on ? 'checked' : ''}><span><b>${t}</b><div class="tiny muted">${d}</div></span></label>`;
    openModal(`<h3>🧹 Обнулити бюджет</h3><p class="small muted" style="margin-bottom:10px">Відміть, що обнулити. Перед цим додаток сам зробить копію (⚙ → Автоматичні копії), тож усе можна повернути.</p>
      ${row('acc', 'Рахунки', 'Готівка, Monobank, Приват, проїзний: 0')}
      ${row('env', 'Конверти «Відкладено»', 'Усі суми 0, назви конвертів лишаються')}
      ${row('sav', 'Заощадження', 'Скільки зібрано: 0. Назви й мети (наприклад, 60 000 на подушку) лишаються')}
      ${row('rec', 'Постійні платежі й неоплачені оплати', 'Суми 0, назви й дати лишаються. Уже оплачені не чіпаю')}
      ${row('ut', 'Комуналка', 'Показники й історія: порожньо. Тарифи лишаються')}
      ${row('tx', 'Історія витрат і доходів', 'Видалити всі записи. Обережно: це вже твої записи', false)}
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn danger" onclick="Set_.doWipe()">Обнулити</button></div>`, null, () => Set_.open());
  },
  doWipe() {
    const b = B(), on = k => checked('w-' + k);
    backup('перед обнуленням бюджету'); const undo = snapshot();
    if (on('acc')) Object.keys(b.accounts).forEach(k => b.accounts[k] = 0);
    if (on('env')) b.envelopes.forEach(e => { e.amount = 0; e.carry = 0; });
    if (on('sav')) b.savings.forEach(s => { s.saved = 0; });
    if (on('rec')) { b.recurring.forEach(r => r.amount = 0); b.payments.forEach(p => { if (p.status !== 'paid') p.amount = 0; }); }
    if (on('ut')) { const u = utils(); u.base = null; u.history = []; u.cur = { gas: '', el: '', water: '', date: today() }; }
    if (on('tx')) { b.txs = []; b.payments.forEach(p => { if (p.status === 'paid') { p.status = 'planned'; delete p.txId; delete p.paidAmount; } }); }
    b.wipeAsked = true; b.setupDone = false;
    closeAllModals(); commit(); toast('Обнулено 🧹 Тепер заповнюй сама', undo);
  },
  recurring() {
    const b = B();
    openModal(`<h3>🔁 Постійні платежі</h3><p class="muted small" style="margin-bottom:8px">Вони самі з'являються в календарі й «Найближчих оплатах» щомісяця.</p>
      ${b.recurring.map(r => `<div class="pay"><div class="body"><div>${esc(r.name)}</div><div class="tiny muted">щомісяця ${r.day}-го${r.envId && envById(r.envId) ? ' · конверт «' + esc(envById(r.envId).name) + '»' : ''}</div></div><span class="amt">${r.approx ? '~' : ''}${money(r.amount)}</span><button class="act" onclick="Set_.rec('${r.id}')">✎</button></div>`).join('') || '<div class="empty">Поки порожньо</div>'}
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Назад</button><button class="btn" onclick="Set_.rec()">+ Додати</button></div>`, null, () => Set_.open());
  },
  rec(id) {
    const r = id ? B().recurring.find(x => x.id === id) : { name: '', amount: '', day: 1, cat: 'Інше', envId: '', approx: false };
    openModal(`<h3>${id ? 'Постійний платіж' : 'Новий постійний платіж'}</h3>
      <div class="field"><label>Назва</label><input id="r-name" value="${esc(r.name)}" autofocus></div>
      <div class="row2"><div class="field"><label>Сума, ₴</label><input id="r-amt" inputmode="decimal" value="${r.amount}"></div><div class="field"><label>Число місяця</label><input id="r-day" inputmode="numeric" value="${r.day}"></div></div>
      <div class="row2"><div class="field"><label>Категорія</label><select id="r-cat">${opts(Object.keys(EXP_CATS), r.cat)}</select></div><div class="field"><label>Конверт</label>${envSelect(r.envId, '— без конверта —')}</div></div>
      <label class="checks"><label><input type="checkbox" id="r-approx" ${r.approx ? 'checked' : ''}> Сума орієнтовна (як комуналка)</label></label>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Set_.delRec('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Назад</button><button class="btn" onclick="Set_.saveRec('${id || ''}')">Зберегти</button></div>`, null, () => Set_.recurring());
  },
  saveRec(id) {
    const b = B(); const d = { name: val('r-name'), amount: num(val('r-amt')), day: Math.min(31, Math.max(1, parseInt(val('r-day')) || 1)), cat: val('r-cat'), envId: val('f-env') || null, approx: checked('r-approx') };
    if (!d.name) return toast('Впиши назву');
    if (id) {
      const r = b.recurring.find(x => x.id === id); Object.assign(r, d);
      b.payments.filter(p => p.recurringId === id && p.status === 'planned' && p.date >= today()).forEach(p => { p.name = d.name; p.amount = d.amount; p.cat = d.cat; p.envId = d.envId; p.approx = d.approx; p.date = `${monthKey(p.date)}-${pad(Math.min(d.day, lastDay(monthKey(p.date))))}`; });
    } else b.recurring.push({ id: uid(), ...d, from: monthKey(today()) });
    ensureRecurring(); commit(); Set_.recurring();
  },
  delRec(id) { if (!confirm('Видалити постійний платіж? Майбутні неоплачені теж зникнуть.')) return; const b = B(); b.recurring = b.recurring.filter(r => r.id !== id); b.payments = b.payments.filter(p => !(p.recurringId === id && p.status !== 'paid' && p.date >= today())); commit(); Set_.recurring(); },
  carry(i) {
    const bk = backups()[i]; if (!bk) return; const d = safeJSON(bk.data) || {};
    const st = d.stock || {}, n = { tasks: (d.tasks || []).length, goals: (d.goals || []).length, notes: (d.notes || []).length + (d.notebooks || []).filter(nbHasText).length, stock: (st.items || []).length + (st.recipes || []).length, movies: (d.movies || []).length };
    const row = (k, t) => n[k] ? `<label class="wipe-row"><input type="checkbox" id="c-${k}" checked><span><b>${t}</b><div class="tiny muted">${n[k]}</div></span></label>` : '';
    openModal(`<h3>📦 Перенести з акаунта</h3><p class="small muted" style="margin-bottom:10px">З <b>${esc(bk.acct || bk.reason)}</b> у той, де ти зараз${App._user ? ` (<b>${esc(App._user.email)}</b>)` : ''}. Нічого не стирається: я тільки <b>додаю</b> те, чого тут ще немає.</p>
      ${row('tasks', 'Задачі')}${row('goals', 'Цілі')}${row('notes', 'Нотатки й зошити')}${row('stock', 'Запаси й рецепти')}${row('movies', 'Кіно')}
      <p class="tiny muted" style="margin-top:8px">Бюджет не переношу, щоб гроші не задвоїлися.</p>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Set_.doCarry(${i})">Перенести</button></div>`);
  },
  doCarry(i) {
    const bk = backups()[i], d = safeJSON(bk.data) || {}, on = k => checked('c-' + k), undo = snapshot();
    const add = (to, from) => { const have = new Set(to.map(x => x.id)); let c = 0; (from || []).forEach(x => { if (x && !have.has(x.id)) { to.push(x); c++; } }); return c; };
    let c = 0;
    if (on('tasks')) c += add(S.tasks, d.tasks);
    if (on('goals')) c += add(S.goals, d.goals);
    if (on('notes')) {
      c += add(S.notes, d.notes);
      const mine = notebooks();
      (d.notebooks || []).filter(nbHasText).forEach(nb => { if (mine.some(x => x.id === nb.id)) return; const same = mine.find(x => x.name === nb.name); mine.push(same ? { ...nb, name: nb.name + ' (з ' + (bk.acct || 'іншого').split('@')[0] + ')' } : nb); c++; });
    }
    if (on('stock') && d.stock) { const st = stockData(); c += add(st.items, d.stock.items); c += add(st.recipes || (st.recipes = []), d.stock.recipes); (d.stock.folders || []).forEach(f => { if (!st.folders.some(x => x.id === f.id)) { const same = st.folders.find(x => x.name === f.name); if (same) st.items.forEach(it => { if (it.folder === f.id) it.folder = same.id; }); else st.folders.push(f); } }); }
    if (on('movies')) c += add(knList(), d.movies);
    S.ui.carryAsk = 0; closeAllModals(); commit(); toast(`Перенесла ${c} ${plural(c, 'запис', 'записи', 'записів')} 📦`, undo);
  },
  restoreBk(i) {
    const b = backups()[i]; if (!b) return;
    if (!confirm('Повернути дані до цієї копії? Поточний стан теж збережеться як копія.')) return;
    backup('перед відновленням');
    const d = safeJSON(b.data); const ui = S.ui; S = d; S.ui = ui; persist(); window.Sync && Sync.restore(); closeAllModals(); render(); toast('Відновлено з копії');
  },
  export() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `bitch-catli-${today()}.json`; a.click(); },
  import(f) { if (!f) return; const r = new FileReader(); r.onload = () => { const s = safeJSON(r.result); if (!s || s.v !== 2) return toast('Це не схоже на копію Bitch Catli'); if (!confirm('Замінити всі поточні дані цією копією?')) return; S = s; closeModal(); commit(); toast('Відновлено з копії'); }; r.readAsText(f); },
};


/* ═══════════════ ПРИНТИ: папки й фони блоків ═══════════════ */
const PRINTS = { leopard: 'Леопард', leopard2: 'Леопард великий', bambi: 'Бембі', redcroc: 'Червоний крокодил', blackcroc: 'Чорний крокодил', lace: 'Мереживо', zebra: 'Зебра', python: 'Пітон' };
const PRINT_SHADE = { leopard: .5, leopard2: .5, bambi: .45, redcroc: .25, blackcroc: .15, lace: .62, zebra: .62, python: .6 };
const PKEYS = Object.keys(PRINTS);
const hashStr = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const catPrint = c => (S.ui.catPrint || {})[c] || PKEYS[hashStr(c) % PKEYS.length];
const folderImg = (k, size = 26) => `<img class="fimg" src="prints/folder-${k}.png" width="${size}" height="${Math.round(size * .78)}" alt="">`;
const blockPrint = (id, def) => { const v = (S.ui.blockPrint || {})[id]; return v === undefined ? def : v; };
function printStyle(k) { if (!k || k === 'none') return ''; if (k === 'svg') return ''; return `style="--ptex:url('prints/tex-${k}.jpg');--pshade:${PRINT_SHADE[k]}"`; }
function printClass(k) { return !k || k === 'none' ? '' : k === 'svg' ? 'leo' : 'printed'; }
window.P = {
  pick(title, cur, onPick, withNone) {
    P._on = onPick;
    openModal(`<h3>🎨 ${esc(title)}</h3><div class="pgrid">
      ${withNone ? `<button class="popt ${cur === 'none' ? 'on' : ''}" onclick="P._on('none')"><div class="pnone">без принту</div></button><button class="popt ${cur === 'svg' ? 'on' : ''}" onclick="P._on('svg')"><div class="pswatch" style="background:url(leopard.svg) 0 0/120px"></div>Мій леопард</button>` : ''}
      ${PKEYS.map(k => `<button class="popt ${cur === k ? 'on' : ''}" onclick="P._on('${k}')">${withNone ? `<div class="pswatch" style="background:url(prints/tex-${k}.jpg) center/cover"></div>` : folderImg(k, 64)}${PRINTS[k]}</button>`).join('')}
      </div><div class="m-foot"><button class="btn ghost" onclick="closeModal()">Закрити</button></div>`);
  },
  block(id, def, title) { P.pick('Фон блоку «' + title + '»', blockPrint(id, def), k => { S.ui.blockPrint = S.ui.blockPrint || {}; S.ui.blockPrint[id] = k; closeModal(); commit(); }, true); },
  cat(c) { P.pick('Папка «' + c + '»', catPrint(c), k => { S.ui.catPrint = S.ui.catPrint || {}; S.ui.catPrint[c] = k; closeModal(); commit(); }); },
  env(id) { const e = envById(id); P.pick('Конверт «' + e.name + '»', e.print || PKEYS[hashStr(e.name) % PKEYS.length], k => { e.print = k; closeModal(); commit(); }); },
};
const envPrint = e => e.print || PKEYS[hashStr(e.name) % PKEYS.length];

/* ═══════════════ РЕНДЕР ═══════════════ */
function render() {
  if (ensureRecurring()) persist();
  const v = S.ui.view;
  document.body.dataset.view = v;
  document.querySelectorAll('.tab,.bn').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  applyTheme();
  const html = { today: vToday, goals: vGoals, tasks: vTasks, budget: vBudget, stock: vStock, notes: vNotes }[v]();
  const ci = backups().map((b, i) => [b, i]).filter(([b]) => b.acct && (!App._user || b.acct !== App._user.email)).pop();
  const carryB = S.ui.carryAsk && ci && App._user ? `<div class="login-banner"><span>📦 Знайшла дані з акаунта <b>${esc(ci[0].acct)}</b> (задач: ${((safeJSON(ci[0].data) || {}).tasks || []).length}). Перенести їх сюди?</span><button class="btn sm" onclick="Set_.carry(${ci[1]})">Перенести…</button><button class="btn ghost sm" onclick="S.ui.carryAsk=0;persist(false);render()">Не треба</button></div>` : '';
  const banner = App._authKnown && !App._user ? `<div class="login-banner"><span>⚠ Ти не увійшла: усе, що вносиш, зберігається <b>лише на цьому пристрої</b>.</span><button class="btn sm" onclick="Sync.signIn()">Увійти через Google</button></div>` : '';
  const y = scrollY; $('#view').innerHTML = carryB + banner + html; scrollTo(0, y);
  $('#fab').classList.toggle('hidden', v !== 'budget');
}
window.go = v => { S.ui.view = v; persist(false); render(); scrollTo(0, 0); };

// ── СЬОГОДНІ ──
function taskRow(t, ctx) {
  return `<div class="trow ${t.done ? 'done' : ''}"><span class="check ${t.done ? 'on' : ''}" onclick="T.toggle('${t.id}')"></span>
    <div class="body"><div class="txt">${esc(t.text)}</div><div class="meta">${taskBadges(t, ctx)}</div></div>
    <div class="acts">${ctx === 'today' ? `<button class="act star-btn ${t.star ? 'on' : ''}" title="Суперзадача" onclick="T.star('${t.id}')">${t.star ? '★' : '☆'}</button>` : `<button class="act" title="${t.today ? 'Прибрати з сьогодні' : 'На сьогодні'}" onclick="T.toggleToday('${t.id}')" style="${t.today ? 'color:var(--warn)' : ''}">☀</button>`}
      <button class="act" title="Редагувати" onclick="T.edit('${t.id}','${ctx}')">✎</button>
      <button class="act" title="Google Календар" onclick="T.gcal('${t.id}')">📅</button>
      ${ctx === 'today' ? `<button class="act x" title="Прибрати з задач дня" onclick="T.removeToday('${t.id}')">×</button>` : `<button class="act x" title="Видалити" onclick="T.del('${t.id}')">×</button>`}</div></div>`;
}
function deadlineItems(maxDays) {
  const T = today(), lim = addDays(T, maxDays);
  const items = S.tasks.filter(t => !t.done && t.deadline && t.deadline <= lim).map(t => ({ kind: 't', date: t.deadline, t }));
  visiblePayments().filter(p => p.status === 'planned' && p.date <= lim && p.date >= addDays(T, -31)).forEach(p => items.push({ kind: 'p', date: p.date, p }));
  return items.sort((a, b) => a.date.localeCompare(b.date));
}
function whenChip(date) {
  const d = daysBetween(today(), date);
  if (d < 0) return `<span class="dl-when bad">прострочено ${days(-d)}</span>`;
  if (d === 0) return `<span class="dl-when warn">сьогодні</span>`;
  if (d === 1) return `<span class="dl-when warn">завтра</span>`;
  return `<span class="dl-when">через ${days(d)}</span>`;
}
function dlItem(it) {
  if (it.kind === 't') {
    const t = it.t;
    return `<div class="leo-item dl-item"><div style="flex:1;min-width:0">${whenChip(t.deadline)}<div class="dl-t">${esc(t.text)}</div><div class="tiny" style="opacity:.75">${esc(t.cat)} · ${fmtDate(t.deadline)}</div></div>
      <button class="act" title="Виконано" onclick="T.toggle('${t.id}')">✓</button><button class="act" title="Редагувати" onclick="T.edit('${t.id}','tasks')">✎</button><button class="act x" title="Прибрати дедлайн" onclick="T.clearDeadline('${t.id}')">×</button></div>`;
  }
  const p = it.p;
  return `<div class="leo-item dl-item"><div style="flex:1;min-width:0">${whenChip(p.date)}<div class="dl-t">₴ ${esc(p.name)} · <b>${p.approx ? '~' : ''}${money(p.amount)}</b></div><div class="tiny" style="opacity:.75">оплата · ${fmtDate(p.date)}</div></div>
    <button class="act" title="Оплачено" onclick="Bd.markPaid('${p.id}')">✓</button><button class="act" title="Редагувати" onclick="Bd.pay('${p.id}')">✎</button><button class="act x" title="Видалити" onclick="Bd.delPay('${p.id}')">×</button></div>`;
}
function vToday() {
  const T = today(), d = parseD(T);
  const pg = pinnedGoals();
  const slots = [...pg.map(g => goalTile(g, true))];
  while (slots.length < 3) slots.push(`<div class="gtile empty-slot" onclick="${S.goals.some(g => !g.doneAt && !S.pinned.includes(g.id)) ? 'G.choosePin()' : 'G.edit()'}"><div style="font-size:26px">+</div><div class="gsub">${S.goals.some(g => !g.doneAt && !S.pinned.includes(g.id)) ? 'обрати ціль' : 'нова ціль'}</div></div>`);
  const q = quoteOfDay();
  const tt = todayTasks();
  const stars = tt.filter(t => t.star);
  const rest = tt.filter(t => !t.star);
  const groups = [...new Set(rest.map(t => t.cat))].sort((a, b) => allCats().indexOf(a) - allCats().indexOf(b));
  const dl = deadlineItems(7);
  return `
  <div class="date-line"><span class="d">${d.getDate()} ${MONTHS_G[d.getMonth()]}</span><span class="wd">${WDAYS[d.getDay()]}, ${d.getFullYear()}</span></div>
  <div class="goals-row">${slots.join('')}</div>
  ${q ? `<div class="tex tex-redcroc quote"><div class="quote-box"><div class="quote-q">“${esc(q.q)}”</div><div class="quote-src">— ${esc(q.who)}${q.src ? ', <i>' + esc(q.src) + '</i>' : ''}</div></div>
    <div class="quote-acts"><button class="act" title="Інша цитата" onclick="Q.next()">↻</button><button class="act" title="Додати свою" onclick="Q.add()">+</button></div></div>` : ''}
  <div class="today-grid">
    <section class="tex tex-leopard folder-block a-notes"><div class="card-h"><h2>Нотатки дня</h2></div>
      <div class="add-inline"><input id="note-inp" placeholder="Щось швидко запам'ятати…" onkeydown="if(event.key==='Enter')N.add()"><button class="btn" onclick="N.add()">+</button></div>
      ${S.notes.map(n => `<div class="note"><div class="txt" onclick="N.edit('${n.id}')">${esc(n.text)}</div><button class="act" onclick="N.edit('${n.id}')">✎</button><button class="act x" onclick="N.del('${n.id}')">×</button></div>`).join('') || '<div class="empty">Порожньо. Тут живуть швидкі думки.</div>'}
    </section>
    <section class="tex tex-lace a-tasks"><div class="card-h"><h2>Задачі дня</h2><button class="btn ghost sm" onclick="T.pick()">📂 Зі списку</button><button class="btn sm" onclick="T.edit(null,'today')">+ Додати</button></div>
      ${stars.length ? `<div class="group-h star">★ Суперзадачі</div><div class="super">${stars.map(t => taskRow(t, 'today')).join('')}</div>` : `<p class="muted tiny">Натисни ☆ біля задачі, щоб зробити її суперзадачею дня (найкраще 3).</p>`}
      ${groups.map(c => `<div class="group-h"><span class="dot" style="background:${catColor(c)}"></span>${esc(c)}</div>${rest.filter(t => t.cat === c).map(t => taskRow(t, 'today')).join('')}`).join('')}
      ${!tt.length ? '<div class="empty">На сьогодні задач немає. Обери зі списку або додай нову 🌙</div>' : ''}
    </section>
    <section class="tex tex-blackcroc a-dl"><div class="card-h"><h2>⚠ Найближчі дедлайни</h2><button class="btn ghost sm" onclick="T.edit(null,'tasks',{deadline:''})">+ Дедлайн</button></div>
      ${dl.map(dlItem).join('') || '<div class="empty">На найближчий тиждень дедлайнів немає 🐆</div>'}
      ${S.stock && stMust().length ? `<div class="card-h" style="margin-top:16px"><h2 style="font-size:1.15rem">🛒 Обов'язково докупити</h2><button class="btn ghost sm" onclick="S.ui.stSub='buy';go('stock')">Список ›</button></div>${stMustHTML(5)}` : ''}
    </section>
  </div>`;
}

// ── ЦІЛІ ──
function vGoals() {
  const T = today(), wk = addDays(T, -6), mk = monthKey(T);
  const doneG = S.goals.filter(g => g.doneAt);
  const gw = doneG.filter(g => g.doneAt >= wk).length, gm = doneG.filter(g => monthKey(g.doneAt) === mk).length;
  const steps = S.tasks.filter(t => t.done && t.doneAt);
  const sw = steps.filter(t => t.doneAt >= wk).length, sm = steps.filter(t => monthKey(t.doneAt) === mk).length;
  const act = S.goals.filter(g => !g.doneAt);
  return `
  <div class="stats">
    <div class="stat"><div class="muted small">Цілей досягнуто</div><b>${gw}</b> <span class="muted small">за тиждень</span> · <b>${gm}</b> <span class="muted small">за місяць</span></div>
    <div class="stat"><div class="muted small">Задач виконано</div><b>${sw}</b> <span class="muted small">за тиждень</span> · <b>${sm}</b> <span class="muted small">за місяць</span></div>
  </div>
  <div class="toolbar" style="margin-top:14px"><span class="muted small" style="flex:1">📌 — показується на «Сьогодні» (до 3 цілей)</span><button class="btn" onclick="G.edit()">+ Нова ціль</button></div>
  ${Object.entries(TIERS).map(([k, [name, color, hint]]) => {
    const list = act.filter(g => g.tier === k);
    return `<div class="tier-h"><span class="tier-badge" style="background:${color}"></span><h2>${name}</h2><span class="muted small">${hint}</span></div>
      ${list.length ? `<div class="goal-grid">${list.map(g => goalTile(g)).join('')}</div>` : ''}<button class="add-slim" onclick="G.edit();setTimeout(()=>{const b=document.querySelector('#g-tier [data-v=${k}]');b&&segPick(b)},60)">+ ${list.length ? 'Ще одна' : 'Додати'} ${k === 'global' ? 'глобальну' : k === 'medium' ? 'середню' : 'маленьку'} ціль</button>`;
  }).join('')}
  <div class="folder ${S.ui.fold.__achieved === false ? '' : 'closed'}" style="margin-top:22px"><button class="folder-h" onclick="S.ui.fold.__achieved=S.ui.fold.__achieved===false;persist(false);render()">🏆 Досягнуте<span class="cnt">${doneG.length}</span><span class="chev">▾</span></button>
    <div class="folder-b"><div class="goal-grid">${doneG.map(g => goalTile(g)).join('') || '<div class="empty">Поки порожньо, але це ненадовго 💪</div>'}</div></div></div>`;
}

// ── ЗАДАЧІ ──
function vTasks() {
  const q = (S.ui.search || '').toLowerCase(), f = S.ui.filter || 'all';
  const match = t => (!q || t.text.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q)) && (f === 'all' || (f === 'done' ? t.done : (!t.done && t.priority === f)));
  const list = S.tasks.filter(t => t.inFolder && match(t));
  const cats = allCats().filter(c => list.some(t => t.cat === c));
  const T = today();
  const dl = S.tasks.filter(t => !t.done && t.deadline).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const w = dl.filter(t => t.deadline <= addDays(T, 7)), m = dl.filter(t => t.deadline > addDays(T, 7) && t.deadline <= addDays(T, 31)), l = dl.filter(t => t.deadline > addDays(T, 31));
  const dlBlock = (title, arr) => `<div class="group-h" style="color:#fff;text-shadow:0 1px 4px #000">${title} · ${arr.length}</div>${arr.map(t => dlItem({ kind: 't', t })).join('') || '<div class="empty">—</div>'}`;
  return `
  <div class="tasks-layout">
    <div>
      <div class="toolbar"><input id="search" placeholder="🔍 Пошук…" value="${esc(S.ui.search || '')}" oninput="S.ui.search=this.value;render();const s=$('#search');s.focus();s.setSelectionRange(s.value.length,s.value.length)"><button class="btn" onclick="T.edit(null,'tasks')">+ Нова</button></div>
      <div class="toolbar" style="margin-top:8px">${seg('flt', { all: 'Всі', urgent: 'Терміново', soon: 'Скоро', someday: 'Колись', done: 'Виконані' }, f).replace('class="seg"', 'class="seg" style="flex:1" onchange="S.ui.filter=segVal(\'flt\');persist(false);render()"')}</div>
      <div class="toolbar" style="margin-top:8px"><button class="btn ghost sm" onclick="T.foldAll(false)">Розгорнути все</button><button class="btn ghost sm" onclick="T.foldAll(true)">Згорнути все</button><span style="flex:1"></span><button class="btn ghost sm" onclick="T.clearDone()">🧹 Прибрати виконані</button></div>
      ${cats.map(c => { const ct = list.filter(t => t.cat === c).sort((a, b) => a.done - b.done); return `<div class="folder ${S.ui.fold[c] ? 'closed' : ''}"><div class="folder-hw"><button class="folder-h" onclick="T.fold(${jsq(c)})"><span class="dot" style="background:${catColor(c)}"></span>${esc(c)}<span class="cnt">${ct.filter(t => !t.done).length}${ct.some(t => t.done) ? ' · ✓' + ct.filter(t => t.done).length : ''}</span><span class="chev">▾</span></button></div><div class="folder-b">${ct.map(t => taskRow(t, 'tasks')).join('')}</div></div>`; }).join('') || '<div class="empty">Нічого не знайдено</div>'}
    </div>
    <aside class="leo tasks-side"><div class="card-h"><h2>⏳ Дедлайни</h2></div>${dlBlock('Цього тижня', w)}${dlBlock('Цього місяця', m)}${dlBlock('Колись потім', l)}</aside>
  </div>`;
}

// ── БЮДЖЕТ ──
function txRow(t) {
  const sign = { income: ['+', 'in'], expense: ['−', 'out'], save: ['→', 'sv'], unsave: ['←', 'in'], repay: ['→', 'sv'], transfer: ['↔', 'out'], save_legacy: ['→', 'sv'] }[t.type] || ['', ''];
  const title = t.type === 'expense' ? (t.unsorted ? '⚠ Не розібрано' : esc(t.cat) + (t.sub ? ' · ' + esc(t.sub) : '')) : t.type === 'save' || t.type === 'unsave' || t.type === 'repay' ? esc((goalById(t.goalId) || {}).name || t.cat || 'Заощадження') : esc(t.cat || t.desc || '');
  const meta = [fmtDate(t.date), ACCS[t.account] || '', t.desc && t.type !== 'transfer' ? esc(t.desc) : '', t.envId && envById(t.envId) ? '✉ ' + esc(envById(t.envId).name) : ''].filter(Boolean).join(' · ');
  const editable = t.type !== 'transfer' && t.type !== 'repay' && !t.legacy;
  return `<div class="tx ${t.unsorted ? 'unsorted' : ''}"><div class="body"><div>${title} ${t.type === 'expense' && SPEND[t.spend] && t.spend !== 'must' ? `<span class="chip ${SPEND[t.spend][1]}">${SPEND[t.spend][0]}</span>` : ''}</div><div class="tiny muted">${meta}</div></div><span class="amt ${sign[1]}">${sign[0]}${money(t.amount)}</span>
    ${editable ? `<button class="act" onclick="Bd.tx('${t.type}','${t.id}')">✎</button>` : ''}<button class="act x" onclick="Bd.delTx('${t.id}')">×</button></div>`;
}
function payRow(p, cov) {
  const [st, cls] = payStatus(p, cov);
  return `<div class="pay ${p.status === 'paid' ? 'paid' : ''}"><div class="body"><div class="name">${esc(p.name)}</div><div class="tiny muted">${fmtDate(p.date)} · <span class="${cls}">${st}</span></div></div>
    <span class="amt">${p.approx && p.status !== 'paid' ? '~' : ''}${money(p.status === 'paid' ? (p.paidAmount || p.amount) : p.amount)}</span>
    ${p.status === 'paid' ? `<button class="act" title="Зняти позначку" onclick="Bd.unpay('${p.id}')">↺</button>` : `<button class="act" title="Оплачено" onclick="Bd.markPaid('${p.id}')">✓</button><button class="act" title="Редагувати" onclick="Bd.pay('${p.id}')">✎</button><button class="act x" title="Видалити" onclick="Bd.delPay('${p.id}')">×</button>`}</div>`;
}
function sec(key, title, inner, defOpen) {
  const closed = S.ui.sec[key] === undefined ? !defOpen : S.ui.sec[key];
  return `<div class="acc-sec ${closed ? 'closed' : ''}"><button onclick="S.ui.sec['${key}']=${!closed};persist(false);render()">${title}<span class="chev">▾</span></button><div class="acc-b">${inner}</div></div>`;
}
function vBudget() {
  const s = S.ui.bsub;
  return `<div class="subtabs">${seg('bsub', { day: 'День', cal: 'Календар', month: 'Місяць', util: 'Комуналка' }, s).replace('class="seg"', 'class="seg" onchange="Bd.sub(segVal(\'bsub\'))"')}<button class="icon-btn" style="background:var(--surface);color:var(--text)" title="Налаштування бюджету" onclick="Set_.open()">⚙</button></div>
    ${s === 'cal' ? vCal() : s === 'month' ? vMonth() : s === 'util' ? vUtil() : vDay()}`;
}
function vDay() {
  const b = B(), T = today(), ms = bMonthStart(), cov = coverage();
  const wipeAsk = !B().wipeAsked ? `<section class="card wipe-ask"><div class="small"><b>Тут ще є старі цифри, які ти не вписувала?</b> Можна обнулити все одним натиском і заповнити самій.</div><div class="toolbar" style="margin-top:8px"><button class="btn sm" onclick="Set_.wipe()">Обнулити бюджет…</button><button class="btn ghost sm" onclick="B().wipeAsked=true;commit()">Ні, усе моє</button></div></section>` : '';
  const setup = needsSetup() ? `<section class="tex tex-redcroc wz-cta"><div class="card-h"><h2>💸 Почнімо бюджет</h2></div><p class="small" style="background:rgba(34,7,14,.85);padding:10px 12px;border-radius:10px">10 хвилин: рахунки, зарплата, постійні платежі, конверти, заощадження. Додаток проведе крок за кроком.</p><button class="btn" style="margin-top:10px" onclick="W.open()">Почати ›</button></section>` : '';
  const spent = spentSince(ms), spon = spontanSince(ms), lim = b.limits.spontan, sp = Math.min(100, spon / lim * 100);
  const envOpen = S.ui.sec.env;
  const soon = visiblePayments().filter(p => p.status === 'planned' && p.date <= addDays(T, 7)).sort((a, c) => a.date.localeCompare(c.date));
  const np = nextPayday();
  const before = visiblePayments().filter(p => p.status === 'planned' && p.date <= np).sort((a, c) => a.date.localeCompare(c.date));
  const needBefore = before.reduce((a, p) => a + p.amount - (cov[p.id] || 0), 0);
  const fm = freeMoney();
  const monthTx = txIn(ms, '9999').sort((a, c) => c.date.localeCompare(a.date));
  const unsorted = b.txs.filter(t => t.unsorted);
  return `${wipeAsk}${setup}<div class="day-grid">
  <section class="card d-sum">
    <div class="sum-grid two">
      <div class="sum"><div class="l">Баланс</div><div class="v">${money(balance())}</div></div>
      <button class="sum" onclick="S.ui.sec.env=!S.ui.sec.env;persist(false);render()"><div class="l">Відкладено ${envOpen ? '▴' : '▾'}</div><div class="v">${money(reserved())}</div></button>
      <div class="sum hl"><div class="l">Вільно</div><div class="v ${fm < 0 ? 'bad' : ''}">${money(fm)}</div></div>
      <div class="sum"><div class="l">Витрачено з ${fmtDate(ms)}</div><div class="v">${money(spent)}</div></div>
    </div>
    ${envOpen ? `<div style="margin-top:10px">${b.envelopes.map(e => `<div class="env">${folderImg(envPrint(e), 34)}<div class="n">${esc(e.name)}${e.carry > 0 ? `<div class="tiny ok">+${money(e.carry)} перейшло з минулого місяця</div>` : ''}</div><span class="a">${money(e.amount)}</span><button class="act" title="Вигляд" onclick="P.env('${e.id}')">🎨</button><button class="act" onclick="Bd.env('${e.id}')">✎</button></div>`).join('')}
      <div class="toolbar" style="margin-top:8px"><button class="btn sm" onclick="Bd.distribute()">💌 Розкласти гроші</button><button class="btn ghost sm" onclick="Bd.env()">+ Конверт</button></div></div>` : ''}
    <div style="margin-top:12px;display:flex;gap:14px;flex-wrap:wrap;align-items:center">
      <span class="small">🏺 Заощадження: <b>${money(savedTotal())}</b></span>
      <div style="flex:1;min-width:200px"><div class="small" style="display:flex;justify-content:space-between"><span>⚡ Спонтанне</span><span>${money(spon)} / ${money(lim)}</span></div><div class="bar ${sp >= 100 ? 'b' : sp >= 80 ? 'w' : ''}"><i style="width:${sp}%"></i></div></div>
    </div>
  </section>
  <aside class="d-pay">
  <section class="card"><div class="card-h"><h3>⚠ Найближчі оплати</h3><button class="btn sm" onclick="Bd.pay()">+ Оплата</button></div>
    ${soon.map(p => payRow(p, cov)).join('') || '<div class="empty">Тиждень без оплат 🎉</div>'}</section>
  <section class="card"><div class="card-h"><h3>💡 До зарплати (${fmtDate(np)})</h3></div>
    ${before.length ? `<div class="kv"><span>Треба оплатити</span><b>${money(before.reduce((a, p) => a + p.amount, 0))}</b></div><div class="kv"><span>З них уже в конвертах</span><b class="ok">${money(before.reduce((a, p) => a + (cov[p.id] || 0), 0))}</b></div>
      <div class="kv"><span>Ще потрібно</span><b>${money(needBefore)}</b></div>
      <p class="small" style="margin-top:6px">${needBefore <= 0 ? '<span class="ok">✓ Усе покрито конвертами</span>' : needBefore <= fm ? `<span class="ok">✓ Вистачає: після цього вільних лишиться ${money(fm - needBefore)}</span>` : `<span class="bad">Не вистачає ${money(needBefore - fm)}</span>`}</p>` : '<div class="empty">До зарплати оплат немає</div>'}</section>
  </aside>
  <div class="d-rest">
  <section class="card"><div class="card-h"><h3>Рахунки</h3><button class="btn ghost sm" onclick="Bd.ride()">🚌 Поїздка</button><button class="btn ghost sm" onclick="Bd.transfer()">↔ Переказ</button></div>
    <div class="acc-grid">${Object.keys(ACCS).map(k => `<button class="acc" onclick="Bd.acc('${k}')">${accIcon(k)}<div><div class="l">${ACCS[k]}</div><div class="v">${money(b.accounts[k])}</div></div></button>`).join('')}</div></section>
  ${b.debts.length ? `<section class="card"><div class="card-h"><h3>🔁 Повернути собі</h3></div>${b.debts.map(d => `<div class="pay"><div class="body"><div>${esc(d.name)}</div><div class="bar" style="margin-top:5px"><i style="width:${d.repaid / d.amount * 100}%"></i></div><div class="tiny muted">${money(d.repaid)} з ${money(d.amount)}${d.reason ? ' · ' + esc(d.reason) : ''}</div></div><button class="btn sm" onclick="Bd.repay('${d.id}')">Повернути</button></div>`).join('')}</section>` : ''}
  <section class="card"><div class="card-h"><h3>🏺 Мої цілі накопичення</h3><button class="btn ghost sm" onclick="Bd.tx('unsave')">− Взяти</button><button class="btn sm" onclick="Bd.tx('save')">+ Відкласти</button></div>
    <div class="sv-grid">${b.savings.map(s => { const p = s.target ? Math.min(100, s.saved / s.target * 100) : 0; const c = S.ui['calc_' + s.id] || ['', 'month']; return `<div class="sv-card"><div style="display:flex;gap:10px;align-items:center">${ring(Math.round(p), 56)}<div style="flex:1;min-width:0"><b>${esc(s.name)}</b><div class="small">${money(s.saved)} <span class="muted">з ${money(s.target)}</span></div><div class="tiny muted">лишилось ${money(Math.max(0, s.target - s.saved))}</div></div><button class="act" onclick="Bd.sav('${s.id}')">✎</button></div>
      <div class="calc">Якщо відкладати <input id="c-${s.id}" inputmode="decimal" value="${c[0] || ''}" placeholder="1000" oninput="Bd.calc('${s.id}')"> ₴ на <select id="cp-${s.id}" onchange="Bd.calc('${s.id}')">${opts([['day', 'день'], ['week', 'тиждень'], ['month', 'місяць']], c[1])}</select></div><div class="small" id="co-${s.id}" style="margin-top:4px"></div>
      <button class="btn ghost sm" style="margin-top:8px" onclick="Bd.tx('save',null,{goalId:'${s.id}'})">+ Відкласти сюди</button></div>`; }).join('')}
      <button class="gtile empty-slot" style="aspect-ratio:auto;min-height:120px" onclick="Bd.sav()"><div style="font-size:24px">+</div><div class="gsub">нова ціль</div></button></div></section>
  <section class="card"><div class="card-h"><h3>Записи бюджетного місяця</h3><span class="muted small">з ${fmtDate(ms)}</span></div>
    ${unsorted.length ? `<p class="small warn" style="margin-bottom:6px">⚠ Не розібрано: ${unsorted.length}. Натисни ✎, щоб дописати категорію.</p>` : ''}
    ${sec('d-in', `💚 Надходження · ${money(sumT(monthTx, 'income'))}`, `<button class="btn sm" onclick="Bd.tx('income')">+ Додати</button>${monthTx.filter(t => t.type === 'income').map(txRow).join('') || '<div class="empty">—</div>'}`, false)}
    ${sec('d-out', `🌹 Витрати · ${money(sumT(monthTx, 'expense'))}`, `<button class="btn sm" onclick="Bd.tx('expense')">+ Додати</button>${monthTx.filter(t => t.type === 'expense').sort((a, c) => (c.unsorted ? 1 : 0) - (a.unsorted ? 1 : 0)).map(txRow).join('') || '<div class="empty">—</div>'}`, unsorted.length > 0)}
    ${sec('d-sv', `🏺 Відкладаю · ${money(sumT(monthTx, 'save'))}`, `<button class="btn sm" onclick="Bd.tx('save')">+ Додати</button>${monthTx.filter(t => ['save', 'unsave', 'repay'].includes(t.type)).map(txRow).join('') || '<div class="empty">—</div>'}`, false)}
    ${sec('d-tr', `↔ Перекази`, monthTx.filter(t => t.type === 'transfer').map(txRow).join('') || '<div class="empty">—</div>', false)}
  </section></div></div>`;
}
function monthSummary(mk) {
  const from = mk + '-01', to = mk + '-31', list = txIn(from, to);
  const inc = sumT(list, 'income'), exp = sumT(list, 'expense'), sv = sumT(list, 'save') + sumT(list, 'repay') - sumT(list, 'unsave');
  const wantSp = list.filter(t => t.type === 'expense' && (t.spend === 'want' || t.spend === 'spontan')).reduce((a, t) => a + t.amount, 0);
  const isCur = mk === monthKey(today());
  const a = B().accounts;
  return `<div class="kv"><span>💚 Надходження</span><b class="ok">${money(inc)}</b></div><div class="kv"><span>🌹 Витрати</span><b>${money(exp)}</b></div>
    <div class="kv"><span>🏺 Відкладено</span><b class="warn">${money(sv)}</b></div>
    <div class="kv"><span>💖⚡ На хотілки і спонтанне</span><b>${money(wantSp)} <span class="muted small">(${exp ? Math.round(wantSp / exp * 100) : 0}%)</span></b></div>
    ${isCur ? `<div class="kv"><span>Залишилось готівкою</span><b>${money(a.cash)}</b></div><div class="kv"><span>Залишилось на картках</span><b>${money(a.mono + a.privat)}</b></div>${a.transit ? `<div class="kv"><span>На проїзному</span><b>${money(a.transit)}</b></div>` : ''}` : ''}`;
}
function vCal() {
  const mk = S.ui.calM || monthKey(today()), T = today();
  const [y, m] = mk.split('-').map(Number);
  const first = new Date(y, m - 1, 1), off = (first.getDay() + 6) % 7;
  const start = ymd(new Date(y, m - 1, 1 - off));
  const cells = [];
  const pays = visiblePayments(), txs = B().txs;
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i);
    if (i >= 35 && monthKey(d) !== mk) break;
    const dots = [];
    pays.filter(p => p.date === d).forEach(p => dots.push(p.status === 'paid' ? 'c-paid' : 'c-pay'));
    txs.filter(t => t.date === d).forEach(t => { if (t.type === 'income') dots.push('c-in'); else if (t.type === 'save' || t.type === 'repay') dots.push('c-sv'); else if (t.type === 'expense' && !pays.some(p => p.txId === t.id)) dots.push('c-out'); });
    cells.push(`<button class="cday ${monthKey(d) !== mk ? 'other' : ''} ${d === T ? 'today' : ''} ${d === S.ui.calSel ? 'sel' : ''}" onclick="Bd.calSel('${d}')"><span class="n">${parseD(d).getDate()}</span><span class="dots">${[...new Set(dots)].slice(0, 5).map(c => `<i class="${c}"></i>`).join('')}</span></button>`);
  }
  const sel = S.ui.calSel;
  const cov = coverage();
  const mp = pays.filter(p => monthKey(p.date) === mk);
  const unpaid = mp.filter(p => p.status === 'planned').sort((a, c) => a.date.localeCompare(c.date));
  const paid = mp.filter(p => p.status === 'paid').sort((a, c) => a.date.localeCompare(c.date));
  const exp = mp.reduce((a, p) => a + (p.status === 'paid' ? (p.paidAmount || p.amount) : p.amount), 0);
  const coveredSum = unpaid.reduce((a, p) => a + (cov[p.id] || 0), 0), needSum = unpaid.reduce((a, p) => a + p.amount, 0);
  return `<div class="cal-wrap">
    <div>
      <section class="card">
        <div class="cal-head leo" style="padding:10px 12px"><button class="act" onclick="Bd.calNav(-1)">‹</button><h2>${MONTHS[m - 1]} ${y}</h2><button class="act" style="width:auto;padding:0 10px" onclick="Bd.calNav(0)">сьогодні</button><button class="act" onclick="Bd.calNav(1)">›</button></div>
        <div class="cal">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map(w => `<div class="wd">${w}</div>`).join('')}${cells.join('')}</div>
        <div class="legend"><span><i class="c-pay"></i>оплата</span><span><i class="c-paid"></i>оплачено</span><span><i class="c-in"></i>надходження</span><span><i class="c-sv"></i>відкладено</span><span><i class="c-out"></i>витрата</span></div>
      </section>
      ${sel ? `<section class="card"><div class="card-h"><h3>${fmtDate(sel)}</h3><button class="act x" onclick="Bd.calSel(null)">×</button></div>
        ${pays.filter(p => p.date === sel).map(p => payRow(p, cov)).join('')}${txs.filter(t => t.date === sel && !pays.some(p => p.txId === t.id)).map(txRow).join('')}
        ${!pays.some(p => p.date === sel) && !txs.some(t => t.date === sel) ? '<div class="empty">У цей день нічого немає</div>' : ''}
        <div class="toolbar" style="margin-top:10px"><button class="btn sm" onclick="Bd.pay(null,{date:'${sel}'})">+ Оплата</button><button class="btn ghost sm" onclick="Bd.tx('income',null,{date:'${sel}'})">+ Надходження</button><button class="btn ghost sm" onclick="Bd.tx('expense',null,{date:'${sel}'})">+ Витрата</button><button class="btn ghost sm" onclick="Bd.tx('save',null,{date:'${sel}'})">+ Відкласти</button></div></section>` : ''}
    </div>
    <div>
      <section class="card"><div class="card-h"><h3>📅 Оплати ${MONTHS_G[m - 1]}</h3><button class="btn sm" onclick="Bd.pay(null,{date:'${mk === monthKey(T) ? T : mk + '-01'}'})">+</button></div>
        <div class="kv"><span>Очікувані витрати</span><b>${money(exp)}</b></div>
        ${unpaid.length ? `<div class="kv"><span>Вже відкладено в конвертах</span><b class="ok">${money(coveredSum)}</b></div><div class="kv"><span>Треба ще відкласти</span><b class="${needSum - coveredSum > 0 ? 'bad' : 'ok'}">${money(needSum - coveredSum)}</b></div>` : ''}
        <div style="margin-top:8px">${unpaid.map(p => payRow(p, cov)).join('')}${paid.map(p => payRow(p, cov)).join('')}${!mp.length ? '<div class="empty">Оплат цього місяця немає</div>' : ''}</div></section>
      <section class="card"><div class="card-h"><h3>Підсумок місяця</h3></div>${monthSummary(mk)}</section>
    </div></div>`;
}
function vMonth() {
  const mk = S.ui.monM || monthKey(today()), [y, m] = mk.split('-').map(Number);
  const list = txIn(mk + '-01', mk + '-31');
  const exps = list.filter(t => t.type === 'expense');
  const tot = exps.reduce((a, t) => a + t.amount, 0) || 1;
  const bySpend = k => exps.filter(t => (t.spend || 'must') === k).reduce((a, t) => a + t.amount, 0);
  const cats = {};
  exps.forEach(t => { const c = t.unsorted ? '⚠ Не розібрано' : (t.cat || 'Інше'); cats[c] = cats[c] || { sum: 0, subs: {}, sp: { must: 0, want: 0, spontan: 0 } }; cats[c].sum += t.amount; const s = t.sub || '—'; cats[c].subs[s] = (cats[c].subs[s] || 0) + t.amount; cats[c].sp[t.spend || 'must'] += t.amount; });
  const cov = coverage();
  const unpaid = visiblePayments().filter(p => p.status === 'planned' && monthKey(p.date) === mk).sort((a, c) => ((cov[a.id] || 0) >= a.amount) - ((cov[c.id] || 0) >= c.amount) || a.date.localeCompare(c.date));
  const sv = list.filter(t => ['save', 'unsave', 'repay', 'save_legacy'].includes(t.type));
  return `
  <div class="cal-head leo" style="padding:10px 12px"><button class="act" onclick="Bd.monNav(-1)">‹</button><h2>${MONTHS[m - 1]} ${y}</h2><button class="act" style="width:auto;padding:0 10px" onclick="Bd.monNav(0)">зараз</button><button class="act" onclick="Bd.monNav(1)">›</button></div>
  <section class="card"><div class="sum-grid">
    <div class="sum"><div class="l">Баланс</div><div class="v">${money(balance())}</div></div>
    <div class="sum"><div class="l">Надійшло</div><div class="v ok">${money(sumT(list, 'income'))}</div></div>
    <div class="sum"><div class="l">Витрачено</div><div class="v">${money(sumT(list, 'expense'))}</div></div>
    <div class="sum"><div class="l">Заощаджено</div><div class="v warn">${money(savedTotal())}</div></div></div></section>
  <section class="card"><div class="card-h"><h3>⏳ Ще оплатити</h3><button class="btn sm" onclick="Bd.pay()">+ Оплата</button></div>
    ${unpaid.map(p => payRow(p, cov)).join('') || '<div class="empty">Усе оплачено 🎉</div>'}</section>
  <section class="card"><div class="card-h"><h3>🔍 Куди пішли гроші</h3></div>
    ${exps.length ? `<div class="split">${['must', 'want', 'spontan'].map(k => `<i style="width:${bySpend(k) / tot * 100}%;background:var(--${SPEND[k][1]})"></i>`).join('')}</div>
    <div class="legend" style="margin-bottom:8px">${['must', 'want', 'spontan'].map(k => `<span><i style="background:var(--${SPEND[k][1]})"></i>${SPEND[k][0]} ${money(bySpend(k))} (${Math.round(bySpend(k) / tot * 100)}%)</span>`).join('')}</div>
    ${Object.entries(cats).sort((a, b) => b[1].sum - a[1].sum).map(([c, o]) => sec('m-' + c, `<span style="flex:1">${esc(c)}</span><b style="margin-right:8px">${money(o.sum)}</b>`, Object.entries(o.subs).sort((a, b) => b[1] - a[1]).map(([s, v]) => `<div class="kv"><span>${esc(s)}</span><b>${money(v)}</b></div>`).join('') + `<div class="tiny muted" style="padding:4px 0 8px">необхідне ${money(o.sp.must)} · хотілки ${money(o.sp.want)} · спонтанне ${money(o.sp.spontan)}</div>`, false)).join('')}` : '<div class="empty">Витрат цього місяця ще немає</div>'}
  </section>
  <section class="card">
    ${sec('m-in', `💚 Всі надходження · ${money(sumT(list, 'income'))}`, list.filter(t => t.type === 'income').sort((a, c) => c.date.localeCompare(a.date)).map(txRow).join('') || '<div class="empty">—</div>', false)}
    ${sec('m-out', `🌹 Всі витрати · ${money(sumT(list, 'expense'))}`, exps.sort((a, c) => c.date.localeCompare(a.date)).map(txRow).join('') || '<div class="empty">—</div>', false)}
    ${sec('m-sv', `🏺 Відкладання / заощадження`, sv.sort((a, c) => c.date.localeCompare(a.date)).map(txRow).join('') || '<div class="empty">—</div>', false)}
  </section>`;
}


/* ═══════════════ КОМУНАЛКА ═══════════════ */
const r2 = x => Math.round(x * 100) / 100;
const f1 = x => Math.floor(r2(x) * 10) / 10; // вода в Олени — до десятих копійок вниз (136,56 → 136,5)
const fmt2 = x => r2(x).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
const UPARTS = { gas: ['Газ', 'gas'], gasDel: ['Доставка газу', 'gas'], el: ['Світло', 'el'], water: ['Водопостачання', 'water'], drain: ['Водовідведення', 'water'], waterFee: ['Абонплата за воду', 'water'] };
const UGROUPS = { gas: ['🔥 Газ', '#7a1530'], el: ['⚡ Світло', '#e07a8e'], water: ['💧 Вода', '#c99a5b'] };
const UT_DEFAULT = { gas: 7.95, gasDel: 97.5, el: 4.32, water: 45.52, drain: 35.48, waterFee: 26 };
function utils() {
  const b = B();
  if (!b.utils) b.utils = {
    tariffs: { ...UT_DEFAULT },
    base: null,
    cur: { gas: '', el: '', water: '', date: today() },
    history: [],
  };
  return b.utils;
}
function utilCalc(base, cur, t) {
  const d = k => cur[k] === '' || cur[k] == null ? null : Math.max(0, Math.floor(num(cur[k])) - Math.floor(base[k]));
  const dg = d('gas'), de = d('el'), dw = d('water');
  const parts = { gas: dg == null ? 0 : r2(dg * t.gas), gasDel: t.gasDel, el: de == null ? 0 : r2(de * t.el), water: dw == null ? 0 : f1(dw * t.water), drain: dw == null ? 0 : f1(dw * t.drain), waterFee: t.waterFee };
  const total = r2(Object.values(parts).reduce((a, x) => a + x, 0));
  return { dg, de, dw, parts, total, fixed: t.gasDel + t.waterFee };
}
const groupSum = p => ({ gas: r2((p.gas || 0) + (p.gasDel || 0)), el: r2(p.el || 0), water: r2((p.water || 0) + (p.drain || 0) + (p.waterFee || 0)) });
function utilText(base, cur, c, t) {
  const L = [];
  L.push(`Газ: ${Math.floor(num(cur.gas))} - ${Math.floor(base.gas)} = ${c.dg} куб м * ${t.gas} грн = ${fmt2(c.parts.gas)} грн`);
  L.push(`Доставка газу: ${fmt2(t.gasDel)} грн`, '');
  L.push(`Світло: ${Math.floor(num(cur.el))} - ${Math.floor(base.el)} = ${c.de}квт * ${t.el} грн = ${fmt2(c.parts.el)} грн`, '');
  L.push(`Водопостачання: ${Math.floor(num(cur.water))} - ${Math.floor(base.water)} = ${c.dw} куб м * ${t.water} = ${fmt2(c.parts.water)} грн`);
  L.push(`Водовідведення: ${c.dw} куб м * ${t.drain} = ${fmt2(c.parts.drain)} грн`);
  L.push(`Абонплата за воду: ${fmt2(t.waterFee)} грн`, '', `Разом: ${fmt2(c.total)} грн`);
  return L.join('\n');
}
window.U = {
  input(k, v) { utils().cur[k] = v; persist(); U._live(); },
  _live() {
    const el = document.getElementById('u-live'); if (el) el.innerHTML = utilLive();
  },
  editBase() {
    const u = utils(), b = u.base || { gas: '', el: '', water: '', date: today() };
    openModal(`<h3>Від яких показників рахуємо</h3><p class="muted small" style="margin-bottom:10px">Це показники, з яких почався поточний місяць (останні, за якими ти вже заплатила).</p>
      <div class="row2"><div class="field"><label>🔥 Газ, м³</label><input id="ub-gas" inputmode="decimal" value="${b.gas}"></div><div class="field"><label>⚡ Світло, кВт·год</label><input id="ub-el" inputmode="decimal" value="${b.el}"></div></div>
      <div class="row2"><div class="field"><label>💧 Вода, м³</label><input id="ub-water" inputmode="decimal" value="${b.water}"></div><div class="field"><label>Дата</label><input type="date" id="ub-date" value="${b.date}"></div></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="U.saveBase()">Зберегти</button></div>`);
  },
  saveBase() { const u = utils(); if (!u.base) u.base = {}; const b = u.base; b.gas = num(val('ub-gas')); b.el = num(val('ub-el')); b.water = num(val('ub-water')); b.date = val('ub-date') || b.date; closeModal(); commit(); },
  tariffs() {
    const t = utils().tariffs;
    openModal(`<h3>Тарифи</h3>${Object.entries(UPARTS).map(([k, [n]]) => `<div class="field"><label>${n}${['gasDel', 'waterFee'].includes(k) ? ', ₴ на місяць' : k === 'el' ? ', ₴ за кВт·год' : ', ₴ за м³'}</label><input id="ut-${k}" inputmode="decimal" value="${t[k]}"></div>`).join('')}
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="U.saveTariffs()">Зберегти</button></div>`);
  },
  saveTariffs() { const t = utils().tariffs; Object.keys(UPARTS).forEach(k => t[k] = num(val('ut-' + k))); closeModal(); commit(); },
  copy() {
    const u = utils(), c = utilCalc(u.base, u.cur, u.tariffs);
    if (c.dg == null || c.de == null || c.dw == null) return toast('Впиши всі три показники');
    const txt = utilText(u.base, u.cur, c, u.tariffs);
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Скопійовано для Олени 📋')).catch(() => openModal(`<h3>Текст для Олени</h3><textarea rows="12" readonly>${esc(txt)}</textarea><div class="m-foot"><button class="btn" onclick="closeModal()">Готово</button></div>`));
  },
  close() {
    const u = utils(), c = utilCalc(u.base, u.cur, u.tariffs);
    if (c.dg == null || c.de == null || c.dw == null) return toast('Впиши всі три показники');
    const mk = monthKey(u.base.date);
    if (!confirm(`Закрити ${MONTHS[+mk.slice(5) - 1].toLowerCase()} з сумою ${fmt2(c.total)} ₴?\nЦі показники стануть стартовими для наступного місяця.`)) return;
    const undo = snapshot();
    u.history = u.history.filter(h => h.month !== mk);
    u.history.push({ month: mk, parts: c.parts, total: c.total, readings: { gas: Math.floor(num(u.cur.gas)), el: Math.floor(num(u.cur.el)), water: Math.floor(num(u.cur.water)) }, base: { gas: u.base.gas, el: u.base.el, water: u.base.water } });
    u.history.sort((x, y) => x.month.localeCompare(y.month));
    u.base = { gas: Math.floor(num(u.cur.gas)), el: Math.floor(num(u.cur.el)), water: Math.floor(num(u.cur.water)), date: u.cur.date || today() };
    u.cur = { gas: '', el: '', water: '', date: today() };
    // підставляємо точну суму в найближчу неоплачену «Комуналку»
    const p = visiblePayments().filter(p => p.status === 'planned' && (p.cat === 'Комунальні' || /комунал/i.test(p.name))).sort((x, y) => x.date.localeCompare(y.date))[0];
    if (p) { p.amount = c.total; p.approx = false; }
    commit(); toast(`Місяць закрито: ${fmt2(c.total)} ₴${p ? ' · сума в оплаті «' + p.name + '» оновлена' : ''}`, undo);
  },
  delMonth(mk) { if (!confirm('Видалити цей місяць з історії?')) return; const u = utils(); u.history = u.history.filter(h => h.month !== mk); commit(); },
  year(n) { S.ui.uYear = (S.ui.uYear || +today().slice(0, 4)) + n; persist(false); render(); },
  pick(mk) { S.ui.uSel = S.ui.uSel === mk ? null : mk; persist(false); render(); },
};
function utilLive() {
  const u = utils(); if (!u.base) return '';
  const t = u.tariffs, c = utilCalc(u.base, u.cur, t);
  const row = (name, calc, sum) => `<div class="kv"><span>${name}${calc ? `<div class="tiny muted">${calc}</div>` : ''}</span><b>${fmt2(sum)} ₴</b></div>`;
  const has = c.dg != null || c.de != null || c.dw != null;
  let html = row('🔥 Газ', c.dg != null ? `${Math.floor(num(u.cur.gas))} − ${Math.floor(u.base.gas)} = ${c.dg} м³ × ${t.gas}` : 'впиши показник', c.parts.gas)
    + row('Доставка газу', 'щомісяця однаково', c.parts.gasDel)
    + row('⚡ Світло', c.de != null ? `${Math.floor(num(u.cur.el))} − ${Math.floor(u.base.el)} = ${c.de} кВт·год × ${t.el}` : 'впиши показник', c.parts.el)
    + row('💧 Водопостачання', c.dw != null ? `${Math.floor(num(u.cur.water))} − ${Math.floor(u.base.water)} = ${c.dw} м³ × ${t.water}` : 'впиши показник', c.parts.water)
    + row('Водовідведення', c.dw != null ? `${c.dw} м³ × ${t.drain}` : '', c.parts.drain)
    + row('Абонплата за воду', 'щомісяця однаково', c.parts.waterFee)
    + `<div class="kv" style="font-size:1.05rem"><span><b>Разом</b></span><b style="font-size:1.25rem;font-family:var(--font-h)">${fmt2(c.total)} ₴</b></div>`;
  // прогноз
  const curDate = u.cur.date || today(), mk = monthKey(u.base.date), dim = lastDay(mk);
  const passed = Math.max(1, daysBetween(u.base.date, curDate));
  if (has && passed < dim - 1) {
    const variable = c.total - c.fixed;
    const fc = r2(variable / passed * dim + c.fixed);
    html += `<div class="kv"><span>🔮 Прогноз на весь місяць<div class="tiny muted">за ${days(passed)} з ${dim}, якщо витрачати так само</div></span><b class="warn">≈ ${fmt2(fc)} ₴</b></div>`;
  }
  // конверт
  const env = B().envelopes.find(e => /комунал/i.test(e.name));
  if (env) {
    const left = r2(env.amount - c.total);
    html += `<div class="u-env ${left >= 0 ? 'ok' : 'bad'}"><div>✉ У конверті «${esc(env.name)}»: <b>${money(env.amount)}</b></div>
      ${left >= 0 ? `<div>Після оплати лишиться <b>+${fmt2(left)} ₴</b>, вони перейдуть на наступний місяць</div>` : `<div>Не вистачає <b>${fmt2(-left)} ₴</b>, треба докласти</div>`}
      ${env.carry > 0 ? `<div class="tiny">з минулого місяця перейшло +${money(env.carry)}, тож докладати треба менше</div>` : ''}</div>`;
  }
  const last = u.history[u.history.length - 1];
  if (last && has) { const diff = r2(c.total - last.total); html += `<p class="tiny muted" style="margin-top:6px">Минулого разу (${MONTHS[+last.month.slice(5) - 1].toLowerCase()}): ${fmt2(last.total)} ₴ · ${diff >= 0 ? 'зараз уже на ' + fmt2(diff) + ' ₴ більше' : 'поки на ' + fmt2(-diff) + ' ₴ менше'}</p>`; }
  return html;
}
function utilChart(year) {
  const u = utils();
  const cur = u.base ? utilCalc(u.base, u.cur, u.tariffs) : { dg: null, de: null, dw: null }, curMk = u.base ? monthKey(u.base.date) : '';
  const months = [...Array(12).keys()].map(i => `${year}-${pad(i + 1)}`);
  const data = months.map(mk => { const h = u.history.find(x => x.month === mk); if (h) return { mk, g: groupSum(h.parts), total: h.total }; if (mk === curMk && (cur.dg != null || cur.de != null || cur.dw != null)) return { mk, g: groupSum(cur.parts), total: cur.total, live: true }; return { mk, g: null, total: 0 }; });
  const max = Math.max(500, ...data.map(d => d.total)) * 1.12;
  const W = 600, H = 240, pl = 40, pb = 26, pt = 10, bw = (W - pl - 10) / 12;
  const y = v => H - pb - (v / max) * (H - pb - pt);
  const step = max > 2000 ? 500 : 250;
  let grid = ''; for (let v = 0; v <= max; v += step) grid += `<line x1="${pl}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--text3)">${v}</text>`;
  const bars = data.map((d, i) => {
    const x = pl + i * bw + bw * 0.18, w = bw * 0.64;
    let segs = '', acc = 0;
    if (d.g) ['gas', 'el', 'water'].forEach(k => { const v = d.g[k]; if (v > 0) { segs += `<rect x="${x}" y="${y(acc + v)}" width="${w}" height="${y(acc) - y(acc + v)}" fill="${UGROUPS[k][1]}" ${d.live ? 'opacity=".55"' : ''}/>`; acc += v; } });
    const sel = S.ui.uSel === d.mk;
    return `<g class="ubar" onclick="U.pick('${d.mk}')" style="cursor:pointer">${sel ? `<rect x="${pl + i * bw + 2}" y="${pt}" width="${bw - 4}" height="${H - pb - pt}" rx="6" fill="var(--raised)"/>` : ''}<rect x="${pl + i * bw}" y="${pt}" width="${bw}" height="${H - pb - pt}" fill="transparent"/>${segs}
      ${d.total ? `<text x="${x + w / 2}" y="${y(d.total) - 4}" text-anchor="middle" font-size="9.5" fill="var(--text2)">${Math.round(d.total)}</text>` : ''}
      <text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="${sel ? 'var(--accent)' : 'var(--text3)'}">${MONTHS[i].slice(0, 3)}</text></g>`;
  }).join('');
  return { svg: `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">${grid}${bars}</svg>`, data };
}
function vUtil() {
  if (!utils().base) return `<section class="card" style="max-width:560px"><div class="card-h"><h3>🧾 Комуналка</h3><button class="btn ghost sm" onclick="U.tariffs()">Тарифи</button></div>
<p class="small" style="margin-bottom:10px">Щоб рахувати, впиши <b>стартові показники</b>: ті, від яких починається поточний місяць (за якими ти вже заплатила).</p>
    <button class="btn" onclick="U.editBase()">Вписати стартові показники</button></section>`;
  const u = utils(), year = S.ui.uYear || +today().slice(0, 4);
  const { svg, data } = utilChart(year);
  const done = data.filter(d => d.g && !d.live);
  const yTotal = r2(done.reduce((a, d) => a + d.total, 0));
  const avg = done.length ? r2(yTotal / done.length) : 0;
  const top = done.slice().sort((a, b) => b.total - a.total)[0];
  const sel = S.ui.uSel && data.find(d => d.mk === S.ui.uSel && d.g);
  const mkName = mk => MONTHS[+mk.slice(5) - 1];
  return `<div class="util-grid">
    <section class="card u-left"><div class="card-h"><h3>🧾 ${mkName(monthKey(u.base.date))}: рахуємо</h3><button class="btn ghost sm" onclick="U.tariffs()">Тарифи</button></div>
      <div class="u-base small">Рахуємо від <b>${fmtDate(u.base.date)}</b>: 🔥 ${u.base.gas} · ⚡ ${u.base.el} · 💧 ${u.base.water} <button class="act" onclick="U.editBase()">✎</button></div>
      <div class="u-inputs">
        <div class="field"><label>🔥 Газ зараз</label><input inputmode="decimal" value="${esc(u.cur.gas)}" placeholder="${u.base.gas}" oninput="U.input('gas',this.value)"></div>
        <div class="field"><label>⚡ Світло зараз</label><input inputmode="decimal" value="${esc(u.cur.el)}" placeholder="${u.base.el}" oninput="U.input('el',this.value)"></div>
        <div class="field"><label>💧 Вода зараз</label><input inputmode="decimal" value="${esc(u.cur.water)}" placeholder="${u.base.water}" oninput="U.input('water',this.value)"></div>
        <div class="field"><label>Дата показників</label><input type="date" value="${u.cur.date || today()}" onchange="U.input('date',this.value)"></div>
      </div>
      <div id="u-live">${utilLive()}</div>
      <div class="toolbar" style="margin-top:12px"><button class="btn ghost sm" onclick="U.copy()">📋 Скопіювати для Олени</button><span style="flex:1"></span><button class="btn sm" onclick="U.close()">✓ Закрити місяць</button></div>
      <p class="tiny muted" style="margin-top:6px">Рахується по цілих кубах і кіловатах, як у Олени. «Закрити місяць» — коли подала показники: сума піде в історію, а ці показники стануть стартовими.</p>
    </section>
    <section class="card u-right"><div class="card-h"><h3>📊 Комуналка по місяцях</h3><button class="act" onclick="U.year(-1)">‹</button><b>${year}</b><button class="act" onclick="U.year(1)">›</button></div>
      ${svg}
      <div class="legend">${Object.values(UGROUPS).map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}<span><i style="background:var(--text3);opacity:.5"></i>поточний (ще рахується)</span></div>
      <div class="sum-grid two" style="margin-top:12px">
        <div class="sum"><div class="l">За ${year} рік</div><div class="v">${money(yTotal)}</div></div>
        <div class="sum"><div class="l">В середньому / міс</div><div class="v">${money(avg)}</div></div>
      </div>
      ${top ? `<p class="small muted" style="margin-top:8px">Найдорожчий місяць: <b>${mkName(top.mk).toLowerCase()}</b> (${fmt2(top.total)} ₴)</p>` : ''}
      ${sel ? `<div class="u-detail"><div class="card-h"><h3>${mkName(sel.mk)}${sel.live ? ' (поки що)' : ''}</h3>${!sel.live ? `<button class="act x" title="Видалити з історії" onclick="U.delMonth('${sel.mk}')">×</button>` : ''}</div>
        ${Object.entries(UGROUPS).map(([k, [n, c]]) => `<div class="kv"><span><i class="dot" style="background:${c}"></i> ${n}</span><b>${fmt2(sel.g[k])} ₴ <span class="muted small">(${sel.total ? Math.round(sel.g[k] / sel.total * 100) : 0}%)</span></b></div>`).join('')}
        <div class="kv"><span><b>Разом</b></span><b>${fmt2(sel.total)} ₴</b></div></div>` : '<p class="tiny muted" style="margin-top:6px">Натисни на стовпчик, щоб побачити розбивку.</p>'}
    </section></div>`;
}


/* ═══════════════ ЗАПИСНИК ═══════════════ */
const NB_COVERS = { leopard: 'Леопард', lace: 'Мереживо', snow: 'Білий леопард', zebra: 'Зебра', croc: 'Крокодил' };
const NB_LINES = 18;
const nbHasText = nb => (nb.pages || []).some(p => Array.isArray(p) ? p.some(x => x && String(x.t || '').trim()) : String(p || '').replace(/<[^>]*>/g, '').trim());
function notebooks() {
  if (!S.notebooks) S.notebooks = [
    { id: uid(), name: 'Думки', cover: 'leopard', kind: 'text', pages: [''] },
    { id: uid(), name: 'Покупки', cover: 'croc', kind: 'shop', pages: [[]] },
    { id: uid(), name: 'Ідеї', cover: 'lace', kind: 'text', pages: [''] },
    { id: uid(), name: 'Особисте', cover: 'snow', kind: 'text', pages: [''] },
    { id: uid(), name: 'Різне', cover: 'zebra', kind: 'text', pages: [''] },
  ];
  return S.notebooks;
}
const nbCur = () => notebooks().find(n => n.id === S.ui.nbOpen);
const nbSpread = () => innerWidth >= 900;
const nbEmpty = nb => nb.kind === 'shop' ? [] : '';
function nbEnsure(nb, n) { while (nb.pages.length < n) nb.pages.push(nbEmpty(nb)); }
let nbSaveT;
function nbSave() { clearTimeout(nbSaveT); nbSaveT = setTimeout(() => persist(), 500); }

// вміст однієї сторінки; ro = копія для «листка», що перегортається (без редагування)
function nbPaper(nb, i, ro, holes) {
  let inner;
  if (nb.kind === 'shop') {
    const items = nb.pages[i] || [];
    inner = `<div class="nb-rows">${[...Array(NB_LINES).keys()].map(r => { const it = items[r] || { t: '', c: false }; return `<div class="nb-row"><span class="nb-chk ${it.c ? 'on' : ''}" ${ro ? '' : `onclick="NB.chk(${i},${r},this)"`}></span><input class="nb-in" ${ro ? 'tabindex="-1" readonly' : `data-p="${i}" data-r="${r}" oninput="NB.item(${i},${r},this.value)" onkeydown="NB.key(event,${i},${r})"`} value="${esc(it.t)}" autocomplete="off" spellcheck="true" lang="uk"></div>`; }).join('')}</div>`;
  } else inner = `<textarea class="nb-ta" ${ro ? 'tabindex="-1" readonly' : `data-p="${i}" oninput="NB.input(this)" onkeydown="NB.tkey(event,this)" onfocus="NB._last=this"`} spellcheck="true" lang="uk">${esc(nb.pages[i] || '')}</textarea>`;
  return `<div class="paper">${holes ? '<div class="holes"><i></i><i></i><i></i></div>' : ''}<div class="nb-head"><span>${esc(nb.name)}</span><span>${i + 1}</span></div>${inner}<div class="nb-shade"></div></div>`;
}
const nbSheet = (nb, i, holes) => { const d = document.createElement('div'); d.className = 'nb-sheet'; d.dataset.p = i; d.innerHTML = nbPaper(nb, i, false, holes); return d; };

function nbStageHTML(nb) {
  const p = S.ui.nbPage || 0;
  if (nbSpread()) {
    nbEnsure(nb, p + 2);
    return `<div class="nb-stage spread" id="nb-stage">
      <div class="nb-slot left"><div class="nb-sheet" data-p="${p}">${nbPaper(nb, p, false, true)}</div></div>
      <div class="nb-slot right"><div class="nb-sheet" data-p="${p + 1}">${nbPaper(nb, p + 1, false, false)}</div></div>
      <div class="nb-spine"></div>
      ${p > 0 ? '<div class="grab l" data-dir="-1"></div><div class="curl prev" data-dir="-1"></div>' : ''}<div class="grab r" data-dir="1"></div><div class="curl next" data-dir="1"></div></div>`;
  }
  return `<div class="nb-stage single" id="nb-stage">
    <div class="nb-slot full"><div class="nb-sheet" data-p="${p}">${nbPaper(nb, p, false, true)}</div></div>
    ${p > 0 ? '<div class="grab l" data-dir="-1"></div><div class="curl prev" data-dir="-1"></div>' : ''}<div class="grab r" data-dir="1"></div><div class="curl next" data-dir="1"></div></div>`;
}

// ── перегортання: «листок» (копія) обертається, а справжні сторінки вже лежать під ним ──
function nbTurn(dir) {
  const nb = nbCur(), stage = $('#nb-stage'); if (!nb || !stage || NB._turn) return null;
  const spread = stage.classList.contains('spread'), p = S.ui.nbPage || 0, step = spread ? 2 : 1;
  const np = p + dir * step; if (np < 0) return null;
  nbEnsure(nb, np + step);
  const leaf = document.createElement('div'); leaf.className = 'nb-leaf';
  const front = n => `<div class="face front">${nbPaper(nb, n, true, n % 2 === 0 || !spread)}</div>`;
  const back = n => `<div class="face back">${n == null ? '<div class="paper blank"><div class="nb-shade"></div></div>' : nbPaper(nb, n, true, n % 2 === 0 || !spread)}</div>`;
  const added = [], hidden = [], removeAtEnd = [];
  const slot = s => stage.querySelector('.nb-slot.' + s);
  const under = (s, n, holes) => { const el = nbSheet(nb, n, holes); slot(s).insertBefore(el, slot(s).firstChild); added.push(el); return el; };
  let from, to, focusEl;
  if (spread && dir > 0) {          // правий листок лягає наліво
    leaf.classList.add('on-right'); leaf.innerHTML = front(p + 1) + back(p + 2);
    const curR = slot('right').lastElementChild, curL = slot('left').lastElementChild;
    curR.style.visibility = 'hidden'; hidden.push(curR); removeAtEnd.push(curR, curL);
    under('right', p + 3, false); focusEl = under('left', p + 2, true);
    from = 0; to = -180;
  } else if (spread) {              // лівий листок лягає направо
    leaf.classList.add('on-left'); leaf.innerHTML = front(p) + back(p - 1);
    const curR = slot('right').lastElementChild, curL = slot('left').lastElementChild;
    curL.style.visibility = 'hidden'; hidden.push(curL); removeAtEnd.push(curR, curL);
    focusEl = under('left', p - 2, true); under('right', p - 1, false);
    from = 0; to = 180;
  } else if (dir > 0) {             // одна сторінка: поточна відлітає
    leaf.classList.add('on-full'); leaf.innerHTML = front(p) + back(null);
    const cur = slot('full').lastElementChild; cur.style.visibility = 'hidden'; hidden.push(cur); removeAtEnd.push(cur);
    focusEl = under('full', p + 1, true); from = 0; to = -180;
  } else {                          // одна сторінка: попередня повертається
    leaf.classList.add('on-full'); leaf.innerHTML = back(null).replace('face back', 'face back') + front(p - 1);
    leaf.innerHTML = `<div class="face front">${nbPaper(nb, p - 1, true, true)}</div><div class="face back"><div class="paper blank"><div class="nb-shade"></div></div></div>`;
    const cur = slot('full').lastElementChild; removeAtEnd.push(cur);
    focusEl = under('full', p - 1, true); from = -180; to = 0;
  }
  stage.appendChild(leaf);
  const shade = document.createElement('div'); shade.className = 'nb-cast'; stage.appendChild(shade);
  const set = a => {
    leaf.style.transform = `rotateY(${a}deg)`;
    const k = Math.abs(a) / 180, s = Math.sin(k * Math.PI);
    leaf.style.setProperty('--fs', (s * .45).toFixed(3));
    shade.style.opacity = (s * .55).toFixed(3);
    shade.style.left = spread ? (dir > 0 ? '50%' : '0') : '0'; shade.style.width = spread ? '50%' : '100%';
  };
  set(from);
  const ctl = {
    from, to, dir, np, focusEl,
    set: t => set(from + (to - from) * Math.max(0, Math.min(1, t))),
    anim(t1, ms, done) {
      leaf.style.transition = `transform ${ms}ms cubic-bezier(.25,.1,.2,1)`; shade.style.transition = `opacity ${ms}ms ease`;
      requestAnimationFrame(() => { ctl.set(t1); });
      setTimeout(done, ms + 30);
    },
    finish() { leaf.remove(); shade.remove(); removeAtEnd.forEach(e => e.remove()); S.ui.nbPage = np; persist(false); NB._turn = null; nbAfter(); },
    cancel() { leaf.remove(); shade.remove(); added.forEach(e => e.remove()); hidden.forEach(e => e.style.visibility = ''); NB._turn = null; },
  };
  NB._turn = ctl;
  return ctl;
}
function nbAfter() {
  const nb = nbCur(), stage = $('#nb-stage'); if (!nb || !stage) return;
  // оновлюємо кнопки-куточки й лічильник
  const tmp = document.createElement('div'); tmp.innerHTML = nbStageHTML(nb);
  stage.querySelectorAll('.grab,.curl').forEach(e => e.remove());
  tmp.firstElementChild.querySelectorAll('.grab,.curl').forEach(e => stage.appendChild(e));
  nbCount(); nbBind(stage);
  stage.querySelectorAll('.nb-ta').forEach(ta => NB.fit(ta));
}
function nbCount() {
  const nb = nbCur(), p = S.ui.nbPage || 0, el = $('#nb-count'); if (!el) return;
  el.textContent = nbSpread() ? `${p + 1}–${p + 2} з ${nb.pages.length}` : `${p + 1} з ${nb.pages.length}`;
}
function nbBind(stage) {
  stage.querySelectorAll('.grab,.curl').forEach(z => {
    z.onpointerdown = e => {
      e.preventDefault();
      const dir = +z.dataset.dir, ctl = nbTurn(dir); if (!ctl) return;
      const W = stage.clientWidth * (stage.classList.contains('spread') ? .5 : 1);
      const x0 = e.clientX, t0 = performance.now(); let t = 0, moved = false;
      z.setPointerCapture(e.pointerId);
      z.onpointermove = ev => { const dx = (ev.clientX - x0) * -dir; if (Math.abs(dx) > 4) moved = true; t = Math.max(0, Math.min(1, dx / (W * 1.05))); ctl.set(t); };
      z.onpointerup = z.onpointercancel = ev => {
        z.onpointermove = z.onpointerup = z.onpointercancel = null;
        const fast = moved && (performance.now() - t0) < 260 && t > .05;
        if (!moved || t > .35 || fast) ctl.anim(1, Math.round(900 * (1 - t) + 150), () => ctl.finish());
        else ctl.anim(0, Math.round(500 * t + 120), () => ctl.cancel());
      };
    };
  });
  if (!stage._sw) {
    stage._sw = 1; let x0, y0;
    stage.addEventListener('touchstart', e => { if (e.target.closest('.grab,.curl')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 50) NB.go(dx < 0 ? 1 : -1); }, { passive: true });
  }
}

window.NB = {
  open(id) { S.ui.nbOpen = id; S.ui.nbPage = 0; persist(false); render(); scrollTo(0, 0); },
  close() { S.ui.nbOpen = null; persist(false); render(); },
  // dir: +1 вперед, -1 назад; focus: [номер сторінки, позиція] — куди писати далі
  go(dir, focus) {
    const ctl = nbTurn(dir); if (!ctl) return;
    if (focus) NB._focus(focus[0], focus[1]);
    ctl.anim(1, 1050, () => { ctl.finish(); const ae = document.activeElement; if (focus && !(ae && ae.dataset && +ae.dataset.p === focus[0])) NB._focus(focus[0], focus[1]); });
  },
  _focus(p, pos) {
    const el = document.querySelector(`#nb-stage .nb-ta[data-p="${p}"], #nb-stage .nb-in[data-p="${p}"][data-r="${pos === 'row0' ? 0 : 0}"]`);
    if (!el) return; el.focus({ preventScroll: true }); if (typeof pos === 'number' && el.setSelectionRange) el.setSelectionRange(pos, pos);
  },
  // ── текст: не влазить → хвіст на наступну сторінку ──
  _meas(ta) { const m = ta.cloneNode(false); m.removeAttribute('oninput'); m.removeAttribute('data-p'); m.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:${ta.clientWidth}px;height:${ta.clientHeight}px`; document.body.appendChild(m); return m; },
  reflow(ta, p) {
    const nb = nbCur(), meas = NB._meas(ta); let firstMoved = null;
    for (let i = p; i < nb.pages.length; i++) {
      let text = nb.pages[i] || '', moved = ''; meas.value = text;
      while (meas.scrollHeight > meas.clientHeight + 2 && text.length) {
        const m = text.match(/(\s*\S+\s*|\s+)$/); const ch = m ? m[0] : text.slice(-1);
        text = text.slice(0, -ch.length); moved = ch + moved; meas.value = text;
      }
      if (!moved) break;
      moved = moved.replace(/^\n/, '').replace(/^[ \t]+/, '');
      nb.pages[i] = text; nbEnsure(nb, i + 2);
      const nxt = nb.pages[i + 1] || '';
      nb.pages[i + 1] = moved + (nxt ? (/[\s]$/.test(moved) ? '' : ' ') + nxt : '');
      if (firstMoved == null) firstMoved = moved.length;
    }
    meas.remove();
    // оновлюємо видимі сторінки
    document.querySelectorAll('#nb-stage .nb-ta[data-p]').forEach(t => { const v = nb.pages[+t.dataset.p] || ''; if (t.value !== v) t.value = v; });
    nbCount();
    return firstMoved;
  },
  fit(ta) { if (ta.scrollHeight > ta.clientHeight + 2) { NB.reflow(ta, +ta.dataset.p); nbSave(); } },
  input(ta) {
    const nb = nbCur(), p = +ta.dataset.p; nb.pages[p] = ta.value;
    if (ta.scrollHeight > ta.clientHeight + 2) {
      if (NB._turn) { clearTimeout(NB._re); NB._re = setTimeout(() => document.body.contains(ta) && NB.input(ta), 400); nbSave(); return; }
      const caretEnd = ta.selectionStart >= ta.value.length - 1;
      const moved = NB.reflow(ta, p);
      if (caretEnd && moved != null) {
        const nextVisible = document.querySelector(`#nb-stage .nb-ta[data-p="${p + 1}"]`);
        if (nextVisible) NB._focus(p + 1, moved); else NB.go(1, [p + 1, moved]);
      }
    }
    nbSave();
  },
  tkey(e, ta) {
    const p = +ta.dataset.p;
    if (e.key === 'Backspace' && ta.selectionStart === 0 && ta.selectionEnd === 0 && p > 0) {
      e.preventDefault(); const prevLen = (nbCur().pages[p - 1] || '').length;
      if (document.querySelector(`#nb-stage .nb-ta[data-p="${p - 1}"]`)) NB._focus(p - 1, prevLen); else NB.go(-1, [p - 1, prevLen]);
    }
  },
  // ── покупки ──
  _items(p) { const nb = nbCur(); if (!Array.isArray(nb.pages[p])) nb.pages[p] = []; return nb.pages[p]; },
  item(p, r, v) { const a = NB._items(p); while (a.length <= r) a.push({ t: '', c: false }); a[r].t = v; nbSave(); },
  chk(p, r, el) { const a = NB._items(p); while (a.length <= r) a.push({ t: '', c: false }); a[r].c = !a[r].c; el.classList.toggle('on', a[r].c); nbSave(); },
  key(e, p, r) {
    const row = (pp, rr) => document.querySelector(`#nb-stage .nb-in[data-p="${pp}"][data-r="${rr}"]`);
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (r < NB_LINES - 1) row(p, r + 1).focus();
      else if (row(p + 1, 0)) row(p + 1, 0).focus();
      else NB.go(1, [p + 1, 'row0']);
    }
    if (e.key === 'ArrowUp' && r > 0) { e.preventDefault(); row(p, r - 1).focus(); }
    if (e.key === 'Backspace' && !e.target.value && r > 0) { e.preventDefault(); row(p, r - 1).focus(); }
  },
  copy() {
    const nb = nbCur(); let txt;
    if (nb.kind === 'shop') { const list = nb.pages.flat().filter(x => x && x.c && x.t.trim()).map(x => '• ' + x.t.trim()); if (!list.length) return toast('Відміть галочками, що треба купити'); txt = list.join('\n'); }
    else { const p = S.ui.nbPage || 0; txt = nbSpread() ? [nb.pages[p], nb.pages[p + 1]].filter(Boolean).join('\n') : (nb.pages[p] || ''); }
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(nb.kind === 'shop' ? 'Список скопійовано 🛒' : 'Скопійовано')).catch(() => openModal(`<h3>Скопіюй</h3><textarea rows="10" readonly>${esc(txt)}</textarea><div class="m-foot"><button class="btn" onclick="closeModal()">Готово</button></div>`));
  },
  uncheck() { const nb = nbCur(); nb.pages.forEach(pg => Array.isArray(pg) && pg.forEach(x => x.c = false)); persist(); render(); },
  delPage() {
    const nb = nbCur(), p = S.ui.nbPage || 0, n = nbSpread() ? 2 : 1;
    if (!confirm(n === 2 ? 'Перенести ці дві сторінки в кошик?' : 'Перенести цю сторінку в кошик?')) return;
    const removed = nb.pages.splice(p, n);
    if (removed.some(x => Array.isArray(x) ? x.some(i => i && i.t) : x)) toTrash('pages', { nbId: nb.id, nbName: nb.name, index: p, pages: removed });
    if (!nb.pages.length) nb.pages = [nbEmpty(nb)];
    S.ui.nbPage = Math.max(0, Math.min(p, nb.pages.length - 1)); if (nbSpread()) S.ui.nbPage -= S.ui.nbPage % 2;
    persist(); render(); toast('Сторінки в кошику (Полиця → 🗑)');
  },
  undo() { const t = NB._last; if (t && document.body.contains(t)) { t.focus(); document.execCommand('undo'); NB.input(t); } else toast('Спершу постав курсор на сторінку'); },
  editMode() { S.ui.nbEdit = !S.ui.nbEdit; persist(false); render(); },
  move(id, d) { const list = notebooks(), i = list.findIndex(n => n.id === id), j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; commit(); },
  edit(id) {
    const nb = id ? notebooks().find(n => n.id === id) : { name: '', cover: 'leopard', kind: 'text' };
    openModal(`<h3>${id ? 'Зошит' : 'Новий зошит'}</h3>
      <div class="field"><label>Назва</label><input id="nb-name" value="${esc(nb.name)}" autofocus></div>
      ${id ? '' : `<div class="field"><label>Тип</label>${seg('nb-kind', { text: '✍ Записи', shop: '🛒 Список з галочками' }, nb.kind)}</div>`}
      <div class="field"><label>Обкладинка</label><div class="pgrid" id="nb-covers">${Object.entries(NB_COVERS).map(([k, n]) => `<button type="button" class="popt ${k === nb.cover ? 'on' : ''}" data-v="${k}" onclick="this.parentNode.querySelectorAll('.popt').forEach(b=>b.classList.toggle('on',b===this))"><div class="pswatch" style="height:90px;background:url(notebook/cover-${k}.jpg) center/cover"></div>${n}</button>`).join('')}</div></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="NB.del('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="NB.save('${id || ''}')">Зберегти</button></div>`);
  },
  save(id) {
    const name = val('nb-name'); if (!name) return toast('Назви зошит');
    const on = document.querySelector('#nb-covers .popt.on'); const cover = on ? on.dataset.v : 'leopard';
    if (id) Object.assign(notebooks().find(n => n.id === id), { name, cover });
    else { const kind = segVal('nb-kind') || 'text'; notebooks().push({ id: uid(), name, cover, kind, pages: [kind === 'shop' ? [] : ''] }); }
    closeModal(); commit();
  },
  del(id) { if (!confirm('Перенести зошит у кошик? Його можна буде відновити 30 днів.')) return; const nb = notebooks().find(n => n.id === id); toTrash('notebook', nb); S.notebooks = notebooks().filter(n => n.id !== id); S.ui.nbOpen = null; closeAllModals(); commit(); toast('Зошит у кошику'); },
};
// перехід між «розворотом» і однією сторінкою при зміні ширини вікна
let nbWasSpread = nbSpread();
addEventListener('resize', () => { const s = nbSpread(); if (s !== nbWasSpread && S.ui.view === 'notes' && nbCur()) { nbWasSpread = s; if (s) S.ui.nbPage -= (S.ui.nbPage || 0) % 2; render(); } nbWasSpread = s; });

function nbZoom() { const avail = innerHeight - (innerWidth < 700 ? 230 : 210); return Math.max(.62, Math.min(1, avail / 666)).toFixed(3); }
addEventListener('resize', () => { const f = document.querySelector('.nb-fit'); if (f) f.style.zoom = nbZoom(); });
/* ── кошик: зошити, сторінки, нотатки (30 днів) ── */
function toTrash(kind, data) { S.trash = S.trash || []; S.trash.push({ id: uid(), kind, when: Date.now(), data: JSON.parse(JSON.stringify(data)) }); }
function purgeTrash() { if (!S.trash) return; const n = S.trash.length; S.trash = S.trash.filter(t => Date.now() - t.when < 30 * 864e5); if (S.trash.length !== n) persist(); }
window.Tr = {
  open() {
    purgeTrash(); const list = (S.trash || []).slice().reverse();
    const label = t => t.kind === 'notebook' ? `📓 Зошит «${esc(t.data.name)}»` : t.kind === 'pages' ? `📄 ${t.data.pages.length === 2 ? 'Дві сторінки' : 'Сторінка'} з «${esc(t.data.nbName)}»` : `📝 Нотатка: ${esc(String(t.data.text).slice(0, 40))}`;
    const prev = t => t.kind === 'pages' ? esc(t.data.pages.map(x => Array.isArray(x) ? x.map(i => i && i.t).filter(Boolean).join(', ') : x).join(' ').slice(0, 90)) : '';
    openModal(`<h3>🗑 Кошик</h3><p class="muted tiny" style="margin-bottom:8px">Тут лежить видалене. Через 30 днів зникає саме.</p>
      ${list.map(t => { const left = 30 - Math.floor((Date.now() - t.when) / 864e5); return `<div class="pay"><div class="body"><div>${label(t)}</div><div class="tiny muted">${prev(t) ? prev(t) + ' · ' : ''}зникне через ${days(left)}</div></div><button class="btn ghost sm" onclick="Tr.restore('${t.id}')">Відновити</button><button class="act x" title="Видалити назавжди" onclick="Tr.kill('${t.id}')">×</button></div>`; }).join('') || '<div class="empty">Кошик порожній</div>'}
      <div class="m-foot">${list.length ? '<button class="btn danger" onclick="Tr.empty()">Очистити кошик</button>' : ''}<button class="btn" onclick="closeModal()">Закрити</button></div>`);
  },
  restore(id) {
    const t = S.trash.find(x => x.id === id); if (!t) return;
    if (t.kind === 'notebook') notebooks().push(t.data);
    if (t.kind === 'pages') { const nb = notebooks().find(n => n.id === t.data.nbId); if (nb) nb.pages.splice(Math.min(t.data.index, nb.pages.length), 0, ...t.data.pages); else notebooks().push({ id: uid(), name: t.data.nbName + ' (відновлено)', cover: 'leopard', kind: Array.isArray(t.data.pages[0]) ? 'shop' : 'text', pages: t.data.pages }); }
    if (t.kind === 'note') S.notes.unshift(t.data);
    S.trash = S.trash.filter(x => x.id !== id); commit(); Tr.open(); toast('Відновлено');
  },
  kill(id) { if (!confirm('Видалити назавжди?')) return; S.trash = S.trash.filter(x => x.id !== id); commit(); Tr.open(); },
  empty() { if (!confirm('Очистити кошик назавжди?')) return; S.trash = []; commit(); Tr.open(); },
};
function vNotes() {
  const nb = nbCur();
  if (nb) {
    let p = Math.min(S.ui.nbPage || 0, nb.pages.length - 1); if (nbSpread()) p -= p % 2; S.ui.nbPage = p;
    setTimeout(() => { const st = $('#nb-stage'); if (st) { nbBind(st); nbCount(); st.querySelectorAll('.nb-ta').forEach(ta => NB.fit(ta)); } }, 0);
    return `<div class="nb-top"><button class="btn ghost sm" onclick="NB.close()">‹ Полиця</button><h2>${esc(nb.name)}</h2><span class="muted small" id="nb-count"></span><span style="flex:1"></span>
      ${nb.kind === 'shop' ? `<button class="btn ghost sm" onclick="NB.uncheck()">Зняти галочки</button><button class="btn sm" onclick="NB.copy()">📋 Скопіювати відмічене</button>` : `<button class="btn ghost sm" onclick="NB.copy()">📋 Скопіювати</button>`}
      <button class="act" title="Скасувати (повернути стерте)" onclick="NB.undo()">↶</button><button class="act" title="Сторінку в кошик" onclick="NB.delPage()">🗑</button><button class="act" title="Назва й обкладинка" onclick="NB.edit('${nb.id}')">✎</button></div>
      <div class="nb-fit" style="zoom:${nbZoom()}">${nbStageHTML(nb)}</div>
      <div class="nb-nav"><button class="btn ghost sm" onclick="NB.go(-1)">‹ Назад</button><span class="muted tiny">потягни за край сторінки або натисни на куточок</span><button class="btn ghost sm" onclick="NB.go(1)">Далі ›</button></div>`;
  }
  const ed = S.ui.nbEdit, tr = (S.trash || []).length, ns = S.ui.ntSub || 'nb';
  const nhead = `<div class="subtabs">${seg('ntsub', { nb: '📓 Зошити', kino: `📺 Кіно${knList().length ? ' · ' + knList().length : ''}` }, ns).replace('class="seg"', 'class="seg" onchange="Kn.sub(segVal(\'ntsub\'))"')}</div>`;
  if (ns === 'kino') return nhead + vKino();
  return nhead + `<div class="card-h" style="margin:4px 2px 14px"><h2>📓 Мої зошити</h2><button class="btn ghost sm" onclick="Tr.open()">🗑 Кошик${tr ? ' · ' + tr : ''}</button><button class="btn ${ed ? '' : 'ghost'} sm" onclick="NB.editMode()">${ed ? '✓ Готово' : '✎ Редагувати'}</button><button class="btn sm" onclick="NB.edit()">+ Новий зошит</button></div>
    <div class="shelf ${ed ? 'editing' : ''}">${notebooks().map((n, i, arr) => `<div class="nb-wrap"><button class="nb-cover" onclick="${ed ? `NB.edit('${n.id}')` : `NB.open('${n.id}')`}" style="background-image:url(notebook/cover-${n.cover}.jpg)"><span class="nb-label"><b>${esc(n.name)}</b><i></i><i></i><small>${n.kind === 'shop' ? '🛒 список' : `${n.pages.length} ${plural(n.pages.length, 'сторінка', 'сторінки', 'сторінок')}`}</small></span></button>
      ${ed ? `<div class="nb-tools">${i > 0 ? `<button class="act" title="Лівіше" onclick="NB.move('${n.id}',-1)">‹</button>` : '<span></span>'}<button class="act" title="Назва й обкладинка" onclick="NB.edit('${n.id}')">✎</button><button class="act x" title="У кошик" onclick="NB.del('${n.id}')">🗑</button>${i < arr.length - 1 ? `<button class="act" title="Правіше" onclick="NB.move('${n.id}',1)">›</button>` : '<span></span>'}</div>` : ''}</div>`).join('')}</div>`;
}

/* ═══════════════ КІНО ═══════════════ */
const KN_TYPES = { film: ['Фільм', '🎬', 'brown'], series: ['Серіал', '📺', 'beige'], cartoon: ['Мультик', '🧸', 'black'], yt: ['YouTube', '▶', 'black'] };
const KN_ST = { want: ['Хочу подивитись', 'Хочу'], watching: ['Дивлюсь', 'Дивлюсь'], done: ['Подивилась', 'Подивилась'], drop: ['Кинула', 'Кинула'] };
const KN_GENRES = ['Комедія', 'Драма', 'Жахи', 'Трилер', 'Детектив', 'Кримінал', 'Фантастика', 'Фентезі', 'Романтика', 'Пригоди', 'Бойовик', 'Аніме', 'Документальне', 'Історичне', 'Сімейне', 'Мюзикл'];
const KN_SITES = ['Netflix', 'MEGOGO', 'Sweet.tv', 'Kyivstar TV', 'Prime Video', 'Disney+', 'HBO Max', 'YouTube', 'Кінотеатр', 'uakino', 'Telegram'];
// кольори телевізора (ретро-фільтри)
const KN_COLORS = {
  orig: ['Як є', 'none'],
  wine: ['Бордо', 'sepia(1) saturate(3.2) hue-rotate(-38deg) brightness(.78)'],
  cherry: ['Вишня', 'sepia(1) saturate(4.5) hue-rotate(-50deg) brightness(.9)'],
  mustard: ['Гірчиця', 'sepia(1) saturate(2.6) hue-rotate(8deg) brightness(1.02)'],
  olive: ['Оливка', 'sepia(1) saturate(1.8) hue-rotate(38deg) brightness(.85)'],
  mint: ['М\'ята', 'sepia(.9) saturate(1.6) hue-rotate(110deg) brightness(1.05)'],
  teal: ['Бірюза', 'sepia(1) saturate(2.2) hue-rotate(140deg) brightness(.85)'],
  powder: ['Пудра', 'sepia(.7) saturate(1.8) hue-rotate(-30deg) brightness(1.18)'],
  bw: ['Ч/б', 'grayscale(1) contrast(1.1)'],
};
const KN_TV = { brown: [1.539, [8.84, 10.63, 65.77, 79.36]], beige: [1.5333, [6.47, 11.83, 71.69, 88.49]], black: [1.4615, [7.92, 10.75, 73.06, 81.14]] };
const knList = () => { if (!S.movies) S.movies = []; return S.movies; };
const knGet = id => knList().find(m => m.id === id);
const knYt = u => { const m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : null; };

function knTV(m, big) {
  const model = m.tv || KN_TYPES[m.type][2], [ar, s] = KN_TV[model];
  const scr = `left:${s[0] - .6}%;top:${s[1] - .8}%;width:${s[2] - s[0] + 1.2}%;height:${s[3] - s[1] + 1.6}%`;
  return `<div class="kn-tv ${big ? 'big' : ''}" style="aspect-ratio:${ar}">
    <div class="kn-screen" style="${scr}">${m.poster ? `<div class="kn-poster" style="background-image:url('${esc(m.poster)}')"></div>` : `<div class="kn-noposter"><span>${esc(m.title || '...')}</span></div>`}<div class="kn-lace"></div><div class="kn-glass"></div></div>
    <img class="kn-frame" src="tv/tv-${model}.webp" alt="" style="filter:${KN_COLORS[m.color || 'orig'][1]}" draggable="false"></div>`;
}

window.Kn = {
  sub(v) { S.ui.ntSub = v; persist(false); render(); },
  f(k, v) { S.ui.kn = S.ui.kn || {}; S.ui.kn[k] = S.ui.kn[k] === v ? null : v; persist(false); render(); },
  edit(id, type) {
    const m = id ? JSON.parse(JSON.stringify(knGet(id))) : { type: type || (S.ui.kn && S.ui.kn.type) || 'film', status: 'done', genres: [], rating: null, date: today(), color: 'orig' };
    Kn._d = m; Kn._id = id; Kn._form();
  },
  _form() {
    const m = Kn._d, id = Kn._id;
    const g = [...new Set([...KN_GENRES, ...knList().flatMap(x => x.genres || []), ...(m.genres || [])])];
    openModal(`<h3>${id ? '✎ ' + esc(m.title) : '📺 Додати'}</h3>
      <div class="kn-edit-top">
        <div class="kn-edit-tv">${knTV(m, true)}
          <div class="kn-colors">${Object.entries(KN_COLORS).map(([k, [n, f]]) => `<button type="button" title="${n}" class="kn-sw ${(m.color || 'orig') === k ? 'on' : ''}" onclick="Kn._set('color','${k}')"><img src="tv/tv-${m.tv || KN_TYPES[m.type][2]}.webp" style="filter:${f}" alt=""></button>`).join('')}</div>
          <div class="kn-models">${Object.keys(KN_TV).map(k => `<button type="button" class="chip ${(m.tv || KN_TYPES[m.type][2]) === k ? 'on' : ''}" onclick="Kn._set('tv','${k}')">${{ brown: 'Коричневий', beige: 'Бежевий', black: 'Чорний' }[k]}</button>`).join('')}</div>
        </div>
        <div class="kn-edit-main">
          <div class="rc-tags">${Object.entries(KN_TYPES).map(([k, [n, ic]]) => `<button type="button" class="chip ${m.type === k ? 'on' : ''}" onclick="Kn._set('type','${k}')">${ic} ${n}</button>`).join('')}</div>
          ${m.type === 'yt' ? `<div class="field"><label>Посилання на відео</label><div class="row-btn"><input id="kn-url" value="${esc(m.url || '')}" placeholder="https://youtu.be/…" onchange="Kn.yt()"><button class="btn ghost sm" onclick="Kn.yt()">Підтягнути</button></div></div>` : ''}
          <div class="field"><label>Назва</label><input id="kn-title" value="${esc(m.title || '')}" ${id ? '' : 'autofocus'} placeholder="${m.type === 'yt' ? 'Назва відео' : 'Наприклад, Інтерстеллар'}"></div>
          <div class="field"><label>Статус</label><div class="rc-tags">${Object.entries(KN_ST).map(([k, [n]]) => `<button type="button" class="chip ${m.status === k ? 'on' : ''}" onclick="Kn._set('status','${k}')">${n}</button>`).join('')}</div></div>
          <div class="field"><label>Оцінка</label><div class="kn-rate">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button type="button" class="${m.rating === n ? 'on' : ''} ${m.rating && n <= m.rating ? 'lit' : ''}" onclick="Kn._set('rating',${n})">${n}</button>`).join('')}</div></div>
        </div>
      </div>
      ${m.type === 'series' || m.type === 'cartoon' && m.season ? `<div class="row3"><div class="field"><label>Сезон</label><input id="kn-season" inputmode="numeric" value="${m.season ?? ''}" placeholder="1"></div><div class="field"><label>Серія</label><input id="kn-ep" inputmode="numeric" value="${m.episode ?? ''}" placeholder="1"></div><div class="field"><label>Всього сезонів</label><input id="kn-seasons" inputmode="numeric" value="${m.seasons ?? ''}" placeholder="?"></div></div>` : ''}
      <div class="field"><label>Жанр <span class="tiny muted">(можна кілька)</span></label><div class="rc-tags" id="kn-genres">${g.map(x => `<button type="button" class="chip ${(m.genres || []).includes(x) ? 'on' : ''}" onclick="this.classList.toggle('on')">${esc(x)}</button>`).join('')}</div>
        <input id="kn-gnew" placeholder="+ свій жанр (через кому)" style="margin-top:6px"></div>
      <div class="row2"><div class="field"><label>Де дивилась</label><input id="kn-site" list="kn-sites" value="${esc(m.site || '')}" placeholder="Netflix, MEGOGO…"><datalist id="kn-sites">${KN_SITES.map(s => `<option>${s}</option>`).join('')}</datalist></div>
        <div class="field"><label>Дата</label><input id="kn-date" type="date" value="${m.date || ''}"></div></div>
      <div class="field"><label>Постер</label><div class="row-btn"><label class="btn ghost sm">📷 Своя картинка<input type="file" accept="image/*" class="hidden" onchange="Kn.photo(this.files[0])"></label><input id="kn-poster" value="${m.poster && !m.poster.startsWith('data:') ? esc(m.poster) : ''}" placeholder="або встав посилання на картинку" onchange="Kn._collect();Kn._d.poster=this.value.trim()||null;Kn._form()">${m.poster ? `<button class="btn ghost sm" onclick="Kn._set('poster',null)">Прибрати</button>` : ''}</div><div class="tiny muted" style="margin-top:4px">Можна також скопіювати картинку і натиснути Ctrl+V прямо тут</div></div>
      <div class="field"><label>Мій відгук</label><textarea id="kn-review" rows="4" placeholder="Що сподобалось, що ні, кому порадити…">${esc(m.review || '')}</textarea></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Kn.del('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Kn.save()">Зберегти</button></div>`,
      o => { o.querySelector('.modal').classList.add('wide'); o.addEventListener('paste', e => { const f = [...((e.clipboardData || {}).files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); Kn.photo(f); } }); });
  },
  _collect() {
    const m = Kn._d, num = k => { const v = val(k); return v === '' ? null : Math.max(0, parseInt(v) || 0); };
    if ($('#kn-title')) m.title = val('kn-title');
    if ($('#kn-url')) m.url = val('kn-url');
    if ($('#kn-season')) { m.season = num('kn-season'); m.episode = num('kn-ep'); m.seasons = num('kn-seasons'); }
    if ($('#kn-genres')) m.genres = [...document.querySelectorAll('#kn-genres .chip.on')].map(b => b.textContent).concat(val('kn-gnew').split(',').map(s => s.trim()).filter(Boolean)).filter((x, i, a) => a.indexOf(x) === i);
    if ($('#kn-site')) { m.site = val('kn-site'); m.date = val('kn-date'); m.review = $('#kn-review').value.trim(); }
  },
  _set(k, v) { Kn._collect(); const m = Kn._d; if (k === 'rating' && m.rating === v) v = null; m[k] = v; if (k === 'type') { delete m.tv; if (v === 'series' && m.season == null) { m.season = 1; m.episode = 1; } } if (k === 'status' && v === 'done' && !m.date) m.date = today(); Kn._form(); },
  photo(f) {
    if (!f) return; const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onload = () => { const max = 260, k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); Kn._collect(); Kn._d.poster = c.toDataURL('image/jpeg', .6); Kn._form(); }; img.src = rd.result; };
    rd.readAsDataURL(f);
  },
  async yt() {
    Kn._collect(); const m = Kn._d, id = knYt(m.url);
    if (!id) return toast('Не схоже на посилання YouTube');
    m.poster = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; Kn._form();
    try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); const j = await r.json(); if (j.title) { Kn._collect(); if (!Kn._d.title) Kn._d.title = j.title; if (j.author_name && !Kn._d.site) Kn._d.site = 'YouTube · ' + j.author_name; Kn._form(); } } catch (e) { toast('Картинку взяла, назву впиши сама'); }
  },
  save() {
    Kn._collect(); const m = Kn._d;
    if (!m.title) return toast('Впиши назву');
    if (Kn._id) { const i = knList().findIndex(x => x.id === Kn._id); knList()[i] = { ...m, id: Kn._id }; }
    else knList().unshift({ ...m, id: uid(), created: today() });
    closeAllModals(); commit(); toast('Збережено 📺');
  },
  del(id) { if (!confirm('Видалити з кіно?')) return; const undo = snapshot(); S.movies = knList().filter(m => m.id !== id); closeAllModals(); commit(); toast('Видалено', undo); },
  ep(id, e) { e && e.stopPropagation(); const m = knGet(id); m.episode = (m.episode || 0) + 1; if (m.status === 'want') m.status = 'watching'; commit(); },
  season(id, e) { e && e.stopPropagation(); const m = knGet(id); m.season = (m.season || 0) + 1; m.episode = 1; commit(); },
};

function knCard(m) {
  const t = KN_TYPES[m.type];
  return `<div class="kn-card" onclick="Kn.edit('${m.id}')" role="button" tabindex="0">
    ${knTV(m)}
    <div class="kn-info"><b class="kn-title">${esc(m.title)}</b>
      <div class="tiny muted">${t[1]} ${t[0]}${m.genres && m.genres.length ? ' · ' + esc(m.genres.slice(0, 2).join(', ')) : ''}${m.site ? ' · ' + esc(m.site) : ''}</div>
      <div class="kn-row"><span class="kn-st kn-${m.status}">${KN_ST[m.status][1]}</span>${m.rating ? `<span class="kn-score">★ ${m.rating}<small>/10</small></span>` : ''}${m.status === 'done' && m.date ? `<span class="tiny muted">${fmtDate(m.date)}</span>` : ''}</div>
      ${m.type === 'series' || m.season ? `<div class="kn-ep"><span>Сезон ${m.season || 1}${m.seasons ? '/' + m.seasons : ''} · серія ${m.episode || 1}</span><button class="act" title="Наступна серія" onclick="Kn.ep('${m.id}',event)">+1 серія</button><button class="act" title="Наступний сезон" onclick="Kn.season('${m.id}',event)">+сезон</button></div>` : ''}
    </div></div>`;
}

function vKino() {
  const f = S.ui.kn || {}, q = (S.ui.knQ || '').toLowerCase(), all = knList();
  const order = { watching: 0, want: 1, done: 2, drop: 3 };
  let list = all.filter(m => (!f.type || m.type === f.type) && (!f.st || m.status === f.st) && (!q || m.title.toLowerCase().includes(q) || (m.review || '').toLowerCase().includes(q) || (m.genres || []).some(g => g.toLowerCase().includes(q))));
  list = list.slice().sort((a, b) => order[a.status] - order[b.status] || (b.date || b.created || '').localeCompare(a.date || a.created || ''));
  const yr = today().slice(0, 4), doneYr = all.filter(m => m.status === 'done' && (m.date || '').startsWith(yr));
  const cnt = k => doneYr.filter(m => m.type === k).length;
  const chips = (key, map) => `<button class="chip ${!f[key] ? 'on' : ''}" onclick="S.ui.kn=S.ui.kn||{};S.ui.kn.${key}=null;persist(false);render()">Усе</button>` + Object.entries(map).map(([k, v]) => `<button class="chip ${f[key] === k ? 'on' : ''}" onclick="Kn.f('${key}','${k}')">${key === 'type' ? v[1] + ' ' : ''}${key === 'type' ? { film: 'Фільми', series: 'Серіали', cartoon: 'Мультики', yt: 'YouTube' }[k] : v[1]}</button>`).join('');
  let body;
  if (!all.length) body = `<div class="kn-empty"><div class="kn-empty-tv">${knTV({ type: 'film', title: 'Тут буде твоє кіно' }, true)}</div><p>Подивилась щось? Натисни «+ Додати» і запиши назву, оцінку й враження. Серіалам можна відмічати серії.</p></div>`;
  else if (!list.length) body = '<div class="empty">Нічого не знайдено</div>';
  else if (f.byGenre) {
    const groups = {}; list.forEach(m => ((m.genres && m.genres.length) ? m.genres : ['Без жанру']).forEach(g => (groups[g] = groups[g] || []).push(m)));
    body = Object.keys(groups).sort((a, b) => a === 'Без жанру' ? 1 : b === 'Без жанру' ? -1 : groups[b].length - groups[a].length).map(g => `<div class="kn-group"><h3>${esc(g)} <span class="muted small">${groups[g].length}</span></h3><div class="kn-grid">${groups[g].map(knCard).join('')}</div></div>`).join('');
  } else body = `<div class="kn-grid">${list.map(knCard).join('')}</div>`;
  return `<div class="kn-head tex tex-lace"><div><h2>📺 Кіно</h2><div class="small">${doneYr.length ? `У ${yr} подивилась: ${[['film', 'фільм', 'фільми', 'фільмів'], ['series', 'серіал', 'серіали', 'серіалів'], ['cartoon', 'мультик', 'мультики', 'мультиків'], ['yt', 'відео', 'відео', 'відео']].filter(([k]) => cnt(k)).map(([k, a, b, c]) => cnt(k) + ' ' + plural(cnt(k), a, b, c)).join(', ')}` : 'Фільми, серіали, мультики і YouTube'}</div></div><button class="btn" onclick="Kn.edit()">+ Додати</button></div>
    <div class="toolbar"><input placeholder="🔍 Назва, жанр або слово з відгуку…" value="${esc(S.ui.knQ || '')}" oninput="S.ui.knQ=this.value;render();const s=document.querySelector('#view .toolbar input');s.focus();s.setSelectionRange(s.value.length,s.value.length)"><button class="btn ${f.byGenre ? '' : 'ghost'} sm" onclick="Kn.f('byGenre',true)">🎭 За жанрами</button></div>
    <div class="rc-filter">${chips('type', KN_TYPES)}</div>
    <div class="rc-filter" style="margin-top:-6px">${chips('st', KN_ST)}</div>
    ${body}`;
}

/* ═══════════════ ЗАПАСИ ═══════════════ */
const ST_STATUS = { ok: ['Є', 'st-ok'], low: ['Майже закінчилось', 'st-low'], out: ['Немає', 'st-out'] };
const ST_UNITS = ['шт', 'пачка', 'пляшка', 'банка', 'упаковка', 'кг', 'г', 'л', 'мл'];
function stockData() {
  if (!S.stock) {
    const f = (name, print, subs = []) => ({ id: uid(), name, print, subs });
    S.stock = {
      folders: [
        f('Їжа', 'leopard', ['Хлібне', 'Молочне', 'Солодке', "М'ясне", 'Крупи й макарони', 'Овочі й фрукти', 'Консерви', 'Заморожене', 'Спеції й соуси', 'Напої']),
        f('Гігієна', 'lace'), f('Косметика', 'redcroc'), f('Дім', 'bambi'), f('Кіт', 'leopard2'),
        f('Одяг і аксесуари', 'blackcroc', ['Одяг', 'Взуття', 'Аксесуари']), f('Хобі', 'zebra'), f('Інше', 'python'),
      ],
      items: [], buy: [], style: { colors: [], want: '', avoid: '' },
    };
  }
  return S.stock;
}
const stFolder = id => stockData().folders.find(f => f.id === id);
const stItem = id => stockData().items.find(i => i.id === id);
function stStatus(it) {
  if (it.qty != null && it.qty !== '') {
    const q = +it.qty;
    if (q <= 0) return 'out';
    if (it.min != null && it.min !== '' && q < +it.min) return 'low';
    return 'ok';
  }
  return it.status || 'ok';
}
const stShort = it => (it.qty != null && it.qty !== '' && it.min != null && it.min !== '') ? Math.max(0, +it.min - +it.qty) : 0;
const stNeeds = it => stStatus(it) !== 'ok';
function stQtyText(it) {
  if (it.qty == null || it.qty === '') return '';
  const q = +it.qty;
  let t = `${q % 1 ? q.toFixed(1) : q} ${it.unit || 'шт'}`;
  if (it.size) { const tot = q * +it.size; t += ` (${tot % 1 ? tot.toFixed(0) : tot} ${it.sizeUnit || 'г'})`; }
  return t;
}
function stAgo(d) { if (!d) return ''; const n = daysBetween(d, today()); return n <= 0 ? 'куплено сьогодні' : n === 1 ? 'куплено вчора' : `куплено ${days(n)} тому`; }
const stNorm = s => String(s || '').toLowerCase().replace(/[^a-zа-яіїєґ0-9 ]/gi, '').trim();
const stStem = s => stNorm(s).split(' ').map(w => w.slice(0, Math.max(4, w.length - 2))).join(' ');
function stFind(name) { const k = stStem(name); if (!k) return null; return stockData().items.find(i => stStem(i.name) === k) || stockData().items.find(i => stStem(i.name).startsWith(k) || k.startsWith(stStem(i.name))); }
// що треба обов'язково докупити
const stMust = () => stockData().items.filter(stNeeds).sort((a, b) => (stStatus(a) === 'out' ? 0 : 1) - (stStatus(b) === 'out' ? 0 : 1));
// автоматично тримаємо такі речі в списку «Купити»
function stSyncBuy() {
  const st = stockData();
  st.items.forEach(it => {
    const has = st.buy.find(b => b.itemId === it.id);
    if (stNeeds(it) && !has) st.buy.push({ id: uid(), itemId: it.id, name: it.name, folder: it.folder, qty: Math.max(1, Math.ceil(stShort(it))), done: false, auto: true });
    if (!stNeeds(it) && has && has.auto && !has.done) st.buy = st.buy.filter(b => b !== has);
  });
}
const ST_ENV = { 'Їжа': /їж/i, 'Кіт': /кіт/i, 'Гігієна': /гігієн/i, 'Косметика': /гігієн|космет/i, 'Дім': /дім|гігієн/i };
const ST_CAT = { 'Їжа': 'Їжа', 'Гігієна': 'Гігієна', 'Косметика': 'Косметика', 'Дім': 'Хімія для дому', 'Кіт': 'Кіт', 'Одяг і аксесуари': 'Одяг', 'Хобі': 'Хобі', 'Інше': 'Інше' };
const stEnvFor = folderName => { const re = ST_ENV[folderName]; return re ? B().envelopes.find(e => re.test(e.name)) : null; };

window.St = {
  sub(s) { S.ui.stSub = s; persist(false); render(); },
  fold(id) { S.ui.stFold = S.ui.stFold || {}; S.ui.stFold[id] = !S.ui.stFold[id]; persist(false); render(); },
  search(v) { S.ui.stQ = v; render(); const s = $('#st-q'); if (s) { s.focus(); s.setSelectionRange(v.length, v.length); } },
  step(id, d) {
    const it = stItem(id); if (it.qty == null || it.qty === '') { it.qty = 0; }
    it.qty = Math.max(0, Math.round((+it.qty + d) * 10) / 10);
    if (d > 0) it.bought = today();
    stSyncBuy(); commit();
    if (d < 0 && stNeeds(it)) toast(stStatus(it) === 'out' ? `«${it.name}» закінчилось → у «Купити»` : `«${it.name}» менше мінімуму → у «Купити»`);
  },
  cycle(id) { const it = stItem(id); const o = ['ok', 'low', 'out']; it.status = o[(o.indexOf(stStatus(it)) + 1) % 3]; if (it.status === 'ok') it.bought = it.bought || today(); stSyncBuy(); commit(); },
  edit(id, preset = {}) {
    const st = stockData();
    const it = id ? stItem(id) : { name: preset.name || '', folder: preset.folder || st.folders[0].id, sub: preset.sub || '', qty: '', unit: 'шт', size: '', sizeUnit: 'г', min: '', status: 'ok', place: '', expiry: '', bought: today(), note: '' };
    const subsOf = fid => (stFolder(fid) || {}).subs || [];
    openModal(`<h3>${id ? 'Річ у запасах' : 'Нова річ'}</h3>
      <div class="field"><label>Назва</label><input id="si-name" value="${esc(it.name)}" autofocus oninput="St._dup(this.value,'${id || ''}')"><div id="si-dup" class="tiny warn" style="margin-top:4px"></div></div>
      <div class="row2"><div class="field"><label>Папка</label><select id="si-folder" onchange="St._subs()">${st.folders.map(f => `<option value="${f.id}" ${f.id === it.folder ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>
        <div class="field" id="si-subw"><label>Підпапка</label><select id="si-sub"><option value="">—</option>${opts(subsOf(it.folder), it.sub)}</select></div></div>
      <div class="row2"><div class="field"><label>Скільки є</label><input id="si-qty" inputmode="decimal" value="${it.qty ?? ''}" placeholder="напр. 2"></div>
        <div class="field"><label>Чого</label><input id="si-unit" list="st-units" value="${esc(it.unit || 'шт')}"><datalist id="st-units">${ST_UNITS.map(u => `<option value="${u}">`).join('')}</datalist></div></div>
      <div class="row2"><div class="field"><label>В одній (грамовка)</label><input id="si-size" inputmode="decimal" value="${it.size || ''}" placeholder="напр. 400"></div>
        <div class="field"><label>Одиниця</label>${seg('si-su', { 'г': 'г', 'мл': 'мл', 'шт': 'шт' }, it.sizeUnit || 'г')}</div></div>
      <div class="row2"><div class="field"><label>Мінімум, щоб завжди було</label><input id="si-min" inputmode="decimal" value="${it.min ?? ''}" placeholder="напр. 1"></div>
        <div class="field"><label>Стан (якщо не рахуєш)</label>${seg('si-status', { ok: 'Є', low: 'Майже', out: 'Немає' }, it.status || 'ok')}</div></div>
      <p class="muted tiny" style="margin:-4px 0 10px">Якщо вписала «скільки є», стан рахується сам. Мінімум: коли стане менше, річ з'явиться в «Обов'язково докупити».</p>
      <div class="row2"><div class="field"><label>Де лежить</label><input id="si-place" list="st-places" value="${esc(it.place || '')}" placeholder="кухня, шафа, ванна…"><datalist id="st-places">${[...new Set(st.items.map(i => i.place).filter(Boolean))].map(p => `<option value="${esc(p)}">`).join('')}</datalist></div>
        <div class="field"><label>Придатне до</label><input type="date" id="si-exp" value="${it.expiry || ''}"></div></div>
      <div class="row2"><div class="field"><label>Куплено</label><input type="date" id="si-bought" value="${it.bought || ''}"></div><div class="field"><label>Нотатка</label><input id="si-note" value="${esc(it.note || '')}"></div></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="St.del('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="St.save('${id || ''}')">Зберегти</button></div>`);
  },
  _subs() { const f = stFolder(val('si-folder')); const s = $('#si-sub'); s.innerHTML = `<option value="">—</option>` + opts((f && f.subs) || []); $('#si-subw').classList.toggle('hidden', !(f && f.subs.length)); },
  _dup(v, id) { const el = $('#si-dup'); if (!el) return; const f = stFind(v); el.textContent = f && f.id !== id && v.trim().length > 2 ? `⚠ Вже є: «${f.name}»${stQtyText(f) ? ' · ' + stQtyText(f) : ''}` : ''; },
  save(id) {
    const name = val('si-name'); if (!name) return toast('Назви річ');
    const q = val('si-qty'), mn = val('si-min');
    const d = { name, folder: val('si-folder'), sub: val('si-sub'), qty: q === '' ? null : num(q), unit: val('si-unit') || 'шт', size: num(val('si-size')) || null, sizeUnit: segVal('si-su') || 'г', min: mn === '' ? null : num(mn), status: segVal('si-status') || 'ok', place: val('si-place'), expiry: val('si-exp'), bought: val('si-bought'), note: val('si-note') };
    if (id) Object.assign(stItem(id), d); else stockData().items.push({ id: uid(), ...d });
    stSyncBuy(); closeModal(); commit();
  },
  del(id) { if (!confirm('Видалити річ із запасів?')) return; const undo = snapshot(); const st = stockData(); st.items = st.items.filter(i => i.id !== id); st.buy = st.buy.filter(b => b.itemId !== id); closeModal(); commit(); toast('Видалено', undo); },
  folderEdit(id) {
    const f = id ? stFolder(id) : { name: '', subs: [], print: 'leopard' };
    openModal(`<h3>${id ? 'Папка' : 'Нова папка'}</h3>
      <div class="field"><label>Назва</label><input id="sf-name" value="${esc(f.name)}" autofocus></div>
      <div class="field"><label>Підпапки (через кому)</label><textarea id="sf-subs" rows="3">${esc(f.subs.join(', '))}</textarea></div>
      <div class="field"><label>Вигляд</label><div class="pgrid" id="sf-print">${PKEYS.map(k => `<button type="button" class="popt ${k === f.print ? 'on' : ''}" data-v="${k}" onclick="this.parentNode.querySelectorAll('.popt').forEach(b=>b.classList.toggle('on',b===this))">${folderImg(k, 54)}${PRINTS[k]}</button>`).join('')}</div></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="St.folderDel('${id}')">Видалити</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="St.folderSave('${id || ''}')">Зберегти</button></div>`);
  },
  folderSave(id) {
    const name = val('sf-name'); if (!name) return toast('Назви папку');
    const subs = val('sf-subs').split(',').map(s => s.trim()).filter(Boolean);
    const on = document.querySelector('#sf-print .popt.on'); const print = on ? on.dataset.v : 'leopard';
    if (id) Object.assign(stFolder(id), { name, subs, print }); else stockData().folders.push({ id: uid(), name, subs, print });
    closeModal(); commit();
  },
  folderDel(id) {
    const st = stockData(); const n = st.items.filter(i => i.folder === id).length;
    if (!confirm(n ? `У папці ${n} речей. Вони переїдуть в «Інше». Видалити папку?` : 'Видалити папку?')) return;
    const other = st.folders.find(f => f.name === 'Інше' && f.id !== id) || st.folders.find(f => f.id !== id);
    st.items.forEach(i => { if (i.folder === id) { i.folder = other.id; i.sub = ''; } });
    st.buy.forEach(b => { if (b.folder === id) b.folder = other.id; });
    st.folders = st.folders.filter(f => f.id !== id); closeModal(); commit();
  },
  style() {
    const s = stockData().style;
    openModal(`<h3>👗 Мій стиль</h3>
      <div class="field"><label>Кольори, які мені йдуть</label><div class="st-colors" id="sc-list">${s.colors.map((c, i) => `<span class="st-sw" style="background:${c}" title="Прибрати" onclick="stockData().style.colors.splice(${i},1);persist();St.style()"></span>`).join('')}<label class="st-sw add">+<input type="color" class="hidden" onchange="stockData().style.colors.push(this.value);persist();St.style()"></label></div><p class="tiny muted">Натисни на кружечок, щоб прибрати.</p></div>
      <div class="field"><label>✅ Що я хочу бачити у своєму гардеробі</label><textarea id="sc-want" rows="4">${esc(s.want)}</textarea></div>
      <div class="field"><label>⛔ Що НЕ купувати</label><textarea id="sc-avoid" rows="3">${esc(s.avoid)}</textarea></div>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Закрити</button><button class="btn" onclick="const s=stockData().style;s.want=val('sc-want');s.avoid=val('sc-avoid');closeModal();commit()">Зберегти</button></div>`);
  },
  // ── список «Купити» ──
  addBuy() {
    const v = val('sb-inp'); if (!v) return;
    const st = stockData(), ex = stFind(v);
    const folder = val('sb-folder') || (ex ? ex.folder : st.folders[st.folders.length - 1].id);
    st.buy.push({ id: uid(), itemId: ex ? ex.id : null, name: ex ? ex.name : v, folder: ex ? ex.folder : folder, qty: 1, done: false });
    if (ex && stStatus(ex) === 'ok') toast(`⚠ Вдома вже є «${ex.name}»${stQtyText(ex) ? ': ' + stQtyText(ex) : ''}`);
    commit(); setTimeout(() => $('#sb-inp') && $('#sb-inp').focus(), 0);
  },
  _hint(v) { const el = $('#sb-hint'); if (!el) return; const ex = v.trim().length > 2 && stFind(v); el.innerHTML = ex ? `<span class="${stStatus(ex) === 'ok' ? 'warn' : 'muted'}">${stStatus(ex) === 'ok' ? '⚠ Вдома вже є' : 'Вдома:'} «${esc(ex.name)}» ${stQtyText(ex) || ST_STATUS[stStatus(ex)][0].toLowerCase()}</span>` : ''; },
  tick(id) { const b = stockData().buy.find(x => x.id === id); b.done = !b.done; persist(); render(); },
  delBuy(id) { const st = stockData(); st.buy = st.buy.filter(x => x.id !== id); commit(); },
  qtyBuy(id, v) { const b = stockData().buy.find(x => x.id === id); b.qty = num(v) || 1; persist(); },
  bought(ids) {
    const st = stockData();
    const list = (ids || st.buy.filter(b => b.done).map(b => b.id)).map(id => st.buy.find(b => b.id === id)).filter(Boolean);
    if (!list.length) return toast('Відміть галочками, що купила');
    St._bl = list.map(b => b.id);
    openModal(`<h3>🛍 Купила</h3>
      ${list.map(b => `<div class="pay"><div class="body"><div>${esc(b.name)}</div><div class="tiny muted">${esc((stFolder(b.folder) || {}).name || '')}</div></div>
        <input class="st-mini" data-q="${b.id}" inputmode="decimal" value="${b.qty || 1}" title="Скільки купила"><input class="st-mini" data-p="${b.id}" inputmode="decimal" placeholder="₴" oninput="St._bsum()" title="Ціна (необов'язково)"></div>`).join('')}
      <div class="row2" style="margin-top:10px"><div class="field"><label>Сума за все, ₴</label><input id="sb-total" inputmode="decimal" placeholder="напр. 640"></div><div class="field"><label>Дата</label><input type="date" id="sb-date" value="${today()}"></div></div>
      <p class="tiny muted" id="sb-sumhint" style="margin:-4px 0 8px">Можна вписати ціну окремих речей, а решта суми розподілиться між іншими.</p>
      <div class="field"><label>Чим платила</label>${accSeg('f-acc', 'mono')}</div>
      <div class="field"><label>З конвертів</label>${seg('sb-env', { auto: '✉ Розкласти по конвертах', one: 'З одного конверта', none: 'Без конверта' }, 'auto')}<div id="sb-one" class="hidden" style="margin-top:8px">${envSelect('', '— обери конверт —')}</div></div>
      <label class="checks"><label><input type="checkbox" id="sb-nobudget"> Не записувати в бюджет (лише оновити запаси)</label></label>
      <div class="m-foot"><button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="St.saveBought()">Готово</button></div>`, o => { $('#sb-env').addEventListener('change', () => $('#sb-one').classList.toggle('hidden', segVal('sb-env') !== 'one')); });
  },
  _bsum() { let s = 0; document.querySelectorAll('[data-p]').forEach(i => s += num(i.value)); const t = $('#sb-total'); if (t && s && (!t.value || t.dataset.auto)) { t.value = s; t.dataset.auto = 1; } },
  saveBought() {
    const st = stockData(), list = St._bl.map(id => st.buy.find(b => b.id === id)).filter(Boolean);
    const total = num(val('sb-total')), date = val('sb-date') || today(), acc = segVal('f-acc') || 'mono', mode = segVal('sb-env'), oneEnv = val('f-env');
    const prices = {}, qtys = {};
    document.querySelectorAll('[data-p]').forEach(i => prices[i.dataset.p] = num(i.value));
    document.querySelectorAll('[data-q]').forEach(i => qtys[i.dataset.q] = num(i.value) || 1);
    const undo = snapshot();
    // оновлюємо запаси
    list.forEach(b => {
      let it = b.itemId && stItem(b.itemId);
      if (!it) { it = { id: uid(), name: b.name, folder: b.folder, sub: '', qty: null, unit: 'шт', size: null, sizeUnit: 'г', min: null, status: 'ok', place: '', expiry: '', note: '' }; st.items.push(it); }
      if (it.qty != null && it.qty !== '') it.qty = +it.qty + qtys[b.id]; else it.status = 'ok';
      it.bought = date;
    });
    // бюджет
    if (!checked('sb-nobudget') && total > 0) {
      const fixed = list.reduce((s, b) => s + (prices[b.id] || 0), 0), free = list.filter(b => !prices[b.id]);
      const rest = Math.max(0, total - fixed), each = free.length ? rest / free.length : 0;
      const byFolder = {};
      list.forEach(b => { const fn = (stFolder(b.folder) || {}).name || 'Інше'; byFolder[fn] = byFolder[fn] || { sum: 0, names: [] }; byFolder[fn].sum += prices[b.id] || each; byFolder[fn].names.push(b.name); });
      if (!free.length && fixed < total) { const k = Object.keys(byFolder)[0]; byFolder[k].sum += total - fixed; }
      Object.entries(byFolder).forEach(([fn, o]) => {
        if (o.sum <= 0) return;
        const env = mode === 'auto' ? stEnvFor(fn) : mode === 'one' ? envById(oneEnv) : null;
        addTx({ type: 'expense', amount: Math.round(o.sum * 100) / 100, account: acc, cat: ST_CAT[fn] || 'Інше', sub: '', spend: 'must', envId: env ? env.id : null, date, desc: o.names.join(', '), urgency: URGENCY[0] });
      });
    }
    st.buy = st.buy.filter(b => !St._bl.includes(b.id));
    stSyncBuy(); closeModal(); commit();
    toast(`Куплено ${list.length} ${plural(list.length, 'річ', 'речі', 'речей')} ✓${total > 0 && !checked('sb-nobudget') ? ' · записано в бюджет' : ''}`, undo);
  },
  quickBuy(itemId) {
    const st = stockData(); let b = st.buy.find(x => x.itemId === itemId);
    if (!b) { const it = stItem(itemId); b = { id: uid(), itemId, name: it.name, folder: it.folder, qty: stShort(it) || 1, done: true }; st.buy.push(b); }
    St.bought([b.id]);
  },
};

function stRow(it) {
  const s = stStatus(it), q = stQtyText(it), counted = it.qty != null && it.qty !== '';
  const exp = it.expiry ? daysBetween(today(), it.expiry) : null;
  const meta = [stAgo(it.bought), it.place && '📍 ' + esc(it.place), exp != null && (exp < 0 ? `<span class="bad">прострочено</span>` : exp <= 7 ? `<span class="warn">придатне ще ${days(exp)}</span>` : 'до ' + fmtDate(it.expiry)), it.min != null && it.min !== '' && `мін. ${it.min}`].filter(Boolean).join(' · ');
  return `<div class="st-row ${ST_STATUS[s][1]}"><span class="st-bar"></span>
    <div class="body" onclick="St.edit('${it.id}')"><div class="st-name">${esc(it.name)} ${q ? `<span class="st-q">${q}</span>` : ''}</div><div class="tiny muted">${meta}</div></div>
    ${counted ? `<button class="act st-pm" title="Мінус" onclick="St.step('${it.id}',-1)">−</button><button class="act st-pm" title="Плюс" onclick="St.step('${it.id}',1)">+</button>` : `<button class="st-pill" title="Змінити стан" onclick="St.cycle('${it.id}')">${ST_STATUS[s][0]}</button>`}
    <button class="act" title="Редагувати" onclick="St.edit('${it.id}')">✎</button></div>`;
}
function stMustHTML(limit) {
  const list = stMust(); const shown = limit ? list.slice(0, limit) : list;
  return shown.map(it => `<div class="leo-item dl-item"><div style="flex:1;min-width:0"><span class="dl-when ${stStatus(it) === 'out' ? 'bad' : 'warn'}">${stStatus(it) === 'out' ? 'немає' : 'майже'}</span><div class="dl-t">${esc(it.name)}${stShort(it) ? ` · <b>бракує ${Math.ceil(stShort(it))}</b>` : ''}</div><div class="tiny" style="opacity:.75">${esc((stFolder(it.folder) || {}).name || '')}${stQtyText(it) && +it.qty > 0 ? ' · є ' + stQtyText(it) : ''}</div></div>
    <button class="act" title="Купила" onclick="St.quickBuy('${it.id}')">✓</button></div>`).join('') + (limit && list.length > limit ? `<div class="tiny" style="margin-top:6px;opacity:.85">…і ще ${list.length - limit}</div>` : '');
}
function vStock() {
  stockData(); stSyncBuy();
  const sub = S.ui.stSub || 'stock', st = stockData();
  const buyN = st.buy.length;
  const head = `<div class="subtabs">${seg('stsub', { stock: '🧺 Запаси', buy: `🛒 Купити${buyN ? ' · ' + buyN : ''}`, recipes: '🍳 Рецепти' }, sub).replace('class="seg"', 'class="seg" onchange="St.sub(segVal(\'stsub\'))"')}</div>`;
  if (sub === 'buy') return head + vStockBuy();
  if (sub === 'recipes') return head + vRecipes();
  if (false) return head + `<section class="tex tex-redcroc"><div class="card-h"><h2>🍳 Рецепти</h2></div><div class="empty">Рецепти з'являться наступним кроком: вставляєш текст рецепта, і додаток показує, що є вдома, а що докупити.</div></section>`;
  const q = (S.ui.stQ || '').trim();
  const fold = S.ui.stFold || {};
  let main;
  if (q) {
    const k = stNorm(q), res = st.items.filter(i => stNorm(i.name).includes(k) || stStem(i.name).includes(stStem(q)));
    main = `<section class="card"><div class="card-h"><h3>Знайдено: ${res.length}</h3></div>${res.map(it => stRow(it)).join('') || `<div class="empty">Вдома такого немає. <button class="btn sm" onclick="St.edit(null,{name:${jsq(q)}})">+ Додати «${esc(q)}»</button></div>`}</section>`;
  } else {
    main = st.folders.map(f => {
      const items = st.items.filter(i => i.folder === f.id).sort((a, b) => a.name.localeCompare(b.name, 'uk'));
      const nNeed = items.filter(stNeeds).length, closed = fold[f.id] !== false && fold[f.id] !== undefined ? fold[f.id] : !items.length || true;
      const isClosed = fold[f.id] === undefined ? true : fold[f.id];
      const groups = f.subs.length ? [...f.subs, ''].map(s => [s, items.filter(i => (i.sub || '') === s || (s === '' && i.sub && !f.subs.includes(i.sub)))]).filter(g => g[1].length) : [['', items]];
      return `<div class="folder st-folder ${isClosed ? 'closed' : ''}"><div class="folder-hw"><button class="folder-h" onclick="St.fold('${f.id}')">${folderImg(f.print, 40)}<span>${esc(f.name)}</span><span class="cnt">${items.length}${nNeed ? ` · <span class="warn">${nNeed} докупити</span>` : ''}</span><span class="chev">▾</span></button><button class="act" title="Папка" onclick="St.folderEdit('${f.id}')">✎</button></div>
        <div class="folder-b">
          ${/одяг/i.test(f.name) ? stStyleCard() : ''}
          ${groups.map(([s, list]) => `${s ? `<div class="group-h">${esc(s)}</div>` : (f.subs.length && list.length ? '<div class="group-h">Без підпапки</div>' : '')}${list.map(stRow).join('')}`).join('') || '<div class="empty">Порожньо</div>'}
          <button class="btn ghost sm" style="margin-top:8px" onclick="St.edit(null,{folder:'${f.id}'})">+ Додати в «${esc(f.name)}»</button></div></div>`;
    }).join('') + `<button class="btn ghost sm" style="margin-top:12px" onclick="St.folderEdit()">+ Нова папка</button>`;
  }
  const exp = st.items.filter(i => i.expiry && daysBetween(today(), i.expiry) <= 7).sort((a, b) => a.expiry.localeCompare(b.expiry));
  return head + `<div class="st-grid">
    <div class="st-main">
      <div class="toolbar"><input id="st-q" placeholder="🔍 Чи є вдома…? (рис, шампунь, батарейки)" value="${esc(q)}" oninput="St.search(this.value)"><button class="btn" onclick="St.edit()">+ Річ</button></div>
      <div class="legend" style="margin:8px 2px 2px"><span><i class="lg st-ok"></i>є</span><span><i class="lg st-low"></i>майже закінчилось</span><span><i class="lg st-out"></i>немає</span></div>
      ${main}
    </div>
    <aside class="st-side">
      <section class="tex tex-leopard"><div class="card-h"><h2>⚠ Обов'язково докупити</h2></div>${stMustHTML() || '<div class="empty">Усього вистачає 🐆</div>'}
        ${stMust().length ? `<button class="btn ghost sm" style="margin-top:10px" onclick="St.sub('buy')">До списку «Купити» ›</button>` : ''}</section>
      ${exp.length ? `<section class="tex tex-redcroc"><div class="card-h"><h2>⏳ Скоро зіпсується</h2></div>${exp.map(i => `<div class="leo-item">${esc(i.name)} · ${daysBetween(today(), i.expiry) < 0 ? 'прострочено' : 'ще ' + days(daysBetween(today(), i.expiry))}</div>`).join('')}</section>` : ''}
    </aside></div>`;
}
function stStyleCard() {
  const s = stockData().style, empty = !s.colors.length && !s.want && !s.avoid;
  return `<div class="st-style" onclick="St.style()"><div class="card-h" style="margin-bottom:6px"><h3>👗 Мій стиль</h3><span class="tiny muted">натисни, щоб ${empty ? 'заповнити' : 'змінити'}</span></div>
    ${s.colors.length ? `<div class="st-colors">${s.colors.map(c => `<span class="st-sw" style="background:${c}"></span>`).join('')}</div>` : ''}
    ${s.want ? `<div class="small"><b>✅ Хочу бачити:</b> ${esc(s.want)}</div>` : ''}${s.avoid ? `<div class="small" style="margin-top:4px"><b>⛔ Не купувати:</b> ${esc(s.avoid)}</div>` : ''}
    ${empty ? '<div class="small muted">Кольори, які тобі йдуть, і що ти хочеш бачити у гардеробі, щоб не купувати зайвого.</div>' : ''}</div>`;
}
function vStockBuy() {
  const st = stockData();
  const groups = st.folders.map(f => [f, st.buy.filter(b => b.folder === f.id)]).filter(g => g[1].length);
  const nDone = st.buy.filter(b => b.done).length;
  return `<div class="st-grid"><div class="st-main">
    <section class="card"><div class="card-h"><h3>🛒 Що купити</h3></div>
      <div class="add-inline"><input id="sb-inp" placeholder="Що треба купити…" oninput="St._hint(this.value)" onkeydown="if(event.key==='Enter')St.addBuy()"><select id="sb-folder" style="width:auto"><option value="">папка</option>${st.folders.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select><button class="btn" onclick="St.addBuy()">+</button></div>
      <div id="sb-hint" class="small" style="margin:-4px 2px 8px"></div>
      ${groups.map(([f, list]) => `<div class="group-h">${folderImg(f.print, 26)} ${esc(f.name)}</div>${list.map(b => { const it = b.itemId && stItem(b.itemId); const has = it && stStatus(it) === 'ok';
        return `<div class="trow ${b.done ? 'done' : ''}"><span class="check ${b.done ? 'on' : ''}" onclick="St.tick('${b.id}')"></span><div class="body"><div class="txt">${esc(b.name)}</div><div class="meta">${b.auto ? '<span class="chip warn">мінімум запасу</span>' : ''}${it ? `<span class="chip ${has ? 'warn' : ''}">${has ? '⚠ вдома вже є' : 'вдома'}: ${stQtyText(it) || ST_STATUS[stStatus(it)][0].toLowerCase()}</span>` : ''}</div></div>
          <input class="st-mini" value="${b.qty || 1}" inputmode="decimal" title="Скільки" onchange="St.qtyBuy('${b.id}',this.value)"><button class="act x" title="Прибрати" onclick="St.delBuy('${b.id}')">×</button></div>`; }).join('')}`).join('') || '<div class="empty">Список порожній 🎉</div>'}
      ${st.buy.length ? `<div class="toolbar" style="margin-top:12px"><span class="muted small" style="flex:1">Відміть, що поклала в кошик, і натисни «Купила».</span><button class="btn" onclick="St.bought()">✓ Купила${nDone ? ' (' + nDone + ')' : ''}</button></div>` : ''}
    </section></div>
    <aside class="st-side"><section class="tex tex-leopard"><div class="card-h"><h2>⚠ Обов'язково докупити</h2></div>${stMustHTML() || '<div class="empty">Усього вистачає 🐆</div>'}</section></aside></div>`;
}

/* ═══════════════ РЕЦЕПТИ ═══════════════ */
const RC_TAGS = ['Сніданок', 'Обід', 'Вечеря', 'Суп', "М'ясне", 'Гарнір', 'Салат', 'Десерт', 'Випічка', 'Фастфуд', 'Перекус', 'Напій'];
// одиниці: множник до базової (г / мл / шт)
const RC_UNITS = [
  [/^(кг|кілограм\S*)$/, 1000, 'г'], [/^(г|гр|грам\S*)$/, 1, 'г'],
  [/^(л|літр\S*)$/, 1000, 'мл'], [/^(мл|мілілітр\S*)$/, 1, 'мл'],
  [/^(ст\.?\s?л\.?|ст\.л|столов\S*)$/, 15, 'мл'], [/^(ч\.?\s?л\.?|ч\.л|чайн\S*)$/, 5, 'мл'],
  [/^(склянк\S*|стакан\S*|скл\.?)$/, 250, 'мл'],
  [/^(шт\.?|штук\S*|зубчик\S*|зуб\.?|пучок|пучк\S*|банк\S*|пачк\S*|упаковк\S*|головк\S*|лист\S*|скибк\S*|шматоч\S*)$/, 1, 'шт'],
  [/^(щіпк\S*|дрібк\S*)$/, 0, 'щіпка'],
];
const RC_UNIT_LIST = ['г', 'кг', 'мл', 'л', 'шт', 'ст. л.', 'ч. л.', 'склянка', 'щіпка', 'за смаком'];
const RC_ALIAS = { 'солі': 'сіль', 'яєць': 'яйця', 'яйце': 'яйця', 'яйця': 'яйця', 'цибулі': 'цибуля', 'олії': 'олія', 'води': 'вода', 'вершків': 'вершки', 'спецій': 'спеції' };
function rcUnit(u) {
  const s = String(u || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!s) return null;
  if (s === 'ст. л.' || s === 'ст.л.' || s === 'ст л') return [15, 'мл', 'ст. л.'];
  if (s === 'ч. л.' || s === 'ч.л.' || s === 'ч л') return [5, 'мл', 'ч. л.'];
  for (const [re, k, base] of RC_UNITS) if (re.test(s)) return [k, base, s];
  return null;
}
const rcNum = s => { s = String(s).replace(',', '.').trim(); if (/^\d+\s*\/\s*\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return a / b; } if (s === '½') return .5; if (s === '¼') return .25; const m = s.match(/^(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?$/); return m ? (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) : NaN; };


const RC_WNUM = { 'пів': .5, 'половина': .5, 'півтори': 1.5, 'півтора': 1.5, 'один': 1, 'одна': 1, 'одне': 1, 'два': 2, 'дві': 2, 'три': 3, 'чотири': 4, "п'ять": 5, 'пʼять': 5, 'шість': 6 };
const RC_TASTE = /(за смаком|по смаку|до смаку|на смак|трохи|щіпка|щіпочка|для смаження|для змащування|для обсмаження|для подачі|за бажанням|опціонально|на око|скільки візьме)\.?$/i;
// розбиває «Сіль, перець» на окремі інгредієнти
function rcSplit(name, amount, unit) {
  const parts = /,| та | і | й /.test(name) && amount == null ? name.split(/\s*(?:,| та | і | й )\s*/) : [name];
  return parts.map(n => n.replace(/[,;.:\-–—]+$/, '').trim()).filter(n => n && n.length < 50).map(n => ({ id: uid(), name: n, amount, unit, itemId: null }));
}
// один рядок → інгредієнт(и) або null
function rcLine(raw, numRe, unitRe, section) {
  if (section === 'steps') return null;
  if (/^\d+[.)]\s+\S/.test(raw) && raw.length > 25 || raw.length > 90) return null;
  let line = raw.replace(/\s+/g, ' ');
  // дужки: якщо кількість поза дужками є — прибираємо їх, інакше розкриваємо
  const outside = line.replace(/\([^)]*\)/g, ' ');
  line = (/\d/.test(outside) ? outside : line.replace(/[()]/g, ' ')).replace(/\s+/g, ' ').trim();
  // слова-числа: «пів склянки», «дві склянки»
  line = line.replace(/(^|[:\-–—]\s*|\s)(пів|половина|півтори|півтора|один|одна|одне|два|дві|три|чотири|п['ʼ]ять|шість)(?=\s)/i, (m0, pre, w) => pre + RC_WNUM[w.toLowerCase().replace(/['ʼ]/, "'")]);
  line = line.replace(/(\d)\s*(пів)(?=\s)/, '$1.5');
  let amount = null, unit = '', name = null;
  const m = line.match(new RegExp('^' + numRe + '\\s*' + unitRe + '?\\.?\\s+(.+)$', 'i'));
  const m2 = !m && line.match(new RegExp('^(.+?)\\s*[:\\-–—]?\\s*' + numRe + '\\s*' + unitRe + '?\\.?\\s*(?:' + RC_TASTE.source.replace('\\.?$', '') + ')?[.;,]?$', 'i'));
  const taste = line.match(new RegExp('^(.+?)\\s*[:\\-–—,]?\\s*' + RC_TASTE.source, 'i'));
  if (m) { amount = rcNum(m[1]); unit = m[2] || ''; name = m[3]; }
  else if (m2) { name = m2[1]; amount = rcNum(m2[2]); unit = m2[3] || ''; }
  else if (taste && line.length < 60) { name = taste[1]; unit = 'за смаком'; }
  else return null;
  name = name.replace(/\s*[:\-–—]\s*$/, '').trim();
  if (/^ложк/.test(unit) || /^ст/.test(unit)) unit = 'ст. л.';
  if (/^ч/.test(unit)) unit = 'ч. л.';
  if (isNaN(amount)) amount = null;
  if (!unit) unit = amount != null && amount >= 30 ? 'г' : 'шт';
  return rcSplit(name, amount, unit);
}
const RC_FILLER = /^(рафін\S*|нерафін\S*|свіж\S*|тепл\S*|холодн\S*|кімнатн\S*|рослинн\S*|звичайн\S*|дрібн\S*|велик\S*|середн\S*|мал\S*|домашн\S*|жирн\S*|температур\S*|для|або|на|з|із|без)$/;
// розбір вставленого тексту рецепта
function rcParse(text) {
  const lines = String(text).split(/\r?\n/).map(l => l.replace(/^[\s•\-–—*·▪●◦✓✔☐]+/, '').trim());
  const out = { title: '', portions: null, time: '', ingredients: [], steps: [] };
  let section = null;
  const numRe = '(\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)?|\\d+\\s*/\\s*\\d+|½|¼)';
  const unitRe = '(кг|кілограм\\S*|г|гр|грам\\S*|л|літр\\S*|мл|(?:ст|стол)\\.?\\s?ложк\\S*|ч\\.?\\s?ложк\\S*|ложк\\S*|ст\\.?\\s?л\\.?|ч\\.?\\s?л\\.?|столов\\S*\\s+лож\\S*|чайн\\S*\\s+лож\\S*|склянк\\S*|стакан\\S*|шт\\.?|штук\\S*|зубчик\\S*|пучок|пучк\\S*|банк\\S*|пачк\\S*|упаковк\\S*|щіпк\\S*|головк\\S*|скибк\\S*)';
  for (let raw of lines) {
    if (!raw) continue;
    const low = raw.toLowerCase();
    if (/^(інгредієнти|склад|продукти|що потрібно|вам знадобиться)(?=[\s:.!]|$)/.test(low)) { section = 'ing'; const rest = raw.replace(/^[^:]*:\s*/, ''); if (rest === raw || rest.length < 3) continue; raw = rest; }
    if (/^(приготування|спосіб приготування|як готувати|рецепт приготування|кроки|інструкція)(?=[\s:.!]|$)/.test(low)) { section = 'steps'; const rest = raw.replace(/^[^:]*:\s*/, ''); if (rest === raw || rest.length < 3) continue; raw = rest; }
    const port = low.match(/^(?:на|порцій|порції|порція|кількість порцій|виходить|вихід)\s*[:\-–]?\s*(\d+)\s*(?:порц\S*|осіб|персон\S*|людин\S*)?\s*$|(\d+)\s*(?:порц\S*|осіб|персон)/);
    if (port && raw.length < 40) { out.portions = +(port[1] || port[2]); continue; }
    const tm = low.match(/(?:час(?: приготування)?\s*[:\-–]?\s*)?(\d+\s*(?:год\S*|хв\S*)(?:\s*\d+\s*хв\S*)?)/);
    if (tm && raw.length < 40 && /час|хв|год/.test(low) && !/\d+\s*(г|мл|кг)\b/.test(low)) { out.time = tm[1]; continue; }
    const pieces = section !== 'steps' && /[,;]\s/.test(raw) && (raw.replace(/\d[.,]\d/g, '0').match(/\d+/g) || []).length >= 2 && !/[.!?]\s+[А-ЯІЇЄҐ]/.test(raw) ? raw.replace(/^[^:]{0,40}:\s*/, '').split(/\s*;\s*|,\s+(?![^()]*\))/) : null;
    if (pieces && pieces.length > 1) { const got = pieces.map(x => rcLine(x.trim(), numRe, unitRe, 'ing') || rcSplit(x.trim(), null, 'за смаком')).flat(); if (got.length) { out.ingredients.push(...got); continue; } }
    const ings = rcLine(raw, numRe, unitRe, section);
    if (ings) { out.ingredients.push(...ings); continue; }
    if (!out.title && !section && raw.length < 70 && !/^\d/.test(raw)) { out.title = raw.replace(/[:.]+$/, ''); continue; }
    if (section === 'ing' && raw.length < 60 || !section && out.ingredients.length && !out.steps.length && raw.length < 40 && !/[.!?]$/.test(raw)) { out.ingredients.push(...rcSplit(raw, null, 'за смаком')); continue; }
    out.steps.push(raw.replace(/^\d+[.)]\s*/, ''));
  }
  out.ingredients.forEach(ing => { const it = rcMatch(ing.name); if (it) ing.itemId = it.id; });
  return out;
}
// пошук продукту в запасах за назвою (з урахуванням відмінків)
function rcWord(s) { const w = stNorm(s).split(' ').filter(x => x.length > 1); return w; }
function rcMatch(name) {
  const all = rcWord(name).map(w => RC_ALIAS[w] || w);
  const iw = all.filter(w => !RC_FILLER.test(w) && !/^\d/.test(w)); if (!iw.length) return null;
  let best = null, bestScore = 0;
  stockData().items.forEach(it => {
    const sw = rcWord(it.name).map(w => RC_ALIAS[w] || w); if (!sw.length) return;
    let score = 0;
    iw.forEach((q, qi) => { let bw = 0; sw.forEach((w, wi) => {
      let p = 0; while (p < w.length && p < q.length && w[p] === q[p]) p++;
      const short = Math.min(w.length, q.length);
      if (p >= 3 && p >= short * .6) bw = Math.max(bw, p / Math.max(w.length, q.length) + (wi === 0 ? .15 : 0));
    }); score += bw * (qi === 0 ? 1 : .6); });
    if (score > bestScore) { bestScore = score; best = it; }
  });
  return bestScore >= .5 ? best : null;
}
// кількість у базових одиницях
function rcNeed(ing, k) {
  if (ing.amount == null || ing.unit === 'за смаком') return null;
  const u = rcUnit(ing.unit); if (!u) return { v: ing.amount * k, u: ing.unit };
  if (u[1] === 'щіпка') return null;
  return { v: ing.amount * u[0] * k, u: u[1] };
}
function rcHave(it) {
  if (it.qty == null || it.qty === '') return null;
  const q = +it.qty, unit = String(it.unit || 'шт').toLowerCase();
  const per = rcUnit(unit);
  if (it.size) return { v: q * +it.size, u: it.sizeUnit || 'г', per: +it.size, minV: it.min != null && it.min !== '' ? +it.min * +it.size : 0 };
  if (per && per[1] !== 'шт') return { v: q * per[0], u: per[1], per: per[0], minV: it.min != null && it.min !== '' ? +it.min * per[0] : 0 };
  return { v: q, u: 'шт', per: 1, minV: it.min != null && it.min !== '' ? +it.min : 0 };
}
const rcFmt = (v, u) => `${Math.round(v * 10) / 10 % 1 ? (Math.round(v * 10) / 10).toFixed(1) : Math.round(v)} ${u}`;
// аналіз одного інгредієнта: ok / below (впаде нижче запасу) / short / unknown
function rcAnalyze(ing, k) {
  const it = ing.itemId && stItem(ing.itemId);
  const need = rcNeed(ing, k);
  if (!it) return { st: 'unknown', text: 'немає в запасах' };
  const s = stStatus(it), have = rcHave(it);
  if (!need) return s === 'out' ? { st: 'short', text: 'закінчилось', buy: 1 } : { st: 'ok', text: 'є' };
  if (!have) return s === 'ok' ? { st: 'ok', text: 'є (кількість не рахуєш)' } : s === 'low' ? { st: 'below', text: 'майже закінчилось', buy: 1 } : { st: 'short', text: 'немає', buy: 1 };
  if (have.u !== need.u && !(have.u === 'г' && need.u === 'мл') && !(have.u === 'мл' && need.u === 'г')) return { st: 'below', text: `є ${rcFmt(have.v, have.u)}, звір сама` };
  const after = have.v - need.v;
  if (after >= have.minV) return { st: 'ok', text: `є ${rcFmt(have.v, have.u)}, лишиться ${rcFmt(after, have.u)}` };
  const lack = need.v + have.minV - have.v;
  const packs = have.per > 1 ? Math.ceil(lack / have.per) : Math.ceil(lack);
  if (after >= 0) return { st: 'below', text: `вистачить, але лишиться ${rcFmt(after, have.u)} (менше запасу)`, buy: packs };
  return { st: 'short', text: `є ${rcFmt(have.v, have.u)}, треба ${rcFmt(need.v, need.u)}`, buy: packs };
}
const RC_ST = { ok: ['✅', 'Є'], below: ['⚠', 'Впаде нижче запасу'], short: ['❌', 'Треба докупити'], unknown: ['❓', 'Не знайшла в запасах'] };
const rcList = () => { const st = stockData(); if (!st.recipes) st.recipes = []; return st.recipes; };
const rcGet = id => rcList().find(r => r.id === id);
function rcSummary(r) { const k = 1; const res = r.ingredients.map(i => rcAnalyze(i, k).st); const bad = res.filter(x => x === 'short').length, warn = res.filter(x => x === 'below' || x === 'unknown').length; return { bad, warn }; }

window.Rc = {
  filter(t) { S.ui.rcTag = S.ui.rcTag === t ? null : t; persist(false); render(); },
  newOne() {
    openModal(`<h3>🍳 Новий рецепт</h3><p class="small muted" style="margin-bottom:8px">Встав текст рецепта як є: з сайту, інстаграму чи від мами. Я розберу інгредієнти, а ти перевіриш.</p>
      <div class="field"><textarea id="rc-paste" rows="12" autofocus placeholder="Сирники&#10;На 4 порції&#10;Інгредієнти:&#10;Сир кисломолочний — 500 г&#10;2 яйця&#10;3 ст. л. борошна&#10;Цукор за смаком&#10;Приготування:&#10;1. Змішати сир з яйцями…"></textarea></div>
      <div class="m-foot"><button class="btn ghost" onclick="Rc.edit(null,{title:'',ingredients:[],steps:[],portions:2})">Заповнити вручну</button><button class="btn" onclick="Rc.parse()">Розібрати ›</button></div>`);
  },
  parse() {
    const t = val('rc-paste'); if (!t) return toast('Встав текст рецепта');
    const p = rcParse(t); p.text = t;
    Rc.edit(null, { title: p.title, portions: p.portions || 2, time: p.time, ingredients: p.ingredients, steps: p.steps, text: t });
    toast(`Знайшла ${p.ingredients.length} ${plural(p.ingredients.length, 'інгредієнт', 'інгредієнти', 'інгредієнтів')}. Перевір і збережи`);
  },
  edit(id, draft) {
    const r = id ? JSON.parse(JSON.stringify(rcGet(id))) : { tags: [], photo: null, fav: false, cooked: [], ...draft };
    Rc._d = r; Rc._id = id;
    const items = stockData().items.slice().sort((a, b) => a.name.localeCompare(b.name, 'uk'));
    const ingRow = (ing, i) => `<div class="rc-ing" data-i="${i}"><input class="ri-amt" inputmode="decimal" value="${ing.amount ?? ''}" placeholder="к-сть"><select class="ri-unit">${opts(RC_UNIT_LIST.includes(ing.unit) ? RC_UNIT_LIST : [ing.unit, ...RC_UNIT_LIST], ing.unit)}</select><input class="ri-name" value="${esc(ing.name)}" placeholder="продукт">
      <select class="ri-item" title="Зв'язок із запасами"><option value="">❓ не з запасів</option>${items.map(it => `<option value="${it.id}" ${it.id === ing.itemId ? 'selected' : ''}>🧺 ${esc(it.name)}</option>`).join('')}</select><button class="act x" onclick="this.parentNode.remove()">×</button></div>`;
    openModal(`<h3>${id ? '✎ Рецепт' : '🍳 Перевір рецепт'}</h3>
      <div class="rc-photo-edit">${r.photo ? `<img src="${r.photo}" alt="">` : '<div class="rc-ph">📷</div>'}<div><label class="btn ghost sm">Фото<input type="file" accept="image/*" class="hidden" onchange="Rc.photo(this.files[0])"></label> ${r.photo ? `<button class="btn ghost sm" onclick="Rc._d.photo=null;Rc._refresh()">Прибрати</button>` : ''}<div class="tiny muted" style="margin-top:4px">або встав картинку з буфера (Ctrl+V)</div></div></div>
      <div class="field"><label>Назва</label><input id="rc-title" value="${esc(r.title || '')}"></div>
      <div class="row2"><div class="field"><label>Порцій в оригіналі</label><input id="rc-port" inputmode="numeric" value="${r.portions || 2}"></div><div class="field"><label>Час</label><input id="rc-time" value="${esc(r.time || '')}" placeholder="30 хв"></div></div>
      <div class="field"><label>Що це</label><div class="rc-tags" id="rc-tags">${RC_TAGS.map(t => `<button type="button" class="chip ${r.tags.includes(t) ? 'on' : ''}" onclick="this.classList.toggle('on')">${t}</button>`).join('')}</div></div>
      <div class="field"><label>Інгредієнти · поруч зв'язок із запасами</label><div id="rc-ings">${r.ingredients.map(ingRow).join('')}</div>
        <button class="btn ghost sm" onclick="document.getElementById('rc-ings').insertAdjacentHTML('beforeend',Rc._row())">+ Інгредієнт</button></div>
      <div class="field"><label>Спосіб приготування</label><textarea id="rc-steps" rows="6">${esc((r.steps || []).join('\n'))}</textarea></div>
      <div class="m-foot">${id ? `<button class="btn danger" onclick="Rc.del('${id}')">Видалити</button>` : ''}${r.text ? `<button class="btn ghost" onclick="Rc.reparse()" title="Ще раз прочитати вставлений текст">↻ Розібрати заново</button>` : ''}<button class="btn ghost" onclick="closeModal()">Скасувати</button><button class="btn" onclick="Rc.save()">Зберегти</button></div>`,
      o => { o.querySelector('.modal').classList.add('wide'); o.addEventListener('paste', e => { const f = [...(e.clipboardData || {}).files || []].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); Rc.photo(f); } }); }, id ? () => Rc.view(id) : null);
    Rc._row = () => ingRow({ name: '', amount: '', unit: 'г', itemId: '' }, 0);
  },
  _collect() {
    const r = Rc._d;
    r.title = val('rc-title') || 'Без назви'; r.portions = Math.max(1, parseInt(val('rc-port')) || 2); r.time = val('rc-time');
    r.tags = [...document.querySelectorAll('#rc-tags .chip.on')].map(b => b.textContent);
    r.ingredients = [...document.querySelectorAll('#rc-ings .rc-ing')].map(row => { const a = row.querySelector('.ri-amt').value.trim(); return { id: uid(), name: row.querySelector('.ri-name').value.trim(), amount: a === '' ? null : rcNum(a), unit: row.querySelector('.ri-unit').value, itemId: row.querySelector('.ri-item').value || null }; }).filter(x => x.name);
    r.steps = val('rc-steps').split('\n').map(s => s.trim()).filter(Boolean);
  },
  reparse() { Rc._collect(); const p = rcParse(Rc._d.text); const id = Rc._id; Object.assign(Rc._d, { ingredients: p.ingredients, steps: p.steps.length ? p.steps : Rc._d.steps, portions: p.portions || Rc._d.portions, time: p.time || Rc._d.time }); Rc.edit(null, Rc._d); Rc._id = id; toast(`Знайшла ${p.ingredients.length} ${plural(p.ingredients.length, 'інгредієнт', 'інгредієнти', 'інгредієнтів')}. Перевір і збережи`); },
  _refresh() { Rc._collect(); const id = Rc._id; const d = Rc._d; Rc.edit(null, d); Rc._id = id; },
  photo(f) {
    if (!f) return; const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onload = () => { const max = 420, k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); Rc._collect(); Rc._d.photo = c.toDataURL('image/jpeg', .62); const id = Rc._id; Rc.edit(null, Rc._d); Rc._id = id; }; img.src = rd.result; };
    rd.readAsDataURL(f);
  },
  save() {
    Rc._collect(); const r = Rc._d;
    if (Rc._id) { const i = rcList().findIndex(x => x.id === Rc._id); rcList()[i] = { ...r, id: Rc._id }; }
    else rcList().unshift({ ...r, id: uid(), created: today(), cooked: [], fav: false });
    const id = Rc._id || rcList()[0].id; closeAllModals(); commit(); Rc.view(id);
  },
  del(id) { if (!confirm('Видалити рецепт?')) return; const st = stockData(); st.recipes = rcList().filter(r => r.id !== id); closeAllModals(); commit(); toast('Рецепт видалено'); },
  fav(id) { const r = rcGet(id); r.fav = !r.fav; commit(); Rc.view(id); },
  view(id, k) {
    const r = rcGet(id); if (!r) return;
    const portions = k ? Math.round(k * r.portions * 100) / 100 : (S.ui.rcPort && S.ui.rcPort[id]) || r.portions;
    const kk = portions / r.portions; Rc._k = kk; Rc._vid = id;
    const rows = r.ingredients.map(ing => ({ ing, a: rcAnalyze(ing, kk) }));
    const nb = rows.filter(x => x.a.st === 'short').length, nw = rows.filter(x => x.a.st === 'below' || x.a.st === 'unknown').length;
    openModal(`<div class="rc-view">
      ${r.photo ? `<img class="rc-hero" src="${r.photo}" alt="">` : ''}
      <div class="card-h"><h3 style="margin:0">${esc(r.title)}</h3><button class="act" title="Улюблений" onclick="Rc.fav('${id}')" style="font-size:20px">${r.fav ? '⭐' : '☆'}</button></div>
      <div class="rc-meta">${r.tags.map(t => `<span class="chip">${t}</span>`).join('')}${r.time ? `<span class="chip">⏱ ${esc(r.time)}</span>` : ''}${r.cooked.length ? `<span class="chip ok">готувала ${r.cooked.length} ${plural(r.cooked.length, 'раз', 'рази', 'разів')}</span>` : ''}</div>
      <div class="rc-port"><span>Порцій:</span><button class="act" onclick="Rc.port('${id}',-1)">−</button><b>${portions}</b><button class="act" onclick="Rc.port('${id}',1)">+</button><span class="tiny muted">в оригіналі ${r.portions}</span></div>
      <div class="rc-verdict ${nb ? 'bad' : nw ? 'warn' : 'ok'}">${nb ? `❌ Бракує ${nb} ${plural(nb, 'продукту', 'продуктів', 'продуктів')}` : nw ? '⚠ Майже все є, але глянь на позначки' : '✅ Усе є вдома, можна готувати'}</div>
      <div class="rc-ings">${rows.map(({ ing, a }, i) => { const need = rcNeed(ing, kk); const it = ing.itemId && stItem(ing.itemId);
        return `<label class="rc-row st-${a.st}"><input type="checkbox" class="rc-buy" data-i="${i}" ${a.st === 'short' ? 'checked' : ''} ${a.st === 'ok' ? 'disabled' : ''}><span class="rc-ic">${RC_ST[a.st][0]}</span>
          <span class="body"><b>${esc(ing.name)}</b> <span class="muted small">${!need ? esc(ing.unit) : (rcUnit(ing.unit) && ![1, 1000].includes(rcUnit(ing.unit)[0])) ? `${Math.round(ing.amount * kk * 100) / 100} ${esc(ing.unit)} (≈${rcFmt(need.v, need.u === 'мл' ? 'г/мл' : need.u)})` : rcFmt(need.v, need.u)}</span>
          <div class="tiny muted">${it ? '🧺 ' + esc(it.name) + ' · ' : ''}${a.text}${a.buy ? ` · купити ${a.buy} ${esc(it ? it.unit || 'шт' : 'шт')}` : ''}</div></span></label>`; }).join('')}</div>
      <p class="tiny muted" style="margin:6px 0">Відміть, що хочеш купити. Кількість рахується так, щоб вистачило і на рецепт, і на твій мінімум запасу.</p>
      <div class="toolbar"><button class="btn ghost sm" onclick="Rc.toBuy('${id}')">🛒 Додати відмічене в «Купити»</button><button class="btn sm" onclick="Rc.cook('${id}')">🍳 Приготувала</button></div>
      ${r.steps.length ? `<h3 style="margin-top:16px;font-size:1.15rem">Як готувати</h3><ol class="rc-steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
      <div class="m-foot"><button class="btn ghost" onclick="Rc.edit('${id}')">✎ Змінити</button><button class="btn" onclick="closeModal()">Закрити</button></div></div>`, o => o.querySelector('.modal').classList.add('wide'));
  },
  port(id, d) { const r = rcGet(id); S.ui.rcPort = S.ui.rcPort || {}; const cur = S.ui.rcPort[id] || r.portions; S.ui.rcPort[id] = Math.max(1, cur + d); persist(false); Rc.view(id); },
  toBuy(id) {
    const r = rcGet(id), st = stockData(), kk = Rc._k || 1, food = st.folders.find(f => /їж/i.test(f.name)) || st.folders[0];
    let n = 0;
    document.querySelectorAll('.rc-buy:checked').forEach(cb => {
      const ing = r.ingredients[+cb.dataset.i], a = rcAnalyze(ing, kk), it = ing.itemId && stItem(ing.itemId);
      const ex = st.buy.find(b => it ? b.itemId === it.id : stNorm(b.name) === stNorm(ing.name));
      const qty = a.buy || 1;
      if (ex) ex.qty = Math.max(+ex.qty || 1, qty); else st.buy.push({ id: uid(), itemId: it ? it.id : null, name: it ? it.name : ing.name, folder: it ? it.folder : food.id, qty, done: false, recipe: r.title });
      n++;
    });
    if (!n) return toast('Нічого не відмічено');
    commit(); toast(`Додала ${n} в «Купити» 🛒`); Rc.view(id);
  },
  cook(id) {
    const r = rcGet(id), kk = Rc._k || 1;
    const used = r.ingredients.map(ing => { const it = ing.itemId && stItem(ing.itemId), need = rcNeed(ing, kk), have = it && rcHave(it); return { ing, it, need, have }; }).filter(x => x.it && x.need && x.have);
    if (!confirm(`Відмітити «${r.title}» як приготоване?${used.length ? '\nІз запасів відніметься:\n' + used.map(x => `• ${x.it.name}: ${rcFmt(x.need.v, x.need.u)}`).join('\n') : ''}`)) return;
    const undo = snapshot();
    used.forEach(x => { x.it.qty = Math.max(0, Math.round((+x.it.qty - x.need.v / x.have.per) * 100) / 100); });
    r.cooked.push(today()); stSyncBuy(); commit();
    const low = used.filter(x => stNeeds(x.it)).map(x => x.it.name);
    toast(low.length ? `Смачного! 🍳 Тепер треба докупити: ${low.join(', ')}` : 'Смачного! 🍳 Запаси оновлено', undo);
    Rc.view(id);
  },
};
function vRecipes() {
  const all = rcList(), tag = S.ui.rcTag, q = (S.ui.rcQ || '').toLowerCase();
  let list = all.filter(r => (!tag || (tag === '⭐' ? r.fav : tag === '🔥' ? r.cooked.length : r.tags.includes(tag))) && (!q || r.title.toLowerCase().includes(q) || r.ingredients.some(i => i.name.toLowerCase().includes(q))));
  if (tag === '🔥') list = list.slice().sort((a, b) => b.cooked.length - a.cooked.length);
  const usedTags = RC_TAGS.filter(t => all.some(r => r.tags.includes(t)));
  return `<div class="toolbar"><input placeholder="🔍 Назва або інгредієнт…" value="${esc(S.ui.rcQ || '')}" oninput="S.ui.rcQ=this.value;render();const s=document.querySelector('#view .toolbar input');s.focus();s.setSelectionRange(s.value.length,s.value.length)"><button class="btn" onclick="Rc.newOne()">+ Рецепт</button></div>
    <div class="rc-filter">${['⭐', '🔥', ...usedTags].map(t => `<button class="chip ${tag === t ? 'on' : ''}" onclick="Rc.filter(${jsq(t)})">${t === '⭐' ? '⭐ Улюблені' : t === '🔥' ? '🔥 Найчастіше готую' : t}</button>`).join('')}</div>
    <div class="rc-grid">${list.map(r => { const s = rcSummary(r); return `<button class="rc-card" onclick="Rc.view('${r.id}')">
      <div class="rc-img" ${r.photo ? `style="background-image:url(${r.photo})"` : ''}>${r.photo ? '' : '🍳'}${r.fav ? '<span class="rc-fav">⭐</span>' : ''}</div>
      <div class="rc-body"><b>${esc(r.title)}</b><div class="tiny muted">${[r.time && '⏱ ' + esc(r.time), r.portions + ' ' + plural(r.portions, 'порція', 'порції', 'порцій'), r.cooked.length && `готувала ${r.cooked.length}×`].filter(Boolean).join(' · ')}</div>
        <div class="rc-badge ${s.bad ? 'bad' : s.warn ? 'warn' : 'ok'}">${s.bad ? `❌ бракує ${s.bad}` : s.warn ? '⚠ майже все є' : '✅ усе є'}</div></div></button>`; }).join('')}
      ${!all.length ? `<div class="tex tex-redcroc" style="grid-column:1/-1"><div class="empty">Тут буде твій архів рецептів. Натисни «+ Рецепт» і встав текст: я покажу, що з продуктів є вдома, а що докупити.</div></div>` : !list.length ? '<div class="empty">Нічого не знайдено</div>' : ''}</div>`;
}

/* ═══════════════ МАЙСТЕР «ПОЧАТИ БЮДЖЕТ» ═══════════════ */
const WZ_STEPS = ['Рахунки', 'Зарплата', 'Постійні платежі', 'Конверти', 'Заощадження', 'Ліміт'];
const needsSetup = () => !B().setupDone && Object.values(B().accounts).every(v => !v) && !B().txs.length;
window.W = {
  open(step = 0) { W.step = step; W.render(); },
  render() {
    const b = B(), s = W.step, dots = WZ_STEPS.map((n, i) => `<span class="wz-dot ${i < s ? 'done' : i === s ? 'on' : ''}" title="${n}"></span>`).join('');
    let body = '';
    if (s === 0) body = `<p class="small muted" style="margin-bottom:10px">Скільки грошей у тебе <b>зараз</b> на кожному рахунку? Якщо рахунку немає, лиши 0.</p>
      ${Object.keys(ACCS).map(k => `<div class="wz-row">${accIcon(k, 28)}<span>${ACCS[k]}</span><input data-acc="${k}" inputmode="decimal" value="${b.accounts[k] || ''}" placeholder="0"></div>`).join('')}`;
    if (s === 1) body = `<p class="small muted" style="margin-bottom:10px">Звідси починається «бюджетний місяць»: витрати рахуються від дня зарплати до наступної.</p>
      <div class="row2"><div class="field"><label>Зарплата зазвичай приходить (число)</label><input id="wz-payday" inputmode="numeric" value="${b.payday || 27}"></div>
      <div class="field"><label>Остання зарплата прийшла</label><input type="date" id="wz-ms" value="${b.monthStart || ''}"></div></div>
      <p class="tiny muted">Саму суму зарплати вносити не треба: вона вже на рахунках з попереднього кроку.</p>`;
    if (s === 2) {
      const rows = b.recurring.length ? b.recurring : [{ id: '', name: '', amount: '', day: '', envId: '' }];
      body = `<p class="small muted" style="margin-bottom:10px">Те, що платиш <b>щомісяця</b>. Якщо суми ще не знаєш, лиши 0: впишеш, коли платитимеш. Рядок без назви не збережеться. Додати свої можна кнопкою нижче.</p>
        <div id="wz-rec">${rows.map(r => W._recRow(r)).join('')}</div>
        <button class="btn ghost sm" onclick="document.getElementById('wz-rec').insertAdjacentHTML('beforeend',W._recRow({name:'',amount:'',day:''}))">+ Ще платіж</button>
        <p class="tiny muted" style="margin-top:8px">Для комуналки впиши приблизну суму: її можна уточнювати щомісяця.</p>`;
    }
    if (s === 3) {
      const need = {}; b.recurring.forEach(r => { if (r.envId) need[r.envId] = (need[r.envId] || 0) + r.amount; });
      body = `<p class="small muted" style="margin-bottom:10px">Скільки грошей уже <b>відкладено</b> на кожну ціль. Вони лишаються на рахунках, але не рахуються у «Вільно».</p>
        ${b.envelopes.map(e => `<div class="wz-row">${folderImg(envPrint(e), 30)}<span>${esc(e.name)}${need[e.id] ? `<div class="tiny muted">на оплати ~${money(need[e.id])}</div>` : ''}</span><input data-env="${e.id}" inputmode="decimal" value="${e.amount || ''}" placeholder="0"></div>`).join('')}
        <p class="tiny muted">Усього на рахунках: <b>${money(balance())}</b>. Конверти можна перейменувати або додати пізніше в «Відкладено ▾».</p>`;
    }
    if (s === 4) body = `<p class="small muted" style="margin-bottom:10px">Гроші, які <b>не витрачаєш</b> на щодень: подушка, тату, зуби… Вони окремо від балансу.</p>
      <div id="wz-sav">${b.savings.map(x => W._savRow(x)).join('')}</div>
      <button class="btn ghost sm" onclick="document.getElementById('wz-sav').insertAdjacentHTML('beforeend',W._savRow({name:'',target:'',saved:''}))">+ Ще ціль</button>`;
    if (s === 5) body = `<p class="small muted" style="margin-bottom:10px">Скільки на місяць можна витратити на <b>спонтанне</b> (суші, лак, дрібнички), перш ніж додаток спитає «А чи справді це треба?».</p>
      <div class="field"><label>Ліміт, ₴</label><input id="wz-lim" inputmode="decimal" value="${b.limits.spontan}"></div>`;
    openModal(`<div class="wz-head"><h3>💸 Почати бюджет</h3><span class="tiny muted">крок ${s + 1} з ${WZ_STEPS.length}: ${WZ_STEPS[s]}</span></div><div class="wz-dots">${dots}</div>${body}
      <div class="m-foot">${s > 0 ? `<button class="btn ghost" onclick="W.next(-1)">‹ Назад</button>` : `<button class="btn ghost" onclick="closeModal()">Пізніше</button>`}<button class="btn" onclick="W.next(1)">${s === WZ_STEPS.length - 1 ? 'Готово ✓' : 'Далі ›'}</button></div>`);
  },
  _recRow(r) {
    return `<div class="wz-rec" data-id="${r.id || ''}"><input class="r-name" value="${esc(r.name || '')}" placeholder="Назва"><input class="r-amt" inputmode="decimal" value="${r.amount ?? ''}" placeholder="₴"><input class="r-day" inputmode="numeric" value="${r.day || ''}" placeholder="число">
      <select class="r-env"><option value="">конверт</option>${B().envelopes.map(e => `<option value="${e.id}" ${e.id === r.envId || (!r.envId && W._guessEnv(r.name) === e.id) ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select><button class="act x" onclick="this.parentNode.remove()">×</button></div>`;
  },
  _guessEnv(name) { const n = String(name || '').toLowerCase(); const f = re => (B().envelopes.find(e => re.test(e.name)) || {}).id; return /оренд/.test(n) ? f(/оренд/i) : /комунал/.test(n) ? f(/комунал/i) : /інтернет|київстар|зв'язок|телефон/.test(n) ? f(/інтернет|зв'язок/i) : ''; },
  _savRow(x) { return `<div class="wz-rec" data-id="${x.id || ''}"><input class="s-name" value="${esc(x.name || '')}" placeholder="Назва"><input class="s-saved" inputmode="decimal" value="${x.saved || ''}" placeholder="вже є ₴"><input class="s-target" inputmode="decimal" value="${x.target || ''}" placeholder="мета ₴"><button class="act x" onclick="this.parentNode.remove()">×</button></div>`; },
  collect() {
    const b = B(), s = W.step;
    if (s === 0) document.querySelectorAll('[data-acc]').forEach(i => b.accounts[i.dataset.acc] = num(i.value));
    if (s === 1) { b.payday = Math.min(31, Math.max(1, parseInt(val('wz-payday')) || 27)); const ms = val('wz-ms'); if (ms) b.monthStart = ms; }
    if (s === 2) {
      const mk = monthKey(today()), keep = [];
      document.querySelectorAll('#wz-rec .wz-rec').forEach(row => {
        const name = row.querySelector('.r-name').value.trim(), amount = num(row.querySelector('.r-amt').value), day = Math.min(31, Math.max(1, parseInt(row.querySelector('.r-day').value) || 1)), envId = row.querySelector('.r-env').value || null;
        if (!name) return;
        const old = b.recurring.find(r => r.id && r.id === row.dataset.id);
        const cat = /оренд/i.test(name) ? 'Оренда' : /комунал/i.test(name) ? 'Комунальні' : /інтернет/i.test(name) ? 'Інтернет' : /київстар|зв'язок|телефон/i.test(name) ? 'Київстар' : 'Інше';
        const r = old ? Object.assign(old, { name, amount, day, envId }) : { id: uid(), name, amount, day, cat, envId, approx: /комунал/i.test(name), from: mk };
        keep.push(r);
      });
      const gone = b.recurring.filter(r => !keep.includes(r)).map(r => r.id);
      b.payments = b.payments.filter(p => !(gone.includes(p.recurringId) && p.status !== 'paid'));
      keep.forEach(r => b.payments.filter(p => p.recurringId === r.id && p.status === 'planned').forEach(p => { p.name = r.name; p.amount = r.amount; p.envId = r.envId; p.date = `${monthKey(p.date)}-${pad(Math.min(r.day, lastDay(monthKey(p.date))))}`; }));
      b.recurring = keep; ensureRecurring();
    }
    if (s === 3) document.querySelectorAll('[data-env]').forEach(i => { const e = envById(i.dataset.env); if (e) e.amount = Math.max(0, num(i.value)); });
    if (s === 4) {
      const keep = [];
      document.querySelectorAll('#wz-sav .wz-rec').forEach(row => {
        const name = row.querySelector('.s-name').value.trim(); if (!name) return;
        const d = { name, saved: num(row.querySelector('.s-saved').value), target: num(row.querySelector('.s-target').value) };
        const old = b.savings.find(x => x.id && x.id === row.dataset.id);
        keep.push(old ? Object.assign(old, d) : { id: uid(), ...d });
      });
      b.savings = keep;
    }
    if (s === 5) b.limits.spontan = num(val('wz-lim')) || 2000;
  },
  next(d) {
    W.collect(); persist();
    if (d > 0 && W.step === WZ_STEPS.length - 1) { B().setupDone = true; closeAllModals(); commit(); toast('Бюджет налаштовано 🐆 Можна вести!'); return; }
    W.step = Math.max(0, W.step + d); W.render();
  },
};

/* ═══════════════ СТАРТ ═══════════════ */
// Нова доба → перемальовуємо (дата завжди береться з пристрою)
let lastDay_ = today();
setInterval(() => { if (today() !== lastDay_) { lastDay_ = today(); render(); } }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== lastDay_) { lastDay_ = today(); render(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
// Одноразово прибираємо цифри, які я колись вписав сам (оплати, комуналка), щоб Ліза заповнила все з нуля
if (!S.ui._clean1) {
  S.ui._clean1 = 1;
  const b = S.budget, seeded = { 'Оренда': 9000, 'Комуналка': 1000, 'Інтернет': 300, 'Київстар': 200 };
  const gone = new Set((b.recurring || []).filter(r => seeded[r.name] === r.amount).map(r => r.id));
  b.recurring = (b.recurring || []).filter(r => !gone.has(r.id));
  b.payments = (b.payments || []).filter(p => !(gone.has(p.recurringId) && p.status !== 'paid') && !(p.name === 'Навчання (останній платіж)' && p.amount === 2465 && p.status !== 'paid'));
  if (b.utils) {
    b.utils.history = (b.utils.history || []).filter(h => !((h.month === '2026-09' && h.total === 643.75) || (h.month === '2026-10' && h.total === 803.95)));
    const bs = b.utils.base;
    if (bs && bs.gas === 12897 && bs.el === 24946 && bs.water === 1523) b.utils.base = null;
    if (!b.utils.base) b.utils.cur = { gas: '', el: '', water: '', date: today() };
  }
  persist();
}
{ const u = B().utils; if (u && u.tariffs && Object.values(u.tariffs).every(v => !v)) { u.tariffs = { ...UT_DEFAULT }; persist(); }
  const cu = (B().savings || []).find(s => s.cushion || /подушк/i.test(s.name)); if (cu && !cu.target) { cu.target = 60000; persist(); } }
try { const last = backups().slice(-1)[0]; if (!last || Date.now() - last.t > 20 * 3600e3) backup('щоденна'); } catch (e) { }
purgeTrash();
nextQuote();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });
