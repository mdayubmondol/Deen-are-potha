// Tracker, certificate form and other behaviour of the /fajr page (moved from the old standalone page).
// Runs on the markup from ./markup.js; returns a cleanup function.
export default function initFajr() {

  var WA = '8801518991327';
  var KEY = 'fajrHero.v1';
  var TOTAL = 40;

  var HADITH = [
    ['যে ব্যক্তি ফজরের নামাজ আদায় করে, সে আল্লাহর জিম্মায় থাকে।', 'সহিহ মুসলিম ৬৫৭'],
    ['ফজরের দুই রাকাত (সুন্নত) দুনিয়া ও এর মধ্যকার সবকিছুর চেয়ে উত্তম।', 'সহিহ মুসলিম ৭২৫'],
    ['যারা অন্ধকারে মসজিদের দিকে হেঁটে যায়, তাদের কিয়ামতের দিন পূর্ণ আলোর সুসংবাদ দাও।', 'আবু দাউদ ৫৬১, তিরমিযি ২২৩'],
    ['যে দুই শীতল সময়ের নামাজ (ফজর ও আসর) আদায় করে, সে জান্নাতে প্রবেশ করবে।', 'সহিহ বুখারি ৫৭৪'],
    ['যে এশা জামাতে পড়ল, সে যেন অর্ধেক রাত নামাজ পড়ল; আর যে ফজরও জামাতে পড়ল, সে যেন পুরো রাত নামাজ পড়ল।', 'সহিহ মুসলিম ৬৫৬'],
    ['আল্লাহর কাছে সবচেয়ে প্রিয় আমল সেটি, যা নিয়মিত করা হয়, যদিও তা অল্প হয়।', 'সহিহ বুখারি ৬৪৬৫, সহিহ মুসলিম ৭৮৩'],
    ['যেদিন আল্লাহর ছায়া ছাড়া কোনো ছায়া থাকবে না, সেদিন যারা ছায়া পাবে তাদের মধ্যে আছে আল্লাহর ইবাদতে বেড়ে ওঠা যুবক, আর সেই ব্যক্তি যার হৃদয় মসজিদের সাথে লেগে থাকে।', 'সহিহ বুখারি ৬৬০, সহিহ মুসলিম ১০৩১'],
    ['মুনাফিকদের কাছে সবচেয়ে ভারী নামাজ এশা ও ফজর; তারা যদি জানত এতে কী আছে, হামাগুড়ি দিয়ে হলেও আসত।', 'সহিহ বুখারি ৬৫৭, সহিহ মুসলিম ৬৫১']
  ];

  var STEPS = [
    ['নিয়ত ও তাকবির', 'কিবলামুখী দাঁড়িয়ে নিয়ত করো, “আল্লাহু আকবার” বলে হাত তোলো।', '<path d="M50 26 V60"/><path d="M50 60 L44 90 M50 60 L56 90"/><path d="M50 32 L38 34 L36 20"/><path d="M50 32 L62 34 L64 20"/>', [50, 15]],
    ['কিয়াম', 'সানা, আউযুবিল্লাহ-বিসমিল্লাহ, সূরা ফাতিহা ও আরেকটি সূরা।', '<path d="M50 26 V60"/><path d="M50 60 L44 90 M50 60 L56 90"/><path d="M50 32 L40 44 L56 46"/>', [50, 15]],
    ['রুকু', '“সুবহানা রাব্বিয়াল আযীম” কমপক্ষে ৩ বার।', '<path d="M64 52 L30 52"/><path d="M64 52 L64 90"/><path d="M36 52 L58 70"/>', [21, 52]],
    ['সোজা হওয়া', '“সামিআল্লাহু লিমান হামিদাহ”, তারপর “রাব্বানা লাকাল হামদ”।', '<path d="M50 26 V60"/><path d="M50 60 L44 90 M50 60 L56 90"/><path d="M50 32 L42 58 M50 32 L58 58"/>', [50, 15]],
    ['দুই সিজদা', '“সুবহানা রাব্বিয়াল আ‘লা” কমপক্ষে ৩ বার; দুই সিজদার মাঝে একটু বসো।', '<path d="M82 88 L60 88"/><path d="M60 88 L66 64"/><path d="M66 64 L34 78"/><path d="M40 75 L34 88"/>', [24, 83]],
    ['দ্বিতীয় রাকাত', 'উঠে দাঁড়িয়ে আগের মতো ফাতিহা, সূরা, রুকু ও দুই সিজদা।', '<path d="M50 26 V60"/><path d="M50 60 L44 90 M50 60 L56 90"/><path d="M50 32 L40 44 L56 46"/>', [50, 15]],
    ['শেষ বৈঠক', 'আত্তাহিয়্যাতু, দরুদ শরিফ ও দোয়া মাসুরা।', '<path d="M26 88 L64 88"/><path d="M60 86 L56 46"/><path d="M57 54 L40 74 L30 80"/>', [55, 35]],
    ['সালাম', 'ডানে ও বামে “আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ”।', '<path d="M26 88 L64 88"/><path d="M60 86 L56 46"/><path d="M57 54 L40 74 L30 80"/>', [55, 35]]
  ];

  // ---------- helpers ----------
  var BN = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  function bn(n) { return String(n).replace(/[0-9]/g, function (d) { return BN[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function dayDiff(a, b) { return Math.round((parseYmd(ymd(b)) - parseYmd(ymd(a))) / 86400000); }
  var MONTHS = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  function niceDate(d) { return bn(d.getDate()) + ' ' + MONTHS[d.getMonth()]; }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function waOpen(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }

  // ---------- storage (safe) ----------
  var memoryStore = null;
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { if (memoryStore) return memoryStore; }
    return memoryStore || { profiles: [], active: null };
  }
  function save() {
    memoryStore = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  var state = load();
  if (!state.profiles) state = { profiles: [], active: null };

  function activeProfile() {
    for (var i = 0; i < state.profiles.length; i++) if (state.profiles[i].id === state.active) return state.profiles[i];
    return state.profiles[0] || null;
  }

  // ---------- server sync (/api/fajr/sync -> Dashboard -> Fajr Challenge) ----------
  // Each profile carries a random key; the server knows the profile only by that key.
  function newKey() {
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }
  function ensureKeys() {
    var changed = false;
    state.profiles.forEach(function (p) { if (!p.key) { p.key = newKey(); p.dirty = true; changed = true; } });
    if (changed) save();
  }
  function setSyncStatus(text, cls) {
    var el = $('syncStatus'); if (!el) return;
    el.textContent = text;
    el.className = 'text-[0.8rem] font-bold ' + (cls || 'text-slate-400');
  }
  function payload(p) {
    return { name: p.name, age: p.age || '', mosque: p.mosque, contact: p.contact || '', start: p.start, days: p.days || {} };
  }
  function post(body, url) {
    return fetch(url || '/api/fajr/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message || 'error'); return j.data; }); });
  }
  var timers = {};
  // Saves one profile now (returns a promise) or after a short pause (debounced taps)
  function syncNow(p, extra) {
    if (!p || !p.key) return Promise.reject(new Error('no profile'));
    clearTimeout(timers[p.id]);
    var body = Object.assign({ key: p.key, profile: payload(p) }, extra || {});
    if (activeProfile() === p) setSyncStatus('সংরক্ষণ হচ্ছে…');
    return post(body).then(function (data) {
      p.dirty = false;
      if (data && data.certificate) p.cert = data.certificate;
      save();
      if (activeProfile() === p) { setSyncStatus('✓ নিজে থেকেই সংরক্ষিত', 'text-emerald-700'); renderCert(p); }
      return data;
    }).catch(function (err) {
      p.dirty = true; save();
      if (activeProfile() === p) setSyncStatus('সংরক্ষণ হয়নি — ইন্টারনেট পেলে নিজে থেকেই হবে', 'text-amber-700');
      throw err;
    });
  }
  function syncSoon(p) {
    if (!p) return;
    p.dirty = true; save();
    clearTimeout(timers[p.id]);
    timers[p.id] = setTimeout(function () { syncNow(p).catch(function () {}); }, 800);
  }
  function syncAll() {
    state.profiles.forEach(function (p) { syncNow(p).catch(function () {}); });
  }
  function onOnline() {
    state.profiles.forEach(function (p) { if (p.dirty) syncNow(p).catch(function () {}); });
  }
  window.addEventListener('online', onOnline);

  function renderCert(p) {
    var box = $('certStatus'); if (!box) return;
    var c = p && p.cert;
    if (!c || c.status === 'none') { box.className = 'hidden'; return; }
    if (c.status === 'issued' && c.number) {
      box.className = 'mt-3 rounded-2xl p-3 text-[0.85rem] font-bold bg-amber-50 border border-amber-300 text-amber-900';
      box.innerHTML = 'মাশাআল্লাহ! তোমার সনদ তৈরি হয়েছে।<br><a class="underline text-emerald-800" href="/fajr/certificate/' + encodeURIComponent(c.number) + '" target="_blank" rel="noopener">সনদ দেখো ও প্রিন্ট করো →</a>';
    } else if (c.status === 'requested') {
      box.className = 'mt-3 rounded-2xl p-3 text-[0.85rem] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800';
      box.textContent = 'সনদের আবেদন জমা আছে। দ্বীন এর পথে টিম যাচাই করছে।';
    } else if (c.status === 'revoked') {
      box.className = 'mt-3 rounded-2xl p-3 text-[0.85rem] font-bold bg-slate-50 border border-slate-200 text-red-700';
      box.textContent = 'সনদটি বাতিল করা হয়েছে। প্রশ্ন থাকলে WhatsApp-এ যোগাযোগ করো।';
    } else {
      box.className = 'hidden';
    }
  }

  // ---------- dialog ----------
  function notify(text, confirmCb) {
    var dlg = $('toast');
    $('toastText').textContent = text;
    $('toastNo').classList.toggle('hidden', !confirmCb);
    $('toastOk').onclick = function () { dlg.close(); if (confirmCb) confirmCb(); };
    $('toastNo').onclick = function () { dlg.close(); };
    if (dlg.showModal) dlg.showModal(); else if (!confirmCb || window.confirm(text)) { if (confirmCb) confirmCb(); }
  }

  // ---------- setup ----------
  var editingId = null;
  function showSetup(profile) {
    editingId = profile ? profile.id : null;
    var f = $('setupForm');
    f.reset();
    f.start.value = profile ? profile.start : ymd(new Date());
    if (profile) { f.name.value = profile.name; f.age.value = profile.age || ''; f.mosque.value = profile.mosque; f.contact.value = profile.contact || ''; f.consent.checked = true; }
    $('cancelSetup').classList.toggle('hidden', state.profiles.length === 0);
    $('setupCard').classList.remove('hidden');
    $('dashCard').classList.add('hidden');
  }
  $('setupForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var data = { name: f.name.value.trim(), age: f.age.value.trim(), mosque: f.mosque.value.trim(), contact: f.contact.value.trim(), start: f.start.value };
    if (editingId) {
      var p = activeProfile();
      if (p.start !== data.start) p.days = {};
      Object.assign(p, data);
      save(); render(); syncNow(p).catch(function () {});
      return;
    }
    function startNew() {
      data.id = 'p' + Date.now();
      data.key = newKey();
      data.days = {};
      state.profiles.push(data);
      state.active = data.id;
      save();
      render();
      syncNow(data).catch(function () {});
    }
    if (!data.contact) { startNew(); return; }
    // Saved before (another phone, cleared browser)? Same name + guardian phone/email brings it back.
    var btn = f.querySelector('button:not([type=button])');
    btn.disabled = true;
    post({ name: data.name, contact: data.contact }, '/api/fajr/restore')
      .then(function (res) {
        if (!res || !res.found) { startNew(); return; }
        var existing = state.profiles.filter(function (x) { return x.key === res.key; })[0];
        if (existing) { state.active = existing.id; save(); render(); notify('এই ট্র্যাকার এই ফোনে আগে থেকেই আছে।'); return; }
        var p = Object.assign({ id: 'p' + Date.now(), key: res.key, cert: res.certificate, dirty: false }, res.profile);
        state.profiles.push(p);
        state.active = p.id;
        save();
        render();
        notify('আলহামদুলিল্লাহ! “' + p.name + '”-এর আগের ট্র্যাকার পাওয়া গেছে: ' + bn(Object.keys(p.days || {}).length) + ' দিন চিহ্নিত। এখান থেকেই চালিয়ে যাও।');
      }, startNew)
      .then(function () { btn.disabled = false; });
  });
  $('cancelSetup').addEventListener('click', render);
  $('addProfile').addEventListener('click', function () { showSetup(null); });
  $('editProfile').addEventListener('click', function () { showSetup(activeProfile()); });
  $('deleteProfile').addEventListener('click', function () {
    var p = activeProfile();
    notify('“' + p.name + '”-এর সব তথ্য মুছে ফেলবে? এটা ফেরানো যাবে না।', function () {
      if (p.key) post({ key: p.key, remove: true }).catch(function () {});
      clearTimeout(timers[p.id]);
      state.profiles = state.profiles.filter(function (x) { return x.id !== p.id; });
      state.active = state.profiles[0] ? state.profiles[0].id : null;
      save(); render();
    });
  });
  $('profileSelect').addEventListener('change', function (e) { state.active = e.target.value; save(); render(); });

  // ---------- tracker ----------
  function cycle(p, key) {
    var v = p.days[key] || 0; // 0 none, 1 prayed, 2 prayed + first takbir
    v = (v + 1) % 3;
    if (v) p.days[key] = v; else delete p.days[key];
    save(); renderDash(); syncSoon(p);
  }
  $('markToday').addEventListener('click', function () {
    var p = activeProfile(); if (!p) return;
    var idx = dayDiff(parseYmd(p.start), new Date());
    if (idx < 0) { notify('চ্যালেঞ্জ শুরু হবে ' + niceDate(parseYmd(p.start)) + ' থেকে।'); return; }
    if (idx >= TOTAL) { notify('৪০ দিনের সময় শেষ। নতুন করে শুরু করতে “তথ্য বদলাও” থেকে শুরুর তারিখ দাও।'); return; }
    var key = ymd(new Date());
    if (!p.days[key]) { p.days[key] = 1; save(); renderDash(); syncNow(p).catch(function () {}); }
    else notify('আজকের ঘরে আগেই টিক দেওয়া আছে। মাশাআল্লাহ!');
  });

  function renderDash() {
    var p = activeProfile(); if (!p) return;
    var start = parseYmd(p.start), today = new Date();
    var todayIdx = dayDiff(start, today);
    var grid = $('grid'); grid.innerHTML = '';
    var done = 0, takbir = 0;
    for (var i = 0; i < TOTAL; i++) {
      var d = addDays(start, i), key = ymd(d), v = p.days[key] || 0;
      if (v) done++; if (v === 2) takbir++;
      var future = i > todayIdx, isToday = i === todayIdx, milestone = (i + 1) % 10 === 0;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = future;
      btn.className = 'day-cell focus-ring rounded-2xl border-2 h-16 sm:h-[4.5rem] flex flex-col items-center justify-center text-center ' +
        (v ? 'bg-emerald-700 border-emerald-700 text-white' : future ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed' : milestone ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-emerald-200 text-emerald-900 hover:border-emerald-500') +
        (isToday ? ' ring-4 ring-amber-300' : '');
      btn.setAttribute('aria-label', 'দিন ' + bn(i + 1) + ', ' + niceDate(d) + (v ? (v === 2 ? ', পড়া হয়েছে, প্রথম তাকবিরসহ' : ', পড়া হয়েছে') : ', চিহ্ন নেই'));
      btn.innerHTML = '<span class="text-[0.7rem] font-bold leading-none">দিন ' + bn(i + 1) + '</span>' +
        '<span class="text-lg leading-tight font-bold">' + (v === 2 ? '✓★' : v ? '✓' : (future ? '·' : '')) + '</span>' +
        '<span class="text-[0.6rem] leading-none opacity-80">' + niceDate(d) + '</span>';
      (function (k) { btn.addEventListener('click', function () { cycle(p, k); }); })(key);
      grid.appendChild(btn);
    }
    // streak ending today or yesterday
    var streak = 0, from = Math.min(todayIdx, TOTAL - 1);
    if (from >= 0 && !p.days[ymd(addDays(start, from))]) from--;
    for (var j = from; j >= 0; j--) { if (p.days[ymd(addDays(start, j))]) streak++; else break; }

    $('ringText').textContent = bn(done);
    $('ringFill').setAttribute('stroke-dashoffset', String(314.16 * (1 - done / TOTAL)));
    $('streak').textContent = bn(streak) + ' দিন';
    $('takbirCount').textContent = bn(takbir) + ' বার';
    $('pMosque').textContent = p.mosque + (p.age ? ' • ' + p.age : '');
    $('rangeText').textContent = niceDate(start) + ' থেকে ' + niceDate(addDays(start, TOTAL - 1));
    var b = $('badges'); b.innerHTML = '';
    [10, 20, 30, 40].forEach(function (m) {
      var on = done >= m;
      b.insertAdjacentHTML('beforeend', '<div class="rounded-xl text-center py-2 ' + (on ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-400') + '"><div class="font-bold">' + bn(m) + '</div><div class="text-[0.6rem]">' + (on ? 'অর্জিত' : 'দিন') + '</div></div>');
    });
    $('completeBox').classList.toggle('hidden', done < TOTAL);
    renderCert(p);
    if (p.dirty) setSyncStatus('সংরক্ষণ হয়নি — ইন্টারনেট পেলে নিজে থেকেই হবে', 'text-amber-700');
    else setSyncStatus('✓ নিজে থেকেই সংরক্ষিত', 'text-emerald-700');
    var h = HADITH[((todayIdx % HADITH.length) + HADITH.length) % HADITH.length];
    $('hadithText').textContent = '“' + h[0] + '”';
    $('hadithRef').textContent = '— ' + h[1];
    // prefill certificate form
    var cf = $('certForm');
    if (!cf.name.value) cf.name.value = p.name;
    if (!cf.mosque.value) cf.mosque.value = p.mosque;
    if (!cf.start.value) cf.start.value = p.start;
    if (!cf.age.value) cf.age.value = p.age || '';
    if (!cf.contact.value) cf.contact.value = p.contact || '';
  }

  function render() {
    if (!state.profiles.length) { showSetup(null); return; }
    if (!activeProfile() || !state.profiles.some(function (x) { return x.id === state.active; })) state.active = state.profiles[0].id;
    var sel = $('profileSelect');
    sel.innerHTML = state.profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === state.active ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('');
    $('setupCard').classList.add('hidden');
    $('dashCard').classList.remove('hidden');
    renderDash();
  }

  // ---------- forms → WhatsApp ----------
  function certWhatsApp(f, p) {
    var count = p ? Object.keys(p.days).length : null;
    waOpen('আসসালামু আলাইকুম। “ফজরের বীর” সনদের জন্য জমা দিচ্ছি।\n' +
      'নাম: ' + f.name.value + '\n' + (f.age.value ? 'বয়স/শ্রেণি: ' + f.age.value + '\n' : '') +
      'মসজিদ: ' + f.mosque.value + '\nইমাম: ' + f.imam.value + (f.imamPhone.value ? ' (' + f.imamPhone.value + ')' : '') +
      '\nশুরুর তারিখ: ' + f.start.value + '\nঅভিভাবকের যোগাযোগ: ' + f.contact.value +
      (count !== null ? '\nঅনলাইন ট্র্যাকারে চিহ্নিত দিন: ' + count + '/40' : '') +
      '\n\n(সই করা ট্র্যাকারের ছবি সংযুক্ত করছি)');
  }
  $('certForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, p = activeProfile();
    if (p && p.cert && p.cert.status === 'issued') { notify('তোমার সনদ আগেই তৈরি হয়েছে। ট্র্যাকারে সনদের লিংক দেখো।'); return; }
    var info = { name: f.name.value.trim(), age: f.age.value.trim(), mosque: f.mosque.value.trim(), contact: f.contact.value.trim() };
    if (!p) {
      // Tracked on paper only: create a profile from the form so the request reaches the team
      p = Object.assign({ id: 'p' + Date.now(), key: newKey(), start: f.start.value, days: {} }, info);
      state.profiles.push(p); state.active = p.id;
    } else {
      Object.assign(p, info);
    }
    save();
    var btn = $('certSubmit'); btn.disabled = true;
    syncNow(p, { certRequest: { imam: f.imam.value.trim(), imamPhone: f.imamPhone.value.trim(), contact: info.contact } })
      .then(function () {
        render();
        notify('জাযাকাল্লাহু খাইরান! আবেদন জমা হয়েছে। যাচাইয়ের পর সনদের লিংক ট্র্যাকারে দেখা যাবে। সই করা ট্র্যাকারের ছবি WhatsApp-এ পাঠাতে “ঠিক আছে” চাপো।', function () { certWhatsApp(f, p); });
      }, function (err) {
        notify('জমা দেওয়া যায়নি (' + (err && err.message ? err.message : 'সংযোগ সমস্যা') + ')। আবার চেষ্টা করো, অথবা WhatsApp-এ পাঠাতে “ঠিক আছে” চাপো।', function () { certWhatsApp(f, p); });
      })
      .then(function () { btn.disabled = false; });
  });
  $('mosqueForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    waOpen('আসসালামু আলাইকুম। “ফজরের বীর” ক্যাম্পেইনে মসজিদ নিবন্ধন করতে চাই।\n' +
      'মসজিদ: ' + f.mosque.value + '\nএলাকা: ' + f.area.value + '\nদায়িত্বশীল: ' + f.person.value + '\nফোন: ' + f.phone.value +
      (f.count.value ? '\nআনুমানিক কিশোর: ' + f.count.value : '') + (f.print.checked ? '\nমুদ্রিত কপি দরকার: হ্যাঁ' : ''));
  });
  $('sponsorLink').addEventListener('click', function (e) { e.preventDefault(); waOpen('আসসালামু আলাইকুম। “ফজরের বীর” ক্যাম্পেইনে স্পনসর হতে চাই।'); });

  // ---------- namaz steps ----------
  $('steps').innerHTML = STEPS.map(function (s, i) {
    var extra = i === 5 ? '<text x="76" y="34" font-size="26" font-weight="700" fill="#f59e0b">২</text>' : i === 7 ? '<g fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"><path d="M72 26 q8 8 0 18"/><path d="M38 26 q-8 8 0 18"/></g>' : '';
    return '<div class="bg-white border border-slate-200 rounded-3xl p-4 flex flex-col items-center text-center">' +
      '<svg width="96" height="96" viewBox="0 0 100 100" role="img" aria-label="' + esc(s[0]) + '"><rect x="12" y="92" width="76" height="6" rx="3" fill="#fde68a"/><g fill="none" stroke="#047857" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' + s[2] + '</g><circle cx="' + s[3][0] + '" cy="' + s[3][1] + '" r="9" fill="#047857"/>' + extra + '</svg>' +
      '<p class="font-bold text-emerald-900 mt-2">' + bn(i + 1) + '. ' + esc(s[0]) + '</p><p class="text-slate-600 text-[0.85rem]">' + esc(s[1]) + '</p></div>';
  }).join('');

  ensureKeys();
  render();
  // Older trackers kept everything on the phone: send them once; this also refreshes certificate status
  syncAll();

  return function cleanup() {
    window.removeEventListener('online', onOnline);
    Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
  };
}
