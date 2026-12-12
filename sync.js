// Синхронізація між пристроями через Firebase (вхід через Google).
// Важливо: зміни з різних пристроїв ЗЛИВАЮТЬСЯ (а не перезаписують одна одну),
// а перед кожною заміною даних робиться резервна копія.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, getDoc, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC6YyDM1eSC-i509MmTLl78ongN-E2-QtQ",
  authDomain: "miy-prostir.firebaseapp.com",
  projectId: "miy-prostir",
  storageBucket: "miy-prostir.firebasestorage.app",
  messagingSenderId: "645466745772",
  appId: "1:645466745772:web:027260c370348b52b96809"
};

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const auth = getAuth(app);
const OLD_DOC = doc(db, "users", "miy-prostir-user", "data", "main");
const BASE_KEY = "bc_base_v2";   // останній стан, який точно збігався з хмарою
const OWNER_KEY = "bc_owner";    // якому акаунту належать дані на цьому пристрої
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };

let user = null, unsub = null, pushTimer = null, pushing = false, again = false;
let base = (() => { try { return localStorage.getItem(BASE_KEY); } catch (e) { return null; } })();
const setBase = s => { base = s; try { localStorage.setItem(BASE_KEY, s); } catch (e) { } };
const docRef = () => doc(db, "users", user.uid, "data", "state");
const A = () => window.App;

function status(text, kind) { A() && A().setSync(text, kind, user); }

// Що робити з даними, які прийшли з хмари
function handleRemote(remote, initial) {
  const local = A().getData();
  if (remote === local) { setBase(remote); return; }
  if (base === null) {
    // перший запуск цієї версії або новий пристрій: беремо хмару, а своє кладемо в резервну копію
    if (!A().isPristine()) A().backup("перед першою синхронізацією");
    A().apply(remote); setBase(remote);
    return;
  }
  if (local === base) { A().apply(remote); setBase(remote); return; }   // тут нічого не міняли — просто оновлюємось
  // міняли і тут, і на іншому пристрої — зливаємо
  const merged = A().merge(base, local, remote);
  A().apply(merged); setBase(remote);
  if (merged !== remote) schedule(200);
}

async function attach() {
  if (unsub) { unsub(); unsub = null; }
  if (!user) { status("Не увійшла", "warn"); return; }
  status("Синхронізую…", "busy");
  // інший Google-акаунт на цьому пристрої: дані попереднього кладемо в копію і не змішуємо
  const owner = lsGet(OWNER_KEY);
  if (owner && owner !== user.uid) {
    clearTimeout(pushTimer);
    A().switchAccount(lsGet(OWNER_KEY + "_email") || "інший акаунт");
    base = null; try { localStorage.removeItem(BASE_KEY); } catch (e) { }
  }
  lsSet(OWNER_KEY, user.uid); lsSet(OWNER_KEY + "_email", user.email || "");
  try {
    const snap = await getDoc(docRef());
    if (snap.exists()) handleRemote(snap.data().state, true);
    else {
      if (A().needsMigration()) {
        try { const old = await getDoc(OLD_DOC); if (old.exists()) A().migrateFromCloud(old.data()); } catch (e) { console.warn("old doc", e); }
      }
      await pushNow();
    }
    unsub = onSnapshot(docRef(), s => {
      if (!s.exists() || s.metadata.hasPendingWrites) return;
      const st = s.data().state;
      if (st && st !== base) handleRemote(st, false);
      status("Синхронізовано", "ok");
    }, e => { console.warn(e); status("Немає зв'язку з хмарою", "warn"); });
    // якщо тут уже є незбережені зміни — відправляємо
    if (A().getData() !== base) schedule(300);
    else status("Синхронізовано", "ok");
  } catch (e) {
    console.warn("sync", e);
    status("Немає доступу до хмари", "warn");
  }
}

async function pushNow() {
  if (!user) return;
  if (pushing) { again = true; return; }
  pushing = true;
  try {
    const ref = docRef();
    const out = await runTransaction(db, async tx => {
      const snap = await tx.get(ref);
      const remote = snap.exists() ? snap.data().state : null;
      if (remote && base === null) return { skip: remote };   // ще не бачили хмару цього акаунта — нічого не перезаписуємо
      let data = A().getData();
      if (remote && base !== null && remote !== base && remote !== data) {
        data = A().merge(base, data, remote);   // поки ми писали, інший пристрій теж щось змінив
        A().apply(data);
      }
      tx.set(ref, { _ts: Date.now(), state: data });
      return data;
    });
    if (out && out.skip) { handleRemote(out.skip, false); A().saved(); return; }
    setBase(out);
    A().saved();
  } catch (e) {
    console.warn("push", e);
    status("Не збереглося в хмару — спробую ще", "warn");
    setTimeout(() => schedule(0), 15000);
  } finally {
    pushing = false;
    if (again) { again = false; schedule(300); }
  }
}
function schedule(ms) { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, ms); }

window.Sync = {
  push() {
    if (!user) return;
    if (A().getData() === base) return;
    status("Зберігаю…", "busy"); schedule(700);
  },
  async signIn() {
    const p = new GoogleAuthProvider();
    try { await signInWithPopup(auth, p); }
    catch (e) {
      if (String(e.code).includes("popup")) await signInWithRedirect(auth, p);
      else { console.warn(e); A().toast("Не вдалося увійти: " + (e.code || e.message)); }
    }
  },
  async signOut() { await signOut(auth); },
  // відновлення з копії: перезаписати хмару цим станом
  restore() { schedule(0); },
};

getRedirectResult(auth).catch(() => {});
onAuthStateChanged(auth, u => { user = u; attach(); });
// перед закриттям — встигнути зберегти
addEventListener("visibilitychange", () => { if (document.hidden && user && A().getData() !== base) pushNow(); });
