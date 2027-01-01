// 행복한 우리집 — Firebase(Authentication + Realtime Database) 연결
import config from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signInAnonymously, onAuthStateChanged, signOut, EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getDatabase, ref, set, push, remove, get, update, onValue, query, limitToLast, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

const PEOPLE = {
  minseong: { name: '민성', email: 'minseong@ourhome.example', kind: 'm' },
  dokyung: { name: '도경', email: 'dokyung@ourhome.example', kind: 'f' }
};
const whoByEmail = e => Object.keys(PEOPLE).find(k => PEOPLE[k].email === String(e || '').toLowerCase()) || null;

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* 손님: 익명 로그인, 아이디는 'g_' + uid. 게시판·일기·소원은 볼 수 없음 */
const guestNames = {};
const isGuestId = id => typeof id === 'string' && id.startsWith('g_');
const isGuest = () => isGuestId(me);
const cleanNick = v => String(v || '').replace(/[<>]/g, '').trim().slice(0, 8);
const kindOf = id => PEOPLE[id] ? PEOPLE[id].kind : 'g';
const nm = id => (PEOPLE[id] && PEOPLE[id].name) || (isGuestId(id) ? (guestNames[id] || '손님') + ' (손님)' : '누군가');
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
/* 작성 시간: 2026년 12월 3일 (목) 오전 10:43 */
const when = d => { const t = new Date(d); if (isNaN(t)) return ''; const h = t.getHours(), ap = h < 12 ? '오전' : '오후', hh = h % 12 || 12;
  return `${t.getFullYear()}년 ${t.getMonth() + 1}월 ${t.getDate()}일 (${DAYS[t.getDay()]}) ${ap} ${hh}:${String(t.getMinutes()).padStart(2, '0')}`; };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3000); };
window.__toast = m => toast(m);
const note = m => { const n = $('#note'); n.textContent = m || ''; n.style.display = m ? 'block' : 'none'; };
const ruleHint = '잠시 후 다시 해주세요.';
/* 일기·리플·물주기는 이미 두 사람에게 열려 있는 events/bell 아래에 저장 (보안 규칙을 바꾸지 않아도 됨) */
const ROOT = 'events/bell/';
const P = { replies: ROOT + 'replies', diary: ROOT + 'diary', water: ROOT + 'water', pic: ROOT + 'pic', react: ROOT + 'react', wish: ROOT + 'wish' };
let reacts = {}, wishes = [];
const SND = () => window.Sound || null;

let ready = Promise.resolve(), me = null, dbx = null, posts = [], replies = {}, diary = [], waters = [], subs = [], presRef = null, loadedAt = Date.now();
const photoCache = new Map();
let zone = null;

/* 3D 마당 */
const W3 = window.makeWorld ? window.makeWorld({
  kind: 'm', el: $('#scene'),
  near: z => { if (z && isGuest() && ['board', 'desk', 'pic'].includes(z.k)) z = null; zone = z; const b = $('#near'); b.hidden = !z; if (z) b.textContent = z.label; },
  board: id => openBoard(id),
  getMe: () => me, nm, getSt: () => myStatus, badge: w => titleBadge(w),
  sendPos: (p, c, a, d) => { if (!presRef) return; const v = { p, c, t: serverTimestamp() }; if (myStatus) v.s = myStatus; if (isGuest()) v.n = guestNames[me] || '손님'; if (a) v.a = a; if (d) v.d = d; set(presRef, v).catch(() => {}); },
  photo: id => loadPhoto(id),
  pic: () => pickPic(),
  hurt: id => toast(`${nm(id)}한테 맞았어요! 아야`),
  snowHit: id => toast(`${nm(id)}한테 눈덩이를 맞았어요! 차가워`),
  sfx: k => { const S = SND(); if (S) S.sfx(k); },
  chat: (id, text) => logChat(id, text),
  music: m => { const S = SND(); if (S) S.mode(m); },
  beachUI: on => beachUI(on)
}) : null;
if (!W3) { $('#hint').hidden = false; $('#hint').textContent = '3D 마당을 불러오지 못했어요.'; }

/* 버튼 하나로 그 자리의 일 하기 */
const liftedNow = () => { if (W3 && W3.lifted && W3.lifted()) { $('#actList').hidden = true; $('#actT').setAttribute('aria-expanded', 'false'); toast('🙈 지금은 꼼짝할 수 없어요'); return true; } return false; };
$('#near').addEventListener('click', () => {
  if (!zone || liftedNow()) return;
  const k = zone.k;
  if (k === 'board') openBoard(null);
  else if (k === 'tree') water();
  else if (k === 'giftbox') openGiftBox();
  else if (k === 'shop') { if (isGuest()) { toast('하트 교환소는 민성·도경만 쓸 수 있어요'); return; } openShop(); }
  else if (k === 'rhythm') { if (window.openRhythm) window.openRhythm(); }
  else if (k === 'desk') { if (isGuest()) { if (window.openNono) window.openNono(); } else openSheet('#deskp'); }
  else if (k === 'bed') { if (W3) W3.lie(true); }
  else if (k === 'getup') { if (W3) W3.lie(false); }
  else if (k === 'sofa' || k === 'arm' || k === 'bench' || k === 'attic' || k === 'roofbench') { if (W3 && !W3.seat(k)) toast('자리가 꽉 찼어요'); }
  else if (k === 'standup') { if (W3) W3.seat(null); }
  else if (k === 'swing') { const r = W3 ? W3.swingOn() : ''; if (r === 'busy') toast('지금 그네에 누가 타고 있어요'); else if (r === 'small') toast('하트나무가 조금 더 자라야 그네를 달 수 있어요 🌱'); }
  else if (k === 'swingrel') { if (W3) W3.swingRelease(); }
  else if (k === 'swingpump') { if (W3) W3.swingPump(); }
  else if (k === 'neol') { if (W3 && !W3.neolOn()) toast('널 양쪽에 벌써 다 올라가 있어요'); }
  else if (k === 'neoljump') { if (W3) W3.neolTap(); }
  else if (k === 'sb1' || k === 'sb2' || k === 'nu' || k === 'fire') { if (W3 && !W3.seat(k)) toast('자리가 꽉 찼어요'); }
  else if (k === 'beach') { if (W3) { W3.travel('beach'); toast('바닷가 산책로에 왔어요 🌊'); } }
  else if (k === 'home') { if (W3) { W3.travel('home'); toast('집에 돌아왔어요 🏠'); } }
  else if (k === 'vend') openSheet('#vendp');
  else if (k === 'firelight') { if (window.openFireGame) window.openFireGame(ms => { if (W3) W3.lightFire(); saveFire(); cntAdd('fire'); let best = 0; try { best = +localStorage.getItem('olh_fire_best') || 0; if (ms && (!best || ms < best)) localStorage.setItem('olh_fire_best', String(ms)); } catch (e) {}
      toast(`불이 붙었어요! 🔥 ${(ms / 1000).toFixed(1)}초${!best || ms < best ? ' · 최고 기록!' : ` (최고 ${(best / 1000).toFixed(1)}초)`}`); }); }
  else if (k === 'coffee') { if (W3 && W3.brew()) toast('커피 내리는 중… ☕'); }
  else if (k === 'wine') { if (W3) W3.act('drink', 'wine'); }
  else if (k === 'menu') { if (isGuest()) { toast('메뉴판은 민성·도경만 고칠 수 있어요'); return; } $('#menutext').value = menuText; openSheet('#menup'); setTimeout(() => $('#menutext').focus(), 30); }
  else if (k === 'photo') takePhoto();
  else if (k === 'cuddle') { if (W3) W3.cuddle(); }
  else if (k === 'bath') { if (W3) W3.bath(true); }
  else if (k === 'getout') { if (W3) W3.bath(false); }
  else if (k === 'dog') { if (W3) W3.pet(); cntAdd('dog'); }
  else if (k === 'pic') pickPic();
  else if (k === 'closet') openOutfit();
  else if (k === 'feed') { if (W3) { W3.act('feed'); toast('크리스피 밥그릇에 밥을 담았어요 🦴'); cntAdd('feed'); } }
  else if (k === 'catshot') takePhoto('cat');
  else if (/^fix\d+$/.test(k)) { const sp = +k.slice(3); if (!PEOPLE[me]) { toast('손님은 고칠 수 없어요'); return; } if (W3) W3.act('fix'); setTimeout(async () => { if (await stormPush(STORM_ID, { s: sp })) { const left = brokenSpots().length; toast(left ? `🔨 고쳤어요! 망가진 곳이 ${left}군데 남았어요` : '✨ 마당이 다시 깨끗해졌어요!'); } }, 1500); }
  else if (k === 'faint') { const u = faintOf(me); toast(u ? `💫 기절 중이에요. ${Math.max(1, Math.ceil((u - Date.now()) / 60000))}분 뒤에 깨어나요 · ${nm(otherP())}이 치료해 줄 수 있어요` : '💫 정신이 드는 중…'); }
  else if (k === 'heal') { if (!PEOPLE[me]) return; const who = otherP(); if (W3) W3.act('pet'); stormPush(FAINT_ID, { w: who, h: 1 }); toast(`💊 ${nm(who)}을 치료해 줬어요!`); }
  else if (k === 'scope') { if (W3) W3.scope(true); if (window.openScope) window.openScope(() => { if (W3) W3.scope(false); markSeen([], 'wish', wishes); updateMarks(); }); }
  else if (W3) W3.go(k);
});

/* 설정 확인 */
const configured = config && config.apiKey && !/여기에|YOUR/.test(config.apiKey) && config.databaseURL && !/프로젝트ID/.test(config.databaseURL);
let auth = null;
if (!configured) $('#gerr').textContent = 'firebase-config.js에 Firebase 설정값을 먼저 넣어주세요.';
else { const app = initializeApp(config); auth = getAuth(app); dbx = getDatabase(app); }

/* 입장 화면 */
let chosen = null;
{ const t = new Date(), d0 = new Date(2025, 11, 19), n = Math.floor((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - d0) / 864e5) + 1; const el = document.getElementById('gdd'); if (el) el.textContent = `D+${n} · 오늘도 마당에서 기다렸어`; }
/* Firebase는 비밀번호가 6자 이상이어야 해서, 짧은 비밀번호(예: 숫자 4자리)는 뒤에 고정 글자를 붙여 저장해요 */
const PW_PAD = '#ourhome';
const realPw = s => (s.length < 6 ? s + PW_PAD : s);
document.querySelectorAll('.pick button').forEach(b => b.addEventListener('click', () => {
  chosen = b.dataset.who;
  document.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const g = chosen === 'guest'; $('#pwbox').hidden = g; $('#nickbox').hidden = !g; $('#gpw').required = !g; $('#gsub').textContent = '들어가기'; $('#gerr').textContent = '';
  const bub = $('#gbub'); if (bub) bub.textContent = g ? '멍! 손님이다! 반가워 🐾' : `멍멍! ${b.textContent.trim()}이다! 💛`;
  $('#gsub').disabled = !configured; (g ? $('#gnick') : $('#gpw')).focus();
}));
$('#gform').addEventListener('submit', async e => {
  e.preventDefault(); if (chosen === 'guest') { guestIn(); return; }
  if (!auth || !chosen) { $('#gerr').textContent = chosen ? '설정이 아직 안 됐어요.' : '먼저 누구로 들어갈지 골라 주세요.'; return; }
  $('#gsub').disabled = true; $('#gerr').textContent = '';
  try { const v = $('#gpw').value;
    try { await signInWithEmailAndPassword(auth, PEOPLE[chosen].email, realPw(v)); }
    catch (e1) { if (v.length >= 6 || String(e1 && e1.code).includes('too-many') || String(e1 && e1.code).includes('network')) throw e1; await signInWithEmailAndPassword(auth, PEOPLE[chosen].email, v); }
    $('#gpw').value = ''; }
  catch (err) { const c = err && err.code || '';
    $('#gerr').textContent = c.includes('too-many') ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해주세요.' : c.includes('network') ? '인터넷 연결을 확인해 주세요.' : '비밀번호가 맞지 않아요.'; }
  finally { $('#gsub').disabled = false; }
});
async function guestIn() {
  const nick = cleanNick($('#gnick').value);
  if (!nick) { $('#gerr').textContent = '손님 이름을 적어 주세요.'; $('#gnick').focus(); return; }
  if (!auth) { $('#gerr').textContent = '설정이 아직 안 됐어요.'; return; }
  try { localStorage.setItem('ourhome.guestnick', nick); } catch (e) { }
  $('#gsub').disabled = true; $('#gerr').textContent = '';
  try { await signInAnonymously(auth); }
  catch (err) { const c = err && err.code || ''; $('#gerr').textContent = c.includes('network') ? '인터넷 연결을 확인해 주세요.' : c.includes('operation-not-allowed') || c.includes('admin-restricted') ? '손님 입장이 아직 열려 있지 않아요. (' + c.replace('auth/', '') + ')' : '손님으로 들어가지 못했어요. (' + (c.replace('auth/', '') || '알 수 없는 오류') + ')'; }
  finally { $('#gsub').disabled = false; }
}
try { $('#gnick').value = localStorage.getItem('ourhome.guestnick') || ''; } catch (e) { }
$('#pwbtn').addEventListener('click', () => { $('#pwform').reset(); $('#pwerr').textContent = ''; $('#pwp').hidden = false; $('#pwcur').focus(); });
$('#pwclose').addEventListener('click', () => { $('#pwform').reset(); $('#pwp').hidden = true; });
$('#pwform').addEventListener('submit', async e => {
  e.preventDefault(); const cur = $('#pwcur').value, nw = $('#pwnew').value, nw2 = $('#pwnew2').value, user = auth && auth.currentUser;
  if (!user) return;
  if (nw.length < 4) { $('#pwerr').textContent = '새 비밀번호는 4자리 이상이어야 해요.'; return; }
  if (nw !== nw2) { $('#pwerr').textContent = '새 비밀번호 두 칸이 서로 달라요.'; return; }
  $('#pwsub').disabled = true; $('#pwerr').textContent = '';
  try {
    try { await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, realPw(cur))); }
    catch (e1) { if (cur.length >= 6 || String(e1 && e1.code).includes('too-many')) throw e1; await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, cur)); }
    await updatePassword(user, realPw(nw));
    $('#pwform').reset(); $('#pwp').hidden = true; if (window.__toast) window.__toast('비밀번호를 바꿨어요. 다음부터 새 비밀번호로 들어오면 돼요.');
  } catch (err) { const c = err && err.code || '';
    $('#pwerr').textContent = c.includes('too-many') ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해주세요.' : c.includes('network') ? '인터넷 연결을 확인해 주세요.' : c.includes('weak') ? '너무 쉬운 비밀번호라 안 된대요. 다른 걸로 해주세요.' : '지금 비밀번호가 맞지 않아요.'; }
  finally { $('#pwsub').disabled = false; }
});
$('#logout').addEventListener('click', async () => { if (presRef) await remove(presRef).catch(() => {}); if (auth) signOut(auth); });

if (auth) onAuthStateChanged(auth, user => {
  subs.forEach(u => u()); subs = []; presRef = null;
  const who = user && (user.isAnonymous ? 'g_' + user.uid : whoByEmail(user.email));
  if (!who) { me = null; $('#gate').hidden = false; if (user) { signOut(auth); $('#gerr').textContent = '이 집에 등록된 사람이 아니에요.'; } renderBoard(); renderPeers({}); return; }
  me = who; $('#gate').hidden = true; resetZoom();
  if (isGuest()) { let nk = ''; try { nk = localStorage.getItem('ourhome.guestnick') || ''; } catch (e) { } guestNames[me] = cleanNick(nk) || '손님'; }
  window.__isGuest = isGuest(); $('#pwbtn').hidden = isGuest();
  $('#whoami').textContent = isGuest() ? guestNames[me] + ' (손님)으로 입장' : nm(me) + '으로 입장';
  loadChatLog();
  if (W3) { W3.setKind(kindOf(me)); let ot = 'pj'; try { ot = localStorage.getItem('ourhome.outfit.' + me) || 'pj'; if (ot === 'santa') { ot = 'hanbok'; localStorage.setItem('ourhome.outfit.' + me, ot); } } catch (e) { } W3.setOutfit(ot); W3.welcome(); W3.net(); }
  document.querySelectorAll('[data-only]').forEach(b => { b.hidden = !(b.dataset.only === me || (b.dataset.only === 'couple' && !!PEOPLE[me])); });
  { const S = SND(); if (S) { S.start(); $('#mus').setAttribute('aria-pressed', S.on() ? 'true' : 'false'); } }
  loadedAt = Date.now(); start();
});

/* 입장 후 확대된 화면 되돌리기 (iOS·앱 내 브라우저) */
function resetZoom() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const m = document.querySelector('meta[name=viewport]'); if (!m) return;
  const base = m.getAttribute('content').replace(',maximum-scale=1', '');
  m.setAttribute('content', base + ',maximum-scale=1');
  setTimeout(() => { m.setAttribute('content', base); window.scrollTo(0, 0); dispatchEvent(new Event('resize')); }, 400);
}

/* 실시간 연결 */
function start() {
  presRef = ref(dbx, 'presence/' + me); loadStatus();
  ready = isGuest() ? Promise.resolve() : update(ref(dbx, 'events/bell'), { by: me, t: Date.now() }).catch(() => {});
  subs.push(onValue(ref(dbx, '.info/connected'), s => { if (s.val() === true) { onDisconnect(presRef).remove(); if (W3) W3.net(); } }));
  subs.push(onValue(ref(dbx, 'presence'), s => renderPeers(s.val() || {}), () => {}));
  if (!isGuest()) subs.push(onValue(query(ref(dbx, 'board'), limitToLast(100)), s => {
    const v = s.val() || {}; posts = Object.keys(v).map(id => ({ id, ...v[id] })).sort((a, b) => (b.at || 0) - (a.at || 0)); bReady = true; note(''); renderBoard();
  }, () => note('게시판을 불러오지 못했어요. 보안 규칙과 사용자 이메일을 확인해 주세요.')));
  if (!isGuest()) subs.push(onValue(ref(dbx, P.replies), s => { const v = s.val() || {}; repliesReady = true; replies = {}; Object.keys(v).forEach(k => { if (v[k] && typeof v[k] === 'object') replies[k] = Object.fromEntries(Object.entries(v[k]).filter(([, x]) => x && typeof x.text === 'string' && PEOPLE[x.by])); }); initSeen(); renderBoard(); if (!$('#diaryp').hidden) renderDiary(); updateMarks(); applyMenu(); applyFire(); applyHearts(); applyStorm(); }, () => {}));
  if (!isGuest()) subs.push(onValue(query(ref(dbx, P.diary), limitToLast(300)), s => { const v = s.val() || {}; dReady = true; diary = Object.keys(v).map(id => ({ id, ...v[id] })).filter(d => typeof d.text === 'string' && PEOPLE[d.by]).sort((a, b) => (b.at || 0) - (a.at || 0)); renderDiary(); updateMarks(); }, () => {}));
  subs.push(onValue(ref(dbx, P.pic), s => { const v = s.val(); if (v && typeof v.url === 'string' && v.url.startsWith('data:image/')) { picUrl = v.url; if (W3 && W3.setPic) W3.setPic(v.url); } }, () => {}));
  if (!isGuest()) subs.push(onValue(ref(dbx, P.react), s => { reacts = s.val() || {}; renderBoard(); renderDiary(); }, () => {}));
  if (!isGuest()) subs.push(onValue(query(ref(dbx, P.wish), limitToLast(200)), s => { const v = s.val() || {}; wishes = Object.keys(v).map(id => ({ id, ...v[id] })).filter(w => typeof w.text === 'string' && PEOPLE[w.by]).sort((a, b) => (b.at || 0) - (a.at || 0)); updateMarks(); }, () => {}));
  let firstW = true;
  subs.push(onValue(ref(dbx, P.water), s => {   /* 물 준 기록은 개수 제한 없이 전부 */
    const v = s.val() || {}; const list = Object.keys(v).map(id => ({ id, ...v[id] })).filter(w => PEOPLE[w.by]).sort((a, b) => (b.at || 0) - (a.at || 0));
    if (!firstW) { const fresh = list.filter(w => w.by !== me && w.at > loadedAt && !waters.some(x => x.id === w.id)); if (fresh.length) { toast(`${nm(fresh[0].by)}님이 우리 나무에 물을 줬어요. 보고 싶대요`); if (W3) W3.water(); } }
    firstW = false; waters = list; wReady = true; renderTree();
  }, () => {}));
}

/* 지금 마당에 */
function renderPeers(all) {
  const ids = Object.keys(all).filter(k => PEOPLE[k] || (isGuestId(k) && all[k] && typeof all[k] === 'object'));
  ids.forEach(k => { if (isGuestId(k) && k !== me) guestNames[k] = cleanNick(all[k].n) || '손님'; });
  partnerOn = PEOPLE[me] ? ids.includes(me === 'minseong' ? 'dokyung' : 'minseong') : false;
  const shown = ids.filter(k => !isGuestId(k) || k === me), ng = ids.length - shown.length;
  $('#here').innerHTML = ids.length ? '<span>지금 집에</span>' + shown.map(k => `<span class="chip"><i></i>${esc(nm(k))}${k === me ? ' (나)' : ''}</span>`).join('') + (ng ? `<span class="chip"><i></i>손님 ${ng}명</span>` : '') : '';
  if (W3) W3.peers(ids.filter(k => k !== me).map(k => ({ peer: k, by: k, isMe: false, kind: 'viewer', presence: { p: all[k].p, c: kindOf(k), a: all[k].a, d: all[k].d, s: typeof all[k].s === 'string' ? all[k].s.slice(0, 20) : '' } })));
}

/* 행동: 춤추기·인사하기·웃기·때리기 */
$('#actT').addEventListener('click', () => { const l = $('#actList'), v = l.hidden; l.hidden = !v; $('#actT').setAttribute('aria-expanded', v); });
$('#actList').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !W3) return;
  if (liftedNow()) return;
  if (PEOPLE[me] && faintOf(me)) { $('#actList').hidden = true; $('#actT').setAttribute('aria-expanded', 'false'); toast('💫 태풍에 맞아 누워 있는 동안엔 행동할 수 없어요'); return; }
  const a = b.dataset.a; if (a === 'call') { openCall(); $('#actList').hidden = true; $('#actT').setAttribute('aria-expanded', 'false'); return; }
  const carry = a === 'fly' && W3.carrying && W3.carrying();
  const to = W3.act(a); if (carry || (a === 'cat' && W3.dragging && W3.dragging())) cntAdd('carry');
  if (a === 'throw' && to !== false) cntAdd('ball'); if (a === 'hit' && to) cntAdd('h1'); if (a === 'kiss' && to) cntAdd('h2'); if (a === 'cry') cntAdd('h3');
  if (a === 'hit' && !to) toast('가까이 있는 사람이 없어서 허공을 쳤어요');
  if (a === 'throw' && to === false) toast('공은 마당에서만 던질 수 있어요');
  if (a === 'spin' && !to) toast('도경이가 바로 옆에 있어야 들어 올릴 수 있어요');
  if (a === 'hug' && !to) toast('민성이가 바로 옆에 있어야 안길 수 있어요');
  if (a === 'kiss' && !to) toast((me === 'minseong' ? '도경이' : '민성이') + '가 바로 옆에 있어야 뽀뽀할 수 있어요');
  $('#actList').hidden = true; $('#actT').setAttribute('aria-expanded', 'false'); });

/* 말하기: 머리 위 말풍선 */
/* 대화 기록은 남기지 않음 (말풍선만). 예전에 저장된 기록은 지움 */
function logChat() {}
function loadChatLog() { try { Object.keys(localStorage).filter(k => k.startsWith('ourhome.chatlog.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
const showChat = v => { $('#chatf').hidden = !v; $('#scene').classList.toggle('chatting', v); if (v) setTimeout(() => $('#chatin').focus(), 30); else $('#chatin').blur(); };
$('#chatT').addEventListener('click', () => { $('#actList').hidden = true; showChat(true); });
/* 상태 (이름 옆 노란 꼬리표): 내 기기에 저장 + 위치 보낼 때 같이 보냄 */
var myStatus = '';
const stKey = () => 'olh_st_' + me; const loadStatus = () => { try { myStatus = (localStorage.getItem(stKey()) || '').slice(0, 20); } catch (e) { myStatus = ''; } };
function setStatus(t) { myStatus = (t || '').replace(/\s+/g, ' ').trim().slice(0, 20); try { if (myStatus) localStorage.setItem(stKey(), myStatus); else localStorage.removeItem(stKey()); } catch (e) {} if (W3 && W3.net) W3.net(); }
$('#stT').addEventListener('click', () => { $('#actList').hidden = true; $('#stin').value = myStatus; renderTitles(); $('#stp').hidden = false; setTimeout(() => $('#stin').focus(), 30); });
$('#stclose').addEventListener('click', () => { $('#stp').hidden = true; });
$('#stsave').addEventListener('click', () => { setStatus($('#stin').value); $('#stp').hidden = true; toast(myStatus ? `🏷️ 상태: ${myStatus}` : '상태를 지웠어요'); });
$('#stclear').addEventListener('click', () => { setStatus(''); $('#stp').hidden = true; toast('상태를 지웠어요'); });
$('#stin').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { $('#stp').hidden = true; return; } if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); $('#stsave').click(); } });
$('#chatx').addEventListener('click', () => showChat(false));
$('#chatf').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value; if (W3 && W3.chat(v)) { $('#chatin').value = ''; } $('#chatin').focus(); });
$('#chatin').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { showChat(false); return; }
  if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;   /* 한글 입력 중 엔터는 글자 확정만 (마지막 글자 두 번 가는 것 방지) */
  e.preventDefault(); const v = $('#chatin').value.trim(); if (!v) { showChat(false); return; }   /* 빈 칸에서 엔터 → 대화창 닫기 */
  if (W3 && W3.chat(v)) $('#chatin').value = ''; });
/* PC 단축키: 엔터 → 대화창 · 스페이스 → 지금 뜬 버튼(앉기·일어나기·올라가기·보기 등) · 1~9, 0, - → 행동 */
const keyFree = () => { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return false;
  if (!$('#gate').hidden && getComputedStyle($('#gate')).display !== 'none') return false; if (!me || window.__fullUI || !$('#chatf').hidden) return false;
  return !document.querySelector('#boardp:not([hidden]),#diaryp:not([hidden]),#treep:not([hidden]),#pwp:not([hidden]),#outp:not([hidden]),#picp:not([hidden]),#callp:not([hidden]),#shopp:not([hidden]),#deskp:not([hidden]),#menup:not([hidden]),#vendp:not([hidden]),#stp:not([hidden]),#shot:not([hidden]),#zoom:not([hidden]),#nickbox:not([hidden]),.nono:not([hidden]),.sl:not([hidden]),.rg:not([hidden])'); };
const ACTKEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus'], ACTLBL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'];
const actBtns = () => [...$('#actList').querySelectorAll('[data-a]')].filter(b => !b.hidden);
const markActKeys = () => actBtns().forEach((b, i) => { if (ACTLBL[i]) b.dataset.key = ACTLBL[i]; else delete b.dataset.key; });
addEventListener('keydown', e => { if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const isEnter = e.key === 'Enter', isSpace = e.code === 'Space', ai = ACTKEYS.indexOf(e.code.replace(/^Numpad(\d)$/, 'Digit$1'));
  if (!isEnter && !isSpace && ai < 0) return;
  if (isSpace) { const a0 = document.activeElement; if (!(a0 && /INPUT|TEXTAREA|SELECT/.test(a0.tagName))) {   /* 스페이스 → 열린 창 닫기 */
    if (!$('#zoom').hidden) { e.preventDefault(); $('#zoom').hidden = true; return; }
    const CL = [['#shot', '#shotx'], ['#boardp', '#bclose'], ['#diaryp', '#dclose'], ['#treep', '#tclose'], ['#pwp', '#pwclose'], ['#outp', '#outclose'], ['#picp', '#picclose'], ['#callp', '#callclose'], ['#shopp', '#shopclose'], ['#deskp', '#deskclose'], ['#menup', '#menuclose'], ['#vendp', '#vendclose'], ['#stp', '#stclose']];
    for (const [p, c] of CL) if (!$(p).hidden && $(c)) { e.preventDefault(); if (!e.repeat) { if (a0 && a0 !== document.body) a0.blur(); $(c).click(); } return; } } }
  if (!keyFree()) return;
  const a = document.activeElement;
  if (isEnter) { if (e.repeat) return; e.preventDefault(); if (a && a !== document.body) a.blur(); $('#actList').hidden = true; showChat(true); $('#chatin').focus(); return; }
  if (isSpace) { e.preventDefault(); if (e.repeat) return; if (a && a !== document.body) a.blur(); const nb = $('#near'); if (!nb.hidden) nb.click(); return; }
  if (e.repeat) return; const b = actBtns()[ai]; if (!b) return; e.preventDefault(); if (a && a !== document.body) a.blur(); b.click(); });
$('#actT').addEventListener('click', markActKeys);

/* 사진 */
function loadPhoto(id) {
  if (!dbx) return Promise.resolve(null);
  if (!photoCache.has(id)) photoCache.set(id, get(ref(dbx, 'photos/' + id)).then(s => { const v = s.val(); return typeof v === 'string' && v.startsWith('data:image/') ? v : null; }).catch(() => null));
  return photoCache.get(id);
}
/* 계단 그림: 사진을 골라 걸면 둘 다에게 보여요 */
let picUrl = '';
function pickPic() { if (!me) return; $('#picerr').textContent = ''; $('#picprev').hidden = !picUrl; if (picUrl) $('#picprev').src = picUrl; openSheet('#picp'); }
$('#picclose').addEventListener('click', () => closeSheet('#picp'));
$('#picin').addEventListener('change', async () => {
  const inp = $('#picin'), f = inp.files && inp.files[0]; if (!f) return;
  $('#picerr').textContent = '거는 중이에요…';
  try { const url = await shrink(f, 900, 0.8); await ready; await set(ref(dbx, P.pic), { url, by: me, at: Date.now() });
    picUrl = url; if (W3 && W3.setPic) W3.setPic(url); $('#picerr').textContent = ''; closeSheet('#picp'); toast('계단에 그림을 걸었어요'); }
  catch (e) { $('#picerr').textContent = (e && e.code && String(e.code).includes('PERMISSION')) || (e && /permission/i.test(e.message || '')) ? '저장할 권한이 없대요. 알려주시면 고칠게요.' : (e && e.message) || '그림을 걸지 못했어요. 다시 해 주세요.'; }
  finally { inp.value = ''; }
});
function shrink(file, max = 1280, q = 0.78) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); let d = c.toDataURL('image/jpeg', q); if (d.length > 1300000) d = c.toDataURL('image/jpeg', 0.6); res(d); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('이 사진 형식은 열 수 없어요. JPG나 PNG로 올려주세요.')); };
    im.src = url;
  });
}

/* 게시판 + 리플 */
function renderBoard() {
  if (W3) W3.board(posts.map(p => ({ ...p, newc: newCount(p.id), newp: isNewPost(p, 'board') })));
  updateMarks();
  const el = $('#blist');
  const drafts = {}; el.querySelectorAll('input[data-rin]').forEach(i => { if (i.value) drafts[i.dataset.rin] = i.value; });
  const focused = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.rin;
  $('#bcount').textContent = posts.length ? `둘이 남긴 사진과 글 ${posts.length}개` : '둘이 남긴 사진과 글이에요.';
  if (!posts.length) { el.innerHTML = '<p class="empty">아직 붙은 게 없어요. 위의 \'글 남기기\'로 첫 사진이나 메모를 남겨보세요.</p>'; return; }
  el.innerHTML = posts.map(b => {
    const rs = Object.entries(replies[b.id] || {}).map(([rid, v]) => ({ rid, ...v })).sort((x, y) => (x.at || 0) - (y.at || 0));
    return `<article class="post by-${esc(b.by || '')}${newCount(b.id) || isNewPost(b, 'board') ? ' hasnew' : ''}" id="post-${esc(b.id)}">${cBadge(b.id, isNewPost(b, 'board'))}${b.photo ? `<img alt="" data-photo="${esc(b.photo)}" data-z>` : ''}${b.text ? `<div class="in"><p>${esc(b.text)}</p></div>` : ''}
      <div class="in" style="padding-top:0"><span class="meta">${esc(nm(b.by))} · ${esc(when(b.at))}</span> ${b.by === me ? `<button class="link" data-bdel="${esc(b.id)}">떼기</button>` : ''}${reactBar('b_' + b.id)}</div>
      <div class="reps" style="margin-top:auto">${rs.map(x => `<div class="rep"><b>${esc(nm(x.by))}</b> ${esc(x.text)} <span class="meta">· ${esc(when(x.at))}</span>${x.by === me ? ` <button class="link" data-rdel="${esc(b.id)}/${esc(x.rid)}">지우기</button>` : ''}${miniReact('c_' + b.id + '_' + x.rid)}</div>`).join('')}
        <form class="rform" data-rform="${esc(b.id)}"><input data-rin="${esc(b.id)}" maxlength="300" placeholder="리플 달기" aria-label="리플"><button type="submit">등록</button></form></div></article>`;
  }).join('');
  el.querySelectorAll('input[data-rin]').forEach(i => { if (drafts[i.dataset.rin]) i.value = drafts[i.dataset.rin]; if (focused === i.dataset.rin) i.focus(); });
  el.querySelectorAll('img[data-photo]').forEach(img => loadPhoto(img.dataset.photo).then(u => { if (u) img.src = u; }));
}
let lastFocus = null;
function openSheet(id) { lastFocus = document.activeElement; $(id).hidden = false; $(id + ' .sheetin').scrollTop = 0; }
function openBoard(id) {
  if (isGuest()) { toast('게시판은 민성·도경만 볼 수 있어요'); return; }
  openSheet('#boardp');
  document.querySelectorAll('#blist .hl').forEach(x => x.classList.remove('hl'));
  const t = id && document.getElementById('post-' + id);
  showForm(false);
  if (t) { t.classList.add('hl'); setTimeout(() => t.scrollIntoView({ block: 'center' }), 30); } else $('#bclose').focus();
}
function showForm(v) {
  $('#bform').hidden = !v; $('#bwrite').setAttribute('aria-expanded', v); $('#bwrite').hidden = v;
  if (v) { $('#boardp .sheetin').scrollTop = 0; setTimeout(() => $('#btext').focus(), 30); }
}
$('#bwrite').addEventListener('click', () => showForm(true));
$('#bcancel').addEventListener('click', () => { showForm(false); $('#bwrite').focus(); });
function closeSheet(id) { $(id).hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const closeBoard = () => { closeSheet('#boardp'); showForm(false); markSeen(posts.map(p => p.id), 'board', posts); renderBoard(); };
$('#bclose').addEventListener('click', closeBoard);
$('#zoom').addEventListener('click', () => { $('#zoom').hidden = true; });
['#boardp', '#diaryp', '#treep'].forEach(id => $(id).addEventListener('click', e => { if (e.target.id === id.slice(1)) closers[id](); }));
const closers = { '#boardp': closeBoard, '#diaryp': () => closeDiary(), '#treep': () => closeSheet('#treep') };
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#zoom').hidden) { $('#zoom').hidden = true; return; }
  for (const id of ['#treep', '#diaryp', '#boardp']) if (!$(id).hidden) { closers[id](); return; } });
$('#blist').addEventListener('click', async e => {
  const z = e.target.closest('[data-z]'); if (z && z.src) { $('#zimg').src = z.src; $('#zoom').hidden = false; return; }
  const rd = e.target.closest('[data-rdel]');
  if (rd) { if (rd.dataset.c !== '1') { rd.dataset.c = '1'; rd.textContent = '정말 지울까요?'; return; } try { await remove(ref(dbx, P.replies + '/' + rd.dataset.rdel)); } catch (err) { toast('지우지 못했어요.'); } return; }
  const b = e.target.closest('[data-bdel]'); if (!b || !dbx) return;
  if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = '정말 뗄까요?'; return; }
  const p = posts.find(x => x.id === b.dataset.bdel);
  try { await remove(ref(dbx, 'board/' + b.dataset.bdel)); if (p && p.photo) await remove(ref(dbx, 'photos/' + p.photo)).catch(() => {}); remove(ref(dbx, P.replies + '/' + b.dataset.bdel)).catch(() => {}); }
  catch (err) { toast('떼지 못했어요. 잠시 후 다시 해주세요.'); }
});
$('#blist').addEventListener('submit', async e => {
  const f = e.target.closest('[data-rform]'); if (!f) return; e.preventDefault();
  const inp = f.querySelector('input'), text = inp.value.trim(); if (!text || !dbx || !me) return;
  const pid = f.dataset.rform; inp.value = '';
  try { await ready; await set(push(ref(dbx, P.replies + '/' + pid)), { text: text.slice(0, 300), by: me, at: serverTimestamp() }); }
  catch (err) { const i2 = document.querySelector(`input[data-rin="${CSS.escape(pid)}"]`); if (i2 && !i2.value) i2.value = text; toast('리플을 달지 못했어요. ' + ruleHint); }
});
$('#bform').addEventListener('submit', async e => {
  e.preventDefault(); if (!dbx || !me) return;
  const text = $('#btext').value.trim(), f = $('#bphoto').files[0];
  if (!text && !f) { toast('사진이나 글을 남겨주세요'); return; }
  const btn = $('#bsub'); btn.disabled = true;
  try {
    const postRef = push(ref(dbx, 'board')); let photo = null;
    if (f) { btn.textContent = '사진 줄이는 중…'; const d = await shrink(f); btn.textContent = '올리는 중…'; photo = postRef.key; await set(ref(dbx, 'photos/' + photo), d); photoCache.set(photo, Promise.resolve(d)); }
    await set(postRef, { text: text.slice(0, 500), photo, by: me, at: serverTimestamp() }); cntAdd('post');
    $('#btext').value = ''; $('#bphoto').value = ''; toast('게시판에 붙였어요'); showForm(false); $('#boardp .sheetin').scrollTop = 0;
  } catch (err) { toast((err && err.message && !String(err.message).includes('PERMISSION')) ? err.message : '올리지 못했어요. 잠시 후 다시 해주세요.'); }
  finally { btn.disabled = false; btn.textContent = '게시판에 붙이기'; }
});

/* 하트·화나요 (한 사람당 하나, 다시 누르면 취소) */
function miniReact(key) {   /* 댓글용 작은 하트·화나요 */
  const v = reacts[key] || {}, h = Object.values(v).filter(x => x === 'h').length, a = Object.values(v).filter(x => x === 'a').length, mine = v[me];
  return `<span class="mrx"><button type="button" class="mr${mine === 'h' ? ' on' : ''}" data-react="${esc(key)}" data-v="h" aria-pressed="${mine === 'h'}" aria-label="하트">♥${h ? ' ' + h : ''}</button><button type="button" class="mr${mine === 'a' ? ' on' : ''}" data-react="${esc(key)}" data-v="a" aria-pressed="${mine === 'a'}" aria-label="화나요">😠${a ? ' ' + a : ''}</button></span>`;
}
function reactBar(key) {
  const v = reacts[key] || {}, h = Object.values(v).filter(x => x === 'h').length, a = Object.values(v).filter(x => x === 'a').length, mine = v[me];
  return `<div class="reacts"><button type="button" class="rx${mine === 'h' ? ' on' : ''}" data-react="${esc(key)}" data-v="h" aria-pressed="${mine === 'h'}">♥ 하트 ${h || ''}</button><button type="button" class="rx${mine === 'a' ? ' on' : ''}" data-react="${esc(key)}" data-v="a" aria-pressed="${mine === 'a'}">😠 화나요 ${a || ''}</button></div>`;
}
async function onReact(e) { const b = e.target.closest('[data-react]'); if (!b || !dbx || !me) return; const key = b.dataset.react, v = b.dataset.v, cur = (reacts[key] || {})[me];
  try { await ready; if (cur === v) await remove(ref(dbx, P.react + '/' + key + '/' + me)); else await set(ref(dbx, P.react + '/' + key + '/' + me), v); }
  catch (err) { toast('누르지 못했어요. 잠시 후 다시 해 주세요.'); } }
$('#blist').addEventListener('click', onReact);
$('#dlist').addEventListener('click', onReact);

/* 옷 갈아입기 */
function openOutfit() { const cur = W3 ? W3.outfit() : 'pj'; document.querySelectorAll('#outs [data-out]').forEach(b => { b.classList.toggle('on', b.dataset.out === cur); b.setAttribute('aria-pressed', b.dataset.out === cur); }); openSheet('#outp'); }
$('#outclose').addEventListener('click', () => closeSheet('#outp'));
$('#outs').addEventListener('click', e => { const b = e.target.closest('[data-out]'); if (!b || !W3) return; W3.setOutfit(b.dataset.out); try { localStorage.setItem('ourhome.outfit.' + me, b.dataset.out); } catch (err) { }
  closeSheet('#outp'); toast((({ casual: '캐주얼로', reddress: '붉은 드레스로', pj: '잠옷으로', tux: '신랑 턱시도로', wedding: '신부 웨딩드레스로', hanbok: '한복으로', running: '러닝복으로', hiking: '등산복으로', beach: '바캉스 룩으로' })[b.dataset.out] || (b.textContent.replace(/[^가-힣a-zA-Z ]/g, '').trim() + '(으)로')) + ' 갈아입었어요'); });

/* 배경음악 */
$('#mus').addEventListener('click', () => { const S = SND(); if (!S) return; const on = S.toggle(); $('#mus').setAttribute('aria-pressed', on ? 'true' : 'false'); toast(on ? '음악을 켰어요' : '음악을 껐어요'); });

/* 별똥별 소원 */
window.__saveWish = async text => { if (!dbx || !me) throw new Error('no'); await ready; await set(push(ref(dbx, P.wish)), { text: String(text).slice(0, 200), by: me, at: serverTimestamp() }); };
window.__wishList = () => wishes.map(w => ({ text: w.text, who: w.by, by: nm(w.by), at: when(w.at), isNew: isNewPost(w, 'wish') }));

/* 서재 일기장 */
function renderDiary() {
  $('#dcount').textContent = diary.length ? `둘이 쓴 일기 ${diary.length}편` : '서재 책상에서 둘이 함께 쓰는 일기예요.';
  const el = $('#dlist'), drafts = {}; el.querySelectorAll('input[data-drin]').forEach(i => { if (i.value) drafts[i.dataset.drin] = i.value; });
  const focused = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.drin;
  el.innerHTML = diary.length ? diary.map(d => { const rs = Object.entries(replies[d.id] || {}).map(([rid, v]) => ({ rid, ...v })).sort((x, y) => (x.at || 0) - (y.at || 0));
    return `<article class="entry by-${esc(d.by || '')}${newCount(d.id) || isNewPost(d, 'diary') ? ' hasnew' : ''}">${cBadge(d.id, isNewPost(d, 'diary'))}<span class="meta">${esc(nm(d.by))} · ${esc(when(d.at))}</span>${d.by === me ? ` <button class="link" data-ddel="${esc(d.id)}">지우기</button>` : ''}<p>${esc(d.text)}</p>${reactBar('d_' + d.id)}
      <div class="reps dreps">${rs.map(x => `<div class="rep"><b>${esc(nm(x.by))}</b> ${esc(x.text)} <span class="meta">· ${esc(when(x.at))}</span>${x.by === me ? ` <button class="link" data-drdel="${esc(d.id)}/${esc(x.rid)}">지우기</button>` : ''}${miniReact('c_' + d.id + '_' + x.rid)}</div>`).join('')}
        <form class="rform" data-drform="${esc(d.id)}"><input data-drin="${esc(d.id)}" maxlength="300" placeholder="댓글 달기" aria-label="댓글"><button type="submit">등록</button></form></div></article>`; }).join('')
    : '<p class="empty">아직 일기가 없어요. \'일기 쓰기\'로 첫 장을 써보세요.</p>';
  el.querySelectorAll('input[data-drin]').forEach(i => { if (drafts[i.dataset.drin]) i.value = drafts[i.dataset.drin]; if (focused === i.dataset.drin) i.focus(); });
}
function openDiary() { if (isGuest()) { toast('일기장은 민성·도경만 볼 수 있어요'); return; } if (W3) W3.sit(true); openSheet('#diaryp'); showDForm(false); renderDiary(); $('#dclose').focus(); }
function closeDiary() { closeSheet('#diaryp'); showDForm(false); if (W3) W3.sit(false); markSeen(diary.map(d => d.id), 'diary', diary); renderDiary(); updateMarks(); }
function showDForm(v) { $('#dform').hidden = !v; $('#dwrite').hidden = v; $('#dwrite').setAttribute('aria-expanded', v); if (v) { $('#diaryp .sheetin').scrollTop = 0; setTimeout(() => $('#dtext').focus(), 30); } }
$('#dwrite').addEventListener('click', () => showDForm(true));
$('#dcancel').addEventListener('click', () => showDForm(false));
$('#dclose').addEventListener('click', closeDiary);
$('#dlist').addEventListener('click', async e => {
  const rd = e.target.closest('[data-drdel]');
  if (rd) { if (rd.dataset.c !== '1') { rd.dataset.c = '1'; rd.textContent = '정말 지울까요?'; return; } try { await remove(ref(dbx, P.replies + '/' + rd.dataset.drdel)); } catch (err) { toast('지우지 못했어요.'); } return; }
  const b = e.target.closest('[data-ddel]'); if (!b) return;
  if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = '정말 지울까요?'; return; }
  try { await remove(ref(dbx, P.diary + '/' + b.dataset.ddel)); remove(ref(dbx, P.replies + '/' + b.dataset.ddel)).catch(() => {}); } catch (err) { toast('지우지 못했어요.'); } });
$('#dlist').addEventListener('submit', async e => {
  const f = e.target.closest('[data-drform]'); if (!f) return; e.preventDefault();
  const inp = f.querySelector('input'), text = inp.value.trim(); if (!text || !dbx || !me) return;
  const pid = f.dataset.drform; inp.value = '';
  try { await ready; await set(push(ref(dbx, P.replies + '/' + pid)), { text: text.slice(0, 300), by: me, at: serverTimestamp() }); }
  catch (err) { const i2 = document.querySelector(`input[data-drin="${CSS.escape(pid)}"]`); if (i2 && !i2.value) i2.value = text; toast('댓글을 달지 못했어요. ' + ruleHint); }
});
$('#dform').addEventListener('submit', async e => { e.preventDefault(); const text = $('#dtext').value.trim(); if (!text || !dbx || !me) return;
  $('#dsub').disabled = true;
  try { await ready; await set(push(ref(dbx, P.diary)), { text: text.slice(0, 3000), by: me, at: serverTimestamp() }); $('#dtext').value = ''; showDForm(false); toast('일기를 저장했어요'); }
  catch (err) { toast('저장하지 못했어요. ' + ruleHint); }
  finally { $('#dsub').disabled = false; } });

/* 우리 나무: 보고 싶을 때 물 주기 */
function renderTree() {
  if (W3) W3.setTree(waters.length); updateWaterBtn(); applyHearts();
  const mine = waters.filter(w => w.by === me).length;
  $('#tcount').textContent = `물 ${waters.length}번` + (waters.length ? ` · 내가 ${mine}번` : '');
  $('#tlog').innerHTML = waters.length ? waters.map(w => `<li class="by-${esc(w.by)}"><b>${esc(nm(w.by))}${w.by === me ? ' (나)' : ''}</b> · ${esc(when(w.at))}</li>`).join('') : '<li class="meta">아직 아무도 물을 안 줬어요.</li>';
}
let lastWater = 0;
/* 물 주기는 한 사람당 1시간에 한 번 */
const WATER_GAP = 60 * 60 * 1000;
function myLastWater() { let t = 0; waters.forEach(w => { if (w.by === me && +w.at > t) t = +w.at; }); try { t = Math.max(t, +localStorage.getItem('olh_water_' + me) || 0); } catch (e) {} return t; }
function waterLeft() { return Math.max(0, myLastWater() + WATER_GAP - Date.now()); }
function updateWaterBtn() { const b = $('#twater'); if (!b) return; const left = waterLeft(); b.disabled = left > 0; b.textContent = left > 0 ? `💧 ${Math.ceil(left / 60000)}분 뒤에 또 줄 수 있어요` : '💧 물 주기'; }
setInterval(updateWaterBtn, 20000);
async function water() {
  openSheet('#treep'); updateWaterBtn();
  const left = waterLeft(); if (left > 0) { toast(`나무가 아직 촉촉해요 💧 ${Math.ceil(left / 60000)}분 뒤에 또 줄 수 있어요`); return; }
  if (Date.now() - lastWater < 4000) return;
  lastWater = Date.now(); try { localStorage.setItem('olh_water_' + me, String(Date.now())); } catch (er) {} updateWaterBtn(); if (W3) W3.water();
  if (!dbx || !me) return;
  if (isGuest()) { toast('나무에 물을 줬어요 (손님은 기록이 남지 않아요)'); return; }
  try { await ready; await set(push(ref(dbx, P.water)), { by: me, at: serverTimestamp() }); toast('우리 나무에 물을 줬어요. 기록에 남았어요'); }
  catch (err) { try { localStorage.removeItem('olh_water_' + me); } catch (er) {} updateWaterBtn(); toast('물 준 기록을 저장하지 못했어요 (' + (err && err.code || '오류') + '). 다시 눌러 주세요'); }
}
$('#twater').addEventListener('click', water);
$('#tclose').addEventListener('click', () => closeSheet('#treep'));

renderBoard(); renderDiary(); renderTree();


/* ── 바닷가: 걷기/달리기 버튼 (바닷가에서만 보임) ── */
function beachUI(on) { const rb = $('#runbtn'); rb.hidden = !on; if (!on) { if (W3) W3.setRun(false); rb.setAttribute('aria-pressed', 'false'); rb.textContent = '🚶 걷기'; } }
$('#runbtn').addEventListener('click', () => { const b = $('#runbtn'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? '🏃 달리기' : '🚶 걷기'; if (W3) W3.setRun(on); });
/* 자판기 */
$('#vendclose').addEventListener('click', () => closeSheet('#vendp'));
$('#vends').addEventListener('click', e => { const b = e.target.closest('[data-dr]'); if (!b) return; closeSheet('#vendp'); if (W3) W3.act('drink', b.dataset.dr); });
/* 포토존 */
function takePhoto(where) { if (!W3 || !W3.photo) return; shotWhere = where || 'beach'; W3.photoPose(where); toast(where === 'cat' ? '붉은 양도 같이~ 하나, 둘, 셋! 📸' : '하나, 둘, 셋~ 📸');
  setTimeout(() => { const f = $('#flash'); const S = SND(); if (S) S.sfx('throw'); let url = ''; try { url = W3.photo(where); } catch (e) {} f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 80); if (!url) { toast('사진을 찍지 못했어요'); return; }
    const d = new Date(); const cap = `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()} ${where === 'cat' ? '붉은 양이랑 새해 🐑' : '바닷가에서'} ♥`; $('#shotcap').textContent = cap; $('#shothint').hidden = true;
    polaroid(url, cap).then(p => { shotUrl = p; $('#shotimg').src = p; }).catch(() => { shotUrl = url; $('#shotimg').src = url; }); $('#shot').hidden = false; }, 900); }
let shotUrl = '', shotWhere = 'beach';
/* 저장용: 폴라로이드 테두리 + 날짜를 넣은 한 장짜리 사진 */
function polaroid(url, cap) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => { const W = Math.min(1080, im.width), H = Math.round(im.height * W / im.width), m = Math.round(W * 0.05), cv = document.createElement('canvas');
  cv.width = W + m * 2; cv.height = H + m + Math.round(W * 0.16); const g = cv.getContext('2d'); g.fillStyle = '#fff8ef'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, m, m, W, H);
  g.fillStyle = '#7a3b48'; g.font = `${Math.round(W * 0.045)}px "Gowun Dodum", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, cv.width / 2, H + m + (cv.height - H - m) / 2);
  ok(cv.toDataURL('image/jpeg', 0.92)); }; im.onerror = no; im.src = url; }); }
async function saveShot() { if (!shotUrl) return; const name = `우리의작은집_${shotWhere === 'cat' ? '거대고양이' : '바닷가'}_${Date.now()}.jpg`;
  try { const blob = await (await fetch(shotUrl)).blob(), file = new File([blob], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    if (/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|; wv\)/i.test(navigator.userAgent) || /iPhone|iPad/.test(navigator.userAgent)) $('#shothint').hidden = false; else toast('사진을 저장했어요');
  } catch (e) { $('#shothint').hidden = false; } }
$('#shotdl').addEventListener('click', saveShot);
$('#shotx').addEventListener('click', () => { $('#shot').hidden = true; });
$('#shot').addEventListener('click', e => { if (e.target.id === 'shot') $('#shot').hidden = true; });


/* ── 불러내기: 상대 폰으로 알림 보내기 (ntfy 무료 알림 앱) ──
   알림 주소는 두 사람이 똑같이 넣은 '우리 암호'로 만든다 (코드에는 비밀이 없음). */
var partnerOn = false, callLastT = 0;
/* ntfy.sh가 웹페이지에서 직접 보내는 걸 막아서(2026-12-16~) 중계 서버(Cloudflare Worker, tools/ntfy-relay-worker.js)를 거쳐 보냄 */
const NTFY_URL = 'https://olh-relay.justitiafe.workers.dev/';
const CALL_MSGS = ['보고 싶어, 집으로 와! 💌', '같이 바닷가 산책 갈래? 🌊', '자기 전에 잠깐 들어와 🌙', '크리스피가 기다리고 있어요 🐶'];
const callSecret = () => { try { return localStorage.getItem('olh_call_secret') || ''; } catch (e) { return ''; } };
async function callTopic(who) { const sec = callSecret(); if (!sec) return ''; const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('our-little-home|' + sec.trim() + '|' + who));
  return 'olh-' + [...new Uint8Array(buf)].slice(0, 11).map(b => b.toString(16).padStart(2, '0')).join(''); }
async function showCallGuide() { $('#callguide').hidden = false; $('#callmine').textContent = await callTopic(me); }
function openCall() { if (!PEOPLE[me]) return; const other = me === 'minseong' ? 'dokyung' : 'minseong', has = !!callSecret();
  $('#callmain').hidden = !has; $('#callsetup').hidden = has; $('#callguide').hidden = true; $('#callsec').value = callSecret();
  $('#callsub').textContent = partnerOn ? `${nm(other)}이도 지금 집에 있어요. 그래도 폰으로 불러낼 수 있어요.` : `${nm(other)}이 폰으로 알림을 보내요. 하고 싶은 말을 골라요.`;
  openSheet('#callp'); }
$('#callclose').addEventListener('click', () => closeSheet('#callp'));
$('#callhow').addEventListener('click', async () => { $('#callmain').hidden = true; $('#callsetup').hidden = false; await showCallGuide(); });
$('#callsave').addEventListener('click', async () => { const v = $('#callsec').value.trim(); if (v.length < 4) { toast('암호는 4글자 이상으로 해 주세요'); return; }
  try { localStorage.setItem('olh_call_secret', v); } catch (e) {} await showCallGuide(); toast('저장했어요. 아래 주소로 알림을 구독해 주세요'); });
$('#callcopy').addEventListener('click', async () => { const t = $('#callmine').textContent; try { await navigator.clipboard.writeText(t); toast('복사했어요'); } catch (e) { toast(t); } });
$('#callmsgs').addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return;
  if (Date.now() - callLastT < 30000) { toast('조금만 기다렸다가 다시 불러 주세요'); return; }
  const other = me === 'minseong' ? 'dokyung' : 'minseong', topic = await callTopic(other); if (!topic) { openCall(); return; }
  const msg = CALL_MSGS[+b.dataset.m] || CALL_MSGS[0]; b.disabled = true;
  const body = JSON.stringify({ topic, title: `${nm(me)}이가 불러요 📣`, message: msg, tags: ['house', 'heart'], priority: 4, click: location.origin + location.pathname });
  let why = '';
  for (let i = 0; i < 3; i++) {   /* 한 번 실패해도 잠깐 쉬고 두 번 더 시도 */
    try { const r = await fetch(NTFY_URL, { method: 'POST', body, cache: 'no-store' });
      if (r.ok) { callLastT = Date.now(); cntAdd('h4'); closeSheet('#callp'); toast(`${nm(other)}이에게 보냈어요 📣`); b.disabled = false; return; }
      const det = await r.text().catch(() => ''); why = r.status === 429 ? '알림 서버가 잠깐 막았어요 (너무 자주 보냄 · 429)' : `알림 서버 오류 (${r.status}${det ? ' · ' + det.slice(0, 40) : ''})`; if (r.status === 429) break;
    } catch (err) { why = navigator.onLine === false ? '인터넷이 끊겨 있어요' : '알림 중계 서버에 연결이 안 돼요'; break;
}
    await new Promise(res => setTimeout(res, 1200 * (i + 1)));
  }
  toast('보내지 못했어요 — ' + why); b.disabled = false; });


/* ── 댓글 표시: 댓글 수 배지 + 내가 못 본 상대 댓글 빨간 점 (본 시점은 이 기기에 저장) ── */
const seenKey = () => 'olh_seen_' + me;
let seenMap = null;
function loadSeen() { if (seenMap && seenMap._me === me) return seenMap; try { seenMap = JSON.parse(localStorage.getItem(seenKey()) || 'null'); } catch (e) { seenMap = null; } if (seenMap) seenMap._me = me; return seenMap; }
function saveSeen() { try { const o = { ...seenMap }; delete o._me; localStorage.setItem(seenKey(), JSON.stringify(o)); } catch (e) {} }
const lastAt = pid => Object.values(replies[pid] || {}).reduce((m, x) => Math.max(m, +x.at || 0), 0);
function initSeen() { if (!PEOPLE[me] || loadSeen()) return; seenMap = { _me: me }; Object.keys(replies).forEach(pid => { seenMap[pid] = lastAt(pid); }); saveSeen(); }   /* 처음엔 예전 댓글을 모두 본 것으로 */
function newCount(pid) { if (!PEOPLE[me]) return 0; const sm = loadSeen() || {}, s0 = sm[pid] || 0; return Object.values(replies[pid] || {}).filter(x => x.by !== me && (+x.at || 0) > s0).length; }
function markSeen(ids, cat, list) { if (!PEOPLE[me]) return; loadSeen(); if (!seenMap) seenMap = { _me: me }; ids.forEach(id => { const a = lastAt(id); if (a) seenMap[id] = Math.max(seenMap[id] || 0, a); });
  if (cat) seenMap['__' + cat] = Math.max(seenMap['__' + cat] || 0, (list || []).reduce((m, x) => Math.max(m, +x.at || 0), 0), Date.now()); saveSeen(); }
/* 새 글: 상대가 쓴 글 중 내가 그 목록을 마지막으로 닫은 뒤에 올라온 것 */
function isNewPost(p, cat) { if (!PEOPLE[me] || !p || p.by === me) return false; const sm = loadSeen(); if (!sm) return false;
  if (sm['__' + cat] == null) { sm['__' + cat] = Date.now(); saveSeen(); return false; } return (+p.at || 0) > sm['__' + cat]; }
function cBadge(pid, np) { const n = Object.keys(replies[pid] || {}).length; if (!n && !np) return ''; const nw = newCount(pid);
  return `<span class="cbadges">${np ? '<span class="cbadge new nb" aria-label="새 글">NEW</span>' : ''}${n ? `<span class="cbadge${nw ? ' new' : ''}" aria-label="댓글 ${n}개${nw ? ', 새 댓글 ' + nw + '개' : ''}">💬 ${n}${nw ? '<i class="cdot"></i>' : ''}</span>` : ''}</span>`; }
function updateMarks() { if (W3 && W3.marks) W3.marks({ diary: diary.some(d => newCount(d.id) > 0 || isNewPost(d, 'diary')), dpost: diary.some(d => isNewPost(d, 'diary')), dcmt: diary.some(d => newCount(d.id) > 0), wish: wishes.filter(w => isNewPost(w, 'wish')).length }); }


/* ── 부엌 메뉴 칠판: 리플 저장 위치의 'zz_menu' 에 가장 최근 것을 씀 (규칙 변경 없음) ── */
const MENU_ID = 'zz_menu', MENU_DEF = '엽떡 (맵게)\n샤브샤브\n순대국밥\n김치찌개\n된장찌개';
let menuText = MENU_DEF;
function applyMenu() { const L = Object.entries(replies[MENU_ID] || {}).sort((x, y) => (+y[1].at || 0) - (+x[1].at || 0)); menuText = L.length ? L[0][1].text : MENU_DEF; if (W3 && W3.menu) W3.menu(menuText); }
$('#menuclose').addEventListener('click', () => closeSheet('#menup'));
$('#menusave').addEventListener('click', async () => { const t = $('#menutext').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6).join('\n'); if (!t || !dbx || !me) return;
  const old = Object.entries(replies[MENU_ID] || {}).filter(([, v]) => v.by === me).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + MENU_ID)), { text: t.slice(0, 300), by: me, at: serverTimestamp() });
    old.forEach(rid => remove(ref(dbx, P.replies + '/' + MENU_ID + '/' + rid)).catch(() => {}));
    closeSheet('#menup'); toast('메뉴판을 고쳤어요 📝'); } catch (e) { toast('저장하지 못했어요'); } });


/* ── 서재 책상: 일기장 / 네모네모로직 고르기 ── */
$('#deskclose').addEventListener('click', () => closeSheet('#deskp'));
$('#deskdiary').addEventListener('click', () => { closeSheet('#deskp'); openDiary(); });
$('#desknono').addEventListener('click', () => { closeSheet('#deskp'); if (W3) W3.sit(true); if (window.openNono) window.openNono(() => { if (W3) W3.sit(false); }); });
$('#deskslither').addEventListener('click', () => { closeSheet('#deskp'); if (W3) W3.sit(true); if (window.openSlither) window.openSlither(() => { if (W3) W3.sit(false); }); });
/* 슬리더링크 기록: 리플 저장 위치 'zz_slither' (네모로직과 같은 방식) */
const SL_ID = 'zz_slither';
window.__slRecords = () => { const mine = {}, other = {}; let local = {}; try { local = JSON.parse(localStorage.getItem('olh_sl_' + me) || '{}'); } catch (e) {}
  Object.assign(mine, local); const oth = PEOPLE[me] ? (me === 'minseong' ? 'dokyung' : 'minseong') : null;
  Object.values(replies[SL_ID] || {}).forEach(v => { const [id, ms] = String(v.text).split(':'); const n = +ms; if (!id || !n) return; const tgt = v.by === me ? mine : v.by === oth ? other : null; if (tgt && (!tgt[id] || n < tgt[id])) tgt[id] = n; });
  return { mine, other, otherName: oth ? nm(oth) : '' }; };
window.__slSave = async (id, ms) => { try { const l = JSON.parse(localStorage.getItem('olh_sl_' + me) || '{}'); l[id] = ms; localStorage.setItem('olh_sl_' + me, JSON.stringify(l)); } catch (e) {}
  if (!PEOPLE[me] || !dbx) return; const old = Object.entries(replies[SL_ID] || {}).filter(([, v]) => v.by === me && String(v.text).split(':')[0] === id).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + SL_ID)), { text: `${id}:${ms}`, by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + SL_ID + '/' + rid)).catch(() => {})); } catch (e) {} };
/* 네모로직 기록: 내 기록은 이 기기 + 리플 저장 위치 'zz_nono' 에 남겨서 상대도 볼 수 있게 */
const NONO_ID = 'zz_nono';
window.__nonoRecords = () => { const mine = {}, other = {}; let local = {}; try { local = JSON.parse(localStorage.getItem('olh_nono_' + me) || '{}'); } catch (e) {}
  Object.assign(mine, local); const oth = PEOPLE[me] ? (me === 'minseong' ? 'dokyung' : 'minseong') : null;
  Object.values(replies[NONO_ID] || {}).forEach(v => { const [id, ms] = String(v.text).split(':'); const n = +ms; if (!id || !n) return; const tgt = v.by === me ? mine : v.by === oth ? other : null; if (tgt && (!tgt[id] || n < tgt[id])) tgt[id] = n; });
  return { mine, other, otherName: oth ? nm(oth) : '' }; };
/* 리듬게임 기록: 곡마다 최고 점수, 리플 저장 위치 'zz_rhythm' */
const RHY_ID = 'zz_rhythm';
window.__rhythmRecords = () => { const mine = {}, other = {}; let local = {}; try { local = JSON.parse(localStorage.getItem('olh_rhy_' + me) || '{}'); } catch (e) {}
  const oth = me === 'minseong' ? 'dokyung' : me === 'dokyung' ? 'minseong' : null; Object.assign(mine, local);
  Object.values(replies[RHY_ID] || {}).forEach(v => { const [id, sc] = String(v.text).split(':'); const n = +sc; if (!id || !n) return; const tgt = v.by === me ? mine : v.by === oth ? other : null; if (tgt && (!tgt[id] || n > tgt[id])) tgt[id] = n; });
  return { mine, other, otherName: oth ? nm(oth) : '' }; };
window.__rhythmSave = async (id, sc) => { try { const l = JSON.parse(localStorage.getItem('olh_rhy_' + me) || '{}'); l[id] = Math.max(l[id] || 0, sc); localStorage.setItem('olh_rhy_' + me, JSON.stringify(l)); } catch (e) {}
  if (!PEOPLE[me] || !dbx) return; const old = Object.entries(replies[RHY_ID] || {}).filter(([, v]) => v.by === me && String(v.text).split(':')[0] === id).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + RHY_ID)), { text: `${id}:${sc}`, by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + RHY_ID + '/' + rid)).catch(() => {})); } catch (e) {} };
window.__nonoSave = async (id, ms) => { try { const l = JSON.parse(localStorage.getItem('olh_nono_' + me) || '{}'); l[id] = ms; localStorage.setItem('olh_nono_' + me, JSON.stringify(l)); } catch (e) {}
  if (!PEOPLE[me] || !dbx) return; const old = Object.entries(replies[NONO_ID] || {}).filter(([, v]) => v.by === me && String(v.text).split(':')[0] === id).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + NONO_ID)), { text: `${id}:${ms}`, by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + NONO_ID + '/' + rid)).catch(() => {})); } catch (e) {} };


/* ── 불멍존 불: 붙인 시각을 리플 저장 위치 'zz_fire' 에 남겨서, 나중에 들어온 사람도 1시간 동안 불이 켜진 걸 봄 ── */
const FIRE_ID = 'zz_fire';
function applyFire() { const L = Object.values(replies[FIRE_ID] || {}).map(v => +v.at || 0).sort((x, y) => y - x); if (L[0] && W3 && W3.fireSince) W3.fireSince(L[0]); }
async function saveFire() { if (!PEOPLE[me] || !dbx) return; const old = Object.entries(replies[FIRE_ID] || {}).filter(([, v]) => v.by === me).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + FIRE_ID)), { text: 'lit', by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + FIRE_ID + '/' + rid)).catch(() => {})); } catch (e) {} }


/* ── 익은 하트 따기 + 하트 교환소 ──
   하트 주머니는 리플 저장 위치 'zz_hp' 에 사람마다 최신 한 줄로 저장: {"n": 모은 개수, "d": 마지막으로 딴 날, "k": 그날 딴 개수}
   선물 교환 기록은 'zz_gift'. 선물이 무엇인지는 사이트 어디에도 적지 않음 (비공개). */
var HP_ID = 'zz_hp', GIFT_ID = 'zz_gift', GOAL = 500;
function dayKey(d = new Date()) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function hpOf(who) { const L = Object.values(replies[HP_ID] || {}).filter(v => v.by === who).sort((x, y) => (+y.at || 0) - (+x.at || 0)); let o = { n: 0, d: '', k: 0 }; try { if (L[0]) o = { ...o, ...JSON.parse(L[0].text) }; } catch (e) {} return o; }
/* 황금하트: 하루 4번, 9시~22시 사이 랜덤한 시각에 (두 사람 같은 시각·같은 개수, 먼저 딴 사람이 가져감) 하나씩 열림 (사이 간격 최소 1시간).
   새 황금하트가 열리면 이전에 안 딴 것은 사라짐 → 몰아서 딸 수 없음. 개수는 1~5개 랜덤.
   저장: {"n": 모은 개수, "d": 날짜, "k": 마지막으로 딴 차례(1~4), "v": 3} */
var PICKS = 4;
function hhash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return h >>> 0; }
function goldTimes() { const base = [0, 1, 2, 3].map(i => hhash(dayKey() + '|t' + i) % (13 * 60 - 3 * 60)).sort((a, b) => a - b); return base.map((m, i) => 9 * 60 + m + i * 60); }
function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function goldSlot() { const t = goldTimes(), n = nowMin(); let j = 0; t.forEach((m, i) => { if (n >= m) j = i + 1; }); return j; }   /* 지금 열려 있는 차례 (0 = 아직 없음) */
function hpAt(who) { return Math.max(0, ...Object.values(replies[HP_ID] || {}).filter(v => v.by === who).map(v => +v.at || 0)); }
/* 오늘 딴 황금하트 기록 [[차례, 개수, 시각], ...] — 예전 저장분(g 없음)은 마지막 한 번만 알 수 있음 */
function pickLog(who) { const s = hpOf(who); if (s.d !== dayKey() || s.v !== 3) return []; if (Array.isArray(s.g)) return s.g.filter(x => Array.isArray(x) && x[0] >= 1 && x[0] <= PICKS); return s.k ? [[s.k, s.c || 0, hpAt(who)]] : []; }
function slotOf(who) { const s = hpOf(who); return s.d === dayKey() && s.v === 3 ? s.k : 0; }
function otherP() { return me === 'minseong' ? 'dokyung' : 'minseong'; }
/* 황금하트는 둘이 나눠 가짐: 한 사람이 따면 상대 나무에서도 사라짐 */
function picksDone() { return Math.max(slotOf(me), slotOf(otherP())); }
function picksLeft() { return PEOPLE[me] ? Math.max(0, PICKS - picksDone()) : 0; }
function goldNow() { if (!PEOPLE[me]) return 0; const j = goldSlot(); if (!j || j <= picksDone()) return 0; return 1 + (hhash(dayKey() + '|' + j + '|gold') % 5); }
/* 특별 황금하트(이벤트): 그날 자정까지, 먼저 딴 사람이 n개. 평소 4번과는 따로 */
var SPECIAL = { id: 'sp20261206', d: '2026-12-6', n: 10 };
function spTaken() { return [me, otherP()].some(w => hpOf(w).sp === SPECIAL.id); }
function specialOpen() { return !!PEOPLE[me] && dayKey() === SPECIAL.d && !spTaken(); }
function ripeLeft() { if (specialOpen()) { const H = W3 && W3.heartCount ? W3.heartCount() : 0; return H ? Math.min(H, SPECIAL.n) : 0; } const H = W3 && W3.heartCount ? W3.heartCount() : 0; return H ? Math.min(H, goldNow()) : 0; }
function ripeIdx(n) { const H = W3 && W3.heartCount ? W3.heartCount() : 0, idx = [...Array(H).keys()]; let r = 0; for (const ch of dayKey() + goldSlot()) r = (r * 31 + ch.charCodeAt(0)) % 233280;
  for (let i = idx.length - 1; i > 0; i--) { r = (r * 9301 + 49297) % 233280; const j = r % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, n); }
var hpDay = dayKey();
/* ───── 태풍: 하루 두 번 (10시~22시 사이, 둘이 같은 시각). 지나가면 마당 5곳이 망가지고, 맞으면 1시간 기절 ─────
   기록: replies/zz_storm  {"s": 고친 자리 번호} · replies/zz_faint  {"w": 사람, "u": 깨는 시각} 또는 {"w": 사람, "h": 1} (치료) */
var STORM_ID = 'zz_storm', FAINT_ID = 'zz_faint', STORM_DUR = 36000, NSPOT = 10;
/* 칭호: 각자 조건을 채우면 획득 → 이름 옆에 아이콘 전부, 상태창에서 진행도, 얻는 순간 연출 */
function fixCount(who) { return Object.values(replies[STORM_ID] || {}).filter(v => v && v.by === who).length; }
function healCount(who) { return Object.values(replies[FAINT_ID] || {}).filter(v => { if (!v || v.by !== who) return false; try { return !!JSON.parse(v.text).h; } catch (e) { return false; } }).length; }
function faintCount(who) { return Object.values(replies[FAINT_ID] || {}).filter(v => { try { const o = JSON.parse(v.text); return o && !o.h && o.w === who; } catch (e) { return false; } }).length; }
const SOLVE_ID = 'zz_solves';
function solveCount(who) { let n = 0; Object.values(replies[SOLVE_ID] || {}).forEach(v => { if (v && v.by === who) n += Math.max(0, Math.min(100, +v.text || 0)); }); return n; }
window.__solved = () => { if (PEOPLE[me]) stormPush(SOLVE_ID, 1).catch(() => {}); };   /* 네모로직·슬리더링크 한 판 풀 때마다 */
/* 쌓이는 횟수(쓰다듬기·모닥불·게시판 글·데려가기·접속): 리플 저장 위치 'zz_cnt' 에 "키:횟수" 를 내 것 하나만 남김 (새로 쓰고 옛것 지움) */
const CNT_ID = 'zz_cnt', U = x => { try { return decodeURIComponent(escape(atob(x))); } catch (e) { return '?'; } };
function cnt(key, who) { let n = 0; Object.values(replies[CNT_ID] || {}).forEach(v => { if (!v || v.by !== who) return; const [k, x] = String(v.text).split(':'); if (k === key) n = Math.max(n, +x || 0); }); return n; }
const cntPend = {};
async function cntAdd(key, d) { if (!PEOPLE[me] || !dbx) return; const n = Math.max(cnt(key, me), cntPend[key] || 0) + (d == null ? 1 : d); cntPend[key] = n;
  const old = Object.entries(replies[CNT_ID] || {}).filter(([, v]) => v && v.by === me && String(v.text).split(':')[0] === key).map(([rid]) => rid);
  try { await ready; await set(push(ref(dbx, P.replies + '/' + CNT_ID)), { text: key + ':' + n, by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + CNT_ID + '/' + rid)).catch(() => {})); } catch (e) {} }
function cmtCount(who) { let n = 0; Object.keys(replies).forEach(pid => { if (pid.startsWith('zz_')) return; Object.values(replies[pid] || {}).forEach(v => { if (v && v.by === who) n++; }); }); return n; }
const TITLES = [
  { k: 'fix', e: '🔨', name: '뚝딱이', n: 150, desc: '태풍에 망가진 곳 고치기', cnt: fixCount },
  { k: 'tree', e: '🌳', name: '과습도 사랑인가요', n: 300, desc: '우리 나무에 물 주기', cnt: w => waters.filter(x => x.by === w).length },
  { k: 'puz', e: '🧩', name: '퍼즐 마스터', n: 40, desc: '네모로직·슬리더링크 풀기', cnt: solveCount },
  { k: 'heal', e: '💊', name: '우리집 화타', n: 10, desc: '기절한 상대 치료해 주기', cnt: healCount },
  { k: 'diary', e: '📖', name: '소통의 연금술사', n: 200, desc: '일기·게시판 글 쓰기', cnt: w => diary.filter(d => d.by === w).length + cnt('post', w) },
  { k: 'faint', e: '🌀', name: '태풍을 부르는 자', n: 10, desc: '태풍에 휩쓸려 기절하기', cnt: faintCount },
  { k: 'dog', e: '🐶', name: '크리스피의 칭구칭긔', n: 300, desc: '크리스피 쓰다듬기·공 던지기·밥 주기', cnt: w => cnt('dog', w) + cnt('ball', w) + cnt('feed', w) },
  { k: 'fire', e: '🔥', name: '방화범', n: 100, desc: '모닥불 피우기', cnt: w => cnt('fire', w) },
  { k: 'cmt', e: '💬', name: '따뜻한 상담사', n: 500, desc: '댓글 쓰기 (게시판·일기장)', cnt: cmtCount },
  { k: 'carry', e: '💘', name: '사랑의 납치범', n: 100, desc: '상대를 안고 날아서·고양이로 끌고 데려가기', cnt: w => cnt('carry', w) },
  { k: 'login', e: '🏡', name: '우리집 수호자', n: 500, desc: '우리집 들어오기', cnt: w => cnt('login', w) },
  /* 숨은 칭호: 얻기 전엔 ? 로만 보임 */
  { k: 'h1', hid: 1, e: U('8J+lig=='), name: U('7JWZ7YOIIOyepeyduA=='), n: 50, desc: U('7IOB64yA66W8IDUw67KIIOuVjOumrOq4sA=='), cnt: w => cnt('h1', w) },
  { k: 'h2', hid: 1, e: U('8J+Siw=='), name: U('672A672AIOuMgOyepQ=='), n: 100, desc: U('672A672AIDEwMOuyiCDtlZjquLA='), cnt: w => cnt('h2', w) },
  { k: 'h3', hid: 1, e: U('8J+YrQ=='), name: U('7Jq467O0'), n: 30, desc: U('MzDrsogg7Jq46riw'), cnt: w => cnt('h3', w) },
  { k: 'h4', hid: 1, e: U('8J+Tng=='), name: U('67O06rOgIOyLtuyWtA=='), n: 30, desc: U('7IOB64yA66W8IDMw67KIIOu2gOultOq4sA=='), cnt: w => cnt('h4', w) },
  { k: 'h5', hid: 1, e: U('8J+miQ=='), name: U('7Jis67m866+4'), n: 10, desc: U('7IOI67K9IDJ+NeyLnOyXkCAxMOuyiCDrk6TslrTsmKTquLA='), cnt: w => cnt('h5', w) }];
var TITLE_N = 100;
function titleOn(who, t) { return !!PEOPLE[who] && (t || TITLES[0]).cnt(who) >= (t || TITLES[0]).n; }
function titleBadge(who) { if (!PEOPLE[who]) return ''; const e = TITLES.filter(t => titleOn(who, t)).map(t => t.e).join(''); return e ? ' ' + e : ''; }
let wReady = false, dReady = false, bReady = false, solveSeeded = false, cntSeeded = false;
function checkTitles() { if (!PEOPLE[me] || !repliesReady || !wReady || !dReady || !bReady) return;
  if (!solveSeeded) { solveSeeded = true;   /* 이전에 푼 퍼즐(서로 다른 판 수)을 처음 한 번 기록으로 옮김 */
    let done = false; try { done = !!localStorage.getItem('olh_solveseed_' + me); } catch (e) {}
    if (!done && !Object.values(replies[SOLVE_ID] || {}).some(v => v.by === me)) { const ids = new Set(); [NONO_ID, SL_ID].forEach(pid => Object.values(replies[pid] || {}).forEach(v => { if (v.by === me) ids.add(pid + String(v.text).split(':')[0]); }));
      if (ids.size) stormPush(SOLVE_ID, ids.size); }
    try { localStorage.setItem('olh_solveseed_' + me, '1'); } catch (e) {} }
  if (!cntSeeded) { cntSeeded = true;
    if (!Object.values(replies[CNT_ID] || {}).some(v => v.by === me && String(v.text).startsWith('post:'))) { const n = posts.filter(p => p.by === me).length; if (n) cntAdd('post', n); }   /* 지금까지 쓴 게시판 글(남아 있는 것)부터 */
    let last = 0; try { last = +localStorage.getItem('olh_login_' + me) || 0; } catch (e) {}
    if (Date.now() - last > 3600e3) { try { localStorage.setItem('olh_login_' + me, String(Date.now())); } catch (e) {} setTimeout(() => cntAdd('login'), 1500); const hr = new Date().getHours(); if (hr >= 2 && hr < 5) setTimeout(() => cntAdd('h5'), 3500); } }   /* 접속: 1시간에 한 번만 셈 */
  const key = 'olh_tt_' + me, got = TITLES.filter(t => titleOn(me, t)).map(t => t.k); let seen = null; try { seen = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  if (!Array.isArray(seen)) { try { localStorage.setItem(key, JSON.stringify(got)); } catch (e) {} return; }   /* 처음엔 이미 받은 칭호를 조용히 기억만 */
  const fresh = got.filter(k => !seen.includes(k)); if (!fresh.length || document.querySelector('.tcel') || document.hidden) return;   /* 퍼즐·게임 중이어도 맨 위에 뜸 (z 300). 화면을 안 보고 있을 땐 돌아올 때까지 기다림 */
  try { localStorage.setItem(key, JSON.stringify([...seen, fresh[0]])); } catch (e) {}
  titleCelebrate(TITLES.find(t => t.k === fresh[0])); }
setInterval(checkTitles, 3000);
/* 칭호를 얻는 순간: 화면 가득 색종이 + 빛나는 칭호 카드 + 망치 돌기 + 내 캐릭터 춤 */
function titleCelebrate(T0) { const T = T0 || TITLES[0];
  if (W3 && W3.act) { try { W3.act('dance'); } catch (e) {} }
  if (!document.getElementById('tcelCSS')) { const st = document.createElement('style'); st.id = 'tcelCSS'; st.textContent = `
    .tcel{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(255,230,160,.55),rgba(40,20,30,.55) 70%);animation:tcIn .35s ease-out}
    .tcel canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .tcel .rays{position:absolute;width:150vmax;height:150vmax;left:50%;top:45%;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(255,215,120,.35) 0 8deg,transparent 8deg 20deg);animation:tcSpin 9s linear infinite;border-radius:50%;-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%);mask:radial-gradient(circle,#000 10%,transparent 62%)}
    .tcel .card{position:relative;text-align:center;padding:26px 34px 22px;border-radius:26px;background:linear-gradient(160deg,#fff9e8,#ffe7b0);box-shadow:0 0 0 4px #f2c14e,0 0 40px 10px rgba(255,200,80,.8),0 18px 40px rgba(0,0,0,.35);animation:tcPop .9s cubic-bezier(.2,1.6,.4,1) both;color:#4a2c18}
    .tcel .ham{font-size:78px;display:inline-block;animation:tcHam 1.1s ease-in-out .5s 3;transform-origin:70% 80%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.3))}
    .tcel .lab{font-size:14px;letter-spacing:.3em;color:#b07a1e;margin-top:6px;font-weight:700}
    .tcel .ttl{font-size:30px;font-weight:800;margin-top:4px;background:linear-gradient(90deg,#c8506a,#e0a23a,#c8506a);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:tcShine 2s linear infinite}
    .tcel .sub{font-size:13px;color:#7a5a40;margin-top:8px}
    @keyframes tcIn{from{opacity:0}to{opacity:1}}
    @keyframes tcSpin{to{transform:rotate(360deg)}}
    @keyframes tcPop{0%{transform:scale(.2) rotate(-12deg);opacity:0}60%{transform:scale(1.12) rotate(3deg);opacity:1}100%{transform:scale(1) rotate(0)}}
    @keyframes tcHam{0%,100%{transform:rotate(0)}30%{transform:rotate(-35deg)}55%{transform:rotate(18deg)}}
    @keyframes tcShine{to{background-position:-200% 0}}
    .tcel.out{animation:tcIn .4s reverse forwards}`; document.head.appendChild(st); }
  const d = document.createElement('div'); d.className = 'tcel'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', '칭호 획득: ' + T.name);
  const sub = T.sub || ((T.hid ? '🤫 숨겨진 칭호를 찾았어요!<br>(' + T.desc + ')' : T.desc + ' ' + T.n + '번 달성!') + '<br>이제 이름 옆에 ' + T.e + '가 붙어요');
  d.innerHTML = '<div class="rays"></div><canvas></canvas><div class="card"><div class="ham">' + T.e + '</div><div class="lab">' + (T.lab || '칭호 획득') + '</div><div class="ttl">' + T.name + '</div><div class="sub">' + sub + '</div></div>';
  document.body.appendChild(d);
  const cv = d.querySelector('canvas'), g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
  const COL = ['#f2c14e', '#e0a23a', '#c8506a', '#ff8fa8', '#7ec8ff', '#8fdc8f', '#ffffff'], P = [];
  const burst = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, w: 6 + Math.random() * 7, h: 3 + Math.random() * 5, c: COL[i % COL.length], star: Math.random() < .25, life: 1 }); } };
  burst(W / 2, H * .45, 160); setTimeout(() => burst(W * .2, H * .35, 80), 450); setTimeout(() => burst(W * .8, H * .35, 80), 800); setTimeout(() => burst(W / 2, H * .3, 100), 1300);
  let raf = 0, alive = true; const t0 = performance.now();
  const tick = () => { if (!alive) return; g.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (performance.now() - t0 > 3500) p.life -= .02; g.save(); g.globalAlpha = Math.max(0, p.life); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      if (p.star) { g.font = '16px sans-serif'; g.fillText('✨', -8, 6); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); g.restore(); });
    raf = requestAnimationFrame(tick); };
  tick();
  const close = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); d.classList.add('out'); setTimeout(() => d.remove(), 400); };
  /* 고치기처럼 버튼을 연달아 누르던 중에 뜨면, 그 손가락에 바로 닫혀 버려서 처음 2.2초는 눌러도 안 닫힘 */
  d.addEventListener('pointerdown', e => e.stopPropagation()); d.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - t0 > 2200) close(); }); setTimeout(close, 5600);
  try { if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 120]); } catch (e) {}
}
function renderTitles() { const el = $('#sttitle'); if (!el) return; if (!PEOPLE[me]) { el.innerHTML = ''; return; }
  el.innerHTML = '<h3 style="margin:0 0 8px;font-size:15px">🏅 칭호</h3>' + TITLES.map(t => { const n = t.cnt(me), on = n >= t.n;
    if (t.hid && !on) return `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;margin-top:6px;background:#efe9f3;opacity:.8"><div style="font-size:24px;width:30px;text-align:center;color:#9a8aa8;font-weight:800">?</div><div style="flex:1"><b>???</b><div style="font-size:12.5px;color:#6f6269;margin-top:2px">숨겨진 칭호</div></div></div>`;
    return `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;margin-top:6px;background:${on ? '#fff4dc' : '#f3efeb'};${on ? '' : 'opacity:.75'}">` +
      `<div style="font-size:26px;${on ? '' : 'filter:grayscale(1)'}">${t.e}</div><div style="flex:1;min-width:0"><b>${t.name}</b>${on ? ' <span style="color:#c8506a;font-size:13px">획득!</span>' : ''}` +
      `<div style="font-size:12.5px;color:#6f6269;margin-top:2px">${t.hid ? '🤫 숨겨진 칭호 · ' + t.desc : `${t.desc} ${t.n}번 · ${Math.min(n, t.n)}/${t.n}`}${n > t.n ? ` (지금까지 ${n}번)` : ''}</div>` +
      `<div style="height:5px;border-radius:3px;background:#e6ddd5;margin-top:5px;overflow:hidden"><div style="height:100%;width:${Math.min(100, n / t.n * 100)}%;background:#e0a23a"></div></div></div></div>`; }).join(''); }
function stormTimes(dk) { const a = hhash(dk + '|ty0') % (12 * 60 - 4 * 60), t1 = 10 * 60 + a, room = 22 * 60 - (t1 + 4 * 60); return [t1, t1 + 4 * 60 + (room > 0 ? hhash(dk + '|ty1') % room : 0)]; }
function stormList() { const out = [], now = new Date(); for (let back = 3; back >= 0; back--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), dk = dayKey(d);
    stormTimes(dk).forEach((m, i) => { const id = dk + '#' + i, spots = []; let k = 0; while (spots.length < 5 && k < 50) { const sp = hhash(id + '|s' + k) % NSPOT; if (!spots.includes(sp)) spots.push(sp); k++; }
      out.push({ id, start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime(), spots }); }); } return out; }
function brokenSpots() { const now = Date.now(), fixes = Object.values(replies[STORM_ID] || {}).map(v => { try { return { s: JSON.parse(v.text).s, at: +v.at || 0 }; } catch (e) { return null; } }).filter(Boolean), out = [];
  for (let sp = 0; sp < NSPOT; sp++) { let hit = 0, fix = 0; stormList().forEach(st => { if (st.start + STORM_DUR * 0.6 <= now && st.spots.includes(sp)) hit = Math.max(hit, st.start); }); fixes.forEach(f => { if (f.s === sp) fix = Math.max(fix, f.at); }); if (hit && hit > fix) out.push(sp); } return out; }
function faintOf(who) { let f = null, heal = 0; Object.values(replies[FAINT_ID] || {}).forEach(v => { let o; try { o = JSON.parse(v.text); } catch (e) { return; } if (!o || o.w !== who) return; const at = +v.at || 0; if (o.h) heal = Math.max(heal, at); else if (!f || at > f.at) f = { at, u: +o.u || 0 }; });
  return f && f.u > Date.now() && heal < f.at ? f.u : 0; }
var stormSeen = '', faintWas = null;
var repliesReady = false;
function applyStorm() { if (!W3 || !W3.setDamage || !repliesReady) return;   /* 고친 기록을 받기 전엔 망가진 곳을 그리지 않음 (들어올 때 깜빡임 방지) */ W3.setDamage(brokenSpots());
  if (PEOPLE[me]) { const fm = !!faintOf(me); if (faintWas === true && !fm) toast(Object.values(replies[FAINT_ID] || {}).some(v => v.by === otherP() && Date.now() - (+v.at || 0) < 60000) ? `💊 ${nm(otherP())}이 치료해 줘서 깨어났어요!` : '😮‍💨 정신이 들었어요!'); faintWas = fm; W3.setFaint('__me', fm); W3.setFaint(otherP(), !!faintOf(otherP())); }
  const now = Date.now(), cur = stormList().find(st => now >= st.start - 5000 && now <= st.start + STORM_DUR) || stormList().find(st => st.start > now);
  W3.typhoon(cur ? cur.start : 0, STORM_DUR / 1000);
  if (cur && now >= cur.start && now <= cur.start + STORM_DUR && stormSeen !== cur.id) { stormSeen = cur.id; toast('🌪️ 마당에 태풍이 불고 있어요! 휩쓸리지 않게 조심하세요'); } }
async function stormPush(id, obj) { if (!dbx || !PEOPLE[me]) return false; try { await ready; await set(push(ref(dbx, P.replies + '/' + id)), { text: JSON.stringify(obj), by: me, at: serverTimestamp() }); return true; } catch (e) { toast('기록하지 못했어요. 잠시 뒤 다시 해 주세요'); return false; } }
if (W3 && W3.onTyHit) W3.onTyHit(async () => { if (!PEOPLE[me] || faintOf(me)) return; W3.setFaint('__me', true); toast('🌪️ 태풍에 휩쓸려 기절했어요! 💫 1시간 동안 누워 있어야 해요');
  const old = Object.entries(replies[FAINT_ID] || {}).filter(([, v]) => v.by === me && Date.now() - (+v.at || 0) > 864e5).map(([k]) => k);
  await stormPush(FAINT_ID, { w: me, u: Date.now() + 3600e3 }); void old; });   /* 기절 기록은 칭호(태풍 자석) 때문에 지우지 않고 남김 */
setInterval(applyStorm, 5000);
/* 비: 한국 비 오는 날 비율(기상청 전국 평균 강수일수, 해마다 대략 105~110일)에 맞춰 날마다 정함. 두 사람 화면에 똑같이 내림.
   비 오는 날엔 하루 중 1~2번, 한 번에 2~7시간씩 내림 (장마철 7·8월은 더 길게) */
const RAIN_DAYS = [6.5, 6.0, 8.0, 8.0, 8.5, 9.5, 15.0, 13.5, 9.0, 6.0, 7.5, 7.5];
function rainSpells(d) { const dk = dayKey(d), m = d.getMonth(), dim = new Date(d.getFullYear(), m + 1, 0).getDate();
  if (hhash(dk + '|rain') % 10000 >= RAIN_DAYS[m] / dim * 10000) return [];
  const n = 1 + (hhash(dk + '|rn') % 3 === 0 ? 1 : 0), long = m === 6 || m === 7, out = [];
  for (let i = 0; i < n; i++) { const st = hhash(dk + '|rs' + i) % (24 * 60), len = (2 + hhash(dk + '|rl' + i) % 6 + (long ? 3 : 0)) * 60, lv = 0.55 + (hhash(dk + '|rv' + i) % 45) / 100;
    const t0 = new Date(d.getFullYear(), m, d.getDate(), 0, st).getTime(); out.push([t0, t0 + len * 60000, lv]); }
  return out; }
function rainNow() { const now = new Date(), t = now.getTime(); let lv = 0;
  for (let b = 1; b >= 0; b--) rainSpells(new Date(now.getFullYear(), now.getMonth(), now.getDate() - b)).forEach(([a, z, v]) => { if (t >= a && t < z) lv = Math.max(lv, v); });   /* 어제 밤에 시작한 비가 넘어올 수도 있음 */
  return window.__rain != null ? window.__rain : lv; }
setInterval(() => { if (W3 && W3.setRain) W3.setRain(rainNow()); }, 5000); setTimeout(() => { if (W3 && W3.setRain) W3.setRain(rainNow()); }, 1500);
var goldOtherK = null, spOther = null;
function applyHearts() { if (!W3 || !W3.setRipe || typeof HP_ID === 'undefined') return; applyGiftBox();
  if (PEOPLE[me]) { const ok = slotOf(otherP()); const lastAt = Math.max(0, ...Object.values(replies[HP_ID] || {}).filter(v => v.by === otherP()).map(v => +v.at || 0)); if (goldOtherK !== null && ok > goldOtherK && Date.now() - lastAt < 120000) { const c = hpOf(otherP()).c; toast(`💛 ${nm(otherP())}이 황금하트${c ? ' ' + c + '개' : ''}를 먼저 땄어요!`); } goldOtherK = ok; } const left = ripeLeft(); W3.setRipe(PEOPLE[me] ? ripeIdx(left) : []); if (W3.setPouch) W3.setPouch(PEOPLE[me] ? hpOf(me).n : 0);
  if (PEOPLE[me]) { const so = hpOf(otherP()).sp === SPECIAL.id; if (spOther === false && so && Object.values(replies[HP_ID] || {}).some(v => v.by === otherP() && Date.now() - (+v.at || 0) < 120000)) toast(`🌟 ${nm(otherP())}이 특별 황금하트 ${SPECIAL.n}개를 먼저 땄어요!`); spOther = so; }
  const b = $('#tharvest'); if (b) { b.hidden = !PEOPLE[me]; b.disabled = !left; const H0 = W3 && W3.heartCount ? W3.heartCount() : 0, js = goldSlot();
    b.textContent = left && specialOpen() ? `🌟 특별 황금하트 ${SPECIAL.n}개 따기 (오늘만!)` : left ? `✨ 황금하트 ${left}개 따기 (오늘 ${js}번째)` : !H0 ? '✨ 아직 나무에 하트가 없어요 · 물을 주면 열려요' : js >= PICKS || nowMin() >= 22 * 60 ? '✨ 오늘 황금하트는 끝났어요 · 내일 9시부터 또 열려요' : nowMin() < 9 * 60 ? '✨ 황금하트는 9시부터 열려요' : (js && slotOf(otherP()) >= js && slotOf(me) < js ? `✨ ${nm(otherP())}이 ${js}번째 황금하트를 먼저 땄어요 · 남은 기회 ${PICKS - js}번` : `✨ 다음 황금하트를 기다리는 중 (오늘 ${js}/${PICKS})`); }
  renderGold();
  const p = $('#tpouch'); if (p) { p.hidden = !PEOPLE[me]; p.textContent = `내 하트 주머니 💗 ${hpOf(me).n} / ${GOAL}`; }
  if (!$('#shopp').hidden) renderShop(); }
/* 오늘의 황금하트 현황: 몇 번째를 누가 몇 개 땄는지, 몇 번 남았는지 */
function renderGold() { const box = $('#tgold'); if (!box) return; box.hidden = !PEOPLE[me]; if (!PEOPLE[me]) return;
  const t = goldTimes(), js = goldSlot(), by = {}; [me, otherP()].forEach(w => pickLog(w).forEach(([k, c, at]) => { by[k] = { w, c, at }; }));
  const tally = w => Object.values(by).filter(x => x.w === w).length;
  const hm = m => { const h = Math.floor(m / 60), ap = h < 12 ? '오전' : '오후'; return `${ap} ${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`; };
  const rows = [1, 2, 3, 4].slice(0, PICKS).map(i => { const x = by[i], at = x ? when(x.at) : '';
    if (x) return `<li class="${x.w === me ? 'mine' : ''}"><b>${i}번째</b> · ${esc(nm(x.w))} 💛 ${x.c ? x.c + '개' : ''}${at ? ` <span class="meta">${esc(at.replace(/^.*\) /, ''))}</span>` : ''}</li>`;
    if (i === js && js > picksDone()) return `<li class="now"><b>${i}번째</b> · 지금 열려 있어요! 먼저 따는 사람이 가져가요 <span class="meta">${hm(t[i - 1])}부터</span></li>`;
    if (i <= js) return `<li class="meta"><b>${i}번째</b> · ${i <= picksDone() ? '기록이 없어요' : '아무도 못 따고 지나갔어요'} <span class="meta">${hm(t[i - 1])}</span></li>`;
    return `<li class="meta"><b>${i}번째</b> · 아직 안 열렸어요 🔒</li>`; }).join('');
  const left = PICKS - js + (js && js > picksDone() ? 1 : 0);
  $('#tgoldsum').textContent = `오늘 ${nm(me)} ${tally(me)}번 · ${nm(otherP())} ${tally(otherP())}번 · ` + (left ? `남은 기회 ${left}번` : '오늘은 끝났어요');
  $('#tgoldlog').innerHTML = rows; }
var goldSeen = -1;
setInterval(() => { if (dayKey() !== hpDay) { hpDay = dayKey(); goldSeen = -1; } const j = goldSlot(), had = goldSeen; goldSeen = j; applyHearts();
  if (had >= 0 && j > had && ripeLeft()) toast('💛 나무에 황금하트가 열렸어요! 다음 황금하트가 열리기 전에 따 주세요'); }, 30000);
async function saveHp(o) { const old = Object.entries(replies[HP_ID] || {}).filter(([, v]) => v.by === me).map(([rid]) => rid);
  await ready; await set(push(ref(dbx, P.replies + '/' + HP_ID)), { text: JSON.stringify(o), by: me, at: serverTimestamp() }); old.forEach(rid => remove(ref(dbx, P.replies + '/' + HP_ID + '/' + rid)).catch(() => {})); }
var harvesting = false;
/* 특별 선물: 민성이 도경에게 주는 감사 황금하트 100개 (마당 가운데 선물 상자, 도경만 열 수 있음) */
var GIFTBOX = { id: 'gb20261231', to: 'dokyung', n: 100, closed: true };   /* 이미 받음: 다시 나오지 않게 닫아 둠 */
var giftOpened = null;
function applyGiftBox() { if (!W3 || !W3.setGiftBox || !repliesReady) return; if (GIFTBOX.closed) { W3.setGiftBox(false); return; } const done = hpOf(GIFTBOX.to).gb === GIFTBOX.id;
  if (giftOpened === false && done && me !== GIFTBOX.to && PEOPLE[me]) toast(`🎁 ${nm(GIFTBOX.to)}이 선물을 열었어요! 황금하트 ${GIFTBOX.n}개 💛`);
  giftOpened = done; W3.setGiftBox(!done && !isGuest(), me === GIFTBOX.to ? '🎁 민성이가 준 특별 선물 열어보기' : '🎁 도경을 위한 특별 선물'); }
async function openGiftBox() { if (GIFTBOX.closed) return; if (me !== GIFTBOX.to) { toast(`💛 ${nm(GIFTBOX.to)}을 위한 선물이에요. ${nm(GIFTBOX.to)}만 열 수 있어요`); return; }
  const s = hpOf(me); if (s.gb === GIFTBOX.id || harvesting || !dbx) return; harvesting = true;
  try { await saveHp({ ...s, n: (s.n || 0) + GIFTBOX.n, gb: GIFTBOX.id }); if (W3) W3.setGiftBox(false);
    titleCelebrate({ e: '💛', name: '특별 감사 황금하트', lab: '민성이가 준 선물', sub: `고마운 마음을 담아 황금하트 ${GIFTBOX.n}개를 선물해요 🎁<br>주머니 ${(s.n || 0) + GIFTBOX.n} / ${GOAL}` }); }
  catch (e) { toast('선물을 열지 못했어요. 잠시 뒤 다시 해 주세요'); } finally { harvesting = false; } }
$('#tharvest').addEventListener('click', async () => { let left = ripeLeft(); if (!left || harvesting || !dbx) return; harvesting = true;
  const s = hpOf(me), today = dayKey(), sp = specialOpen(); if (sp) left = SPECIAL.n;
  const o = sp ? { n: s.n + left, d: s.d, k: s.k, v: s.v, c: left, sp: SPECIAL.id } : { n: s.n + left, d: today, k: goldSlot(), v: 3, c: left, g: [...pickLog(me), [goldSlot(), left, Date.now()]].slice(-PICKS) }; if (!sp && s.sp) o.sp = s.sp; if (sp && Array.isArray(s.g)) o.g = s.g;
  try { if (W3) W3.harvestFx(); closeSheet('#treep'); await saveHp(o); toast(sp ? `🌟 특별 황금하트 ${left}개를 땄어요! (주머니 ${o.n} / ${GOAL})` : `💛 황금하트 ${left}개를 땄어요! (주머니 ${o.n} / ${GOAL}) · ${o.k < PICKS ? '다음 황금하트는 언제 열릴지 몰라요' : '오늘 황금하트는 끝! 내일 또 열려요'}`); const S = SND(); if (S) S.sfx('whee'); }
  catch (e) { toast('하트를 담지 못했어요. 잠시 뒤 다시 해 주세요'); } finally { harvesting = false; applyHearts(); } });
/* 교환소 */
function openShop() { renderShop(); openSheet('#shopp'); }
function renderShop() { const n = hpOf(me).n, other = me === 'minseong' ? 'dokyung' : 'minseong', mine = Object.values(replies[GIFT_ID] || {}).filter(v => v.by === me).length;
  $('#shopn').textContent = `💗 ${n} / ${GOAL}`; $('#shopbar').style.width = Math.min(100, n / GOAL * 100) + '%';
  $('#shopbtn').disabled = n < GOAL; $('#shopbtn').textContent = n < GOAL ? `${GOAL - n}개 더 모으면 바꿀 수 있어요` : '🎁 하트 500개로 선물 바꾸기';
  $('#shopfrom').textContent = `${nm(other)}이 준비하는 비밀 선물이에요. 무엇인지는 받는 날까지 비밀!`;
  $('#shophist').textContent = mine ? `지금까지 선물 교환권 ${mine}장을 받았어요 🎁` : ''; }
$('#shopclose').addEventListener('click', () => closeSheet('#shopp'));
$('#shopbtn').addEventListener('click', async () => { const s = hpOf(me); if (s.n < GOAL || !dbx) return; const b = $('#shopbtn'); b.disabled = true;
  const other = me === 'minseong' ? 'dokyung' : 'minseong';
  try { await saveHp({ ...s, n: s.n - GOAL }); await set(push(ref(dbx, P.replies + '/' + GIFT_ID)), { text: 'voucher', by: me, at: serverTimestamp() });
    $('#shopdone').hidden = false; $('#shopdone').innerHTML = `<b>🎁 비밀 선물 교환권</b><p>${esc(nm(other))}이 준비한 선물을 받을 수 있어요.<br>이 화면을 ${esc(nm(other))}에게 보여 주세요 💝</p><small>${esc(when(Date.now()))}</small>`;
    const S = SND(); if (S) S.sfx('wish'); if (W3) W3.act('dance');
    const topic = await callTopic(other); if (topic) fetch(NTFY_URL, { method: 'POST', body: JSON.stringify({ topic, title: `${nm(me)}이가 하트 ${GOAL}개를 모았어요 🎁`, message: '비밀 선물 교환권을 받았어요! 선물을 준비해 주세요 💝', tags: ['gift', 'heart'], priority: 4, click: location.origin + location.pathname }) }).catch(() => {});
  } catch (e) { toast('교환하지 못했어요. 잠시 뒤 다시 해 주세요'); } finally { renderShop(); } });
/* 상대가 교환권을 받았으면 들어왔을 때 알려 줌 */
var giftSeen = null;
setInterval(() => { if (!PEOPLE[me]) return; const other = me === 'minseong' ? 'dokyung' : 'minseong', L = Object.values(replies[GIFT_ID] || {}).filter(v => v.by === other), c = L.length;
  let seen = 0; try { seen = +localStorage.getItem('olh_giftseen_' + me) || 0; } catch (e) {}
  if (giftSeen === null) giftSeen = seen; if (c > seen) { toast(`🎁 ${nm(other)}이가 하트 ${GOAL}개로 선물 교환권을 받았어요! 선물을 준비해 주세요`); try { localStorage.setItem('olh_giftseen_' + me, String(c)); } catch (e) {} } }, 5000);
