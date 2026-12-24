const firebaseConfig = { apiKey: "AIzaSyBoPf30qSdQK6qPABqM9e21aBFECbdTZSc", authDomain: "matjarak-a9a55.firebaseapp.com", projectId: "matjarak-a9a55", storageBucket: "matjarak-a9a55.firebasestorage.app", messagingSenderId: "174205727290", appId: "1:174205727290:web:5e672e7ac22b0899b33b03" };
let db = null;
try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
  db.settings({ experimentalForceLongPolling: true, ignoreUndefinedProperties: true });
} catch(e) {}

let P = [], selColor = '#6a00ff', mySlug = '', myLink = '', tempImg = '', currentProds = [], currentWa = '', allStores = [], currentSlug = '', myPhone = '';
let dashSlug = '', dashProds = [], dashTempImg = '';
let colors = ['#6a00ff', '#ff2e9a', '#0a7a45', '#111111', '#ff7a00', '#007bff', '#00b8a9'];

async function hashPass(p){
  let buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p));
  return [...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');
}

document.getElementById('cols').innerHTML = colors.map((c,i) => '<div class="colorOpt ' + (i==0?'sel':'') + '" style="background:' + c + '" onclick="pickColor(this,\'' + c + '\')"></div>').join('');

function pickColor(el, c) {
  selColor = c;
  document.querySelectorAll('.colorOpt').forEach(x => x.classList.remove('sel'));
  el.classList.add('sel');
  updatePreview();
}
function showErr(id, t) {
  let e = document.getElementById(id);
  e.style.display = 'block'; e.innerText = t;
  setTimeout(() => e.style.display = 'none', 6000);
}
function cleanSlug(s) {
  return (s || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}
function fixSlug() {
  document.getElementById('l').value = cleanSlug(document.getElementById('l').value);
  updatePreview();
}
function updatePreview() {
  let s = cleanSlug(document.getElementById('l').value);
  let name = document.getElementById('n').value.trim() || 'متجرك';
  let el = document.getElementById('previewSlug');
  if (!s) { el.innerText = 'اكتب الرابط بالأعلى'; }
  else { el.innerText = location.origin + location.pathname + '?store=' + s; }
  document.getElementById('previewName').innerText = name;
  document.getElementById('previewCount').innerText = 'الرابط: ' + (s || '...') + ' - عدد المنتجات: ' + P.length;
}
function show(id) {
  ['page-create','page-products','page-success','page-view','page-dashboard'].forEach(p => document.getElementById(p).classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  window.scrollTo(0,0);
}
function togglePrice() {
  let c = document.getElementById('priceReq').checked;
  document.getElementById('pp').disabled = c;
  if (c) document.getElementById('pp').value = '';
}
function toggleDashPrice() {
  let c = document.getElementById('dashPriceReq').checked;
  document.getElementById('dpp').disabled = c;
  if (c) document.getElementById('dpp').value = '';
}
function compressImage(dataUrl, cb) {
  let img = new Image();
  img.onload = function() {
    let c = document.createElement('canvas');
    let max = 800, w = img.width, h = img.height;
    if (w > max) { h = h * max / w; w = max; }
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    cb(c.toDataURL('image/jpeg', 0.7));
  };
  img.src = dataUrl;
}
document.getElementById('pimg').addEventListener('change', function(e) {
  let f = e.target.files[0]; if (!f) return;
  let r = new FileReader();
  r.onload = function(ev) {
    compressImage(ev.target.result, function(small) {
      tempImg = small;
      let im = document.getElementById('previewImg');
      im.src = small; im.style.display = 'block';
    });
  };
  r.readAsDataURL(f);
});
document.getElementById('dpimg').addEventListener('change', function(e) {
  let f = e.target.files[0]; if (!f) return;
  let r = new FileReader();
  r.onload = function(ev) {
    compressImage(ev.target.result, function(small) {
      dashTempImg = small;
      let im = document.getElementById('dashPreviewImg');
      im.src = small; im.style.display = 'block';
    });
  };
  r.readAsDataURL(f);
});
function goStep2() {
  let slug = cleanSlug(document.getElementById('l').value);
  document.getElementById('l').value = slug;
  updatePreview();
  let phone = document.getElementById('w').value.trim().replace(/[^0-9]/g, '');
  if (!slug) { showErr('err1', 'يرجى إدخال رابط لمتجرك بالحروف الإنجليزية'); return; }
  if (slug.length < 3) { showErr('err1', 'يجب أن يكون الرابط 3 أحرف على الأقل'); return; }
  if (!phone || phone.length < 9) { showErr('err1', 'يرجى إدخال رقم واتساب صحيح - كل رقم ينشئ متجراً واحداً فقط'); return; }
  if (document.getElementById('pass').value.trim().length < 4) { showErr('err1', 'يرجى إدخال كلمة مرور 4 أحرف على الأقل'); return; }
  mySlug = slug; myPhone = phone;
  show('page-products');
}
function backToCreate() { show('page-create'); }
function add() {
  let n = document.getElementById('pn').value.trim();
  let d = document.getElementById('pd').value.trim();
  let p = document.getElementById('pp').value.trim();
  let isReq = document.getElementById('priceReq').checked;
  if (!n) { showErr('err2', 'يرجى إدخال اسم المنتج'); return; }
  if (!isReq && (!p || Number(p) <= 0)) { showErr('err2', 'يرجى إدخال سعر صحيح أو اختيار السعر عند الطلب'); return; }
  P.push({ n: n, desc: d, img: tempImg || '', p: isReq ? '' : p, isReq: isReq });
  renderP();
  document.getElementById('pn').value = '';
  document.getElementById('pd').value = '';
  document.getElementById('pp').value = '';
  document.getElementById('priceReq').checked = false;
  tempImg = '';
  document.getElementById('previewImg').style.display = 'none';
  document.getElementById('pimg').value = '';
  let ok = document.getElementById('ok2');
  ok.style.display = 'block'; ok.innerText = 'تمت إضافة المنتج بنجاح';
  updatePreview();
}
function renderP() {
  document.getElementById('pl').innerHTML = P.map((x,i) => '<div class="prodCard">' + (x.img ? '<img src="' + x.img + '">' : '<span>منتج</span>') + '<span style="flex:1"><b>' + esc(x.n) + '</b><br><small style="color:#888">' + (x.isReq ? 'السعر عند الطلب' : esc(x.p) + ' ل.س') + '</small></span><button onclick="delP(' + i + ')">حذف</button></div>').join('');
}
function delP(i) { P.splice(i,1); renderP(); updatePreview(); }
function copyText(txt, btn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function() { if (btn) btn.innerText = 'تم النسخ بنجاح'; }).catch(function() { prompt('انسخ الرابط:', txt); });
  } else { prompt('انسخ الرابط:', txt); }
}
function copyPreviewLink() {
  let s = cleanSlug(document.getElementById('l').value);
  if (!s) { alert('يرجى كتابة الرابط أولاً'); return; }
  let fullLink = location.origin + location.pathname + '?store=' + s;
  copyText(fullLink, null);
  alert('تم نسخ الرابط بنجاح: ' + fullLink);
}
async function finish() {
  let btn = document.getElementById('finishBtn');
  mySlug = cleanSlug(document.getElementById('l').value);
  let phone = document.getElementById('w').value.trim().replace(/[^0-9]/g, '');
  myPhone = phone;
  if (!mySlug || mySlug.length < 3) { showErr('err2', 'الرابط غير صحيح، ارجع وعدله'); return; }
  if (!phone || phone.length < 9) { showErr('err2', 'يرجى إدخال رقم واتساب صحيح'); return; }
  if (!db) { showErr('err2', 'حدثت مشكلة في الاتصال'); return; }
  if (P.length == 0) { showErr('err2', 'أضف منتجاً واحداً على الأقل'); return; }
  btn.innerText = 'جارٍ إنشاء الموقع...'; btn.disabled = true;
  try {
    let check = await db.collection('stores').where('whatsapp', '==', phone).get();
    if (!check.empty) {
      let oldStore = check.docs[0].id;
      showErr('err2', 'هذا الرقم أنشأ متجراً من قبل: ' + oldStore);
      btn.innerText = 'إنشاء الموقع الإلكتروني'; btn.disabled = false;
      if (confirm('هل تريد حذف متجرك القديم ' + oldStore + ' وإنشاء متجر جديد؟')) {
        await db.collection('stores').doc(oldStore).delete();
        alert('تم حذف المتجر القديم، اضغط على إنشاء مرة أخرى الآن');
      }
      return;
    }
    let ref = db.collection('stores').doc(mySlug);
    let d = await ref.get();
    if (d.exists) { showErr('err2', 'هذا الرابط محجوز، اختر رابطاً آخر'); btn.innerText = 'إنشاء الموقع الإلكتروني'; btn.disabled = false; return; }
    let storeName = document.getElementById('n').value.trim() || 'متجري';
    let passHash = await hashPass(document.getElementById('pass').value.trim());
    await ref.set({ name: storeName, color: selColor, whatsapp: phone, passHash: passHash, prods: P, createdAt: new Date().toISOString() });
    myLink = location.origin + location.pathname + '?store=' + mySlug;
    document.getElementById('successName').innerText = storeName;
    document.getElementById('finalLink').innerText = myLink;
    show('page-success');
  } catch(e) {
    showErr('err2', 'حدث خطأ: ' + e.message);
    btn.innerText = 'إنشاء الموقع الإلكتروني'; btn.disabled = false;
  }
}
async function addMoreProduct() {
  let n = document.getElementById('pn2').value.trim();
  let p = document.getElementById('pp2').value.trim();
  if (!n) { alert('يرجى إدخال اسم المنتج'); return; }
  if (!p) { alert('يرجى إدخال السعر'); return; }
  try {
    let ref = db.collection('stores').doc(mySlug);
    let d = await ref.get();
    let prods = d.data().prods || [];
    prods.push({ n: n, desc: '', img: '', p: p, isReq: false });
    await ref.update({ prods: prods });
    document.getElementById('okMore').style.display = 'block';
    document.getElementById('okMore').innerText = 'تمت إضافة المنتج إلى متجرك بنجاح';
    document.getElementById('pn2').value = '';
    document.getElementById('pp2').value = '';
  } catch(e) { alert('حدث خطأ: ' + e.message); }
}
async function loginStore() {
  let phone = document.getElementById('delPhone').value.trim().replace(/[^0-9]/g, '');
  let pass = document.getElementById('delPass').value.trim();
  if (!phone) { alert('يرجى إدخال رقم الواتساب'); return; }
  try {
    let snap = await db.collection('stores').where('whatsapp', '==', phone).get();
    if (snap.empty) { alert('لا يوجد متجر بهذا الرقم'); return; }
    let doc = snap.docs[0];
    if (doc.data().passHash && doc.data().passHash !== await hashPass(pass)) { alert('كلمة المرور غلط'); return; }
    dashSlug = doc.id;
    dashProds = doc.data().prods || [];
    document.getElementById('dashName').innerText = doc.data().name || doc.id;
    document.getElementById('dashLink').innerText = location.origin + location.pathname + '?store=' + dashSlug;
    renderDash();
    show('page-dashboard');
  } catch(e) { alert('حدث خطأ: ' + e.message); }
}
function renderDash() {
  document.getElementById('dashList').innerHTML = dashProds.length ? dashProds.map((x,i) => '<div class="prodCard">' + (x.img ? '<img src="' + x.img + '">' : '<span>منتج</span>') + '<span style="flex:1"><b>' + esc(x.n) + '</b><br><small style="color:#888">' + (x.isReq ? 'السعر عند الطلب' : esc(x.p) + ' ل.س') + '</small></span><button onclick="dashDel(' + i + ')">حذف</button></div>').join('') : '<p style="text-align:center;color:#888;">لا توجد منتجات بعد</p>';
}
async function dashAdd() {
  let n = document.getElementById('dpn').value.trim();
  let d = document.getElementById('dpd').value.trim();
  let p = document.getElementById('dpp').value.trim();
  let isReq = document.getElementById('dashPriceReq').checked;
  if (!n) { alert('يرجى إدخال اسم المنتج'); return; }
  if (!isReq && (!p || Number(p) <= 0)) { alert('يرجى إدخال سعر صحيح أو اختيار السعر عند الطلب'); return; }
  let btn = document.getElementById('dashAddBtn');
  btn.innerText = 'جارٍ الإضافة...'; btn.disabled = true;
  try {
    dashProds.push({ n: n, desc: d, img: dashTempImg || '', p: isReq ? '' : p, isReq: isReq });
    await db.collection('stores').doc(dashSlug).update({ prods: dashProds });
    renderDash();
    document.getElementById('dpn').value = '';
    document.getElementById('dpd').value = '';
    document.getElementById('dpp').value = '';
    document.getElementById('dashPriceReq').checked = false;
    dashTempImg = '';
    document.getElementById('dashPreviewImg').style.display = 'none';
    document.getElementById('dpimg').value = '';
    let ok = document.getElementById('okDash');
    ok.style.display = 'block'; ok.innerText = 'تمت إضافة المنتج إلى متجرك بنجاح';
  } catch(e) { dashProds.pop(); alert('حدث خطأ: ' + e.message); }
  btn.innerText = 'إضافة المنتج إلى متجري'; btn.disabled = false;
}
async function dashDel(i) {
  if (!confirm('هل تريد حذف هذا المنتج؟')) return;
  let old = dashProds.slice();
  dashProds.splice(i,1);
  try {
    await db.collection('stores').doc(dashSlug).update({ prods: dashProds });
    renderDash();
  } catch(e) { dashProds = old; alert('حدث خطأ: ' + e.message); }
}
async function dashDeleteStore() {
  if (!dashSlug) return;
  if (confirm('هل تريد حذف متجر ' + dashSlug + ' نهائياً؟')) {
    await db.collection('stores').doc(dashSlug).delete();
    alert('تم حذف المتجر بنجاح'); location.reload();
  }
}
function logoutStore() {
  dashSlug = ''; dashProds = [];
  document.getElementById('delPass').value = '';
  show('page-create');
}
function copyLink() { copyText(myLink, document.getElementById('copyBtn')); }
function openMyStore() { location.href = myLink; }
function shareWhats() { window.open('https://wa.me/?text=' + encodeURIComponent('شاهد موقعي الجديد ' + myLink), '_blank'); }
function copyViewLink() { copyText(location.href, null); alert('تم نسخ الرابط بنجاح'); }
function openProd(i) {
  let x = currentProds[i]; if (!x) return;
  document.getElementById('mImg').src = x.img || '';
  document.getElementById('mImg').style.display = x.img ? 'block' : 'none';
  document.getElementById('mName').innerText = x.n;
  document.getElementById('mPrice').innerHTML = x.isReq ? '<span class="price req">السعر عند الطلب</span>' : '<span class="price">' + esc(x.p) + ' ل.س</span>';
  document.getElementById('mDesc').innerText = x.desc || 'لا يوجد وصف لهذا المنتج';
  document.getElementById('mWa').onclick = function() { if (currentWa) window.open('https://wa.me/' + currentWa + '?text=' + encodeURIComponent('مرحباً، أريد طلب: ' + x.n), '_blank'); };
  document.getElementById('modal').classList.add('open');
}
function closeModal() { document.getElementById('modal').classList.remove('open'); }
function esc(s) { return String(s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function renderStores(list) {
  let el = document.getElementById('storesList');
  if (!list.length) { el.innerHTML = 'لا توجد متاجر بعد، كن أول من ينشئ متجراً'; return; }
  el.innerHTML = list.map(d => '<a href="?store=' + encodeURIComponent(d.id) + '" style="display:flex; gap:12px; align-items:center; text-decoration:none; color:#111; background:#fdf6ff; padding:12px; border-radius:14px; border:1px solid #f0e6ff; margin-bottom:8px;"><span>متجر</span><span style="flex:1"><b>' + esc(d.name || d.id) + '</b><br><small style="color:#888">' + esc(d.id) + ' - ' + (d.prods ? d.prods.length : 0) + ' منتج</small></span><span style="background:#6a00ff; color:#fff; padding:6px 12px; border-radius:20px; font-size:12px;">عرض</span></a>').join('');
}
function filterStores() {
  let q = document.getElementById('searchHome').value.trim().toLowerCase();
  renderStores(allStores.filter(s => (s.name || '').toLowerCase().includes(q) || s.id.includes(q)));
}
function filterProds() {
  let q = document.getElementById('searchProd').value.trim().toLowerCase();
  let f = currentProds.map((x,i) => ({...x, idx:i})).filter(x => x.n.toLowerCase().includes(q));
  renderProds(f);
}
function renderProds(list) {
  document.getElementById('gridView').innerHTML = list.map(x => '<div class="gridCard" onclick="openProd(' + x.idx + ')">' + (x.img ? '<img src="' + x.img + '">' : '<div style="height:110px; background:#f5f0ff; display:flex; align-items:center; justify-content:center; font-size:40px;">متجر</div>') + '<div class="p"><b>' + esc(x.n) + '</b><br>' + (x.isReq ? '<span class="price req">عند الطلب</span>' : '<span class="price">' + esc(x.p) + ' ل.س</span>') + '<br><small style="color:#888;">اضغط لعرض الوصف</small></div></div>').join('');
}
async function loadStores() {
  try {
    let snap = await db.collection('stores').limit(50).get();
    allStores = [];
    snap.forEach(doc => allStores.push({ id: doc.id, ...doc.data() }));
    renderStores(allStores);
  } catch(e) { document.getElementById('storesList').innerHTML = 'تعذر تحميل المتاجر: ' + e.message; }
}
async function load() {
  let slug = new URLSearchParams(location.search).get('store');
  if (!slug) return;
  try {
    let doc = await db.collection('stores').doc(slug).get();
    if (!doc.exists) { alert('هذا المتجر غير موجود'); location.href = location.origin + location.pathname; return; }
    let d = doc.data();
    currentProds = d.prods || []; currentWa = d.whatsapp || ''; currentSlug = slug;
    show('page-view');
    document.getElementById('h').style.background = 'linear-gradient(135deg,' + (d.color || '#6a00ff') + ',#ff2e9a)';
    document.getElementById('vn').innerText = d.name || 'متجري';
    renderProds(currentProds.map((x,i) => ({...x, idx:i})));
    document.getElementById('vl').innerText = 'رابط هذا المتجر:\n' + location.origin + location.pathname + '?store=' + slug;
    document.getElementById('waBtn').onclick = function() { if (currentWa) window.open('https://wa.me/' + currentWa, '_blank'); };
  } catch(e) { alert('تعذر فتح المتجر: ' + e.message); }
}
document.getElementById('l').addEventListener('input', updatePreview);
document.getElementById('l').addEventListener('keyup', updatePreview);
document.getElementById('l').addEventListener('change', updatePreview);
document.getElementById('l').addEventListener('focus', updatePreview);
document.getElementById('l').addEventListener('blur', fixSlug);
document.getElementById('n').addEventListener('input', updatePreview);
updatePreview();
setInterval(updatePreview, 800);
load();
loadStores();
