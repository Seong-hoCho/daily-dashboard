"use strict";

/* ══ 다국어(i18n) ═══════════════════════════════════════════
   한국어가 원문이다. 화면 문자열은 tx(한국어 원문, {자리표시자:값}) 꼴로 감싸며,
   한국어 모드에서는 원문을 그대로(자리표시자만 채워서) 돌려준다. 다른 언어는
   I18N[언어][원문] 사전에서 찾고, 없으면 원문(한국어)으로 되돌아간다.
   - 자리표시자: {이름}. 개수 표현은 {n:item|items}처럼 쓴다(n===1이면 앞, 아니면 뒤).
   - HTML에 직접 쓴 문구는 처음 한 번 수집해 두었다가 언어를 바꿀 때 사전으로 바꿔 끼운다.
     (글자 노드·placeholder·title·aria-label, 그리고 <code> 같은 태그가 섞인 문단은
     innerHTML 전체를 원문으로 삼는다.)
   - 사전은 <head>의 스크립트(I18N_DICT)에 모여 있다. 새 언어는 LANGS와 I18N_DICT에 항목만 더하면 된다.
   - 볼트(Tasks.md)의 섹션·과목 이름, 사용자가 쓴 글은 데이터이므로 번역하지 않는다. */
const LANGS = { ko:"한국어", en:"English" };
const I18N = I18N_DICT;   /* 언어별 사전 — 위쪽 <head>의 스크립트에 있다 */
const I18N_KEY = "dd-lang";   /* 기기에 남겨 두는 언어 — 첫 화면을 그리기 전에 동기적으로 읽는다 */
let LANG = "ko";
try{ const l = localStorage.getItem(I18N_KEY); if (l && LANGS[l]) LANG = l; }catch(e){}
const i18nMissing = new Set();
function i18nFmt(s, p){
  return s.replace(/\{(\w+)(?::([^{}|]*)\|([^{}]*))?\}/g, (m, k, one, many)=>{
    if (!(k in p)) return m;
    if (one !== undefined) return Number(p[k]) === 1 ? one : many;
    return p[k];
  });
}
function tx(ko, p){
  let s = ko;
  if (LANG !== "ko"){
    const d = I18N[LANG], e = d && d[ko];
    if (e !== undefined) s = e; else i18nMissing.add(ko);
  }
  return p ? i18nFmt(s, p) : s;
}
/* 브라우저 언어에서 지원 언어를 고른다 */
function i18nGuess(){
  const n = String((navigator.languages && navigator.languages[0]) || navigator.language || "ko").toLowerCase();
  const base = n.split("-")[0];
  return LANGS[base] ? base : "en";
}
/* 설정에 언어가 없을 때: 이 기기에서 이미 정해 둔 언어가 있으면 그것, 예전부터 쓰던 사람(저장된 데이터가 있음)은 한국어,
   새로 쓰는 사람은 브라우저 언어. 한 번 정해지면 기기에 남으므로 데이터가 쌓여도 언어가 뒤바뀌지 않는다. */
function i18nResolve(hadData){
  const l = S.settings && S.settings.lang;
  if (l && LANGS[l]) return l;
  let m = null; try{ m = localStorage.getItem(I18N_KEY); }catch(e){}
  if (m && LANGS[m]) return m;
  return hadData ? "ko" : i18nGuess();
}
/* 요일·월 이름. 한국어는 예전 표기 그대로, 그 밖의 언어는 Intl로 만든다 */
const KO_DOW = ["일","월","화","수","목","금","토"];
function i18nIntl(opts, date){ try{ return new Intl.DateTimeFormat(LANG, opts).format(date); }catch(e){ return ""; } }
function dowShort(i){ return LANG === "ko" ? KO_DOW[i] : i18nIntl({weekday:"short"}, new Date(2023,0,1+i)); }
function dowLong(i){ return LANG === "ko" ? KO_DOW[i]+"요일" : i18nIntl({weekday:"long"}, new Date(2023,0,1+i)); }
function monthShort(m){ return LANG === "ko" ? m+"월" : i18nIntl({month:"short"}, new Date(2023,m-1,1)); }
const DOW = [];
for (let i=0; i<7; i++) Object.defineProperty(DOW, i, { get(){ return dowShort(i); }, enumerable:true });

/* HTML에 직접 쓴 문구 */
const I18N_ATTRS = ["placeholder","title","aria-label","alt","content","data-sr"];
const I18N_DATA = "#todoTag, #cfgVaultDefSec, #cfgVaultSubSec";   /* 볼트 섹션 이름 — 데이터라 번역하지 않는다 */
const I18N_KO = /[가-힣]/;
const i18nNorm = s => s.replace(/\s+/g," ").trim();
let i18nBind = [];
/* 요소 하나의 바인딩을 모은다. self=false면 요소 자신의 속성·innerHTML은 건너뛰고 직속 글자 노드만 본다 */
function i18nCollectEl(el, self){
  if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) return;
  if (el.closest(I18N_DATA) && el.id !== "todoTag") return;
  const dataEl = el.id === "todoTag" || el.tagName === "TEXTAREA";   /* 자기 속성(aria-label 등)만 옮기고 안의 글자는 건드리지 않는다(볼트 섹션 이름·입력 중인 글) */
  if (self){
    I18N_ATTRS.forEach(a=>{
      if (!el.hasAttribute(a)) return;
      if (a === "content" && !(el.tagName === "META" && el.getAttribute("name") === "description")) return;
      const v = el.getAttribute(a);
      if (I18N_KO.test(v)) i18nBind.push({ el, attr:a, orig:v });
    });
    /* 안에 id·입력칸이 있으면 innerHTML을 통째로 바꿀 수 없다(값·참조가 사라진다) — 글자 노드별로만 옮긴다 */
    if (!dataEl && el.children.length && !el.querySelector("[id],input,select,textarea,button,svg")
        && Array.from(el.childNodes).some(n=>n.nodeType===3 && I18N_KO.test(n.data)))
      i18nBind.push({ el, html:true, orig:el.innerHTML, key:i18nNorm(el.innerHTML) });
  }
  if (!dataEl) el.childNodes.forEach(n=>{
    if (n.nodeType===3 && I18N_KO.test(n.data)) i18nBind.push({ node:n, orig:n.data, key:i18nNorm(n.data) });
  });
}
function i18nCollect(root, self){
  i18nCollectEl(root, self);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  for (let el = walker.nextNode(); el; el = walker.nextNode()) i18nCollectEl(el, true);
}
function i18nApplyDom(){
  const d = LANG === "ko" ? null : I18N[LANG];
  i18nBind = i18nBind.filter(b=>(b.node||b.el).isConnected);
  /* innerHTML째로 바꾸는 요소를 먼저 처리한다(안쪽 바인딩은 그 순간 떨어져 나간다) */
  i18nBind.slice().forEach(b=>{
    if (!b.html || !b.el.isConnected) return;
    const tr = d ? d[b.key] : undefined;
    if (tr !== undefined){ b.el.innerHTML = tr; b.applied = true; }
    else if (b.applied){ b.el.innerHTML = b.orig; b.applied = false; i18nCollect(b.el, false); }
  });
  i18nBind.forEach(b=>{
    if (b.html || !(b.node||b.el).isConnected) return;
    if (b.node){
      const tr = d ? d[b.key] : undefined;
      if (tr !== undefined){ const m = b.orig.match(/^(\s*)[\s\S]*?(\s*)$/); b.node.data = m[1]+tr+m[2]; }
      else b.node.data = b.orig;
    } else {
      const tr = d ? d[i18nNorm(b.orig)] : undefined;
      b.el.setAttribute(b.attr, tr !== undefined ? tr : b.orig);
    }
  });
}
function setLang(l){
  if (!LANGS[l] || l === LANG) return false;
  LANG = l;
  try{ localStorage.setItem(I18N_KEY, l); }catch(e){}
  document.documentElement.lang = l;
  i18nApplyDom();
  return true;
}
i18nCollect(document.documentElement, true);
if (LANG !== "ko"){ document.documentElement.lang = LANG; i18nApplyDom(); }
/* 사전에 없는 한국어가 화면에 남았는지 점검(개발용): 영어로 바꾼 뒤 콘솔에서 i18nAudit() */
function i18nAudit(){
  const d = I18N[LANG] || {}, out = new Set(i18nMissing);
  i18nBind.forEach(b=>{
    if (!(b.node||b.el).isConnected) return;
    const k = b.html ? b.key : b.node ? b.key : i18nNorm(b.orig);
    if (!b.applied && d[k] === undefined && !(b.html)) out.add(k);
  });
  return Array.from(out);
}

/* ══ 저장소 어댑터 (window.storage 또는 localStorage) ═════ */
const KEY = "daily-dashboard-v1";
const Store = {
  async load(){
    try{
      if (window.storage && window.storage.get){
        const r = await window.storage.get(KEY);
        return r && r.value ? JSON.parse(r.value) : null;
      }
      const raw = localStorage.getItem(KEY);
      if (raw) lwSeen(raw);
      return raw ? lwStrip(JSON.parse(raw)) : null;
    }catch(e){ return null; }
  },
  /* window.storage(비동기 저장소)용 — 저장 성공 여부를 boolean으로 돌려준다.
     localStorage에서는 아래 lwWrite()가 같은 일을 동기적으로 한다. */
  async save(obj){
    const raw = JSON.stringify(obj);
    try{
      if (window.storage && window.storage.set){ await window.storage.set(KEY, raw); return true; }
      localStorage.setItem(KEY, raw);
      return true;
    }catch(e){ console.warn("저장 실패", e); return false; }
  }
};

/* ══ 이 기기 저장(localStorage) — 바로 쓰고, 같은 브라우저의 다른 탭과 합친다 ═══
   2026-12-18 고침 (Codex 점검 P0-1·P0-2):
   - 예전엔 260ms 뒤에 썼다 → 할 일을 넣고 바로 새로고침하면 사라졌다. 이제 확정 동작은 그 자리에서 쓴다.
     글자를 치는 칸(회고·갈무리)만 잠깐 모았다 쓰고, 화면을 떠나거나(pagehide) 숨길 때 바로 쓴다.
   - 예전엔 다른 탭이 저장하면 savedAt이 더 큰 쪽 '전체'를 골랐다 → 두 탭에서 동시에 넣은 할 일 중 하나가 사라졌다.
     이제 쓰기 직전에 저장소를 다시 읽어, 다른 탭이 그 사이 썼으면 기존 syncMerge(세 쪽 비교)로 합친 뒤 쓴다.
   - 합칠 때의 '공통 조상'을 정확히 찾으려고 저장 문자열에 _lw:{rev, parent}를 붙인다(이 탭이 무엇을 바탕으로 썼나).
     _lw는 S에 들어가지 않고(읽을 때 떼어 냄) 원격 동기화로도 보내지 않는다. 예전 버전이 읽어도 모르는 칸이라 무시된다.
   - 같은 칸을 두 탭이 동시에 고치면 나중에 쓰는 탭의 값이 남는다(항목 추가·삭제·다른 항목 수정은 모두 남는다). */
const LW_LOCK = "dd-local-write";
const LW_TAB = Math.random().toString(36).slice(2, 8);
let lwBaseRaw = null;          /* 이 탭이 마지막으로 읽었거나 쓴 저장 문자열 */
let lwDirty = false;           /* 아직 저장소에 쓰지 않은 변경이 있다 */
let lwLockPending = false, lwFailed = false, lwRevN = 0;
const lwHist = new Map();      /* rev → 저장 문자열(최근 몇 개) — 다른 탭 쓰기의 공통 조상을 찾는 데 쓴다 */
const lwFlushers = [];         /* 모아 두었다 S에 넣는 입력(회고 등)을 당장 넣는 함수들 */
function lwAsync(){ return !!(window.storage && window.storage.set); }
function lwStrip(o){ if (o && typeof o === "object") delete o._lw; return o; }
function lwMeta(raw){ try{ const o = JSON.parse(raw); return (o && o._lw) || null; }catch(e){ return null; } }
/* 저장 문자열의 이름 — _lw.rev가 있으면 그것, 없으면(예전 버전이 쓴 것) 내용으로 만든 값 */
function lwHash(str){
  let h = 2166136261;
  for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36) + "-" + str.length;
}
/* _lw는 저장 문자열 맨 끝에 붙인다: {본문 …,"_lw":{rev,parent,h}} — h는 _lw를 뺀 본문의 해시.
   예전 버전 탭은 읽은 _lw를 S에 그대로 넣었다가 다른 본문과 함께 다시 쓴다(새 rev를 안 만든다).
   그래서 본문 해시가 h와 다르면 그 rev는 믿지 않고 내용으로 이름을 붙인다(2026-12-18 Codex 재검토). */
function lwBody(raw){
  const i = raw.lastIndexOf(',"_lw":');
  return i > 0 ? raw.slice(0, i) + "}" : null;
}
function lwTrusted(raw, m){
  if (!m || !m.rev || !m.h) return false;
  const body = lwBody(raw);
  return !!body && lwHash(body) === m.h;
}
function lwId(raw){
  const m = lwMeta(raw);
  if (lwTrusted(raw, m)) return m.rev;
  return "h" + lwHash(raw);
}
function lwSeen(raw){
  if (!raw) return;
  lwBaseRaw = raw;
  const id = lwId(raw);
  lwHist.delete(id); lwHist.set(id, raw);
  while (lwHist.size > 12) lwHist.delete(lwHist.keys().next().value);
}
/* 다른 탭이 쓴 문자열(theirs)과 이 탭 상태를 합친다. 공통 조상: theirs가 바탕으로 삼은 rev → 없으면 이 탭이 마지막으로 본 것 */
function lwMergeFrom(theirsRaw){
  let theirs; try{ theirs = JSON.parse(theirsRaw); }catch(e){ return false; }
  if (!theirs || typeof theirs !== "object") return false;
  const m = theirs._lw || {};
  /* 새 버전이 쓴 것: 바탕(parent). 예전 버전 탭이 rev를 재사용해 쓴 것: 그 탭이 읽어 간 rev가 바탕이다 */
  const ancRaw = (lwTrusted(theirsRaw, m) ? (m.parent && lwHist.get(m.parent)) : (m.rev && lwHist.get(m.rev))) || lwBaseRaw;
  let anc; try{ anc = ancRaw ? lwStrip(JSON.parse(ancRaw)) : undefined; }catch(e){ anc = undefined; }
  lwStrip(theirs);
  const mine = Object.assign({}, S);
  syncApply(syncMerge(anc, mine, theirs, true));
  return !syncSame(S, theirs);   /* true = 이 탭에만 있는 변경이 남았다(다시 써야 한다) */
}
/* 동기 쓰기 — 다른 탭이 그 사이 썼으면 먼저 합친다. 성공하면 true */
function lwWrite(){
  if (lwAsync()) return false;
  let cur = null;
  try{ cur = localStorage.getItem(KEY); }catch(e){}
  if (cur && cur !== lwBaseRaw){ lwMergeFrom(cur); lwSeen(cur); }
  const rev = LW_TAB + "-" + (++lwRevN) + "-" + Date.now().toString(36);
  lwStrip(S);
  const body = JSON.stringify(S);
  const meta = JSON.stringify({ rev:rev, parent: lwBaseRaw ? lwId(lwBaseRaw) : null, h: lwHash(body) });
  const raw = body.slice(0, -1) + (body.length > 2 ? "," : "") + '"_lw":' + meta + "}";
  try{ localStorage.setItem(KEY, raw); }
  catch(e){
    console.warn("저장 실패", e);
    lwFailed = true; lwShowFail(true);
    return false;
  }
  lwSeen(raw); lwDirty = false;
  if (lwFailed){ lwFailed = false; lwShowFail(false); }
  return true;
}
/* 쓰기 예약 — Web Locks가 있으면 탭끼리 줄을 세워 쓰고, 없으면 바로 쓴다 */
function lwSchedule(){
  lwDirty = true;
  if (lwAsync()) return lwAsyncSave();
  if (navigator.locks && navigator.locks.request){
    if (lwLockPending) return;
    lwLockPending = true;
    navigator.locks.request(LW_LOCK, ()=>{ lwLockPending = false; if (lwDirty) lwWrite(); })
      .catch(()=>{ lwLockPending = false; if (lwDirty) lwWrite(); });
  } else lwWrite();
}
/* 지금 당장(동기) — 화면을 떠날 때·원격과 합친 직후. 모아 둔 입력도 먼저 S에 넣는다 */
function lwFlushNow(){
  lwFlushers.forEach(f=>{ try{ f(); }catch(e){} });
  if (lwAsync()) return lwDirty ? lwAsyncSave() : true;
  return lwDirty ? lwWrite() : true;
}
/* window.storage(비동기) — 이전 요청이 늦게 끝나 최신본을 덮지 않도록 한 줄로 세운다 */
let lwAsyncChain = Promise.resolve();
function lwAsyncSave(){
  lwAsyncChain = lwAsyncChain.then(async ()=>{
    if (!lwDirty) return;
    lwDirty = false;
    const ok = await Store.save(S);
    if (!ok){ lwDirty = true; lwFailed = true; lwShowFail(true); }
    else if (lwFailed){ lwFailed = false; lwShowFail(false); }
  });
  return lwAsyncChain;
}
function lwShowFail(on){
  const el = document.getElementById("saveFail"); if (!el) return;
  if (!on){ el.hidden = true; el.innerHTML = ""; return; }
  el.innerHTML = '<div class="night-t"><b>'+esc(tx("이 기기에 저장 실패"))+'</b><span>'+
    esc(tx("브라우저 저장 공간이 가득 찼을 수 있습니다. 바뀐 내용은 화면을 닫기 전까지 남아 있습니다."))+'</span></div>'+
    '<button type="button" class="btn sm" id="saveRetry">'+esc(tx("다시 저장"))+'</button>';
  el.hidden = false;
}
document.addEventListener("click", e=>{
  if (!e.target.closest || !e.target.closest("#saveRetry")) return;
  lwDirty = true;
  if (lwFlushNow() === true && !lwFailed) toast(tx("저장했습니다."));
});
window.addEventListener("pagehide", ()=>{ lwFlushNow(); });
document.addEventListener("visibilitychange", ()=>{ if (document.visibilityState === "hidden") lwFlushNow(); });

const DEFAULTS = {
  theme:"system", logSessions:false, duration:60,
  sleepGoal:7, weeklyCap:25, intervals:[1,3,7,16,35],
  calMode:"script", scriptUrl:"", scriptToken:"", clientId:"",
  pomoWork:25, pomoBreak:5, pomoLong:15, pomoEvery:4,
  /* 옵시디언 볼트 연동(선택) — 섹션 이름은 볼트의 Tasks.md 제목에 맞춘다.
     vaultEnabled는 일부러 기본값에 넣지 않는다: 값이 없으면(이 설정이 생기기 전부터 쓰던
     사람) 브리지가 있을 때 예전처럼 켜진 것으로 본다. 새로 연결하는 사람은 설정에서
     체크하기 전까지 꺼져 있다(설정을 닫을 때 항상 true/false로 저장된다). */
  vaultDefaultSection:"일반", vaultSubjectSection:"학업",
  subjSubs:""   /* 세부 과목 — 한 줄에 한 과목 "과목: 세부(찾을 말), 세부". 과목 구성은 개인 정보라 코드에 기본값을 두지 않는다 */
  /* lang(언어)도 일부러 기본값에 넣지 않는다: 값이 없으면 이 기기에 정해 둔 언어, 없으면 예전 사용자는 한국어·새 사용자는
     브라우저 언어로 정한다(i18nResolve). 설정을 닫을 때 한국어/영어 중 고른 값이 저장된다. */
};
let S = { version:5, savedAt:0, settings:Object.assign({},DEFAULTS),
  deadlines:[], todos:[], subjects:[], sessions:[], plans:[], habits:[],
  sleep:{}, journal:{}, wrap:{}, reviews:[], routine:[], applications:[], dayPlan:{}, workout:{},
  dismissedPlans:[] /* 삭제한 계획의 {subject,goal} — 추천 계획 불러오기가 되살리지 않도록 기억 */ };
let scope = "today", remoteSaveTimer = null, remoteSyncing = false;
/* 마지막으로 확인한 "원격에 실제로 저장된" savedAt — 다른 기기가 그 이후에
   먼저 저장했다면 이번 기기의 전체 상태로 덮어쓰지 않기 위한 기준값 */
let lastKnownRemoteSavedAt = 0;
/* 이 기기가 원격 상태를 한 번이라도 제대로 읽었는지 — 못 읽었으면 push 전에 initialSync부터 */
let remoteBaseline = false;
/* 볼트(Tasks.md) 할 일 — 읽기 전용. 브리지 getTasks로 가져오며 S에 저장하지 않는다.
   대시보드 자체 할 일(S.todos)과 섞이면 원본이 둘이 되므로 의도적으로 분리한다. */
let vaultTasks = [], vaultAt = null, vaultBase = null, vaultErr = null;
function save(){
  S.savedAt = Date.now();
  noteEmptyIntent();
  lwSchedule();
  if (S.settings.scriptUrl){
    clearTimeout(remoteSaveTimer);
    remoteSaveTimer = setTimeout(pushRemoteState, 4000);
  }
}

/* ══ 기기 간 동기화 (캘린더 브리지의 saveState/loadState 재사용) ═
   같은 웹 앱·토큰으로 전체 상태를 구글 드라이브에 저장/불러온다.
   savedAt(마지막 저장 시각)을 비교해 더 최신인 쪽을 채택한다.
   안전 원칙: 원격을 못 읽었거나(네트워크 오류 등) 로컬에 실제 데이터가
   없을 때는 절대로 원격을 덮어쓰지 않는다 — 새 기기에서 접속했을 때
   빈 데이터가 기존 데이터를 지워버리는 사고를 막기 위함. */
/* ══ 브리지 공용 호출 ══════════════════════
   stateRequest·vaultRequest·scriptCall이 함께 쓰는 fetch.
   - 타임아웃: Apps Script는 콜드 스타트가 수 초~십수 초 걸리고, 모바일 네트워크가
     끊기면 fetch가 끝나지 않아 "확인 중…"에서 멈춘다 → 20초 뒤 실패로 처리.
   - 재시도: 네트워크 자체가 실패한 경우에만 1회 재시도(읽기 요청만 — 쓰기를 두 번
     보내면 일정이 두 개 생길 수 있다).
   - HTML 응답: 배포가 바뀌었거나 권한이 풀리면 JSON 대신 구글 로그인/오류 HTML이
     온다. 이때 res.json()이 던지는 예외를 "연결 실패"와 구분해 알려준다.
   반환: 파싱된 JSON 객체, 실패 시 { ok:false, error, network:true } */
/* 대시보드가 요구하는 Apps Script 브리지 버전 — 브리지 파일(bridge/google-calendar-bridge.gs)의
   BRIDGE_VERSION과 같아야 한다. 브리지 기능을 바꿀 때 두 곳을 함께 올린다.
   v19: 할 일 수정·취소·결과/이유 필드, 과목·주제 제목(headings), 목표(getGoals)·주간 틀(getRoutine) 읽기.
   v20: 주간 틀 행 쓰기(applyRoutine) — '블록 수정'의 '반복 수정'. 쓰기 말고는 v19로도 동작한다.
   v22: Tasks.md 줄 지우기·새 섹션(taskOps로 알아챔). 없으면 그 단추만 숨는다 — 최소 요구 버전은 그대로 둔다. */
const BRIDGE_VERSION_REQUIRED = 20;
function bridgeHint(){ return tx("Apps Script 브리지를 v{ver} 이상으로 배포해야 합니다", {ver:BRIDGE_VERSION_REQUIRED}); }
const BRIDGE_TIMEOUT = 20000;
const BRIDGE_READ_ACTIONS = { list:1, loadState:1, getTasks:1, getGoals:1, getRoutine:1 };
async function bridgeFetch(payload){
  const url = (S.settings.scriptUrl||"").trim();
  if (!url) return { ok:false, error:tx("웹 앱 URL 없음"), network:true };
  const tries = BRIDGE_READ_ACTIONS[payload.action] ? 2 : 1;
  let lastErr = tx("연결 실패");
  for (let i=0; i<tries; i++){
    const ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    const timer = ctl ? setTimeout(()=>ctl.abort(), BRIDGE_TIMEOUT) : null;
    try{
      const res = await fetch(url, {
        method:"POST",
        headers:{ "Content-Type":"text/plain;charset=utf-8" },
        body: JSON.stringify(Object.assign({ token:S.settings.scriptToken }, payload)),
        redirect:"follow",
        signal: ctl ? ctl.signal : undefined
      });
      const text = await res.text();
      try{ return JSON.parse(text); }
      catch(e){
        /* JSON이 아니면 재시도해도 같은 결과 — 바로 돌려준다 */
        return { ok:false, network:true,
          error:tx("웹 앱이 JSON이 아닌 응답을 보냈습니다 (배포 URL·권한 확인 필요)") };
      }
    }catch(err){
      lastErr = (err && err.name==="AbortError") ? tx("응답 시간 초과") : tx("연결 실패");
      console.warn("브리지 요청 실패", payload.action, err);
    }finally{ if (timer) clearTimeout(timer); }
    if (i < tries-1) await new Promise(r=>setTimeout(r, 1500));
  }
  return { ok:false, error:lastErr, network:true };
}

async function stateRequest(payload){
  if (!(S.settings.scriptUrl||"").trim()) return null;
  const data = await bridgeFetch(payload);
  return data && data.ok ? data : null;
}
function setSyncStatus(text){
  const el = document.getElementById("syncStatus");
  if (el) el.textContent = text;
}
/* 로컬에 실제로 저장된 내용이 하나도 없으면 true — 이럴 땐 절대 원격을 덮어쓰지 않는다.
   기록 종류마다 '의미 있는 값이 있나'를 따로 본다(2026-12-18: 운동·날짜별 계획만 있는 기기를 빈 기기로 오판하던 것 고침).
   빈 배열·빈 객체로 초기화만 된 칸은 데이터로 세지 않는다. 새 기록 종류를 S에 더하면 여기에도 한 줄 더한다. */
const HAS_DATA = {
  todos: v=>(v||[]).length>0, sessions: v=>(v||[]).length>0, plans: v=>(v||[]).length>0,
  subjects: v=>(v||[]).length>0, habits: v=>(v||[]).length>0, deadlines: v=>(v||[]).length>0,
  reviews: v=>(v||[]).length>0, routine: v=>(v||[]).length>0, applications: v=>(v||[]).length>0,
  dismissedPlans: v=>(v||[]).length>0,
  journal: v=>Object.keys(v||{}).length>0, wrap: v=>Object.keys(v||{}).length>0, sleep: v=>Object.keys(v||{}).length>0,
  dayPlan: v=>Object.values(v||{}).some(day=>day && typeof day === "object" && Object.keys(day).length>0),
  workout: v=>{
    const w = v || {};
    if ((w.exercises||[]).length || w.habitId) return true;
    return Object.values(w.log||{}).some(r=>!!r && (String(r.note||"").trim() || r.test || Object.keys(r.sets||{}).length));
  }
};
function isEmptyState(st){
  st = st || S;
  return !Object.keys(HAS_DATA).some(k=>HAS_DATA[k](st[k]));
}
/* 지금 비어 있는 것이 '사용자가 지운 결과'인가 — 그러면 원격에도 전파해야 한다(2026-12-18 추가 P0).
   예전엔 savedAt을 기준본과 비교했는데, 기기마다 시계가 달라(느린 기기) 지운 것이 막혔다(Codex 재검토).
   이제 '삭제 의도'를 따로 남긴다: save()가 데이터 있던 상태 → 빈 상태로 바꿀 때만 dd-empty-intent를 적는다.
   설정만 바꾸거나, 시작할 때 이미 비어 있던(저장 데이터가 날아간) 기기는 의도가 생기지 않아 계속 보호된다.
   의도는 빈 상태를 원격에 올리는 데 성공하거나, 다시 데이터가 생기면 지운다. 탭끼리 공유되고 새로고침해도 남는다. */
const EMPTY_INTENT = "dd-empty-intent";
let lwPrevNonEmpty = null;    /* 마지막으로 본 S에 데이터가 있었나(부팅·합치기·저장 때 갱신) */
function emptyIntent(){ try{ return !!localStorage.getItem(EMPTY_INTENT); }catch(e){ return false; } }
function clearEmptyIntent(){ try{ localStorage.removeItem(EMPTY_INTENT); }catch(e){} }
function noteEmptyIntent(){
  const empty = isEmptyState();
  if (!empty){ if (lwPrevNonEmpty === false && emptyIntent()) clearEmptyIntent(); lwPrevNonEmpty = true; return; }
  if (lwPrevNonEmpty === true){
    const base = syncBaseLoad();
    if (base && !isEmptyState(base)) try{ localStorage.setItem(EMPTY_INTENT, JSON.stringify({ at:Date.now() })); }catch(e){}
    /* 기준본은 비었지만 첫 기록을 올리는 중이었다(Codex 3차) — 그 전송이 서버에 닿으면 이 삭제도 올려야 한다.
       보낸 스냅숏의 지문을 남겨, 응답이 끊기거나 새로고침해도 서버가 '내가 보낸 그대로'일 때만 기준본으로 삼는다 */
    else {
      /* 보내는 중인 것이 이 탭이 아니라 같은 브라우저의 다른 탭일 수도 있다 — 그 탭이 남긴 지문을 쓴다 */
      const sent = (remoteInflight && !isEmptyState(remoteInflight)) ? sentPrint(remoteInflight) : sharedInflight();
      if (sent) try{ localStorage.setItem(EMPTY_INTENT, JSON.stringify({ at:Date.now(), sent:sent })); }catch(e){}
    }
  }
  lwPrevNonEmpty = false;
}
function sentPrint(st){ return lwHash(syncCanon(st)); }
/* 탭끼리 보이는 '보내는 중' 표시 — 데이터가 있는 스냅숏일 때만 지문을 남긴다(2분 넘은 것은 끊긴 탭의 흔적으로 본다) */
const SYNC_INFLIGHT = "dd-sync-inflight";
function sharedInflight(){
  try{ const o = JSON.parse(localStorage.getItem(SYNC_INFLIGHT) || "null"); return (o && o.sent && Date.now() - (o.at||0) < 120000) ? o.sent : null; }catch(e){ return null; }
}
/* 기준본이 비어 있고 서버가 '이 기기가 보낸 스냅숏 그대로'라면 그것을 기준본으로 받아들인다(다른 기기 데이터면 그대로 보호) */
function adoptSentBase(remote){
  if (!remote || !isEmptyState()) return false;
  const base = syncBaseLoad(); if (base && !isEmptyState(base)) return false;
  let it = null; try{ it = JSON.parse(localStorage.getItem(EMPTY_INTENT) || "null"); }catch(e){}
  if (!it || !it.sent || sentPrint(remote) !== it.sent) return false;
  syncBaseSave(remote); lastKnownRemoteSavedAt = remote.savedAt||0;
  return true;
}
function isIntentionalEmpty(base){
  if (!isEmptyState() || !emptyIntent()) return false;
  if (base === undefined) base = syncBaseLoad();
  return !!base && !isEmptyState(base);
}
/* 원격에 보낼 상태 — 보내는 순간의 모습을 고정한다(응답을 기다리는 동안 S가 바뀌어도 기준본은 보낸 그대로) */
function remoteSnapshot(){
  const raw = JSON.stringify(S);
  return { raw: raw, state: JSON.parse(raw) };
}
let remotePushAgain = false;
let remoteInflight = null;   /* 지금 서버로 가는 중인 스냅숏(응답 전) */
/* 반환: "ok" 올림 | "merged" 다른 기기 변경과 합쳐 올림 | "queued" 올리는 중이라 끝난 뒤 다시 올림
         "empty" 빈 기기라 보류 | "conflict" 기준본이 없어 보류 | "fail" 실패 | "off" 브리지 없음 */
async function pushRemoteState(){
  if (!S.settings.scriptUrl) return "off";
  /* 예전엔 올리는 중이면 그냥 돌아가 그 사이의 마지막 변경이 빠졌다 → 끝난 뒤 한 번 더 올린다 */
  if (remoteSyncing){ remotePushAgain = true; return "queued"; }
  /* 백업 파일을 불러온 뒤 확인 전 — 원격에 올리지 않는다 */
  /* 빈 기기 보호 — 단, 기준본 이후 이 기기에서 지워서 비었다면 그 삭제는 올린다 */
  if (isEmptyState() && !isIntentionalEmpty() && !emptyIntent()){
    setSyncStatus(tx("동기화 보류 · 로컬에 데이터 없음"));
    return "empty";
  }
  remoteSyncing = true; remotePushAgain = false;
  let result = "fail";
  try{
    /* 이 상태는 통째로 원격을 덮어쓰는 구조라, push 직전에 원격을 한 번 더 확인해
       다른 기기가 먼저 저장했다면(=lastKnownRemoteSavedAt보다 최신) 기준본으로 항목 단위로 합친 뒤 올린다. */
    const check = await pullRemoteState();
    if (!check.ok){
      setSyncStatus(tx("동기화 실패 · 나중에 다시 시도"));
      return (result = "fail");
    }
    /* 부팅 때 원격을 못 읽어 기준값이 0인 채로 남은 경우 → 원래 경로(initialSync)로 넘겨 최신 쪽을 고르게 한다 */
    if (!remoteBaseline && check.state){
      remoteSyncing = false;
      return (result = await initialSync({silent:true, render:true}));
    }
    /* 삭제 의도는 있는데 기준본이 비었다 — 서버가 이 기기가 보낸 그대로일 때만 삭제를 올린다 */
    if (isEmptyState() && !isIntentionalEmpty()){
      adoptSentBase(check.state);
      if (!isIntentionalEmpty()){
        setSyncStatus(tx("동기화 보류 · 로컬에 데이터 없음"));
        return (result = "empty");
      }
    }
    let merged = false;
    /* 원격이 바뀌었나 — 기준본이 있으면 내용으로 본다. 저장 시각만 보면 다른 기기의 시계가 느릴 때
       (원격 savedAt이 같거나 과거) 그 기기가 더한 항목을 덮어썼다(2026-12-18 Codex 재검토) */
    const base = syncBaseLoad();
    const remoteMoved = !!check.state && (base ? !syncSame(check.state, base) : (check.state.savedAt||0) > lastKnownRemoteSavedAt);
    if (remoteMoved){
      if (!base){
        setSyncStatus(tx("다른 기기의 변경 감지 · 자동 저장 보류"));
        toast(tx("다른 기기에서 더 최근에 저장한 내용이 있어 자동 동기화를 건너뛰었습니다. 설정에서 '지금 동기화'를 눌러 확인해 주세요."));
        return (result = "conflict");
      }
      lwStrip(check.state);
      syncApply(syncMerge(base, Object.assign({}, S), check.state, (S.savedAt||0) > (check.state.savedAt||0)));
      S.savedAt = Date.now();
      persistNow();
      lastKnownRemoteSavedAt = check.state.savedAt||0;
      renderAll();
      merged = true;
    }
    const snap = remoteSnapshot();
    remoteInflight = snap.state;
    const sentId = isEmptyState(snap.state) ? null : sentPrint(snap.state);
    if (sentId) try{ localStorage.setItem(SYNC_INFLIGHT, JSON.stringify({ sent:sentId, at:Date.now() })); }catch(e){}
    let res;
    try{ res = await stateRequest({ action:"saveState", data:snap.raw }); }
    finally{ if (sentId) try{ const o = JSON.parse(localStorage.getItem(SYNC_INFLIGHT) || "null"); if (o && o.sent === sentId) localStorage.removeItem(SYNC_INFLIGHT); }catch(e){} }
    remoteInflight = null;
    if (res){
      /* 서버가 받은 것(보낸 스냅숏)만 기준본으로 — 응답을 기다리는 동안 생긴 변경은 다음 전송에서 */
      lastKnownRemoteSavedAt = snap.state.savedAt||0;
      syncBaseSave(snap.state);
      if (isEmptyState(snap.state)) clearEmptyIntent();   /* 지운 것을 올렸다 */
      setSyncStatus(merged ? tx("다른 기기 변경과 합침 · {hm}",{hm:hm(new Date())}) : tx("동기화됨 · {hm}",{hm:hm(new Date())}));
      return (result = merged ? "merged" : "ok");
    }
    setSyncStatus(tx("동기화 실패"));
    return (result = "fail");
  }finally{
    remoteInflight = null;
    if (remoteSyncing){
      remoteSyncing = false;
      /* 보내는 동안 바뀐 것이 있으면 한 번 더 — 실패했을 땐 되풀이하지 않는다(다음 저장·화면 복귀 때 다시) */
      const again = remotePushAgain || (S.savedAt||0) > lastKnownRemoteSavedAt;
      remotePushAgain = false;
      if ((result === "ok" || result === "merged") && again){
        clearTimeout(remoteSaveTimer);
        remoteSaveTimer = setTimeout(pushRemoteState, 300);
      }
    }
  }
}
/* 원격과 맞춘 직후처럼 '지금 바로' 이 기기에 써야 할 때 */
function persistNow(){ lwDirty = true; return lwFlushNow(); }

/* ══ 두 기기 변경 합치기 ══════════════════════════════
   예전에는 저장 시각(savedAt)만 비교해 상태 전체를 한쪽으로 덮었다. 그러면 이 기기에서
   나중에 무엇이든 고친 순간, 그 사이 다른 기기(또는 Drive 파일 직접 수정)에서 바꾼 내용이
   조용히 사라진다(2026-11-08 확인: 10-31에 지운 D-day가 되살아남).
   이제 마지막으로 원격과 맞춘 상태(기준본)를 이 기기에 두고 세 쪽을 비교한다.
   - 한쪽만 바뀐 칸은 바뀐 쪽을 따른다(지운 것도 지운 대로).
   - 둘 다 바꾼 칸은 객체는 키별로, id가 있는 목록은 항목별로 내려가 다시 비교한다.
   - 끝까지 겹치면 더 나중에 저장한 쪽을 따른다. */
const SYNC_BASE = "dd-sync-base";
function syncBaseLoad(){ try{ return JSON.parse(localStorage.getItem(SYNC_BASE) || "null"); }catch(e){ return null; } }
function syncBaseSave(st){ try{ localStorage.setItem(SYNC_BASE, JSON.stringify(st)); }catch(e){} }
function syncCanon(v){
  if (v === undefined) return "~";
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(syncCanon).join(",") + "]";
  return "{" + Object.keys(v).filter(k=>v[k] !== undefined).sort().map(k=>JSON.stringify(k)+":"+syncCanon(v[k])).join(",") + "}";
}
function syncEq(a, b){ return syncCanon(a) === syncCanon(b); }
function syncPlain(v){ return !!v && typeof v === "object" && !Array.isArray(v); }
function syncIdArr(v){ return v === undefined || (Array.isArray(v) && v.every(x=>syncPlain(x) && x.id)); }
/* savedAt은 비교하지 않는다 — 저장할 때마다 바뀐다 */
function syncSame(a, b){
  const x = Object.assign({}, a, { savedAt:0 }), y = Object.assign({}, b, { savedAt:0 });
  return syncEq(x, y);
}
function syncMerge(b, l, r, localNewer){
  if (syncEq(l, b)) return r;
  if (syncEq(r, b) || syncEq(l, r)) return l;
  if (l === undefined || r === undefined){
    /* 한쪽은 지우고 다른 쪽은 고쳤다 — 고친 쪽을 남긴다 */
    return l === undefined ? r : l;
  }
  if (syncPlain(l) && syncPlain(r)){
    const out = {}, bb = syncPlain(b) ? b : {};
    Object.keys(Object.assign({}, bb, l, r)).forEach(k=>{
      const v = syncMerge(bb[k], l[k], r[k], localNewer);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  if (Array.isArray(l) && Array.isArray(r) && syncIdArr(l) && syncIdArr(r) && (b === undefined || syncIdArr(b))){
    const map = a=>{ const m = {}; (a||[]).forEach(x=>{ m[x.id] = x; }); return m; };
    const bm = map(b), lm = map(l), rm = map(r), ids = [];
    r.concat(l).forEach(x=>{ if (ids.indexOf(x.id) < 0) ids.push(x.id); });
    const out = [];
    ids.forEach(id=>{ const v = syncMerge(bm[id], lm[id], rm[id], localNewer); if (v !== undefined) out.push(v); });
    return out;
  }
  return localNewer ? l : r;
}
function syncApply(st){
  S = Object.assign(S, st);
  S.settings = Object.assign({}, DEFAULTS, S.settings||{});
  S.sleep = S.sleep||{}; S.journal = S.journal||{}; S.wrap = S.wrap||{}; S.reviews = S.reviews||[];
  S.routine = S.routine||[]; S.applications = S.applications||[];
  S.dayPlan = S.dayPlan||{}; S.workout = S.workout||{}; S.dismissedPlans = S.dismissedPlans||[];
  lwStrip(S);
  lwPrevNonEmpty = !isEmptyState();
  if (lwPrevNonEmpty && emptyIntent()) clearEmptyIntent();
}
/* 반환: {ok:true, state:{...}|null} 요청 성공(원격에 아직 데이터가 없으면 state:null),
         {ok:false} 요청 자체가 실패 — 이땐 아무 것도 건드리면 안 된다 */
async function pullRemoteState(){
  const res = await stateRequest({ action:"loadState" });
  if (!res) return { ok:false };
  if (!res.data) return { ok:true, state:null };
  try{ return { ok:true, state:lwStrip(JSON.parse(res.data)) }; }
  catch(e){ return { ok:false }; } /* 손상된 데이터는 실패로 취급 — 안전하게 아무 것도 안 함 */
}
/* 원격이 더 최신이면 채택하고, 아니면 현재 상태를 원격에 반영한다.
   반환: "pulled" 원격을 받음 | "same" 이미 같음 | "nodata" 양쪽 다 없음 | pushRemoteState의 결과("ok"·"merged"·"fail" 등)
   | "fail" 원격을 못 읽음. 안내(토스트)는 올리기가 실제로 끝난 뒤의 결과로 한다(2026-12-18 고침). */
async function initialSync(opts){
  opts = opts || {};
  if (!S.settings.scriptUrl){
    if (!opts.silent) toast(tx("설정에서 웹 앱 URL을 먼저 입력해 주세요."));
    return "off";
  }
  setSyncStatus(tx("동기화 확인 중…"));
  const pull = await pullRemoteState();

  if (!pull.ok){
    setSyncStatus(tx("연결 실패 · 기존 데이터 유지"));
    if (!opts.silent) toast(tx("동기화 서버에 연결하지 못했습니다. 기존 데이터는 그대로 있습니다."));
    return "fail"; /* 원격을 못 읽었으니 절대로 push하지 않는다 */
  }

  remoteBaseline = true;
  const remote = pull.state; /* null이면 원격에 아직 데이터가 없다는 뜻(정상) */
  adoptSentBase(remote);   /* 첫 전송 중 지우고 새로고침한 경우 */
  const base = syncBaseLoad();
  /* 지워서 빈 상태는 '데이터가 있다'로 본다 — 그래야 아래 기준본 비교가 삭제를 올리고, 원격 채택으로 되살아나지 않는다 */
  const hasLocalData = !isEmptyState() || isIntentionalEmpty(base);
  /* 올리기 결과에 맞춰 안내한다 — 끝나기 전에 '올렸습니다'라고 하지 않는다 */
  const pushAndTell = async (okMsg)=>{
    const r = await pushRemoteState();
    if (!opts.silent){
      if (r === "ok" || r === "merged") toast(okMsg);
      else if (r === "queued") toast(tx("동기화 중입니다. 끝나면 다시 올립니다."));
      else if (r === "fail") toast(tx("동기화 서버에 올리지 못했습니다. 이 기기의 데이터는 그대로 있습니다."));
    }
    return r;
  };

  /* 기준본이 있으면 저장 시각이 아니라 '어느 쪽이 바뀌었나'로 고른다 */
  if (remote && base && hasLocalData){
    const localChanged = !syncSame(S, base), remoteChanged = !syncSame(remote, base);
    if (localChanged && remoteChanged){
      syncApply(syncMerge(base, Object.assign({}, S), remote, (S.savedAt||0) > (remote.savedAt||0)));
      S.savedAt = Date.now();
      lastKnownRemoteSavedAt = remote.savedAt||0;
      persistNow();
      setSyncStatus(tx("다른 기기 변경과 합침 · {hm}",{hm:hm(new Date())}));
      if (opts.render){ applyTheme(); renderModeLabel(); renderAll(); }
      return pushAndTell(tx("이 기기와 다른 기기에서 바꾼 내용을 합쳤습니다."));
    }
    if (!localChanged && !remoteChanged){
      lastKnownRemoteSavedAt = remote.savedAt||0;
      setSyncStatus(tx("최신 상태 · {hm}",{hm:hm(new Date())}));
      if (!opts.silent) toast(tx("이미 최신 상태입니다."));
      return "same";
    }
    if (localChanged){
      lastKnownRemoteSavedAt = remote.savedAt||0;
      setSyncStatus(tx("동기화 중…"));
      return pushAndTell(tx("이 기기에서 바꾼 내용을 올렸습니다."));
    }
    /* 원격만 바뀜 → 아래의 '원격 채택'으로 */
    remote.savedAt = Math.max(remote.savedAt||0, (S.savedAt||0) + 1);
  }

  /* 기준본이 없는 기기(새 브라우저를 방금 연결) — 저장 시각을 믿지 않는다. 연결 정보를 적은 것만으로도 이 기기가 더 최신이 된다.
     비어 있으면 원격을 그대로 받고, 연결 전에 적은 것이 있으면 원격에 더한다. 예전에는 '최신 상태'라며 받지 않았고,
     그 뒤 한 줄만 적어도 원격 전체를 덮어쓸 수 있었다(2026-12-24 고침) */
  const fresh = !!remote && !base && !isEmptyState(remote) && (remote.savedAt||0) <= (S.savedAt||0) && !syncSame(S, remote);
  if (fresh && hasLocalData){
    syncApply(syncMerge({}, Object.assign({}, S), remote, false));
    S.savedAt = Date.now();
    lastKnownRemoteSavedAt = remote.savedAt||0;
    persistNow();
    if (opts.render){ applyTheme(); renderModeLabel(); renderAll(); }
    return pushAndTell(tx("이 기기와 다른 기기에서 바꾼 내용을 합쳤습니다."));
  }
  if (remote && (fresh || (remote.savedAt||0) > (S.savedAt||0))){
    syncApply(remote);
    lastKnownRemoteSavedAt = S.savedAt;
    persistNow();
    syncBaseSave(JSON.parse(JSON.stringify(S)));
    setSyncStatus(tx("다른 기기의 데이터를 받음 · {hm}",{hm:hm(new Date())}));
    if (opts.render){ applyTheme(); renderModeLabel(); renderAll(); }
    if (!opts.silent) toast(tx("다른 기기에서 저장한 최신 데이터를 받았습니다."));
    return "pulled";
  } else if (remote){
    lastKnownRemoteSavedAt = remote.savedAt||0;
    if (!base && syncSame(S, remote)) syncBaseSave(remote);
    setSyncStatus(tx("최신 상태 · {hm}",{hm:hm(new Date())}));
    /* 같으면 올릴 것이 없다 — 앱 복귀 때마다 29KB를 다시 쓰지 않도록 */
    if (hasLocalData && (S.savedAt||0) > (remote.savedAt||0)) return pushAndTell(tx("이 기기에서 바꾼 내용을 올렸습니다."));
    if (!opts.silent) toast(tx("이미 최신 상태입니다."));
    return "same";
  } else if (hasLocalData){
    setSyncStatus(tx("첫 동기화 진행 중…"));
    return pushAndTell(tx("이 기기의 데이터를 동기화 서버에 처음 등록했습니다."));
  } else {
    setSyncStatus(tx("동기화할 데이터 없음"));
    return "nodata";
  }
}

/* ══ 날짜 유틸 ═══════════════════════════════════════════ */
const pad = n => String(n).padStart(2,"0");
function ymd(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function hm(d){ return pad(d.getHours())+":"+pad(d.getMinutes()); }
function today(){ return ymd(new Date()); }
function addDays(str,n){ const d=new Date(str+"T00:00:00"); d.setDate(d.getDate()+n); return ymd(d); }
function diffDays(a,b){ return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000); }
/* 한 주는 월~일이다(1.19.2~) — 주간 리뷰·계획 대비·이번 주 공부 블록·주간 분석이 함께 쓴다. 주 단위로 저장하는 값은 없고
   늘 날짜별 기록에서 다시 세므로 지난 주들도 월요일 기준으로 묶인다 */
function weekStartOf(str){ const d=new Date(str+"T00:00:00"); d.setDate(d.getDate()-(d.getDay()+6)%7); return ymd(d); }
function weekStart(){ return weekStartOf(today()); }
function weekEnd(){ return addDays(weekStart(),6); }
/* 할 일 카드의 '이번 주' 탭(할 일·볼트·일정)만 일~토다 — 월간 달력의 한 줄과 같다 */
function todoWeekStart(){ const t=today(); return addDays(t,-new Date(t+"T00:00:00").getDay()); }
function todoWeekEnd(){ return addDays(todoWeekStart(),6); }
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
const DEL_X = String.fromCharCode(0xd7);  /* 삭제 버튼에 쓰는 × 기호 */
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function fmtHM(min){ const h=Math.floor(min/60), m=Math.round(min%60); return h? tx("{h}시간 {m}분",{h:h,m:m}) : tx("{m}분",{m:m}); }
/* 분 → hh:mm */
function fmtClock(min){ const m=Math.max(0,Math.round(min)); return pad(Math.floor(m/60))+":"+pad(m%60); }
function localISO(date, time, addMin){
  const d = new Date(date+"T"+(time||"00:00")+":00");
  if (addMin) d.setMinutes(d.getMinutes()+addMin);
  return d.toISOString();
}
/* 세트 단위("회"/"초")는 데이터로 저장되므로 보여 줄 때만 옮긴다 */
function unitLabel(u){ return u === "회" || u === "초" ? tx(u) : u; }
/* 달력 머리(연·월)와 긴 날짜. 한국어는 예전 표기(2026.12 / 2026.12.05) 그대로 */
function fmtYM(ym){ return LANG === "ko" ? ym.replace("-",".") : i18nIntl({year:"numeric", month:"short"}, new Date(+ym.slice(0,4), +ym.slice(5,7)-1, 1)); }
function fmtFullDate(d){ return LANG === "ko" ? d.replace(/-/g,".") : i18nIntl({year:"numeric", month:"short", day:"numeric"}, new Date(d+"T00:00:00")); }
function shortDate(d){ return LANG === "ko" ? d.slice(5).replace("-",".") : monthShort(+d.slice(5,7))+" "+(+d.slice(8,10)); }

let toastTimer;
function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove("on"), 2800);
}

/* ══ 커스텀 확인 모달 (window.confirm 대체) ═══════════════
   대시보드 톤(둥근 모서리·소프트 섀도)에 맞지 않고 스타일링도 안 되는
   네이티브 confirm() 대신 설정 시트와 같은 .sheet 오버레이를 재사용한다. */
/* 한 줄 입력이 붙은 확인 창 — '확인'이면 입력값(빈 문자열 가능), '취소'·Esc면 null */
function promptDialog(msg, opts){
  opts = opts || {};
  const inp = document.getElementById("confirmInput"), title = document.getElementById("confirmTitle");
  const okBtn = document.getElementById("confirmOk");
  const prevTitle = title.textContent, prevOk = okBtn.textContent;
  title.textContent = opts.title || tx("입력");
  okBtn.textContent = opts.okLabel || tx("확인");
  inp.hidden = false; inp.value = opts.value || ""; inp.placeholder = opts.placeholder || "";
  const onKey = e=>{ if (e.key === "Enter" && !e.isComposing){ e.preventDefault(); okBtn.click(); } };
  inp.addEventListener("keydown", onKey);
  const p = confirmDialog(msg).then(ok=>{
    const v = inp.value;
    inp.removeEventListener("keydown", onKey);
    inp.hidden = true; inp.value = "";
    title.textContent = prevTitle; okBtn.textContent = prevOk;
    return ok ? v.replace(/\s+/g, " ").trim() : null;
  });
  inp.focus();
  return p;
}
function confirmDialog(msg){
  return new Promise(resolve=>{
    document.getElementById("confirmMsg").textContent = msg;
    const sheet = document.getElementById("confirmSheet");
    sheet.classList.add("on");
    const okBtn = document.getElementById("confirmOk");
    const cancelBtn = document.getElementById("confirmCancel");
    function cleanup(v){
      sheet.classList.remove("on");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      resolve(v);
    }
    function onOk(){ cleanup(true); }
    function onCancel(){ cleanup(false); }
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    okBtn.focus();
  });
}
/* 대화상자 접근성 — 설정·확인·처음 안내 창이 열려 있는 동안 뒤 화면은 inert로 막아 Tab·낭독기가
   빠져나가지 않게 한다. 확인 창이 설정 위에 뜨면 설정도 막는다. 닫히면 열기 전 포커스로 돌아간다 */
(function(){
  const sheets = [document.getElementById("sheet"), document.getElementById("confirmSheet"), document.getElementById("trSheet"), document.getElementById("blkSheet"), document.getElementById("onb")];
  const back = [document.querySelector(".wrap"), document.getElementById("mnav")];
  const returnTo = new Map();
  /* 확인 창은 열자마자 '확인'에 포커스를 준다 — 그 전에 있던 자리를 알기 위해 직전 포커스를 둔다 */
  let cur = null, prev = null;
  document.addEventListener("focusin", e=>{ prev = cur; cur = e.target; });
  const FOCUSABLE = 'button:not([disabled]),select,input:not([type=hidden]):not([hidden]),textarea,[tabindex]:not([tabindex="-1"])';
  function sync(){
    const open = sheets.filter(x=>x.classList.contains("on"));
    back.forEach(el=>{ if (el) el.inert = open.length > 0; });
    sheets[0].inert = sheets[0].classList.contains("on") && sheets[1].classList.contains("on");
    sheets[2].inert = sheets[2].classList.contains("on") && sheets[1].classList.contains("on");
    sheets[3].inert = sheets[3].classList.contains("on") && sheets[1].classList.contains("on");
    sheets[4].inert = sheets[4].classList.contains("on") && sheets[1].classList.contains("on");
  }
  const mo = new MutationObserver(recs=>recs.forEach(r=>{
    const el = r.target, on = el.classList.contains("on"), was = (r.oldValue||"").split(/\s+/).includes("on");
    if (on === was) return;
    if (on){
      returnTo.set(el, el.contains(document.activeElement) ? prev : document.activeElement);
      sync();
      if (!el.contains(document.activeElement)){ const f = el.querySelector(FOCUSABLE); if (f) f.focus(); }
    } else {
      sync();
      const r0 = returnTo.get(el); returnTo.delete(el);
      if (r0 && document.contains(r0) && !r0.closest("[inert]")) r0.focus();
    }
  }));
  sheets.forEach(el=>mo.observe(el, { attributes:true, attributeFilter:["class"], attributeOldValue:true }));
})();
document.getElementById("confirmSheet").addEventListener("click", e=>{
  if (e.target.id==="confirmSheet") document.getElementById("confirmCancel").click();
});

function carryOver(){
  const t = today(); let n = 0;
  S.todos.forEach(td=>{ if(!td.done && td.due && td.due<t){ td.due=t; td.carried=(td.carried||0)+1; n++; } });
  if (n) save();
  return n;
}

/* 이미 할 일로 가져온 구글 일정 id 집합 — 달력·목록 중복 방지에 사용 */
function importedIds(){
  const set = new Set();
  S.todos.forEach(td=>{ if(td.gcalId) set.add(td.gcalId); });
  return set;
}
/* 해당 날짜에서 할 일과 겹치지 않는 구글 일정만 */
function eventsOn(date){
  const taken = importedIds();
  return (eventsByDate[date]||[]).filter(ev=>!taken.has(ev.id));
}

/* ══ 헤더 ═══════════════════════════════════════════════ */
function renderHeader(){
  const d = new Date();
  document.getElementById("eyebrowDay").textContent = dowLong(d.getDay());
  const dateEl = document.getElementById("todayDate");
  dateEl.textContent = tx("{n}월 {n2}일",{n:(d.getMonth()+1),n2:d.getDate(),mn:monthShort(d.getMonth()+1)});
  dateEl.title = ymd(d);
  const t = today();
  /* 설정의 시험·마감 + Tasks.md의 #deadline 할 일(오늘 이후). 이름·날짜가 같으면 하나만 */
  const seen = new Set(S.deadlines.map(dd=>dd.date+"|"+dd.title.trim()));
  const list = S.deadlines.concat(vaultDeadlines().filter(x=>x.due>=t)
      .map(x=>({ title: trTaskText(x).replace(/(^|\s)#[^\s#]+/g,"").trim(), date: x.due }))
      .filter(x=>!seen.has(x.date+"|"+x.title)))
    .sort((a,b)=>a.date.localeCompare(b.date));
  document.getElementById("ddayStrip").innerHTML = list.length
    ? list.map(dd=>{
        const n = diffDays(t, dd.date);
        const label = n===0?"D-DAY":n>0?"D-"+n:"D+"+Math.abs(n);
        return '<span class="dday'+(n>14?" far":"")+'"><b>'+label+'</b><span>'+esc(dd.title)+'</span></span>';
      }).join("")
    : "<span class=\"eyebrow\">"+tx("설정에서 시험·마감일을 등록하거나, 할 일을 추가할 때 '마감'을 체크해 보세요")+"</span>";
}

function dayStats(date){
  const min = S.sessions.filter(s=>s.date===date).reduce((a,s)=>a+s.minutes,0);
  const doneToday = S.todos.filter(td=>td.done && td.doneAt===date).length +
    vaultTasks.filter(x=>x.status==="done" && x.doneOn===date).length;
  const hbs = S.habits.filter(h=>!hbArchivedOn(h, date));
  const habitTotal = hbs.filter(h=>!hbOff(h, date)).length;
  const habitDone = hbs.filter(h=>h.log && h.log[date]).length;
  return { min, doneToday, habitTotal, habitDone };
}
/* ══ 오늘의 10분 칸 (머리말) ═════════════════════════════
   6시부터 다음날 2시까지 한 칸이 10분이다. 칸의 절반(5분) 이상 기록이 있으면 채운다.
   자정을 넘긴 기록은 시작한 날(trSave 규칙)의 24·25시 칸에 들어간다.
   주간 틀이 있으면 오늘의 공부 블록을 옅은 칸으로 깔아 계획과 실적을 겹쳐 본다.
   상태를 따로 저장하지 않고 S.sessions·진행 중 기록(trRun)에서 그때마다 읽는다. */
const LEDGER_FROM = 6, LEDGER_HOURS = 20;
function ledgerSpans(){
  const t = today(), out = [];
  S.sessions.filter(s=>s.date===t && s.startTime && s.endTime).forEach(s=>{
    const a = s.startTime.split(":"), b = s.endTime.split(":");
    const st = (+a[0])*60 + (+a[1]); let en = (+b[0])*60 + (+b[1]);
    if (en <= st) en += 1440;
    out.push([st, en]);
  });
  return out;
}
function renderLedger(){
  const grid = document.getElementById("ledgerGrid"); if (!grid) return;
  const t = today(), nowD = new Date(), now = nowD.getHours()*60 + nowD.getMinutes();
  const nowM = now < LEDGER_FROM*60 ? now + 1440 : now;   /* 0~6시는 전날 줄의 24·25시로 본다 */
  const spans = ledgerSpans();
  let live = null;
  if (trRun && trRun.phase === "focus"){
    const ls = new Date(trRun.mode === "pomo" ? trRun.phaseStart : trRun.start);
    if (ymd(ls) === t){ const m = ls.getHours()*60 + ls.getMinutes(); live = [m, nowM >= m ? nowM : nowM + 1440]; }
  }
  const plans = dayEffBlocks(t).filter(b=>b.kind === "study" && !(dayPlanOf(t)[b.key] && /skip|move/.test(dayPlanOf(t)[b.key].k||""))).map(b=>[b.start, b.end]);
  const over = (list, a, b)=>list.reduce((n,[s,e])=>n + Math.max(0, Math.min(b,e) - Math.max(a,s)), 0);
  let filled = 0, html = "";
  for (let h = LEDGER_FROM; h < LEDGER_FROM + LEDGER_HOURS; h++){
    let cells = "", hourMin = 0;
    for (let k = 0; k < 6; k++){
      const a = h*60 + k*10, b = a + 10;
      const got = over(spans, a, b);
      hourMin += got;
      let cls = "";
      if (got >= 5){ cls = "on"; filled++; }
      else if (live && over([live], a, b) >= 5) cls = "live";
      else if (nowM >= a && nowM < b) cls = "now";
      else if (over(plans, a, b) >= 5) cls = "plan";
      else if (a >= nowM) cls = "fut";
      cells += '<i'+(cls ? ' class="'+cls+'"' : '')+'></i>';
    }
    const lbl = (h - LEDGER_FROM) % 3 === 0 ? " lbl" : (h === 16 ? " lbl-m" : "");
    const hh = h % 24;
    html += '<div class="lh'+lbl+'" data-h="'+hh+'" title="'+pad(hh)+':00 — '+(hourMin ? tx("{n}분 기록",{n:Math.round(hourMin)}) : tx("기록 없음"))+'">'+cells+'</div>';
  }
  grid.innerHTML = html;
  document.getElementById("ledgerKey").hidden = !plans.length;

  const total = S.sessions.filter(s=>s.date===t).reduce((a,s)=>a+(s.minutes||0),0);
  document.getElementById("ledgerTotal").textContent = fmtClock(total);
  /* 비교 대상은 지난 7일(오늘 제외)의 나 — 기록한 날만 평균 낸다 */
  const past = []; for (let i=1;i<=7;i++){ const d = addDays(t,-i); const m = S.sessions.filter(s=>s.date===d).reduce((a,s)=>a+(s.minutes||0),0); if (m) past.push(m); }
  const avg = past.length ? past.reduce((a,b)=>a+b,0)/past.length : 0;
  let note;
  if (live) note = tx("기록 중 — {trTitle}",{trTitle:esc(trTitle(trRun.subject, trRun.task))});
  else if (!total) note = avg ? tx("아직 빈칸입니다. 지난 7일 평균은 {fmtClock}입니다.",{fmtClock:fmtClock(avg)}) : tx("기록을 시작하면 10분마다 한 칸씩 채워집니다.");
  else if (avg && total >= avg) note = tx("{filled}칸 채움 · 지난 7일 평균({fmtClock})을 넘었습니다.",{filled:filled,fmtClock:fmtClock(avg)});
  else note = tx("{filled}칸 채움{opt}",{filled:filled,opt:(avg ? " "+tx("· 지난 7일 평균까지 {fmtClock}",{fmtClock:fmtClock(avg - total)}) : "")});
  document.getElementById("ledgerNote").innerHTML = note;
  const go = document.getElementById("ledgerGo");
  go.textContent = live ? tx("기록 보기") : tx("기록 시작");
}
document.getElementById("ledgerGo").addEventListener("click", ()=>{
  const card = document.getElementById("cardTime");
  revealCard(card);
  card.scrollIntoView({ behavior:"smooth", block:"center" });
  if (!trRun) setTimeout(()=>{ const b = document.getElementById("trStartBtn"); if (b) b.focus(); }, 420);
});
setInterval(()=>{ if (document.visibilityState === "visible") { try{ renderLedger(); updateDashboardSummary(); renderNight(); }catch(e){} } }, 60000);

/* ══════════════════════════════════════════════════════
   달력
   ══════════════════════════════════════════════════════ */
let calMonth = today().slice(0,7);
let selectedDate = today();
let eventsByDate = {};

function gridDays(month){
  const first = month+"-01";
  const start = addDays(first, -new Date(first+"T00:00:00").getDay());
  const days = []; for(let i=0;i<42;i++) days.push(addDays(start,i));
  return days;
}
function renderCalendar(){
  const days = gridDays(calMonth), t = today();
  document.getElementById("calLabel").textContent = fmtYM(calMonth);
  document.getElementById("calGrid").innerHTML = days.map(d=>{
    const inMonth = d.slice(0,7)===calMonth;
    const vOpen = vaultTasks.filter(x=>x.due===d && x.status==="todo");
    const nVt = vOpen.filter(vtIsDeadline).length;
    const nTodo = S.todos.filter(x=>x.due===d && !x.done).length + vOpen.length - nVt;
    const nEv = eventsOn(d).length;                      /* 가져온 일정은 제외 */
    const nDl = S.deadlines.filter(x=>x.date===d).length + nVt;
    const hasJr = !!(S.journal[d] && S.journal[d].trim());
    const marks =
      (nTodo?'<i class="mk todo"></i>':"")+(nEv?'<i class="mk gcal"></i>':"")+
      (nDl?'<i class="mk dl"></i>':"")+
      (hasJr?'<i class="mk jr"></i>':"");
    const title = [nTodo?tx("할 일 {nTodo}",{nTodo:nTodo}):"", nEv?tx("일정 {nEv}",{nEv:nEv}):"", nDl?tx("마감 {nDl}",{nDl:nDl}):"",
                   hasJr?tx("기록 있음"):""].filter(Boolean).join(" · ");
    const dow = new Date(d+"T00:00:00").getDay();
    /* 낭독기에는 날짜·요일·오늘 여부와 그날의 내용을 함께 들려준다 */
    const aria = tx("일, {n}월 {v}요일{opt}{opt2}",{n:Number(d.slice(5,7)),mn:monthShort(Number(d.slice(5,7))),v:DOW[dow],vl:dowLong(dow),opt:(d===t?tx(", 오늘"):""),opt2:(title ? ", "+title : "")});
    return '<button class="cell'+(inMonth?"":" out")+(d===t?" now":"")+
      (d===selectedDate?" sel":"")+(dow===0?" sun":"")+'" data-d="'+d+'" title="'+esc(title)+'"'+
      (d===selectedDate?' aria-pressed="true"':' aria-pressed="false"')+(d===t?' aria-current="date"':'')+'>'+
      '<span class="dnum">'+Number(d.slice(8))+'</span><span class="sr-only">'+esc(aria)+'</span>'+
      '<span class="marks" aria-hidden="true">'+marks+'</span></button>';
  }).join("");
  renderDayBox();
}
document.getElementById("calGrid").addEventListener("click", e=>{
  const cell = e.target.closest(".cell"); if(!cell) return;
  selectedDate = cell.dataset.d;
  if (selectedDate.slice(0,7) !== calMonth){
    calMonth = selectedDate.slice(0,7);
    syncCalendar();
  }
  renderCalendar(); renderJournal();
});
document.getElementById("calPrev").addEventListener("click", ()=>shiftMonth(-1));
document.getElementById("calNext").addEventListener("click", ()=>shiftMonth(1));
document.getElementById("calToday").addEventListener("click", ()=>{
  calMonth = today().slice(0,7); selectedDate = today();
  renderCalendar(); renderJournal(); syncCalendar();
});
function shiftMonth(n){
  const d = new Date(calMonth+"-01T00:00:00");
  d.setMonth(d.getMonth()+n);
  calMonth = d.getFullYear()+"-"+pad(d.getMonth()+1);
  renderCalendar(); syncCalendar();
}
function renderDayBox(){
  const d = selectedDate, t = today();
  const rel = diffDays(t,d);
  const relLabel = rel===0?tx("오늘"):rel===1?tx("내일"):rel===-1?tx("어제"):rel>0?tx("{rel}일 뒤",{rel:rel}):tx("{n}일 전",{n:Math.abs(rel)});
  const dow = DOW[new Date(d+"T00:00:00").getDay()];

  const evs = eventsOn(d).slice().sort((a,b)=>(a.time||"").localeCompare(b.time||""));
  const todos = S.todos.filter(x=>x.due===d);
  const dls = S.deadlines.filter(x=>x.date===d);
  const mins = S.sessions.filter(s=>s.date===d).reduce((a,s)=>a+s.minutes,0);
  const sm = sleepMinutes(d);

  let rows = "";
  dls.forEach(x=>rows+="<div class=\"dl-item\"><span class=\"dl-kind k-dl\">"+tx("마감")+"</span><span class=\"txt\">"+esc(x.title)+"</span></div>");
  vaultOn(d).forEach(x=>rows+='<div class="dl-item">'+(vtIsDeadline(x) ? "<span class=\"dl-kind k-dl\">"+tx("마감")+"</span>" : "<span class=\"dl-kind k-vault\">"+tx("할 일")+"</span>")+'<span class="txt">'+
    (x.status==="todo" ? esc(x.text) : '<s class="s-mute">'+esc(x.text)+'</s>')+
    (x.section?' <span class="at">'+esc(x.section)+'</span>':"")+'</span></div>');
  evs.forEach(x=>rows+='<div class="dl-item"><span class="dl-kind k-ev">'+(x.time||tx("종일"))+'</span><span class="txt">'+esc(x.title)+'</span></div>');
  todos.forEach(x=>rows+='<div class="dl-item"><span class="dl-kind k-todo">'+(x.gcalId?tx("일정"):tx("할 일"))+'</span><span class="txt">'+
    (x.done?'<s class="s-mute">'+esc(x.text)+'</s>':esc(x.text))+
    (x.time?' <span class="at">'+x.time+'</span>':"")+'</span></div>');
  if (mins) rows+="<div class=\"dl-item\"><span class=\"dl-kind k-etc\">"+tx("공부")+"</span><span class=\"txt\">"+fmtHM(mins)+"</span></div>";
  if (sm) rows+="<div class=\"dl-item\"><span class=\"dl-kind k-etc\">"+tx("수면")+"</span><span class=\"txt\">"+fmtClock(sm)+"</span></div>";

  document.getElementById("dayBox").innerHTML =
    "<div class=\"daybox-head\"><h3><span class=\"mono\">"+fmtFullDate(d)+"</span><span class=\"eyebrow\">"+tx("{dow}요일 · {relLabel}",{dow:dow,dl:dowLong(new Date(d+"T00:00:00").getDay()),relLabel:relLabel})+"</span></h3><span class=\"flex1\"></span><button class=\"ghost sm\" id=\"dayAddTodo\">"+tx("이 날짜에 할 일 추가")+"</button></div>"+(rows || ("<div class=\"empty\">"+tx("이 날에는 기록된 내용이 없습니다.")+"</div>"));

  const btn = document.getElementById("dayAddTodo");
  if (btn) btn.addEventListener("click", ()=>{
    document.getElementById("todoDue").value = d;
    const el = document.getElementById("todoText");
    revealCard(el);
    el.focus(); el.scrollIntoView({block:"center", behavior:"smooth"});
    toast(tx("{shortDate} 날짜로 설정했습니다.",{shortDate:shortDate(d)}));
  });
}

/* ══════════════════════════════════════════════════════
   수면
   ────────────────────────────────────────────────────
   date D의 수면 = 그 밤에 잠든 시각 → D 아침 기상 시각
   취침 기록 위치는 둘 다 허용한다.
     · D-1 칸에 저녁 시각(12:00 이후)  → 그날 밤
     · D   칸에 새벽 시각(12:00 이전)  → 자정을 넘겨 잠든 것
   두 경우가 겹쳐 중복 계산되지 않도록 새벽 기록을 우선한다.
   ══════════════════════════════════════════════════════ */
function bedStartFor(d){
  const cur = S.sleep[d], prev = S.sleep[addDays(d,-1)];
  if (cur && cur.bed && cur.bed < "12:00") return new Date(d+"T"+cur.bed+":00");
  if (prev && prev.bed && prev.bed >= "12:00") return new Date(addDays(d,-1)+"T"+prev.bed+":00");
  return null;
}
function sleepMinutes(d){
  const cur = S.sleep[d];
  if (!cur || !cur.wake) return null;
  const start = bedStartFor(d);
  if (!start) return null;
  const end = new Date(d+"T"+cur.wake+":00");
  const m = Math.round((end-start)/60000);
  return (m > 0 && m <= 16*60) ? m : null;
}
function timeSelectHtml(k, val){
  const parts = String(val||"").split(":");
  const h = parts[0]||"", m = parts[1]||"";
  let hOpts = '<option value="">--</option>';
  for(let i=0;i<24;i++){ const v=pad(i); hOpts += '<option value="'+v+'"'+(v===h?" selected":"")+'>'+v+'</option>'; }
  let mOpts = '<option value="">--</option>';
  for(let i=0;i<60;i++){ const v=pad(i); mOpts += '<option value="'+v+'"'+(v===m?" selected":"")+'>'+v+'</option>'; }
  return "<span class=\"time-sel\" data-k=\""+k+"\"><select data-p=\"h\" aria-label=\""+tx("{k} 시",{k:k==="bed"?tx("취침"):tx("기상")})+"\">"+hOpts+"</select><span class=\"time-sel-sep\">:</span><select data-p=\"m\" aria-label=\""+tx("{k} 분",{k:k==="bed"?tx("취침"):tx("기상")})+"\">"+mOpts+"</select></span>";
}
function sleepDays(){
  const t = today(), days = [];
  for(let i=0;i<7;i++) days.push(addDays(t,-i));
  return days;
}
/* 한 행의 수면시간 칸만 다시 칠한다 — select는 건드리지 않는다 */
function updateSleepRow(row){
  const goal = (S.settings.sleepGoal||7)*60;
  const m = sleepMinutes(row.dataset.d);
  const cell = row.querySelector(".dur");
  cell.className = "dur " + (m ? (m<goal ? "short" : "") : "none");
  cell.textContent = m ? fmtClock(m) : "—";
  row.querySelector(".sl-view").textContent = sleepViewText(row.dataset.d);
}
document.getElementById("sleepList").addEventListener("click", e=>{
  const b = e.target.closest(".sl-view"); if (!b) return;
  const row = b.closest(".sleep-row");
  sleepOpen.add(row.dataset.d); row.classList.add("open");
  const first = row.querySelector("select"); if (first) first.focus();
});
function renderSleepSummary(){
  const goal = (S.settings.sleepGoal||7)*60;
  const vals = sleepDays().map(sleepMinutes).filter(x=>x);
  const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null;
  /* 주간 리뷰의 stSleep은 이번 주 기준이라 renderWeek가 따로 계산한다 */
  document.getElementById("sleepAvg").textContent = avg ? fmtClock(avg) : "—";
  document.getElementById("sleepNote").textContent =
    avg ? (avg >= goal ? tx("목표 달성") : tx("목표보다 {fmtClock} 부족",{fmtClock:fmtClock(goal-avg)})) : "";
}
/* 모바일에서 지난 날 수면은 '23:40 ~ 07:10' 한 줄로 보이고, 누르면 고칠 수 있게 펼친다 */
const sleepOpen = new Set();
function sleepViewText(d){
  const rec = S.sleep[d] || {};
  return (rec.bed || rec.wake) ? (rec.bed || "--:--") + " ~ " + (rec.wake || "--:--") : tx("기록 없음 · 눌러서 적기");
}
function renderSleep(){
  const t = today(), goal = (S.settings.sleepGoal||7)*60;
  document.getElementById("sleepList").innerHTML = sleepDays().map(d=>{
    const rec = S.sleep[d] || {};
    const m = sleepMinutes(d);
    const dow = DOW[new Date(d+"T00:00:00").getDay()];
    const cls = m ? (m<goal ? "short" : "") : "none";
    return "<div class=\""+"sleep-row"+(d===t?" now":"")+(sleepOpen.has(d)?" open":"")+"\" data-d=\""+d+"\"><span class=\"d\">"+shortDate(d)+" "+dow+"</span><button type=\"button\" class=\"sl-view\" aria-label=\""+tx("{shortDate} {sleep} — 수면 기록 고치기",{shortDate:shortDate(d),sleep:esc(sleepViewText(d))})+"\">"+sleepViewText(d)+"</button>"+timeSelectHtml("bed", rec.bed)+timeSelectHtml("wake", rec.wake)+"<span class=\""+"dur "+cls+"\">"+(m?fmtClock(m):"—")+"</span></div>";
  }).join("");
  renderSleepSummary();
  renderNight();   /* 취침을 적으면 밤 알림이 사라진다 */
}
document.getElementById("sleepList").addEventListener("change", e=>{
  const sel = e.target.closest("select[data-p]"); if(!sel) return;
  const wrap = sel.closest(".time-sel"), k = wrap.dataset.k;
  const row = sel.closest(".sleep-row"), d = row.dataset.d;
  const hSel = wrap.querySelector('select[data-p="h"]');
  const mSel = wrap.querySelector('select[data-p="m"]');
  const h = hSel.value;
  let m = mSel.value;
  S.sleep[d] = S.sleep[d] || {};
  if (h){
    /* 시만 고른 상태에서도 저장되도록 분은 00으로 채운다 */
    if (!m){ m = "00"; mSel.value = "00"; }
    S.sleep[d][k] = h+":"+m;
  } else {
    delete S.sleep[d][k];
    mSel.value = "";
  }
  if (!S.sleep[d].bed && !S.sleep[d].wake) delete S.sleep[d];
  save();
  /* 목록 전체를 다시 그리면 방금 고른 값이 초기화되므로 해당 행만 갱신한다.
     저녁 취침은 다음날 수면시간에도 반영되므로 인접 행도 함께 갱신한다 */
  updateSleepRow(row);
  const next = document.querySelector('.sleep-row[data-d="'+addDays(d,1)+'"]');
  if (next) updateSleepRow(next);
  if (k === "bed"){
    /* 시를 고른 직후는 아직 입력 도중이다(분 00은 자동으로 채운 값). 습관 자동 체크는 분을 고르거나
       이 칸을 떠날 때 최종 시각으로 판단한다 — 1시를 고르는 순간 1:00으로 체크되지 않게(2026-12-25) */
    if (sel.dataset.p === "h" && h){ if (sleepPendingBed && sleepPendingBed !== d) commitBedHabit(); sleepPendingBed = d; }
    else { sleepPendingBed = d; commitBedHabit(); }
  }
  renderSleepSummary(); renderWeek(); renderClosing(); renderCalendar();
});
/* 취침 시각 입력이 끝나길 기다리는 날짜 */
let sleepPendingBed = null;
function commitBedHabit(){
  const d = sleepPendingBed; if (!d) return;
  sleepPendingBed = null;
  const r = hbSleepSync([addDays(d,-1), d]);
  if (r.on || r.off){ save(); renderHabits(); renderWorkout(); hbAfterChange(); }
}
document.getElementById("sleepList").addEventListener("focusout", ()=>{
  if (!sleepPendingBed) return;
  /* 시 → 분으로 옮긴 것이나 선택 창이 떠서 창 초점만 잃은 것은 아직 입력 중이다 */
  setTimeout(()=>{
    const a = document.activeElement, w = a && a.closest && a.closest('#sleepList .time-sel[data-k="bed"]');
    if (w && w.closest(".sleep-row").dataset.d === sleepPendingBed) return;
    commitBedHabit();
  }, 0);
});
/* 시만 고르고 앱을 떠나도 정각으로 판단해 남긴다. 돌아와 분을 고치면 다시 계산한다 */
function commitSleepEntry(){
  if (!sleepPendingBed && !hbTargetPending) return;
  commitBedHabit(); commitBedTarget(); persistNow();
}
window.addEventListener("pagehide", commitSleepEntry);
document.addEventListener("visibilitychange", ()=>{ if (document.visibilityState === "hidden") commitSleepEntry(); });
document.getElementById("wakeNow").addEventListener("click", ()=>{
  const t = today();
  S.sleep[t] = Object.assign({}, S.sleep[t], { wake: hm(new Date()) });
  save(); renderSleep(); renderCalendar(); toast(tx("기상 {wake} 기록",{wake:S.sleep[t].wake}));
});
document.getElementById("bedNow").addEventListener("click", ()=>{
  const t = today();
  S.sleep[t] = Object.assign({}, S.sleep[t], { bed: hm(new Date()) });
  sleepPendingBed = null;
  const r = hbSleepSync([addDays(t,-1), t], { quiet:true }), ticked = r.on;
  save(); renderSleep(); renderCalendar();
  if (r.on || r.off){ renderHabits(); renderWorkout(); hbAfterChange(); }
  toast(tx("취침 {bed} 기록{opt}",{bed:S.sleep[t].bed,opt:(ticked ? " "+tx("— 습관도 체크했습니다") : "")}));
});

/* ══════════════════════════════════════════════════════
   기록
   ══════════════════════════════════════════════════════ */
let jrTimer = null;
function renderJournal(){
  const d = selectedDate;
  document.getElementById("jrDate").textContent = fmtFullDate(d);
  const ta = document.getElementById("journal");
  if (ta.dataset.d !== d){ ta.value = S.journal[d] || ""; ta.dataset.d = d; }
  document.getElementById("jrSaved").textContent = "";
  updateJournalStats();
  renderWrap();
}
function updateJournalStats(){
  const ta = document.getElementById("journal");
  const len = ta.value.trim().length;
  document.getElementById("jrCount").textContent = len ? tx("{len}자",{len:len}) : tx("아직 비어 있음");
  const t = today();
  let streak = 0;
  for (let i = (S.journal[t]||"").trim() ? 0 : 1; i < 400; i++){
    const v = S.journal[addDays(t,-i)];
    if (v && v.trim()) streak++; else break;
  }
  const total = Object.keys(S.journal).filter(k=>(S.journal[k]||"").trim()).length;
  document.getElementById("jrStreak").textContent = tx("연속 {streak}일 · 전체 {total}개",{streak:streak,total:total});
}
/* 회고 입력은 700ms 모았다 넣는다 — 그 사이 화면을 떠나면 lwFlushers가 바로 넣는다 */
let jrPendingD = null;
function jrFlush(){
  if (!jrTimer) return;
  clearTimeout(jrTimer); jrTimer = null;
  const ta = document.getElementById("journal"), d = jrPendingD || today();
  if (ta.value.trim()) S.journal[d] = ta.value;
  else delete S.journal[d];
  save();
  document.getElementById("jrSaved").textContent = tx("저장됨");
  updateJournalStats(); renderClosing(); renderCalendar();
}
lwFlushers.push(jrFlush);
document.getElementById("journal").addEventListener("input", ()=>{
  const ta = document.getElementById("journal");
  jrPendingD = ta.dataset.d || today();
  clearTimeout(jrTimer);
  jrTimer = setTimeout(jrFlush, 700);
});
document.getElementById("jrToday").addEventListener("click", ()=>{
  selectedDate = today();
  if (calMonth !== today().slice(0,7)){ calMonth = today().slice(0,7); syncCalendar(); }
  renderCalendar(); renderJournal();
});

/* ── 오늘 갈무리 ──
   S.wrap = { "YYYY-MM-DD": { miss, next, keep:"card"|"evergreen"|"none" } }
   날짜는 기록 카드의 날짜(selectedDate)를 따른다. 지난 항목도 지우지 않는다.
   하루 닫기 단계는 저장값 없이 이 데이터에서 판정한다(gmDone). */
const GM_KEEP = { get card(){ return tx("경험카드"); }, get evergreen(){ return tx("원칙(에버그린)"); }, get none(){ return tx("없음"); } };
const gmTimers = {};
let gmDate = null;
function gmStore(){ S.wrap = S.wrap || {}; return S.wrap; }
function gmEntry(d){ return gmStore()[d] || { miss:"", next:"", keep:"none" }; }
function gmDone(d){
  const w = gmStore()[d];
  return !!(w && (w.miss||"").trim() && (w.next||"").trim());
}
function gmPut(d, patch){
  const w = Object.assign({ miss:"", next:"", keep:"none" }, gmStore()[d] || {}, patch);
  if (!GM_KEEP[w.keep]) w.keep = "none";
  if (!w.miss.trim() && !w.next.trim() && w.keep==="none") delete gmStore()[d];
  else gmStore()[d] = w;
  save();
  renderWrapState();
  [renderClosing, renderWeek, updateDashboardSummary].forEach(fn=>{
    try{ fn(); }catch(err){ console.error("렌더 오류:", fn.name, err); }
  });
}
function renderWrapState(){
  const d = gmDate || selectedDate;
  const w = gmEntry(d);
  document.getElementById("gmState").textContent =
    gmDone(d) ? tx("다 적음") : (w.miss.trim() || w.next.trim()) ? tx("한 칸 남음") : tx("두 줄이면 충분합니다");
  document.querySelectorAll("#gmKeep button").forEach(b=>{
    const on = b.dataset.keep === (w.keep||"none");
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
  });
}
function renderWrap(){
  const d = selectedDate;
  const w = gmEntry(d);
  const changed = gmDate !== d;
  gmDate = d;
  [["gmMiss","miss"],["gmNext","next"]].forEach(([id,k])=>{
    const el = document.getElementById(id);
    /* 입력 중(포커스·저장 대기)인 칸은 다시 그려도 덮어쓰지 않는다 */
    if (changed || (document.activeElement !== el && !gmTimers[id])) el.value = w[k] || "";
  });
  renderWrapState();
}
function gmFlush(id, k){
  const el = document.getElementById(id);
  const d = el.dataset.d || gmDate || selectedDate;
  clearTimeout(gmTimers[id]); delete gmTimers[id];
  if ((gmEntry(d)[k]||"") === el.value) return;
  gmPut(d, { [k]: el.value });
}
[["gmMiss","miss"],["gmNext","next"]].forEach(([id,k])=>{
  const el = document.getElementById(id);
  el.addEventListener("input", ()=>{
    el.dataset.d = gmDate || selectedDate;
    clearTimeout(gmTimers[id]);
    gmTimers[id] = setTimeout(()=>gmFlush(id,k), 700);
  });
  el.addEventListener("blur", ()=>{ if (gmTimers[id]) gmFlush(id,k); });
  lwFlushers.push(()=>{ if (gmTimers[id]) gmFlush(id,k); });
});
document.getElementById("gmKeep").addEventListener("click", e=>{
  const b = e.target.closest("button[data-keep]"); if(!b) return;
  ["gmMiss","gmNext"].forEach((id,i)=>{ if (gmTimers[id]) gmFlush(id, i ? "next" : "miss"); });
  gmPut(gmDate || selectedDate, { keep: b.dataset.keep });
});

/* 복습 카드는 2026-11-08 문제은행(claude.ai 아티팩트)으로 일원화하며 없앴다.
   S.reviews 데이터는 지우지 않고 남겨 둔다(화면에서 읽지 않음). */

/* ══ 볼트 마감 (Tasks.md) ═══════════════════════════════
   옵시디언 vault의 agent-workplace/Schedule/Tasks.md를 브리지 getTasks로
   읽어 온다. 읽기 전용 — 여기서 체크하거나 고칠 수 없다. 원본은 옵시디언.
   S에 저장하지 않으므로 기기 간 동기화(saveState)에도 섞이지 않는다.
   ══════════════════════════════════════════════════════ */

/* 볼트 할 일 → 이 대시보드의 날짜 기준으로 쓸 수 있게 정리 */
function vtActive(x){ return x.status === "todo"; }
/* '마감' 체크박스로 #deadline을 붙인 항목 — 달력 빨간 점·머리말 D-day·일정 탭 배지에 쓴다.
   태그가 없는 날짜 있는 할 일은 마감이 아니라 할 일(초록 칸)로 센다 */
function vtIsDeadline(x){ return (x.tags||[]).indexOf("#deadline") > -1; }
function vaultDeadlines(){ return vaultTasks.filter(x=>vtActive(x) && x.due && vtIsDeadline(x)); }

/* 볼트 항목의 기준일 — 마감(📅)이 있으면 마감, 없으면 예정(⏳). 시작일(🛫)만 있으면 날짜 없음 */
function vtDate(x){ return x.due || x.scheduled || null; }

/* 볼트 섹션도 위쪽 오늘/내일/이번 주 탭을 따른다. 열린 항목을 전부 보이면 목록이
   너무 길어진다. "다음 마감이 언제인지"는 목록 아래의 범위 밖 안내 줄
   (남은 항목 수 · 다음 마감)이 맡는다.
   오늘 = 기준일이 오늘이거나 지난 것, 내일 = 내일, 이번 주 = 토요일까지(지난 것 포함),
   날짜 없음 = 마감·예정이 없는 열린 항목, 전체 = 열린 항목 전부(완료·취소는 아래에 접어 둔다). */
function vtInScope(x){
  if (scope === "all") return true;
  if (!vtActive(x)) return false;
  const d = vtDate(x);
  if (scope === "nodate") return !d;
  if (!d) return false;
  const t = today();
  if (scope === "tomorrow") return d === addDays(t,1);
  if (scope === "week") return d <= todoWeekEnd();
  return d <= t;
}

function vtDday(due){
  if (!due) return { label:"—", near:false };
  const n = diffDays(today(), due);
  if (n === 0) return { label:tx("오늘"), near:true };
  if (n < 0)   return { label:"D+"+Math.abs(n), near:true };
  return { label:"D-"+n, near: n <= 7 };
}

function vaultRowHtml(x){
  const dd = vtDday(vtDate(x));
  const cls = (x.status === "done" ? " is-done"
            : x.status === "cancelled" ? " is-cancelled" : "") + (x.pending ? " is-pending" : "");
  const meta = [];
  if (vtIsDeadline(x)) meta.push("<span class=\"tag dl\">"+tx("마감")+"</span>");
  if (x.section) meta.push('<span class="sec">'+esc(x.subsection ? x.section+" › "+trCleanHead(x.subsection) : x.section)+'</span>');
  if (x.due) meta.push('<span class="due">'+shortDate(x.due)+'</span>');
  else if (x.scheduled) meta.push("<span class=\"at\">"+tx("예정 {shortDate}",{shortDate:shortDate(x.scheduled)})+"</span>");
  if (x.priority === "high") meta.push("<span class=\"pri high\">"+tx("중요")+"</span>");
  else if (x.priority === "low") meta.push("<span class=\"pri low\">"+tx("낮음")+"</span>");
  if (x.recurrence) meta.push('<span class="tag">'+esc(x.recurrence)+'</span>');
  if (x.status === "done" && x.doneOn) meta.push("<span class=\"at\">"+tx("완료 {shortDate}",{shortDate:shortDate(x.doneOn)})+"</span>");
  if (x.status === "cancelled") meta.push("<span class=\"at\">"+tx("취소{opt}",{opt:(x.cancelledOn ? ' '+shortDate(x.cancelledOn) : '')})+"</span>");
  if (x.result) meta.push("<span class=\"res\">"+tx("결과: {result}",{result:esc(x.result)})+"</span>");
  if (x.reason) meta.push("<span class=\"res\">"+tx("이유: {reason}",{reason:esc(x.reason)})+"</span>");
  /* 취소(- [-])는 체크 대상이 아니다 — 원본을 옵시디언에서 정리하는 편이 맞다 */
  const lead = (x.status === "cancelled")
    ? '<i class="dot"></i>'
    : "<button type=\"button\" class=\"check"+(x.status==="done"?" on":"")+"\" data-act=\"vtoggle\" role=\"checkbox\" aria-checked=\""+(x.status==="done")+"\" aria-label=\""+tx("{text} 완료",{text:esc(x.text)})+"\"></button>";
  const editing = !!editingVault && ((editingVault.id && editingVault.id === x.id) ||
    (!editingVault.id && editingVault.raw === x.raw));
  return '<li class="vt'+cls+(editing?" is-editing":"")+'" data-vid="'+esc(x.id||"")+'" data-vline="'+x.line+'">'+
    lead+
    '<div class="t-body"><div class="t-text">'+esc(x.text)+'</div>'+
    '<div class="t-meta">'+meta.join("")+'</div></div>'+
    '<span class="dday'+(dd.near && x.status==="todo" ? " near" : "")+'">'+dd.label+'</span>'+
    (x.status!=="todo" && !x.pending && vaultCanOp("delete") ? "<button class=\"icon-btn\" data-act=\"vdelete\" title=\""+tx("Tasks.md에서 이 줄 지우기")+"\" aria-label=\""+tx("{text} 지우기",{text:esc(x.text)})+"\">×</button>" : "")+
    (x.status==="todo" ? "<button class=\"icon-btn\" data-act=\"vedit\" title=\""+tx("수정")+"\" aria-label=\""+tx("{text} 수정",{text:esc(x.text)})+"\">✎</button><button class=\"icon-btn\" data-act=\"vcancel\" title=\""+tx("할 일 취소 — 하지 않기로 함([-] ❌ 오늘)")+"\" aria-label=\""+tx("{text} 할 일 취소",{text:esc(x.text)})+"\">⊘</button>" : "")+
    '</li>';
}

function renderVaultTasks(){
  const listEl = document.getElementById("vaultList");
  const statEl = document.getElementById("vaultStatus");
  if (!listEl) return;
  renderGoalStrip();   /* 열린 #이정표가 목표 카드의 이정표 띠에 들어간다 */
  renderTrPick();      /* 시간 추적의 고르기 목록도 같은 미완료 항목을 쓴다 */
  renderUpcoming();    /* Tasks.md #deadline도 다가오는 일정·마감에 들어간다 */
  try{ renderDay(); }catch(err){ console.error("렌더 오류: renderDay", err); }   /* 블록 아래 할 일 */
  renderPlanMigrate();

  /* 브리지(간편 연동 + 웹 앱 URL)가 없으면 Tasks.md를 읽지 않는다 — '불러오는 중…'으로
     기다리는 것처럼 보이지 않게 칸을 접는다. 할 일은 아래 '대시보드 할 일'에 쌓인다 */
  const vaultWrap = document.getElementById("vaultWrap");
  vaultWrap.hidden = !goalsLinked();
  if (vaultWrap.hidden) return;

  if (vaultErr){
    statEl.textContent = tx("불러오기 실패");
    statEl.title = vaultErr;
    listEl.innerHTML = "<div class=\"empty\">"+tx("볼트 할 일을 불러오지 못했습니다.")+"<br>"+tx("이유: {vaultErr}",{vaultErr:esc(vaultErr)})+"</div>";
    return;
  }
  const openN = vaultTasks.filter(vtActive).length;
  statEl.title = "";
  statEl.textContent = (vaultAt ? (tx("{openN}건 · 갱신 {hm}",{openN:openN,hm:hm(vaultAt)})) : tx("불러오는 중…"));
  renderTodoSecs();

  const shown = vaultTasks.filter(vtInScope);
  const act = shown.filter(vtActive)
    .sort((a,b)=> (vtDate(a)||"9999-99-99").localeCompare(vtDate(b)||"9999-99-99"));
  const rest = shown.filter(x=>!vtActive(x))
    .sort((a,b)=> (b.due||"").localeCompare(a.due||""));

  const scName = { today:tx("오늘까지"), tomorrow:tx("내일"), week:tx("이번 주(토요일까지)") }[scope];
  listEl.innerHTML = act.length
    ? act.map(vaultRowHtml).join("")
    : '<li class="empty">'+(!vaultAt ? "…" : scName ? tx("{scName} 기한인 열린 항목이 없습니다.",{scName:scName})
        : scope === "nodate" ? tx("날짜 없는 열린 항목이 없습니다.") : tx("열린 할 일이 없습니다."))+'</li>';
  /* 완료·취소는 '전체'에서만, 접어서 — 펼쳐 두면 목록이 끝없이 길어진다 */
  const doneWrap = document.getElementById("vaultDoneWrap");
  doneWrap.hidden = !rest.length;
  document.getElementById("vaultDoneHead").textContent = tx("완료·취소 {n}개",{n:rest.length});
  setHtmlIfChanged(document.getElementById("vaultDoneList"), rest.map(vaultRowHtml).join(""));

  /* 범위 밖 안내 — 탭으로 걸러도 다음 마감이 언제인지는 놓치지 않게 */
  const moreEl = document.getElementById("vaultMore");
  const outside = scope === "all" ? [] : vaultTasks.filter(x=>vtActive(x) && !vtInScope(x));
  if (!vaultAt || !outside.length){ moreEl.hidden = true; moreEl.innerHTML = ""; return; }
  const nextDl = outside.filter(x=>x.due && x.due > today()).sort((a,b)=>a.due.localeCompare(b.due))[0];
  moreEl.hidden = false;
  moreEl.innerHTML = "<span>"+tx("이 범위 밖 열린 항목")+" <b>"+tx("{n}개",{n:outside.length})+"</b>"+(nextDl ? " "+tx("· 다음 마감")+" <b>"+shortDate(nextDl.due)+"</b>"+" "+esc(nextDl.text) : '')+"</span><button type=\"button\" class=\"ghost sm\" data-act=\"vall\">"+tx("전체 보기")+"</button>";
}

/* stateRequest는 ok:false를 null로 뭉개므로 쓰기에는 못 쓴다 —
   충돌 응답의 conflict/tasks/baseModifiedTime을 그대로 받아야 한다.
   네트워크 자체가 실패했을 때만 null. */
async function vaultRequest(payload){
  if (!(S.settings.scriptUrl||"").trim()) return null;
  const data = await bridgeFetch(payload);
  return (data && data.network) ? null : data;   /* 네트워크 실패만 null */
}

/* 할 일을 적는 곳도 Tasks.md 하나로 모은다. 대시보드 입력창은
   브리지 applyTasks의 add로 Tasks.md에 직접 쓰고, S.todos에는 넣지 않는다.
   섹션은 Tasks.md에 이미 있는 ## 제목이어야 한다 — 브리지는 섹션을 만들지 않는다. */
function vaultDefSec(){ return (S.settings.vaultDefaultSection||"").trim() || DEFAULTS.vaultDefaultSection; }
const VAULT_DONE_SECTION = "완료·취소";
/* 볼트 연동이 켜져 있나 — 할 일(Tasks.md)·목표·오늘 계획(주간 틀)이 모두 이 하나로 켜지고 꺼진다.
   꺼져 있으면 브리지가 있어도(캘린더·동기화만 쓰는 경우) 볼트를 읽지도 쓰지도 않는다. */
function vaultEnabled(){ return mode()==="script" && !!(S.settings.scriptUrl||"").trim() && S.settings.vaultEnabled !== false; }
function vaultWritable(){ return vaultEnabled(); }
/* Tasks.md 제목 구조: '## ' 섹션(학기와 무관한 큰 영역) → '### ' 과목·주제.
   브리지는 headings로 할 일이 없는 제목까지 알려 준다. 옛 브리지면 할 일에서 모은다. */
let vaultHeadsRaw = null;
/* 브리지 v22부터 applyTasks가 받는 작업 목록(taskOps)을 준다 — 그 안에 delete·addSection이 있을 때만
   지우기·새 섹션 단추를 보인다. v21 이하는 이 값이 없어 단추가 숨는다(나머지는 그대로 동작) */
let vaultTaskOps = null;
function noteVaultHeads(res){
  if (res && Array.isArray(res.headings)){
    vaultHeadsRaw = res.headings;
    vaultTaskOps = Array.isArray(res.taskOps) ? res.taskOps : null;
  }
}
function vaultCanOp(op){ return vaultWritable() && !!vaultTaskOps && vaultTaskOps.indexOf(op) > -1; }
/* 화면의 섹션이 Tasks.md에 아직 없나(기본 섹션 '일반'은 파일에 없어도 목록에 보인다) — 있으면 add에 newSection을 붙인다 */
function vaultSecMissing(sec){ return vaultHasHeads() && !vaultHeadsRaw.some(h=>h && h.section === sec); }
const SEC_NEW = "__newsec__";
/* 섹션 칸에서 고른 값. '+ 새 섹션…'이면 입력한 이름(비면 null) */
function todoSecValue(){
  const v = document.getElementById("todoTag").value;
  if (v !== SEC_NEW) return v || vaultDefSec();
  const s = document.getElementById("todoSecNew").value.replace(/^#+\s*/, "").replace(/\s+/g, " ").trim();
  return s || null;
}
function vaultHasHeads(){ return !!vaultHeadsRaw; }   /* false면 옛 브리지 — subsection을 모른다 */
function vaultHeadings(){
  const out = [];
  const get = s=>{ let g = out.find(x=>x.section===s); if (!g){ g = { section:s, subsections:[] }; out.push(g); } return g; };
  const addSub = (g,s)=>{ if (s && g.subsections.indexOf(s) < 0) g.subsections.push(s); };
  (vaultHeadsRaw||[]).forEach(h=>{ if (!h || !h.section) return; const g = get(h.section); (h.subsections||[]).forEach(s=>addSub(g,s)); });
  vaultTasks.forEach(x=>{ if (!x.section) return; addSub(get(x.section), x.subsection); });
  if (!out.find(x=>x.section===vaultDefSec())) out.push({ section:vaultDefSec(), subsections:[] });
  return out.filter(x=>x.section!==VAULT_DONE_SECTION);
}
function vaultSections(){ return vaultHeadings().map(x=>x.section); }
/* 과목형 섹션(설정, 기본 '학업')의 ### 는 과목, 나머지는 주제라고 부른다 */
function subLabel(sec){ return sec === ((S.settings.vaultSubjectSection||"").trim() || DEFAULTS.vaultSubjectSection) ? tx("과목") : tx("주제"); }
const SUB_NEW = "__new__";
function setHtmlIfChanged(el, html){ if (el.innerHTML !== html) el.innerHTML = html; }
function renderTodoSecs(){
  const el = document.getElementById("todoTag"); if (!el) return;
  const canNew = vaultCanOp("addSection");
  let cur = el.value || vaultDefSec();
  if (cur === SEC_NEW && !canNew) cur = vaultDefSec();
  const secs = vaultSections(); if (cur !== SEC_NEW && secs.indexOf(cur) < 0) secs.push(cur);
  setHtmlIfChanged(el, secs.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join("")+
    (canNew ? "<option value=\""+SEC_NEW+"\">"+tx("+ 새 섹션…")+"</option>" : ""));
  el.value = cur;
  todoSecNewSync();
  renderTodoSubs();
}
function todoSecNewSync(){
  const nw = document.getElementById("todoSecNew");
  if (nw) nw.hidden = document.getElementById("todoTag").value !== SEC_NEW;
}
function renderTodoSubs(){
  const el = document.getElementById("todoSub"), nw = document.getElementById("todoSubNew");
  const secRaw = document.getElementById("todoTag").value || vaultDefSec();
  const sec = secRaw === SEC_NEW ? (todoSecValue() || tx("새 섹션")) : secRaw;
  const g = secRaw === SEC_NEW ? null : vaultHeadings().find(x=>x.section===sec);
  const subs = g ? g.subsections : [];
  const cur = el.value, lb = subLabel(sec);
  setHtmlIfChanged(el, "<option value=\"\">"+tx("{lb} 없음",{lb:lb})+"</option>"+(subs.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join(""))+"<option value=\""+SUB_NEW+"\">"+tx("+ 새 {lb}…",{lb:lb})+"</option>");
  el.value = (cur === SUB_NEW || subs.indexOf(cur) > -1) ? cur : "";
  el.setAttribute("aria-label", lb); el.title = tx("Tasks.md의 ### {lb} — 고르지 않으면 '{sec}' 바로 아래",{lb:lb,sec:sec});
  nw.hidden = el.value !== SUB_NEW;
  nw.placeholder = tx("새 {lb} 이름",{lb:lb});
  renderTodoWhere();
  todoMetaSync();
}
/* 모바일 입력 줄이기 — 우선순위·시각·마감은 '상세'에 접어 둔다. 기본값이 아닌 값이 있으면 저절로 펼친다 */
function todoMetaSync(){
  const m = document.getElementById("todoMeta"), b = document.getElementById("todoMore"); if (!m || !b) return;
  const custom = document.getElementById("todoPri").value !== "normal" || !!document.getElementById("todoTime").value ||
    !!(document.getElementById("todoDeadline") || {}).checked;
  if (custom) m.classList.add("more");
  b.classList.toggle("has-val", custom);
  b.setAttribute("aria-expanded", m.classList.contains("more"));
}
document.getElementById("todoMore").addEventListener("click", ()=>{
  const m = document.getElementById("todoMeta"), b = document.getElementById("todoMore");
  const custom = b.classList.contains("has-val");
  if (!custom) m.classList.toggle("more");
  todoMetaSync();
  if (custom) toast(tx("우선순위·시각·마감이 바뀌어 있어 접을 수 없습니다."));
});
["todoPri","todoTime","todoDeadline"].forEach(id=>document.getElementById(id).addEventListener("change", todoMetaSync));
/* 자주 쓰는 위치 — 섹션·주제를 매번 고르지 않도록 한 번에 누르는 칩.
   기본값은 그대로 '일반'이다(칩을 누르기 전에는 어디에 들어갈지 화면만 보고 알 수 있다).
   최근에 추가한 위치(이 기기에만 저장) → 미완료 항목이 많은 위치 순 */
const TODO_WHERE_KEY = "dd-todo-where";
function todoWhereRecent(){
  try{ const a = JSON.parse(localStorage.getItem(TODO_WHERE_KEY) || "[]"); return Array.isArray(a) ? a : []; }catch(e){ return []; }
}
function todoWhereRemember(sec, sub){
  const a = todoWhereRecent().filter(w=>!(w.sec === sec && (w.sub||"") === (sub||"")));
  a.unshift({ sec, sub: sub || "" });
  try{ localStorage.setItem(TODO_WHERE_KEY, JSON.stringify(a.slice(0, 6))); }catch(e){}
}
function todoWhereList(){
  const heads = vaultHeadings();
  const valid = w=>{ const g = heads.find(h=>h.section === w.sec); return !!g && (!w.sub || g.subsections.indexOf(w.sub) > -1); };
  const out = [{ sec: vaultDefSec(), sub: "" }];
  const add = w=>{ if (valid(w) && out.length < 7 && !out.some(o=>o.sec === w.sec && (o.sub||"") === (w.sub||""))) out.push({ sec: w.sec, sub: w.sub || "" }); };
  todoWhereRecent().forEach(add);
  const cnt = {};
  vaultTasks.filter(vtActive).forEach(x=>{ if (!x.section) return; const k = x.section+"\u0001"+(x.subsection||""); cnt[k] = (cnt[k]||0) + 1; });
  Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).forEach(k=>{ const q = k.split("\u0001"); add({ sec:q[0], sub:q[1] }); });
  return out;
}
function renderTodoWhere(){
  const box = document.getElementById("todoWhere"); if (!box) return;
  const curSec = document.getElementById("todoTag").value || vaultDefSec();
  const curSub = document.getElementById("todoSub").value;
  const list = vaultWritable() && vaultHeadings().length ? todoWhereList() : [];
  const html = list.map(w=>{
    const on = w.sec === curSec && (w.sub||"") === (curSub === SUB_NEW ? "\u0000" : curSub);
    return '<button type="button" class="wchip'+(on ? " on" : "")+'" data-sec="'+esc(w.sec)+'" data-sub="'+esc(w.sub)+'" aria-pressed="'+on+'" title="'+esc(todoWhere(w.sec, w.sub))+'">'+esc(w.sub || w.sec)+'</button>';
  }).join("");
  setHtmlIfChanged(box, html);
  box.hidden = !list.length;
}
document.getElementById("todoWhere").addEventListener("click", e=>{
  const b = e.target.closest(".wchip"); if (!b) return;
  document.getElementById("todoTag").value = b.dataset.sec;
  renderTodoSubs();
  document.getElementById("todoSub").value = b.dataset.sub || "";
  renderTodoSubs();
});
/* 고른 ### 이름. '+ 새 …'인데 이름이 비었으면 null */
function todoSubValue(){
  const v = document.getElementById("todoSub").value;
  if (v !== SUB_NEW) return v;
  const s = document.getElementById("todoSubNew").value.replace(/^#+\s*/, "").replace(/\s+/g, " ").trim();
  return s || null;
}
function todoWhere(sec, sub){ return sub ? sec+" › "+sub : sec; }
document.getElementById("todoTag").addEventListener("change", ()=>{
  document.getElementById("todoSub").value = ""; todoSecNewSync(); renderTodoSubs();
  if (document.getElementById("todoTag").value === SEC_NEW) document.getElementById("todoSecNew").focus();
});
document.getElementById("todoSecNew").addEventListener("input", renderTodoSubs);
document.getElementById("todoSub").addEventListener("change", ()=>{
  renderTodoSubs();
  if (document.getElementById("todoSub").value === SUB_NEW) document.getElementById("todoSubNew").focus();
});
/* ops를 Tasks.md에 쓴다. 충돌(그 사이 파일이 바뀜)이면 아무것도 쓰이지 않은
   상태이므로 받은 최신 기준으로 한 번만 다시 보낸다. 네트워크 실패(null)는
   쓰였는지 알 수 없어 다시 보내지 않는다 — 같은 항목이 두 번 들어간다. */
async function vaultApply(ops){
  let res = await vaultRequest({ action:"applyTasks", baseModifiedTime: vaultBase, ops });
  if (res && res.conflict){
    vaultBase = res.baseModifiedTime || null;
    res = await vaultRequest({ action:"applyTasks", baseModifiedTime: vaultBase, ops });
  }
  if (res && Array.isArray(res.tasks)){
    vaultTasks = res.tasks; vaultBase = res.baseModifiedTime || vaultBase;
    vaultAt = new Date(); vaultErr = null; noteVaultHeads(res);
  }
  return res;
}

/* 브리지 실패 응답 → 화면에 띄울 문구. 웹 앱이 보낸 error(예: "토큰이 일치하지
   않습니다", Drive 권한 오류)나 bridgeFetch의 구분("응답 시간 초과" 등)을 그대로 쓴다. */
function vaultErrorText(res){
  if (!res) return tx("연결 실패");
  if (res.ok && !Array.isArray(res.tasks)) return tx("웹 앱 응답에 할 일 목록이 없습니다 (브리지 버전 확인 필요)");
  const msg = String(res.error || "").trim();
  if (!msg) return tx("알 수 없는 오류");
  return msg.length > 140 ? msg.slice(0, 140) + "…" : msg;
}

async function fetchVaultTasks(opts){
  opts = opts || {};
  if (!vaultEnabled()){
    /* 연동을 끈 사람에게는 오류가 아니라 그냥 칸이 없다 */
    vaultErr = null; renderVaultTasks(); return;
  }
  /* bridgeFetch를 직접 불러 실패 이유를 살린다 — vaultRequest는 네트워크 실패를
     null로 돌려줘 "응답 시간 초과"·"연결 실패"·"JSON이 아닌 응답"을 구분할 수 없다. */
  const res = await bridgeFetch({ action:"getTasks" });
  if (!res || !res.ok || !Array.isArray(res.tasks)){
    vaultErr = vaultErrorText(res);
    renderVaultTasks();
    if (!opts.silent) toast(tx("볼트 할 일을 불러오지 못했습니다 — {vaultErr}",{vaultErr:vaultErr}));
    return;
  }
  vaultErr = null;
  vaultTasks = res.tasks; noteVaultHeads(res);
  vaultBase = res.baseModifiedTime || null;   /* 이후 쓰기 단계의 낙관적 잠금용 */
  vaultReapplyPending();                      /* 체크를 막 눌러 아직 못 보낸 것은 화면에 그대로 둔다 */
  if (canonSessions()) renderAll();
  vaultAt = new Date();
  renderCalendar();          /* 달력 마감 점에도 반영 */
  renderHeader();            /* #deadline 할 일을 머리말 D-day에 */
  renderVaultTasks();
  /* 할 일 수·완료율·내일 할 일 수는 볼트 항목도 센다 */
  renderTodos(); renderClosing(); renderWeek(); updateDashboardSummary();
  if (!opts.silent){
    const n = vaultTasks.filter(vtActive).length;
    toast(tx("볼트 할 일 {n}개를 불러왔습니다.",{n:n}));
  }
}

/* 선택 날짜에 걸리는 볼트 항목 */
function vaultOn(d){ return vaultTasks.filter(x=>x.due === d); }

document.getElementById("vaultRefresh").addEventListener("click", ()=>fetchVaultTasks());

/* ══ 목표 카드 ═══════════════════════════════
   볼트 노트의 '지표'·'확률 시계열'·'카드 설정' 표를 브리지 getGoals(형식 2)가 JSON으로
   주고, 대시보드는 읽기만 한다. 이 파일은 공개 저장소에 있으므로 카드에 보이는 문구
   (제목·지표 이름·묶음·기간·표시 지점·설명)는 전부 노트에서 받고 코드에는 두지 않는다.
   값은 기록에서만 바뀌므로 보간하지 않고 계단선으로 그린다.
   goalsData는 S에 넣지 않는다(vaultTasks와 같은 이유: 원본이 둘이 된다).
   브리지가 없는 환경에서는 카드를 숨긴다. */
const GOALS_SCHEMA = 2;
let goalsData = null, goalsAt = null, goalsErr = null;

/* 지표 색은 노트 '지표' 표의 순서로 정한다(칩을 끄고 켜도 색이 바뀌지 않는다). 7번째부터는 회색 */
function goalIndex(key){ return goalsData ? goalsData.metrics.findIndex(m=>m.key===key) : -1; }
function goalColor(key){ const i = goalIndex(key); return (i < 0 || i > 5) ? "var(--g0)" : "var(--g"+(i+1)+")"; }
function goalWeak(m){ return /근거\s*(가장\s*)?약/.test(m.note||""); }
/* 지표 '비고'가 "근거: …"로 시작하면 그 뒤를 요약 타일에 근거 한 줄로 보여 준다.
   값과 근거는 노트에서 함께 고친다(시계열 행이 늘 때 비고도 바꾼다) — 문구는 공개 코드에 두지 않는다 */
function goalBasis(m){ const x = /^\s*근거\s*[:：]\s*(.+)$/.exec(m.note||""); return x ? x[1].trim() : ""; }
/* 묶음이 '숨김'인 지표는 카드(타일·칩·범례·그래프·이정표 띠)에서 뺀다. 노트의 행과 '표로 보기'의 이력은 그대로 —
   묶음을 다시 적으면 돌아온다. 색은 노트 순서로 정하므로(goalColor) 숨겨도 다른 지표 색이 바뀌지 않는다 */
function goalShown(m){ return String(m.group||"").trim() !== "숨김"; }
function goalMetrics(){ return goalsData ? goalsData.metrics.filter(goalShown) : []; }
function goalShort(m){ return m.short || (m.name.length > 8 ? m.name.slice(0,8)+"…" : m.name); }
function goalRange(r){ return r.lo === r.hi ? r.lo+"%" : r.lo+"~"+r.hi+"%"; }
function goalMid(r){ return (r.lo + r.hi) / 2; }
/* 직전 값 대비 — 하한·상한의 중앙값 차이 */
function goalDelta(prev, cur){
  if (!prev) return tx("첫 기록");
  const d = goalMid(cur) - goalMid(prev);
  if (Math.abs(d) < 0.05) return tx("변화 없음");
  const v = Math.abs(d);
  return (d > 0 ? "▲ " : "▼ ") + (Number.isInteger(v) ? v : v.toFixed(1)) + "%p";
}
/* 올해 날짜는 10.24처럼, 다른 해는 연도까지 — 여러 해에 걸친 카드라 해가 바뀌면 헷갈린다 */
function goalDate(d){ return d.slice(0,4) === today().slice(0,4) ? shortDate(d) : d; }
function goalRowOk(r){
  return r && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && Number.isFinite(r.lo) && Number.isFinite(r.hi);
}
/* key → 날짜순 행. 지표 표에 없는 key는 그래프에서 빼고 따로 센다 */
function goalByKey(){
  const by = {}, unknown = {};
  goalsData.metrics.forEach(m=>{ by[m.key] = []; });
  goalsData.series.forEach(r=>{
    if (!goalRowOk(r)) return;
    if (by[r.key]) by[r.key].push(r);
    else unknown[r.key] = (unknown[r.key]||0) + 1;
  });
  Object.keys(by).forEach(k=>by[k].sort((a,b)=>a.date.localeCompare(b.date)));
  return { by, unknown };
}
/* 카드 설정 — 노트에 없으면 기록에서 짐작한다(시작=첫 기록의 달, 목표=시작+4년) */
function goalCfg(){
  const c = (goalsData && goalsData.config) || {};
  const first = goalsData && goalsData.series.filter(goalRowOk).map(r=>r.date).sort()[0];
  const start = c.start || (first || today()).slice(0,7) + "-01";
  const end = c.end || addDays((Number(start.slice(0,4)) + 4) + start.slice(4), -1);
  return { title: c.title || tx("목표"), note: c.note || "", start, end,
    endLabel: c.endLabel || tx("목표 {n}",{n:end.slice(0,7)}),
    marks: Array.isArray(c.marks) ? c.marks.filter(m=>m && /^\d{4}-\d{2}-\d{2}$/.test(m.date)) : [],
    defaults: Array.isArray(c.defaults) ? c.defaults : [] };
}
/* 칩 선택 — 한 번 고르면 이 기기에 기억한다. 고른 적이 없으면 카드 설정의 '기본',
   그것도 없으면 타일에 들어가는(묶음이 있는) 지표 */
function goalSelected(){
  let a = null;
  try{ a = JSON.parse(localStorage.getItem("dd-goals-sel") || "null"); }catch(e){}
  if (Array.isArray(a)) return a;
  const d = goalCfg().defaults;
  if (d.length) return d.slice();
  return goalMetrics().filter(m=>m.group).map(m=>m.key);
}
function goalX(d, L, R, cfg){
  const t0 = new Date(cfg.start+"T00:00:00"), t1 = new Date(cfg.end+"T00:00:00");
  const t = Math.min(t1, Math.max(t0, new Date(d+"T00:00:00")));
  return +(L + (t - t0) / (t1 - t0) * (R - L)).toFixed(1);
}
/* 시작과 끝 사이의 1월 1일 */
function goalYears(cfg){
  const out = [];
  for (let y = Number(cfg.start.slice(0,4)) + 1; y <= Number(cfg.end.slice(0,4)); y++) out.push(String(y));
  return out;
}
function goalWidth(){
  const card = document.getElementById("cardGoals");
  const cs = getComputedStyle(card);
  const w = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  return w > 200 ? Math.round(w) : 640;
}
/* 할 일 줄의 [영향:: …] — 브리지 getTasks는 인라인 필드를 text에 그대로 남긴다 */
function goalImpact(text){
  const m = String(text||"").match(/\[영향::\s*([^\]]*)\]/);
  return { label: String(text||"").replace(/\s*\[영향::[^\]]*\]\s*/, " ").trim(), impact: m ? m[1].trim() : "" };
}
function goalsLinked(){ return vaultEnabled(); }

function goalsErrorText(res){
  if (res && /알 수 없는 요청/.test(res.error||"") && /getGoals/.test(res.error||"")) return bridgeHint();
  if (res && res.ok && res.schema !== GOALS_SCHEMA) return tx("{hint} (응답 형식이 옛 버전)",{hint:bridgeHint()});
  if (res && res.ok && (!Array.isArray(res.series) || !Array.isArray(res.metrics)))
    return tx("웹 앱 응답에 확률 시계열이 없습니다 (브리지 버전 확인 필요)");
  return vaultErrorText(res);
}

async function fetchGoals(opts){
  opts = opts || {};
  if (!goalsLinked()){ renderGoals(); return; }
  const res = await bridgeFetch({ action:"getGoals" });
  if (!res || !res.ok || res.schema !== GOALS_SCHEMA || !Array.isArray(res.series) || !Array.isArray(res.metrics)){
    goalsErr = goalsErrorText(res);
    renderGoals();
    if (!opts.silent) toast(tx("목표 확률을 불러오지 못했습니다 — {goalsErr}",{goalsErr:goalsErr}));
    return;
  }
  goalsErr = null;
  goalsData = { modifiedTime: res.modifiedTime || null, metrics: res.metrics, series: res.series,
    config: res.config || null, warnings: Array.isArray(res.warnings) ? res.warnings : [] };
  goalsAt = new Date();
  renderGoals();
  if (!opts.silent) toast(tx("목표 기록 {n}행을 불러왔습니다.",{n:res.series.length}));
}

function renderGoals(){
  const card = document.getElementById("cardGoals");
  if (!card) return;
  /* 브리지를 쓰지 않는 사람에게는 카드 자체가 없다 */
  card.hidden = !goalsLinked();
  if (card.hidden) return;
  const cfg = goalCfg();
  const statEl = document.getElementById("goalsStatus");
  const tilesEl = document.getElementById("goalTiles");
  const clear = ()=>{ ["goalChips","goalLegend","goalChart","goalTable"].forEach(id=>{ document.getElementById(id).innerHTML = ""; });
    document.getElementById("goalTableWrap").hidden = true; };
  document.getElementById("goalsTitle").textContent = goalsData ? cfg.title : tx("목표");
  document.getElementById("goalNote").textContent = goalsData ? cfg.note : "";
  document.getElementById("goalSync").textContent = goalsAt ? tx("마지막 동기화 {hm}",{hm:hm(goalsAt)}) : "—";
  renderGoalStrip();
  renderGoalDiligence();

  if (goalsErr){
    statEl.textContent = tx("불러오기 실패"); statEl.title = goalsErr;
    tilesEl.innerHTML = "<div class=\"empty\">"+tx("목표 확률을 불러오지 못했습니다.")+"<br>"+tx("이유: {goalsErr}",{goalsErr:esc(goalsErr)})+"</div>";
    clear(); return;
  }
  statEl.title = "";
  if (!goalsData){
    statEl.textContent = tx("불러오는 중…");
    tilesEl.innerHTML = '<div class="empty">…</div>';
    clear(); return;
  }

  const { by, unknown } = goalByKey();
  const rowsN = Object.keys(by).reduce((a,k)=>a+by[k].length, 0);
  const warns = goalsData.warnings.slice();
  Object.keys(unknown).forEach(k=>warns.push({ line:null, reason:tx("'지표' 표에 없는 key라 그래프에서 뺐습니다: {k} ({v}행)",{k:k,v:unknown[k]}) }));
  statEl.textContent = tx("{n}개 지표 · 갱신 {hm}{opt}",{n:goalMetrics().length,hm:hm(goalsAt),opt:(warns.length ? " "+tx("· 경고 {n}",{n:warns.length}) : "")});
  statEl.title = warns.map(w=>(w.line ? tx("줄 {line}:",{line:w.line})+" " : "")+w.reason).join("\n");

  renderGoalTiles(by);
  renderGoalLegend();
  document.getElementById("goalTableWrap").hidden = false;
  renderGoalTable(by, warns);
  if (rowsN < 2){
    document.getElementById("goalChips").innerHTML = "";
    document.getElementById("goalChart").innerHTML = '<div class="empty">'+(rowsN
      ? tx("기록이 하나뿐이라 아직 추이가 없습니다. 값이 바뀌어 행이 늘면 여기에 그려집니다.")
      : tx("확률 시계열 표가 비어 있습니다. 노트의 '확률 시계열' 표를 확인해 주세요."))+'</div>';
    return;
  }
  renderGoalChips();
  renderGoalChart(by, cfg);
}

/* 성실성 타일 — 확률을 움직이는 '전제'(꾸준히 공부할 몸 상태)를 이 기기 기록으로 본다.
   최근 28일과 그 앞 28일을 비교한다. 습관은 오늘을 빼고(아직 안 끝난 날), 수면은 기록된 날만 센다.
   숫자는 확률에 더하지 않는다 — 주간 회고가 확률판을 고칠 때 근거로 쓴다. */
const DIL_DAYS = 28;
function dilHabit(from){            /* from일 전부터 DIL_DAYS일 (오늘=0) */
  let slots = 0, hits = 0;
  for (let i = from; i < from + DIL_DAYS; i++){
    const d = addDays(today(), -i);
    S.habits.forEach(h=>{
      /* 만든 날이 기록에 없어서 첫 체크 날부터 센다 — 새로 넣은 습관이 0%로 깎이지 않게 */
      const born = Object.keys(h.log||{}).sort()[0];
      if (!born || d < born || hbOff(h, d)) return;
      slots++; if (h.log && h.log[d]) hits++;
    });
  }
  return slots ? { pct: Math.round(hits/slots*100), hits, slots } : null;
}
function dilSleep(from){
  const goal = (S.settings.sleepGoal||7)*60;
  let rec = 0, ok = 0;
  for (let i = from; i < from + DIL_DAYS; i++){
    const m = sleepMinutes(addDays(today(), -i));
    if (!m) continue;
    rec++; if (m >= goal) ok++;
  }
  return rec ? { pct: Math.round(ok/rec*100), ok, rec } : null;
}
function dilRow(label, cur, prev, detail){
  if (!cur) return "<div class=\"gt-row\"><span class=\"gt-sub\">"+label+"</span><span class=\"gt-v\">—</span><span class=\"gt-m\">"+tx("최근 {DIL_DAYS}일 기록 없음",{DIL_DAYS:DIL_DAYS})+"</span></div>";
  /* 앞 기간 기록이 7개 미만이면 비교하지 않는다(표본이 너무 작다) */
  const d = (prev && (prev.slots || prev.rec) >= 7) ? cur.pct - prev.pct : null;
  const cls = cur.pct >= 80 ? "ok" : (cur.pct < 60 ? "lo" : "");
  return "<div class=\"gt-row\"><span class=\"gt-sub\">"+label+"</span><span class=\"gt-v\">"+cur.pct+"%"+"</span><span class=\"gt-d\" title=\""+tx("앞 {DIL_DAYS}일 대비",{DIL_DAYS:DIL_DAYS})+"\">"+(d === null ? "" : (d > 0 ? "▲"+d : d < 0 ? "▼"+(-d) : "—")+"%p")+"</span><span class=\"gt-bar\"><i class=\""+cls+"\" data-sw=\""+cur.pct+"\"></i></span><span class=\"gt-m\">"+detail+"</span></div>";
}
function renderGoalDiligence(){
  const el = document.getElementById("goalDiligence");
  if (!el) return;
  const h = dilHabit(1), hp = dilHabit(1 + DIL_DAYS), live = S.habits.filter(x=>!hbArchivedOn(x, today()));
  const hasHabit = live.length > 0 || !!h, hasSleep = Object.keys(S.sleep||{}).length > 0;
  el.hidden = !(hasHabit || hasSleep);
  if (el.hidden) return;
  const s = dilSleep(0), sp = dilSleep(DIL_DAYS);
  let best = 0;
  live.forEach(x=>{ const st = streaks(x); if (st.cur > best) best = st.cur; });
  el.innerHTML = "<div class=\"gt-h\">"+tx("성실성")+" <span class=\"mini\">"+tx("최근 {DIL_DAYS}일 · 확률에 직접 더하지 않는 전제 지표 · 80% 이상 좋음, 60% 미만 주의",{DIL_DAYS:DIL_DAYS})+"</span></div>"+(hasHabit ? dilRow(tx("습관 달성률"), h, hp, h ? tx("{hits}/{slots}칸 · 지금 가장 긴 연속 {best}일",{hits:h.hits,slots:h.slots,best:best}) : "") : "")+(hasSleep ? dilRow(tx("수면 목표 달성"), s, sp, s ? tx("목표 {v}시간 이상 {ok}일 / 기록 {rec}일",{v:(S.settings.sleepGoal||7),ok:s.ok,rec:s.rec}) : "") : "");
  applySizes(el);
}

/* 요약 타일 — 노트 '지표' 표의 묶음마다 한 타일. 묶음이 빈 지표는 타일에 넣지 않는다 */
function renderGoalTiles(by){
  const groups = [];
  goalMetrics().forEach(m=>{
    if (!m.group) return;
    let g = groups.find(x=>x.name===m.group);
    if (!g){ g = { name:m.group, ms:[] }; groups.push(g); }
    g.ms.push(m);
  });
  const row = m=>{
    const rows = by[m.key] || [];
    const cur = rows[rows.length-1], prev = rows[rows.length-2];
    if (!cur) return "<div class=\"gt-row\"><span class=\"gt-sub\">"+esc(goalShort(m))+"</span><span class=\"gt-v\">—</span><span class=\"gt-m\">"+tx("기록 없음")+"</span></div>";
    return "<div class=\"gt-row\"><span class=\"gt-sub\" title=\""+esc(m.name)+"\">"+esc(goalShort(m))+"</span><span class=\"gt-v\">"+goalRange(cur)+"</span><span class=\"gt-d\" title=\""+tx("직전 값 대비, 하한·상한의 중앙값 기준")+"\">"+goalDelta(prev, cur)+"</span><span class=\"gt-m\">"+(goalRest(m) ? esc(goalRest(m))+" · " : "")+(m.expect ? tx("예상 {n} ·",{n:m.expect.slice(0,7)})+" " : "")+tx("기준일 {d}",{d:goalDate(cur.date)})+(cur.milestone ? " · "+esc(cur.milestone) : "")+"</span>"+
      (goalBasis(m) ? "<span class=\"gt-b\">"+tx("근거: {t}",{t:esc(goalBasis(m))})+"</span>" : "")+"</div>";
  };
  document.getElementById("goalTiles").innerHTML = groups.map(g=>{
    /* 묶음에 지표가 여럿이면 어느 지표의 '근거 약함'인지 짧은 이름을 붙인다(묶음 전체가 약한 것처럼 읽히지 않게) */
    const weak = g.ms.filter(goalWeak).map(m=>g.ms.length > 1
      ? goalShort(m)+" "+(String(m.note).match(/근거\s*(가장\s*)?약함?/)||[m.note])[0] : m.note);
    return '<div class="goal-tile"><div class="gt-h">'+esc(g.name)+
      (weak.length ? ' <span class="mini">'+esc(weak.join(" · "))+'</span>' : '')+'</div>'+
      g.ms.map(row).join("")+'</div>';
  }).join("");
}

/* 지표 이름에서 묶음 이름을 뺀 나머지 — 타일 안에서 짧은 이름(예: "A")이 무엇인지 알 수 있게 */
function goalRest(m){
  if (!m.group || m.name.indexOf(m.group) !== 0) return "";
  return m.name.slice(m.group.length).replace(/^[\s—–\-·:|]+/, "").trim();
}
/* 짧은 이름 풀이 — 그래프 라벨·칩은 짧은 이름만 쓰므로, 대시보드만 보고도
   무엇인지 알 수 있게 노트 '지표' 표의 이름과 비고를 그대로 보여 준다 */
function renderGoalLegend(){
  const ms = goalMetrics().filter(m=>goalShort(m) !== m.name);
  document.getElementById("goalLegend").innerHTML = ms.map(m=>
    '<div class="gl-row">'+goalSwatch(m)+'<b>'+esc(goalShort(m))+'</b><span>'+esc(m.name)+
      (m.note ? ' <span class="gl-note">· '+esc(m.note)+'</span>' : '')+'</span></div>').join("");
}

function goalSwatch(m){
  return '<svg width="18" height="10" aria-hidden="true"><line x1="1" y1="5" x2="17" y2="5" stroke="'+goalColor(m.key)+
    '" stroke-width="2.5" stroke-linecap="round"'+(goalWeak(m) ? ' stroke-dasharray="4 3"' : '')+'/></svg>';
}
function renderGoalChips(){
  const sel = goalSelected();
  document.getElementById("goalChips").innerHTML = goalMetrics().map(m=>
    '<button type="button" class="gchip" data-gkey="'+esc(m.key)+'" aria-pressed="'+(sel.indexOf(m.key) > -1)+'" title="'+esc(m.name+(m.note ? " — "+m.note : ""))+'">'+
      goalSwatch(m) + esc(goalShort(m)) + (goalWeak(m) ? " <span class=\"weak\">"+tx("근거 약함")+"</span>" : '') + '</button>').join("");
}

/* 추이 그래프 — 띠(하한~상한) + 중앙값 계단선(step-after). 마지막 값은 오늘까지만 */
function renderGoalChart(by, cfg){
  const el = document.getElementById("goalChart");
  const sel = goalSelected();
  const ms = goalMetrics().filter(m=>sel.indexOf(m.key) > -1 && (by[m.key]||[]).length);
  const W = goalWidth(), H = MOBILE.matches ? 190 : 220;
  const L = 34, R = W - 10, T = 22, B = H - 24, t = today();
  const y = v => +(B - v / 100 * (B - T)).toFixed(1);
  const X = d => goalX(d, L, R, cfg);
  const xe = X(t), years = goalYears(cfg);
  const out = [];
  [0,25,50,75,100].forEach(v=>{
    out.push('<line class="'+(v===0 ? "g-base" : "g-grid")+'" x1="'+L+'" x2="'+R+'" y1="'+y(v)+'" y2="'+y(v)+'"/>');
    if (v % 50 === 0) out.push('<text class="g-ax" x="'+(L-6)+'" y="'+(y(v)+3)+'" text-anchor="end">'+v+'%</text>');
  });
  /* 시작 라벨은 첫 해 눈금과 겹치지 않을 때만 (모바일 폭에서는 붙는다) */
  if (!years.length || X(years[0]+"-01-01") - L > 48)
    out.push('<text class="g-ax" x="'+L+'" y="'+(H-6)+'">'+cfg.start.slice(2,7).replace("-",".")+'</text>');
  years.forEach(yr=>{
    const x = X(yr+"-01-01");
    out.push('<line class="g-base" x1="'+x+'" x2="'+x+'" y1="'+B+'" y2="'+(B+4)+'"/><text class="g-ax" x="'+x+'" y="'+(H-6)+'" text-anchor="middle">'+yr+'</text>');
  });
  out.push('<line class="g-goal" x1="'+R+'" x2="'+R+'" y1="'+(T-8)+'" y2="'+B+'"/><text class="g-axl" x="'+R+'" y="'+(T-12)+'" text-anchor="end">'+esc(cfg.endLabel)+'</text>');
  out.push("<line class=\"g-today\" x1=\""+xe+"\" x2=\""+xe+"\" y1=\""+(T-8)+"\" y2=\""+B+"\"/><text class=\"g-axl\" x=\""+xe+"\" y=\""+(T-12)+"\" text-anchor=\""+(xe > R-140 ? "end" : "start")+"\">"+tx("오늘")+"</text>");
  /* 달성 예상 시점 — 그래프에 켠 지표만, 기간 안에 있을 때만. 라벨은 선을 따라 세로로 써서 서로 덜 겹친다 */
  ms.forEach(m=>{
    if (!m.expect || m.expect < cfg.start || m.expect > cfg.end) return;
    const x = X(m.expect), c = goalColor(m.key);
    out.push("<line class=\"g-exp\" x1=\""+x+"\" x2=\""+x+"\" y1=\""+T+"\" y2=\""+B+"\" stroke=\""+c+"\"><title>"+tx("{goalShort} 달성 예상 {n}",{goalShort:esc(goalShort(m)),n:m.expect.slice(0,7)})+"</title></line><text class=\"g-expl\" fill=\""+c+"\" transform=\""+"translate("+(x-3)+","+(B-4)+") rotate(-90)"+"\">"+esc(goalShort(m))+" "+(m.expect.slice(2,7).replace("-","."))+"</text>");
  });

  const bands = [], lines = [], dots = [], hits = [], labs = [];
  ms.forEach(m=>{
    const rows = by[m.key].filter(r=>r.date <= t);
    if (!rows.length) return;
    const c = goalColor(m.key), weak = goalWeak(m), n = rows.length;
    const xs = rows.map(r=>X(r.date)), nx = i => i + 1 < n ? xs[i+1] : xe;
    let d = "M"+xs[0]+","+y(goalMid(rows[0]));
    const up = [], lo = [];
    rows.forEach((r,i)=>{
      d += " H"+nx(i) + (i + 1 < n ? " V"+y(goalMid(rows[i+1])) : "");
      up.push(xs[i]+","+y(r.hi), nx(i)+","+y(r.hi));
      lo.push(xs[i]+","+y(r.lo), nx(i)+","+y(r.lo));
    });
    bands.push('<polygon points="'+up.concat(lo.reverse()).join(" ")+'" fill="'+c+'" fill-opacity="'+(weak ? .08 : .16)+'"/>');
    lines.push('<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linejoin="round"'+(weak ? ' stroke-dasharray="5 4"' : '')+'/>');
    rows.forEach((r,i)=>{
      const cx = xs[i], cy = y(goalMid(r)), prev = rows[i-1];
      const tip = r.date+" · "+goalShort(m)+"\n"+(prev ? goalRange(prev) : "—")+" → "+goalRange(r)+(r.milestone ? "\n"+r.milestone : "");
      dots.push('<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="'+c+'" stroke="var(--card)" stroke-width="2"/>');
      hits.push('<circle class="g-hit" cx="'+cx+'" cy="'+cy+'" r="11" tabindex="0" role="img" aria-label="'+esc(tip.replace(/\n/g," · "))+'" data-gtip="'+esc(tip)+'"/>');
    });
    labs.push({ y:y(goalMid(rows[n-1])), text:goalShort(m) });
  });
  /* 선 끝 라벨 — 겹치지 않게 13px 간격으로 민다 */
  labs.sort((a,b)=>a.y-b.y);
  labs.forEach((l,i)=>{ if (i && l.y - labs[i-1].y < 13) l.y = labs[i-1].y + 13; });
  const right = xe > R - 90;
  const labTxt = labs.map(l=>'<text class="g-lab" x="'+(right ? xe-8 : xe+8)+'" y="'+(Math.min(B, l.y)+4)+'" text-anchor="'+(right ? "end" : "start")+'">'+esc(l.text)+'</text>');

  const span = tx("{n}부터 {n2}까지",{n:cfg.start.slice(0,7),n2:cfg.end.slice(0,7)});
  const names = ms.map(m=>goalShort(m)+" "+goalRange(by[m.key][by[m.key].length-1])).join(", ");
  el.innerHTML = ms.length
    ? "<svg viewBox=\""+"0 0 "+W+" "+H+"\" width=\""+W+"\" height=\""+H+"\" role=\"group\" aria-label=\""+tx("{title} 확률 추이, {span}. 표시: {names}",{title:esc(cfg.title),span:span,names:esc(names)})+"\"><title>"+tx("{title} 확률 추이 ({span}) — {names}",{title:esc(cfg.title),span:span,names:esc(names)})+"</title>"+(bands.join(""))+(out.join(""))+(lines.join(""))+(dots.join(""))+(labTxt.join(""))+(hits.join(""))+"</svg>"
    : "<div class=\"empty\">"+tx("위 칩에서 그래프에 표시할 지표를 골라 주세요.")+"</div>";
}

function renderGoalTable(by, warns){
  const rows = [];
  goalsData.metrics.forEach(m=>(by[m.key]||[]).forEach((r,i,a)=>rows.push({ r, m, prev:a[i-1] })));
  rows.sort((a,b)=>a.r.date.localeCompare(b.r.date));
  document.getElementById("goalTable").innerHTML =
    "<div class=\"gtbl-wrap\"><table class=\"gtbl\"><thead><tr><th>"+tx("날짜")+"</th><th>"+tx("지표")+"</th><th>"+tx("범위")+"</th><th>"+tx("직전")+"</th><th>"+tx("이정표")+"</th></tr></thead><tbody>"+(rows.map(x=>'<tr><td class="n">'+x.r.date+'</td><td>'+esc(x.m.name)+'</td><td class="n">'+goalRange(x.r)+'</td><td class="n">'+
      (x.prev ? goalRange(x.prev) : "—")+'</td><td class="w">'+esc(x.r.milestone||"")+'</td></tr>').join(""))+"</tbody></table></div>"+(warns.length ? '<ul class="gwarn">'+warns.map(w=>'<li>'+(w.line ? tx("줄 {line}:",{line:w.line})+" " : "")+esc(w.reason)+'</li>').join("")+'</ul>' : "");
}

/* 이정표 띠 — 끝낸 것(시계열의 milestone)은 채운 점(선 위), 열린 #이정표(Tasks.md)는
   빈 점(선 아래). 가까운 점은 줄을 바꿔 쌓는다(높이는 의미 없음 — 범례에 적어 둠).
   카드 설정의 '표시'는 마름모로 찍는다. */
let goalStripItems = [];
function renderGoalStrip(){
  const el = document.getElementById("goalStrip");
  if (!el || !goalsLinked()) return;
  const cfg = goalCfg();
  const W = goalWidth(), L = 34, R = W - 10, t = today();
  const X = d => goalX(d, L, R, cfg);
  const items = [];
  if (goalsData && !goalsErr){
    const { by } = goalByKey(), groups = {};
    goalMetrics().forEach(m=>(by[m.key]||[]).forEach((r,i,a)=>{
      if (!r.milestone || r.date > t) return;
      const k = r.date+"|"+r.milestone;
      (groups[k] = groups[k] || { done:true, date:r.date, label:r.milestone, lines:[] })
        .lines.push(goalShort(m)+" "+(a[i-1] ? goalRange(a[i-1]) : "—")+" → "+goalRange(r));
    }));
    Object.keys(groups).forEach(k=>items.push(groups[k]));
  }
  let undated = 0;
  vaultTasks.filter(x=>x.status==="todo" && (x.tags||[]).indexOf("#이정표") > -1).forEach(x=>{
    const d = x.due || x.start;
    if (!d){ undated++; return; }
    const f = goalImpact(x.text);
    items.push({ done:false, date:d, label:f.label, impact:f.impact, due:x.due, start:x.start });
  });
  items.forEach(it=>{ it.x = X(it.date); });
  items.sort((a,b)=>a.x - b.x || a.date.localeCompare(b.date));
  const lanes = { true:[], false:[] };
  items.forEach(it=>{
    const ls = lanes[it.done];
    let k = ls.findIndex(lx=>it.x - lx >= 12);
    if (k < 0){ k = Math.min(ls.length, 3); }
    ls[k] = it.x; it.lane = k;
  });
  const nd = Math.max(1, lanes.true.length), no = Math.max(1, lanes.false.length);
  const base = 22 + nd * 12, H = base + 10 + no * 12 + 16;
  const o = [];
  o.push('<line class="g-base" x1="'+L+'" x2="'+R+'" y1="'+base+'" y2="'+base+'" stroke-width="2"/>');
  goalYears(cfg).forEach(yr=>{
    const x = X(yr+"-01-01");
    o.push('<line class="g-base" x1="'+x+'" x2="'+x+'" y1="'+(base-3)+'" y2="'+(base+3)+'"/><text class="g-ax" x="'+x+'" y="'+(H-4)+'" text-anchor="middle">'+yr+'</text>');
  });
  const xt = X(t);
  o.push("<line class=\"g-today\" x1=\""+xt+"\" x2=\""+xt+"\" y1=\"12\" y2=\""+(H-14)+"\"/><text class=\"g-axl\" x=\""+xt+"\" y=\"9\" text-anchor=\""+(xt > R-140 ? "end" : "start")+"\">"+tx("오늘")+"</text>");
  /* 표시 지점 — 라벨은 '오늘'·다른 표시와 겹치지 않을 때만(범례에 이름이 있다) */
  let lastLab = -1e9;
  const marks = cfg.marks.filter(mk=>mk.date >= cfg.start && mk.date <= cfg.end);
  marks.forEach(mk=>{
    const xb = X(mk.date);
    o.push('<path class="gs-branch" d="M'+xb+' '+(base-6)+' '+(xb+6)+' '+base+' '+xb+' '+(base+6)+' '+(xb-6)+' '+base+'Z"/>');
    if (mk.label && Math.abs(xt - xb) > 56 && xb - lastLab > 80 && R - xb > 60){
      o.push('<text class="g-axl" x="'+xb+'" y="9" text-anchor="middle">'+esc(mk.label.replace(/\s*\(.*\)\s*$/, ""))+'</text>');
      lastLab = xb;
    }
  });
  o.push('<rect class="gs-end" x="'+(R-1.5)+'" y="'+(base-8)+'" width="3" height="16" rx="1"/><text class="g-axl" x="'+R+'" y="9" text-anchor="end">'+cfg.end.slice(0,7)+'</text>');
  const ml = document.getElementById("goalMarkLegend");
  ml.hidden = !marks.length;
  document.getElementById("goalMarkNames").textContent = marks.map(mk=>mk.label || mk.date).join(" · ");
  const hits = [];
  goalStripItems = items;
  items.forEach((it,i)=>{
    const cy = it.done ? base - 10 - it.lane * 12 : base + 10 + it.lane * 12;
    o.push('<circle class="'+(it.done ? "gs-done" : "gs-open")+'" cx="'+it.x+'" cy="'+cy+'" r="'+(it.done ? 5 : 4.5)+'"/>');
    const tip = it.done
      ? tx("{date} · 끝낸 이정표\n{label}\n{join}",{date:it.date,label:it.label,join:it.lines.join("\n")})
      : tx("{opt} · 열린 이정표\n{label}{opt2}",{opt:(it.due ? "📅 "+it.due : "🛫 "+it.start),label:it.label,opt2:(it.impact ? "\n"+tx("영향: {impact}",{impact:it.impact}) : "")});
    hits.push('<circle class="g-hit" cx="'+it.x+'" cy="'+cy+'" r="10" tabindex="0" role="button" data-gidx="'+i+'" aria-label="'+esc(tip.replace(/\n/g," · "))+'" data-gtip="'+esc(tip)+'"/>');
  });
  const doneN = items.filter(x=>x.done).length, openN = items.length - doneN;
  el.innerHTML = "<svg viewBox=\""+"0 0 "+W+" "+H+"\" width=\""+W+"\" height=\""+H+"\" role=\"group\" aria-label=\""+tx("이정표 띠, {n}부터 {n2}까지. 끝낸 이정표 {doneN}개, 열린 이정표 {openN}개",{n:cfg.start.slice(0,7),n2:cfg.end.slice(0,7),doneN:doneN,openN:openN})+"\"><title>"+tx("이정표 띠 — 끝낸 {doneN} · 열린 {openN}",{doneN:doneN,openN:openN})+"</title>"+(o.join(""))+(hits.join(""))+"</svg>";
  const det = document.getElementById("goalDetail");
  if (!det.dataset.pinned){
    const hint = tx("{opt}점을 누르면 내용이 여기에 표시됩니다.{opt2}",{opt:(vaultErr ? tx("열린 이정표를 불러오지 못했습니다(Tasks.md) ·")+" " : ""),opt2:(undated ? " "+tx("날짜 없는 열린 이정표 {undated}개는 띠에 없습니다.",{undated:undated}) : "")});
    if (det.textContent !== hint) det.textContent = hint;
  }
}
function goalShowDetail(i){
  const it = goalStripItems[i], det = document.getElementById("goalDetail");
  if (!it) return;
  det.dataset.pinned = "1";
  det.innerHTML = it.done
    ? "<b>"+esc(it.label)+"</b> <span class=\"mini\">"+tx("{date} · 끝냄",{date:it.date})+"</span><br>"+(it.lines.map(esc).join(" · "))
    : "<b>"+esc(it.label)+"</b> <span class=\"mini\">"+(it.due ? "📅 "+it.due : "🛫 "+it.start)+"</span><br>"+tx("영향: {v}",{v:esc(it.impact || tx("(영향 문구 없음)"))});
}

/* 그래프·띠 공용 툴팁 (#tip 재사용). 터치는 탭하면 보이고 다른 곳을 누르면 닫힌다 */
(function(){
  const tipEl = document.getElementById("tip");
  const hide = ()=>{ tipEl.style.opacity = "0"; };
  function show(el, ev){
    tipEl.textContent = el.getAttribute("data-gtip");
    tipEl.style.opacity = "1";
    const r = el.getBoundingClientRect();
    const px = ev && ev.clientX != null ? ev.clientX : r.left + r.width / 2;
    const py = ev && ev.clientY != null ? ev.clientY : r.top;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let left = px + 12; if (left + w > window.innerWidth - 8) left = Math.max(8, px - w - 12);
    let top = py - h - 10; if (top < 8) top = py + 16;
    tipEl.style.left = left + "px"; tipEl.style.top = top + "px";
  }
  ["goalChart","goalStrip"].forEach(id=>{
    const box = document.getElementById(id);
    box.addEventListener("mouseover", e=>{ const h = e.target.closest("[data-gtip]"); if (h) show(h, e); });
    box.addEventListener("mousemove", e=>{ const h = e.target.closest("[data-gtip]"); if (h) show(h, e); });
    box.addEventListener("mouseout", e=>{ if (e.target.closest("[data-gtip]")) hide(); });
    box.addEventListener("focusin", e=>{ const h = e.target.closest("[data-gtip]"); if (h) show(h); });
    box.addEventListener("focusout", hide);
    box.addEventListener("click", e=>{
      const h = e.target.closest("[data-gtip]"); if (!h) return;
      show(h, e);
      if (h.hasAttribute("data-gidx")) goalShowDetail(+h.getAttribute("data-gidx"));
    });
    box.addEventListener("keydown", e=>{
      const h = e.target.closest("[data-gidx]");
      if (h && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); goalShowDetail(+h.getAttribute("data-gidx")); }
    });
  });
  document.addEventListener("touchstart", e=>{ if (!e.target.closest("[data-gtip]")) hide(); }, { passive:true });
  window.addEventListener("scroll", hide, { passive:true });
})();

document.getElementById("goalChips").addEventListener("click", e=>{
  const b = e.target.closest("[data-gkey]"); if (!b) return;
  const sel = goalSelected(), k = b.dataset.gkey, i = sel.indexOf(k);
  if (i > -1) sel.splice(i, 1); else sel.push(k);
  try{ localStorage.setItem("dd-goals-sel", JSON.stringify(sel)); }catch(err){}
  renderGoals();
});
document.getElementById("goalsRefresh").addEventListener("click", ()=>fetchGoals());
/* 폭이 바뀌면(회전·탭 전환으로 처음 보일 때 포함) 다시 그린다 — 글자가 늘어나지 않게
   viewBox를 실제 폭으로 맞추기 때문 */
if (typeof ResizeObserver !== "undefined"){
  let lastW = 0;
  new ResizeObserver(()=>{
    const w = goalWidth(); if (Math.abs(w - lastW) < 4) return;
    lastW = w; try{ renderGoals(); }catch(err){ console.error("목표 카드 렌더 오류", err); }
  }).observe(document.getElementById("cardGoals"));
}

/* ── 볼트 항목 체크 ──────────────────────────────────────
   브리지 applyTasks가 Tasks.md의 해당 줄만 갈아끼운다.
   baseModifiedTime 낙관적 잠금으로, 그 사이 폰·옵시디언에서 고친 것을 덮어쓰지 않는다.
   ──────────────────────────────────────────────────── */
let vaultBusy = false;
/* id별 검증 타이머 — 여러 항목을 연달아 토글해도 항목마다 검증이 따로 돈다 */
const vaultVerifyTimers = new Map();

/* 브리지 v19의 getTasks 항목에 result·reason 키가 있다 */
function vaultResultsSupported(){ return vaultTasks.length > 0 && ("result" in vaultTasks[0]); }
function vtWantsResult(x){
  return (x.tags||[]).indexOf("#이정표") > -1 || /결과|발표|합격|점수|성적/.test(x.text || "");
}
/* 체크는 누르는 즉시 화면에 반영하고(낙관적 갱신), 브리지 응답은 뒤에서 확인한다.
   Apps Script는 호출마다 1~3초 이상 걸려서 응답을 기다렸다 그리면 체크가 한참 뒤에 보였다.
   - 연달아 눌러도 요청은 하나씩 차례로 보낸다(baseModifiedTime 잠금이 어긋나지 않게).
   - 실패·충돌이면 서버 쪽 상태로 되돌리고 알린다. 쓰기는 다시 보내지 않는다 —
     네트워크 실패는 쓰였는지 알 수 없어서, 다시 읽어 맞춘다. */
/* 체크·취소·등록 모두 같은 줄에 선다. 줄의 항목: { type:"toggle"|"cancel"|"add", … } */
const vaultQueue = [];            /* 아직 보내지 않은 쓰기 */
let vaultInflight = null;         /* 지금 응답을 기다리는 쓰기 */
let vaultRunning = false;
let vaultPid = 0;

/* 항목 식별: id가 있으면 id, 없으면 줄 번호+본문(체크는 줄 번호를 바꾸지 않는다) */
function vaultTaskKey(task){ return { id: task.id || null, line: task.line, text: task.text, section: task.section || "", subsection: task.subsection || "" }; }
function vaultFindByKey(k){
  if (k.id) return vaultTasks.find(x => x.id === k.id) || null;
  const real = vaultTasks.filter(x => !x.pending);
  const hit = real.find(x => x.line === k.line && x.text === k.text);
  if (hit) return hit;
  /* 줄이 밀렸을 수 있다(그 사이 등록·수정) — 본문과 위치가 하나만 맞으면 그것 */
  const same = real.filter(x => x.text === k.text && (x.section||"") === k.section && (x.subsection||"") === k.subsection);
  return same.length === 1 ? same[0] : null;
}
function vaultSetLocal(task, want, result){
  task.status = want ? "done" : "todo";
  task.statusChar = want ? "x" : " ";
  task.doneOn = want ? ymd(new Date()) : null;
  if (want && typeof result === "string") task.result = result.trim() || null;
}
function vaultSetCancelled(task, note){
  task.status = "cancelled"; task.statusChar = "-";
  task.cancelledOn = ymd(new Date());
  const n = String(note || "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
  task.reason = n || null;
}
/* 아직 저장 전인 새 할 일을 목록에 임시로 끼워 보여 준다. 응답이 오면 서버 목록이 이를 대신한다 */
function vaultPlaceholder(op, pid){
  return { pending:true, _pid:pid, line:-1000 - pid, raw:"", id:null,
    section: op.section, subsection: op.subsection || "", statusChar:" ", status:"todo",
    due: op.due || null, scheduled:null, start:null, doneOn:null, cancelledOn:null, recurrence:null,
    priority: op.priority || null, tags: op.deadline ? ["#deadline"] : [], text: op.text, result:null, reason:null };
}
function vaultApplyLocal(it){
  if (it.type === "add"){
    if (!vaultTasks.some(x => x._pid === it.pid)) vaultTasks.push(it.placeholder);
    return;
  }
  const t = vaultFindByKey(it.key); if (!t) return;
  if (it.type === "cancel") vaultSetCancelled(t, it.note); else vaultSetLocal(t, it.want, it.result);
}
/* 서버 상태를 받은 뒤, 아직 끝나지 않은 쓰기를 다시 얹어 화면이 되돌아가 보이지 않게 한다 */
function vaultReapplyPending(){
  if (vaultInflight) vaultApplyLocal(vaultInflight);
  vaultQueue.forEach(vaultApplyLocal);
}
/* 쓰기 응답을 vaultTasks에 합친다. 전체 목록(tasks)이 오면 통째로 바꾸고,
   가벼운 응답(slim: 바뀐 줄 changed만)이면 줄 번호가 같은 항목만 바꾼다 */
function vaultAbsorb(res){
  if (Array.isArray(res.tasks)){ vaultTasks = res.tasks; noteVaultHeads(res); }
  else if (res.slim && Array.isArray(res.changed)){
    res.changed.forEach(c=>{
      const i = vaultTasks.findIndex(x => !x.pending && x.line === c.line);
      if (i > -1) vaultTasks[i] = c; else vaultTasks.push(c);
    });
  }
  if (res.baseModifiedTime) vaultBase = res.baseModifiedTime;
  vaultAt = new Date(); vaultErr = null;
}
function vaultRepaint(heavy){
  vaultReapplyPending();
  if (heavy) renderAll(); else { renderCalendar(); renderVaultTasks(); }
}
function vaultEnqueue(it){
  vaultApplyLocal(it);
  vaultQueue.push(it);
  vaultBusy = true;
  it.heavy ? renderAll() : (renderCalendar(), renderVaultTasks());
  vaultRun();
}

async function vaultToggle(li){
  const id = li.dataset.vid || null;
  const line = Number(li.dataset.vline);
  const task = vaultTasks.find(x => (id && x.id === id) || (!id && x.line === line));
  if (!task) { fetchVaultTasks(); return; }
  if (task.pending){ toast(tx("이전 요청을 처리 중입니다.")); return; }

  const want = (task.status !== "done");

  /* 결과가 남아야 하는 항목(#이정표·'결과' 등)은 체크할 때 결과 한 줄을 묻는다([결과:: …], 브리지 v19).
     옛 브리지는 result를 모르고 버리므로 묻지 않는다 */
  let result;
  if (want && vaultResultsSupported() && vtWantsResult(task)){
    const r = await promptDialog(tx("'{text}'\n\n결과를 한 줄로 남겨 두세요(비워도 됩니다). 점수·분포 같은 자세한 값은 해당 노트에 적습니다.",{text:task.text}),
      { title:tx("결과 기록"), placeholder:tx("예: 서류 탈락 / 55/80 / 합격"), okLabel:tx("완료로 표시"), value: task.result || "" });
    if (r === null) return;
    result = r;
  }

  /* 대화상자가 떠 있는 동안 목록이 새로 읽혔을 수 있어 다시 찾는다 */
  const cur = vaultFindByKey(vaultTaskKey(task)) || task;
  vaultEnqueue({ type:"toggle", key: vaultTaskKey(cur), want, result });
  toast(want ? tx("'{text}' 완료로 표시했습니다.",{text:cur.text}) : tx("'{text}' 완료를 해제했습니다.",{text:cur.text}));
}

async function vaultRun(){
  if (vaultRunning) return;
  vaultRunning = true;
  try{
    while (vaultQueue.length){
      const it = vaultQueue.shift();
      vaultInflight = it;
      try{ await vaultSend(it); }
      catch(err){ console.error("볼트 쓰기 오류", err); vaultInflight = null; fetchVaultTasks({silent:true}); }
      vaultInflight = null;
    }
  } finally { vaultRunning = false; vaultBusy = false; }
}

async function vaultSend(it){
  let op;
  if (it.type === "add") op = it.op;
  else {
    const t = vaultFindByKey(it.key);
    if (!t){
      /* 그 사이 목록이 바뀌어 항목을 못 찾음 — 최신으로 맞추고 알린다 */
      vaultInflight = null;
      toast(tx("그 사이 Tasks.md가 바뀌어 최신 내용을 다시 불러왔습니다. 다시 눌러 주세요."));
      await fetchVaultTasks({silent:true});
      return;
    }
    op = it.type === "cancel"
      ? { type:"cancel", id: t.id, line: t.line, raw: t.raw, note: it.note }
      : { type:"toggle", id: t.id, line: t.line, raw: t.raw, done: it.want };
    if (it.type === "toggle" && typeof it.result === "string") op.result = it.result;
  }
  /* slim: 체크·취소는 바뀐 줄만 돌려받는다(브리지가 모르면 전체 목록이 온다). 등록은 줄이 밀려 전체 목록 */
  const payload = { action:"applyTasks", baseModifiedTime: vaultBase, ops: [op] };
  if (it.type !== "add") payload.slim = true;
  const res = await vaultRequest(payload);
  vaultInflight = null;

  /* 등록이 실패했을 때: 임시 항목을 치우고, 입력창이 비어 있으면 쓴 글을 돌려 놓는다 */
  const dropPlaceholder = ()=>{
    if (it.type !== "add") return;
    vaultTasks = vaultTasks.filter(x => x._pid !== it.pid);
    const input = document.getElementById("todoText");
    if (input && !input.value && !editingVault) input.value = it.op.text;
  };

  if (!res){
    dropPlaceholder();
    toast(it.type === "toggle" ? tx("볼트에 반영하지 못했습니다. 연결을 확인해 주세요.")
      : tx("Tasks.md에 반영됐는지 확인하지 못했습니다. 목록을 다시 불러옵니다."));
    await fetchVaultTasks({silent:true});      /* 쓰였는지 알 수 없다 — 다시 읽어 실제 상태로 맞춘다 */
    vaultRepaint(it.heavy);
    return;
  }
  if (res.conflict){
    dropPlaceholder();
    vaultTasks = res.tasks || vaultTasks; noteVaultHeads(res);
    vaultBase = res.baseModifiedTime || vaultBase;
    vaultAt = new Date();
    vaultRepaint(it.heavy);
    toast(tx("그 사이 Tasks.md가 바뀌어 최신 내용을 다시 불러왔습니다. 다시 눌러 주세요."));
    return;
  }
  if (!res.ok){
    dropPlaceholder();
    if (/알 수 없는 작업/.test(res.error||"") && it.hint) toast(it.hint());
    else toast(it.type === "toggle" ? tx("볼트 반영 실패: {v}",{v:(res.error || tx("알 수 없음"))}) : it.fail(res.error || tx("알 수 없음")));
    await fetchVaultTasks({silent:true});
    vaultRepaint(it.heavy);
    return;
  }

  vaultAbsorb(res);
  vaultRepaint(it.heavy);

  /* 쓰기가 ok를 받고도 되돌려질 수 있다 — Tasks.md는 옵시디언
     Google Drive Sync 플러그인이 올리는 사본이고, 플러그인은 로컬 변경을 우선해
     옵시디언에서 고친 내용이 올라오면 이쪽 변경을 덮어쓴다.
     잠시 뒤 다시 읽어 실제로 남았는지 확인한다(체크만). */
  if (it.type === "toggle"){
    const sent = res.changed ? res.changed.find(c => c.line === op.line) : null;
    scheduleVaultVerify(op.id || (sent && sent.id) || null, it.want);
  }
}

function scheduleVaultVerify(id, want){
  if (!id) return;
  const prev = vaultVerifyTimers.get(id);
  if (prev) clearTimeout(prev);
  const timer = setTimeout(async ()=>{
    vaultVerifyTimers.delete(id);
    const res = await vaultRequest({ action:"getTasks" });
    if (!res || !res.ok || !Array.isArray(res.tasks)) return;
    vaultTasks = res.tasks; vaultBase = res.baseModifiedTime; vaultAt = new Date(); noteVaultHeads(res);
    renderCalendar(); renderVaultTasks();
    const t = res.tasks.find(x=>x.id===id);
    if (t && (t.status === "done") !== want){
      toast(tx("볼트 변경이 되돌려졌습니다 — 옵시디언에서 Tasks.md를 고친 내용이 먼저 올라간 것 같습니다. 다시 눌러 주세요."));
    }
  }, 30000);
  vaultVerifyTimers.set(id, timer);
}

document.getElementById("vaultList").addEventListener("click", e=>{
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  if (btn.dataset.act === "vtoggle") vaultToggle(btn.closest("li"));
  else if (btn.dataset.act === "vedit") startVaultEdit(btn.closest("li"));
  else if (btn.dataset.act === "vcancel") vaultCancel(btn.closest("li"));
});

/* ── 볼트 항목 취소 ──────────────────────────────────────
   하지 않기로 한 할 일을 '- [-] … [이유:: …] ❌ 오늘'로 바꾼다(브리지 applyTasks의 cancel · 이유 필드).
   이유는 비워도 된다. 되돌리기는 옵시디언에서 한다 — 브리지는 취소를 풀지 못한다 */
async function vaultCancel(li, opts){
  opts = opts || {};
  if (todoBusy){ toast(tx("이전 요청을 처리 중입니다.")); return false; }
  const id = (li && li.dataset.vid) || opts.id || null;
  const line = li ? Number(li.dataset.vline) : opts.line;
  const task = vaultTasks.find(x => (id && x.id === id) || (!id && x.line === line));
  if (!task){ fetchVaultTasks(); return false; }
  if (task.pending){ toast(tx("이전 요청을 처리 중입니다.")); return false; }
  if (task.status !== "todo"){ toast(tx("열린 할 일만 취소할 수 있습니다.")); return false; }
  const why = await promptDialog(tx("'{text}'\n\n이 할 일을 취소할까요? Tasks.md에 [-] … ❌ 오늘로 남습니다(지워지지 않음). 이유를 한 줄로 남겨 두세요(비워도 됩니다). 되돌리려면 옵시디언에서 고칩니다.",{text:task.text}),
    { title:tx("할 일 취소"), placeholder:tx("예: 범위가 바뀌어 필요 없음"), okLabel:tx("취소로 표시") });
  if (why === null) return false;
  const cur = vaultFindByKey(vaultTaskKey(task)) || task;
  if (cur.status !== "todo"){ toast(tx("열린 할 일만 취소할 수 있습니다.")); return false; }
  /* 누르는 즉시 취소로 보이고, 저장은 뒤에서 한다. 실패하면 되돌리고 알린다 */
  vaultEnqueue({ type:"cancel", heavy:true, key: vaultTaskKey(cur), note: why,
    fail: v=>tx("취소하지 못했습니다: {v}",{v:v}),
    hint: ()=>tx("{hint} — 취소를 쓰려면 필요합니다.",{hint:bridgeHint()}) });
  toast(tx("'{text}' 취소로 표시했습니다 — 옵시디언에서 Pull하면 보입니다.",{text:task.text}));
  return true;
}
document.getElementById("vaultDoneList").addEventListener("click", e=>{
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  if (btn.dataset.act === "vtoggle") vaultToggle(btn.closest("li"));
  else if (btn.dataset.act === "vdelete") vaultDelete(btn.closest("li"));
});

/* ── 볼트 항목 수정 ──────────────────────────────────────
   위쪽 입력 폼을 그대로 편집 폼으로 쓴다.
   브리지 applyTasks의 edit가 그 줄만 다시 쓴다. 섹션과 우선순위는
   사용자가 실제로 바꿨을 때만 보낸다 — 화면에 없는 값(### 하위 구분,
   중간 우선순위 🔼)을 건드리지 않기 위함. */
let editingVault = null;
function resetTodoForm(){
  editingVault = null;
  document.getElementById("todoText").value = "";
  document.getElementById("todoTag").value = vaultDefSec();
  document.getElementById("todoSecNew").value = "";
  todoSecNewSync();
  document.getElementById("todoSub").value = "";
  document.getElementById("todoSubNew").value = "";
  document.getElementById("todoDue").value = "";
  document.getElementById("todoPri").value = "normal";
  document.getElementById("todoDeadline").checked = false;
  const tEl = document.getElementById("todoTime");
  tEl.value = ""; tEl.disabled = false;
  document.getElementById("todoAdd").textContent = tx("추가");
  document.getElementById("todoCancelEdit").hidden = true;
  document.getElementById("todoCancelTask").hidden = true;
  document.getElementById("todoDeleteTask").hidden = true;
  renderVaultTasks();
}
function startVaultEdit(li){
  if (todoBusy || vaultBusy){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  const id = li.dataset.vid || null, line = Number(li.dataset.vline);
  const task = vaultTasks.find(x => (id && x.id === id) || (!id && x.line === line));
  if (!task){ fetchVaultTasks(); return; }
  if (task.pending){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  const pri = task.priority === "high" ? "high" : task.priority === "low" ? "low" : "normal";
  editingVault = { id: task.id || null, line: task.line, raw: task.raw,
    section: task.section || "", subsection: task.subsection || "", pri };
  document.getElementById("todoText").value = task.text;
  document.getElementById("todoTag").value = task.section || vaultDefSec();
  document.getElementById("todoSub").value = "";
  renderTodoSubs();
  document.getElementById("todoSub").value = task.subsection || "";
  renderTodoSubs();
  document.getElementById("todoDue").value = task.due || "";
  document.getElementById("todoPri").value = pri;
  document.getElementById("todoDeadline").checked = (task.tags || []).indexOf("#deadline") > -1;
  const tEl = document.getElementById("todoTime");
  tEl.value = ""; tEl.disabled = true;            /* 시간은 캘린더 일정의 것 */
  todoComposeOpen();
  document.getElementById("todoAdd").textContent = tx("저장");
  document.getElementById("todoCancelEdit").hidden = false;
  document.getElementById("todoCancelTask").hidden = false;
  document.getElementById("todoDeleteTask").hidden = !vaultCanOp("delete");
  renderVaultTasks();
  const input = document.getElementById("todoText");
  input.scrollIntoView({ block:"center", behavior:"smooth" });
  input.focus();
}
async function saveVaultEdit(){
  const ev = editingVault; if (!ev) return;
  const text = document.getElementById("todoText").value.trim();
  if (!text){ toast(tx("내용을 입력하세요.")); return; }
  if (todoBusy){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  const op = { type:"edit", id: ev.id, line: ev.line, raw: ev.raw, text,
    due: document.getElementById("todoDue").value || null,
    deadline: document.getElementById("todoDeadline").checked };
  /* 섹션·과목은 바뀌었을 때만 보낸다 — 안 바뀌었는데 보내면 줄이 블록 끝으로 옮겨진다 */
  const sec = document.getElementById("todoTag").value === SEC_NEW ? todoSecValue() : (document.getElementById("todoTag").value || ev.section);
  if (sec === null){ toast(tx("새 섹션 이름을 입력하세요.")); document.getElementById("todoSecNew").focus(); return; }
  const sub = todoSubValue();
  if (sub === null){ toast(tx("새 {subLabel} 이름을 입력하세요.",{subLabel:subLabel(sec)})); document.getElementById("todoSubNew").focus(); return; }
  if (sec !== ev.section || sub !== ev.subsection){
    if (!vaultHasHeads() && (sub || ev.subsection)){
      toast(tx("{hint} — 과목·주제를 옮기려면 필요합니다.",{hint:bridgeHint()})); return;
    }
    op.section = sec;
    if (vaultHasHeads()) op.subsection = sub;
    if (vaultCanOp("addSection") && vaultSecMissing(sec)) op.newSection = true;
  }
  const pri = document.getElementById("todoPri").value;
  if (pri !== ev.pri) op.priority = vaultPriority(pri);

  const btn = document.getElementById("todoAdd");
  todoBusy = true; btn.disabled = true;
  const res = await vaultApply([op]);
  todoBusy = false; btn.disabled = false;
  if (res && res.ok){
    resetTodoForm(); renderAll();
    toast(tx("'{text}' 수정했습니다.",{text:text}));
  } else if (!res){
    toast(tx("Tasks.md에 반영됐는지 확인하지 못했습니다. 목록을 다시 불러옵니다."));
    fetchVaultTasks({silent:true});
  } else if (/알 수 없는 작업/.test(res.error || "")){
    toast(tx("브리지가 수정을 아직 지원하지 않습니다 — {hint}.",{hint:bridgeHint()}));
  } else {
    renderAll();
    toast(tx("수정 실패: {v}",{v:(res.error || tx("알 수 없음"))}));
  }
}
document.getElementById("todoCancelEdit").addEventListener("click", resetTodoForm);
document.getElementById("todoCancelTask").addEventListener("click", async ()=>{
  const ev = editingVault; if (!ev) return;
  if (await vaultCancel(null, { id: ev.id, line: ev.line })) resetTodoForm();
});
document.getElementById("todoDeleteTask").addEventListener("click", async ()=>{
  const ev = editingVault; if (!ev) return;
  if (await vaultDelete(null, { id: ev.id, line: ev.line })) resetTodoForm();
});

/* ── 볼트 항목 지우기 (브리지 v22 delete) ────────────────
   취소([-])와 달리 Tasks.md에서 그 줄을 없앤다 — 잘못 적은 항목, 다 끝난 항목 정리에 쓴다.
   되돌리기가 없으므로 한 번 묻고, 응답을 받은 뒤에 목록에서 뺀다(미리 지워 보이지 않는다).
   브리지는 id(없으면 줄 번호+원문)로 그 줄을 찾고, 하위 줄이 딸린 항목은 거절한다 */
async function vaultDelete(li, opts){
  opts = opts || {};
  if (!vaultCanOp("delete")){ toast(tx("Apps Script 브리지를 v22 이상으로 배포하면 지울 수 있습니다.")); return false; }
  if (todoBusy || vaultBusy){ toast(tx("이전 요청을 처리 중입니다.")); return false; }
  const id = (li && li.dataset.vid) || opts.id || null;
  const line = li ? Number(li.dataset.vline) : opts.line;
  const task = vaultTasks.find(x => (id && x.id === id) || (!id && x.line === line));
  if (!task){ fetchVaultTasks(); return false; }
  if (task.pending){ toast(tx("이전 요청을 처리 중입니다.")); return false; }
  const ok = await confirmDialog(tx("'{text}'\n\n이 줄을 Tasks.md에서 지울까요? 취소와 달리 기록이 남지 않고, 대시보드에서 되돌릴 수 없습니다.",{text:task.text}));
  if (!ok) return false;
  const cur = vaultFindByKey(vaultTaskKey(task));
  if (!cur || todoBusy || vaultBusy){ toast(tx("그 사이 Tasks.md가 바뀌어 최신 내용을 다시 불러왔습니다. 다시 눌러 주세요.")); fetchVaultTasks({silent:true}); return false; }
  todoBusy = true;
  let res;
  try{ res = await vaultApply([{ type:"delete", id: cur.id, line: cur.line, raw: cur.raw }]); }
  finally{ todoBusy = false; }
  if (res && res.ok){
    renderAll();
    toast(tx("'{text}' 지웠습니다 — 옵시디언에서 Pull하면 보입니다.",{text:cur.text}));
    return true;
  }
  if (!res){
    toast(tx("Tasks.md에 반영됐는지 확인하지 못했습니다. 목록을 다시 불러옵니다."));
    await fetchVaultTasks({silent:true});
  } else {
    renderAll();
    toast(tx("지우지 못했습니다: {v}",{v:(res.error || tx("알 수 없음"))}));
  }
  return false;
}

/* ══ 할 일 ══════════════════════════════════════════════ */
function visibleTodos(){
  const t = today(), tm = addDays(t,1), ws = todoWeekStart(), we = todoWeekEnd();
  let list = S.todos.slice();
  if (scope==="today") list = list.filter(td=>td.due===t || (!td.due && !td.done));
  else if (scope==="nodate") list = list.filter(td=>!td.due);
  else if (scope==="tomorrow") list = list.filter(td=>td.due===tm);
  else if (scope==="week") list = list.filter(td=>td.due && td.due>=ws && td.due<=we);
  return list;
}
function todoRowHtml(td){
  const t = today();
  /* 보통은 표시하지 않는다 — 모든 줄에 꼬리표가 붙으면 중요한 것이 묻힌다 */
  const priLabel = { high:tx("중요"), low:tx("낮음") }[td.priority] || "";
  const over = td.due && td.due<t && !td.done;
  return "<li class=\""+(td.done?"done":"")+"\" data-id=\""+td.id+"\"><button type=\"button\" class=\""+"check "+(td.done?"on":"")+"\" data-act=\"toggle\" role=\"checkbox\" aria-checked=\""+(!!td.done)+"\" aria-label=\""+tx("{text} 완료",{text:esc(td.text)})+"\"></button><div class=\"t-body\"><div class=\"t-text\">"+esc(td.text)+"</div><div class=\"t-meta\">"+(priLabel ? '<span class="pri '+td.priority+'">'+priLabel+'</span>' : "")+(td.tag?'<span class="tag'+(td.gcalId?" gcal":"")+'">'+esc(td.tag === "일정" ? tx("일정") : td.tag)+'</span>':"")+(td.due?'<span class="due'+(over?" over":"")+'">'+shortDate(td.due)+'</span>':"")+(td.time?'<span class="at">'+td.time+'</span>':"")+(td.carried?"<span class=\"carried\">"+tx("이월 {carried}",{carried:td.carried})+"</span>":"")+(td.gcalId?"<span class=\"synced\" title=\""+tx("구글 캘린더와 연결됨")+"\">◇</span>":"")+"</div></div><button class=\"icon-btn\" data-act=\"cal\" title=\""+tx("캘린더로 보내기")+"\" aria-label=\""+tx("{text} 캘린더로 보내기",{text:esc(td.text)})+"\">↗</button><button class=\"icon-btn\" data-act=\"del\" title=\""+tx("삭제")+"\" aria-label=\""+tx("{text} 삭제",{text:esc(td.text)})+"\">×</button></li>";
}
/* 완료 항목은 목록이 쌓이면 전체 가독성을 해치므로 별도 칸(#doneTodoList)에서 관리한다 */
function renderTodos(){
  const all = visibleTodos();
  const pri = { high:0, normal:1, low:2 };
  const key = td => (td.due||"9999-99-99")+"T"+(td.time||"99:99");
  const active = all.filter(td=>!td.done).sort((a,b)=>
    key(a).localeCompare(key(b)) ||
    (pri[a.priority]-pri[b.priority]) || (b.createdAt||"").localeCompare(a.createdAt||""));
  const done = all.filter(td=>td.done).sort((a,b)=>
    (b.doneAt||"").localeCompare(a.doneAt||"") || (b.createdAt||"").localeCompare(a.createdAt||""));

  const vOpen = vaultTasks.filter(x=>vtActive(x) && vtInScope(x)).length;
  document.getElementById("todoCount").textContent = String(vOpen + active.length);
  /* 로컬 목록은 남은 항목이 있을 때만 보인다 — 새 할 일은 Tasks.md로 들어간다.
     브리지가 없으면 여기에 쌓이므로 그때는 항상 보인다. */
  const localOpen = S.todos.filter(td=>!td.done);
  const showLocal = localOpen.length>0 || !vaultWritable();
  document.getElementById("localTodoHead").style.display = showLocal ? "" : "none";
  document.getElementById("todoList").style.display = showLocal ? "" : "none";
  document.getElementById("todoMigrate").style.display =
    (vaultWritable() && localOpen.some(td=>!td.gcalId)) ? "" : "none";
  const scLabel = { today:tx("오늘"), tomorrow:tx("내일"), week:tx("이번 주"), nodate:tx("날짜 없음"), all:tx("전체") }[scope] || "";
  const scEl = document.getElementById("todoScopeLabel");
  if (scEl) scEl.textContent = scLabel;
  document.getElementById("todoList").innerHTML = active.length
    ? active.map(todoRowHtml).join("")
    : (done.length
        ? "<li class=\"empty\">"+tx("남은 할 일이 없습니다. 아래 완료 목록을 확인해 보세요.")+"</li>"
        : "<li class=\"empty\">"+tx("할 일이 없습니다. 위에 입력해 추가하세요.")+"</li>");

  const wrap = document.getElementById("doneTodosWrap");
  const head = document.getElementById("doneTodosHead");
  const doneList = document.getElementById("doneTodoList");
  if (done.length){
    wrap.hidden = false; head.textContent = tx("완료한 할 일 {n}개",{n:done.length});
    doneList.innerHTML = done.map(todoRowHtml).join("");
  } else { wrap.hidden = true; wrap.open = false; doneList.innerHTML = ""; }
}
async function todoListClick(e){
  const btn = e.target.closest("button[data-act]"); if(!btn) return;
  const id = btn.closest("li").dataset.id;
  const td = S.todos.find(x=>x.id===id); if(!td) return;
  if (btn.dataset.act==="toggle"){ td.done=!td.done; td.doneAt=td.done?today():null; }
  else if (btn.dataset.act==="del"){
    let alsoCal = false;
    if (td.gcalId) alsoCal = await confirmDialog(tx("구글 캘린더의 일정도 함께 삭제할까요?\n취소를 누르면 할 일만 지우고 캘린더 일정은 남겨둡니다."));
    if (alsoCal) await calDelete(td.gcalId);
    snapUndo(["todos"]);
    S.todos = S.todos.filter(x=>x.id!==id);
    save(); renderAll(); offerUndo(tx("'{text}' 삭제했습니다.",{text:td.text}));
    return;
  }
  else if (btn.dataset.act==="cal"){ await pushTodo(td); }
  save(); renderAll();
}
document.getElementById("todoList").addEventListener("click", todoListClick);
document.getElementById("doneTodoList").addEventListener("click", todoListClick);
/* 할 일 목록의 범위 탭(오늘·내일·이번 주…)을 바꾼다 — 탭 클릭과 '하루 닫기'가 함께 쓴다 */
function setTodoScope(sc){
  const tab = document.querySelector('.tab[data-scope="'+sc+'"]'); if (!tab) return;
  document.querySelectorAll(".tab").forEach(x=>x.classList.remove("on"));
  tab.classList.add("on"); scope = sc; renderTodos(); renderVaultTasks(); renderCalToday();
}
let todoDueAuto = null;   /* 하루 닫기가 자동으로 맞춘 날짜 — '오늘' 탭으로 돌아가면 오늘로 되돌린다 */
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click", ()=>{
  setTodoScope(tab.dataset.scope);
  const dueEl = document.getElementById("todoDue");
  if (tab.dataset.scope === "today" && todoDueAuto && dueEl.value === todoDueAuto && !editingVault) dueEl.value = today();
  todoDueAuto = null;
}));
/* 입력 날짜를 내일로 — '내일' 버튼과 하루 닫기가 함께 쓴다 */
function todoDueTomorrow(){ document.getElementById("todoDue").value = addDays(today(),1); }
/* 하루 닫기 '내일 할 일 3~5개' — 볼트 할 일을 고치는 중이면 그 날짜를 조용히 바꾸지 않는다.
   입력 칸에 이미 다른 날짜를 골라 둔 초안이 있으면 그것도 그대로 둔다. 연속으로 넣어도 날짜는 유지된다(clearForm은 날짜를 안 지운다) */
function todoPlanTomorrow(){
  setTodoScope("tomorrow");
  if (editingVault) return;
  const due = document.getElementById("todoDue").value, draft = document.getElementById("todoText").value.trim();
  if (draft && due && due !== today()) return;
  todoDueTomorrow();
  todoDueAuto = document.getElementById("todoDue").value;
}
document.getElementById("vaultMore").addEventListener("click", e=>{
  if (!e.target.closest('[data-act="vall"]')) return;
  const all = document.querySelector('.tab[data-scope="all"]'); if (all) all.click();
});
/* 입력창 하나가 원본 두 곳으로 갈라 보낸다:
   시간이 있으면 → 구글 캘린더 일정, 없으면 → Tasks.md.
   브리지(웹 앱 URL)가 없을 때만 대시보드 안(S.todos)에 둔다. */
let todoBusy = false;
function vaultPriority(p){ return p==="high" ? "high" : p==="low" ? "low" : null; }
async function addTodo(){
  if (editingVault) return saveVaultEdit();
  const input = document.getElementById("todoText");
  const text = input.value.trim(); if(!text) return;
  if (todoBusy){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  const due = document.getElementById("todoDue").value || today();
  const time = document.getElementById("todoTime").value || "";
  const pri = document.getElementById("todoPri").value;
  const secEl = document.getElementById("todoTag");
  const dlEl = document.getElementById("todoDeadline");
  const btn = document.getElementById("todoAdd");
  function clearForm(){
    input.value=""; document.getElementById("todoTime").value="";
    if (dlEl) dlEl.checked = false;
    input.focus();
  }
  function busy(on){ todoBusy = on; btn.disabled = on; }

  if (time && mode()!=="off"){
    busy(true);
    const id = await calCreate(text, due, time);
    busy(false);
    if (id){
      clearForm(); syncCalendar();
      toast(tx("캘린더에 등록했습니다 · {shortDate} {time}",{shortDate:shortDate(due),time:time}));
    }
    return;                       /* 실패 안내는 calCreate가 한다 */
  }

  if (!time && vaultWritable()){
    /* 섹션을 기억해 두지 않는다 — 비워 두면 언제나 '일반'으로 가야 어디에
       들어갈지 화면만 보고 알 수 있다 */
    const section = todoSecValue();
    if (section === null){ toast(tx("새 섹션 이름을 입력하세요.")); document.getElementById("todoSecNew").focus(); return; }
    const sub = todoSubValue();
    if (sub === null){ toast(tx("새 {subLabel} 이름을 입력하세요.",{subLabel:subLabel(section)})); document.getElementById("todoSubNew").focus(); return; }
    /* 옛 브리지는 subsection을 모르고 섹션 맨 끝(마지막 ### 아래)에 넣는다 */
    if (sub && !vaultHasHeads()){ toast(tx("{hint} — 과목·주제에 넣으려면 필요합니다.",{hint:bridgeHint()})); return; }
    const op = { type:"add", text, section, due,
      deadline: !!(dlEl && dlEl.checked), priority: vaultPriority(pri) };
    if (sub) op.subsection = sub;
    /* 없는 섹션(새로 적은 이름, 파일에 아직 없는 기본 섹션)은 v22 브리지가 만들고 넣는다 */
    if (vaultCanOp("addSection") && vaultSecMissing(section)) op.newSection = true;
    /* 누르는 즉시 목록에 보이고 입력창도 비운다. 저장은 뒤에서 하고, 실패하면 임시 항목을 치우고
       쓴 글을 입력창에 돌려 놓는다 */
    const pid = ++vaultPid;
    todoWhereRemember(section, sub);
    secEl.value = vaultDefSec();
    document.getElementById("todoSecNew").value = "";
    todoSecNewSync();
    document.getElementById("todoSub").value = "";
    document.getElementById("todoSubNew").value = "";
    renderTodoSubs();
    clearForm();
    vaultEnqueue({ type:"add", heavy:true, op, pid, placeholder: vaultPlaceholder(op, pid),
      fail: v=>tx("Tasks.md 추가 실패: {v}",{v:v}),
      hint: null });
    toast(tx("Tasks.md '{todoWhere}'에 추가했습니다{opt}",{todoWhere:todoWhere(section, sub),opt:(due===today() ? "." : " · "+shortDate(due))}));
    return;
  }

  /* 볼트가 없으면 '마감' 체크는 설정의 시험·마감(S.deadlines)으로 들어간다 — 달력 점·D-day에 같이 나타난다 */
  if (dlEl && dlEl.checked && !S.deadlines.some(x=>x.date===due && x.title===text)) S.deadlines.push({ id:uid(), title:text, date:due });
  S.todos.push({ id:uid(), text, priority:pri, tag:"",
    due, time, done:false, doneAt:null, carried:0, gcalId:null,
    createdAt:new Date().toISOString() });
  clearForm();
  save(); renderAll();
  toast(due===today() ? tx("'{text}' 추가했습니다.",{text:text}) : tx("'{text}' 추가했습니다 · {shortDate} 마감",{text:text,shortDate:shortDate(due)}));
}
/* 대시보드에 남아 있던 할 일을 Tasks.md로 옮긴다. 캘린더에서 가져온 항목(gcalId)은
   원본이 캘린더라 옮기지 않는다. 브리지는 ops를 전부 쓰거나 하나도 안 쓴다. */
async function migrateLocalTodos(){
  if (todoBusy){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  const targets = S.todos.filter(td=>!td.done && !td.gcalId).slice(0,50);
  if (!targets.length) return;
  const section = document.getElementById("todoTag").value || vaultDefSec();
  const ok = await confirmDialog(tx("대시보드 할 일 {n}개를 Tasks.md '{section}' 섹션으로 옮길까요?\n옮긴 항목은 이 목록에서 지워집니다.",{n:targets.length,section:section}));
  if (!ok) return;
  todoBusy = true;
  const res = await vaultApply(targets.map(td=>({ type:"add",
    text: td.text + (td.time ? " ("+td.time+")" : ""), section,
    due: td.due || null, priority: vaultPriority(td.priority) })));
  todoBusy = false;
  if (res && res.ok){
    const moved = new Set(targets.map(td=>td.id));
    S.todos = S.todos.filter(td=>!moved.has(td.id));
    save(); renderAll();
    toast(tx("{n}개를 Tasks.md '{section}'로 옮겼습니다.",{n:targets.length,section:section}));
  } else if (!res){
    toast(tx("Tasks.md에 반영됐는지 확인하지 못했습니다. 목록을 다시 불러옵니다."));
    fetchVaultTasks({silent:true});
  } else {
    renderAll();
    toast(tx("옮기지 못했습니다: {v}",{v:(res.error || tx("알 수 없음"))}));
  }
}
document.getElementById("todoMigrate").addEventListener("click", migrateLocalTodos);
document.getElementById("todoAdd").addEventListener("click", addTodo);
document.getElementById("todoText").addEventListener("keydown", e=>{
  if (e.key==="Enter") addTodo();
  else if (e.key==="Escape" && editingVault) resetTodoForm();
});
/* 폰에서 할 일 입력 줄이기 — 입력 칸을 누르기 전에는 입력 줄과 '자주 쓰는 위치' 칩만 보이고,
   섹션·주제·날짜 줄(#todoMeta)은 입력을 시작하면 펼친다. 글이 비었고 고치는 중이 아닐 때
   포커스가 입력 영역 밖으로 나가면 다시 접는다. 데스크톱에서는 CSS가 늘 보인다 */
const todoCard = document.getElementById("cardTodo");
const TODO_COMPOSER = ["todoMain","todoWhere","todoMeta"].map(id=>document.getElementById(id));
function todoComposeOpen(){ todoCard.classList.add("composing"); }
function todoComposeMaybeClose(){
  setTimeout(()=>{
    const a = document.activeElement;
    if (TODO_COMPOSER.some(el=>el && el.contains(a))) return;
    if (document.getElementById("todoText").value.trim() || editingVault) return;
    todoCard.classList.remove("composing");
  }, 150);
}
document.getElementById("todoText").addEventListener("focus", todoComposeOpen);
document.getElementById("todoText").addEventListener("input", todoComposeOpen);
document.getElementById("todoWhere").addEventListener("click", e=>{
  if (!e.target.closest(".wchip")) return;
  todoComposeOpen();
  /* 칩은 다시 그려져 포커스를 잃는다 — 위치를 고른 다음은 글을 적을 차례라 입력 칸으로 보낸다 */
  document.getElementById("todoText").focus({ preventScroll:true });
});
TODO_COMPOSER.forEach(el=>{ if (el) el.addEventListener("focusout", todoComposeMaybeClose); });
document.getElementById("todoTomorrow").addEventListener("click", ()=>{
  todoDueTomorrow();
  document.getElementById("todoText").focus();
});

/* ══ 시간 추적 ═══════════════════════════
   과목·할 일은 글자로 기록에 붙이고, 후보는 Tasks.md의 미완료 항목(과목 = 바로 위 '### ' 제목, 없으면 '## ' 섹션)과
   최근 기록에서 가져온다. 옛 기록의 subjectId는 S.subjects에서 이름만 찾아 보여 준다.
   진행 중인 기록은 이 기기의 localStorage(TR_KEY)에만 둔다 — S에 넣으면 4초마다
   원격 상태를 다시 올리고, 다른 기기의 저장과 엇갈리면 기록이 사라질 수 있다. */
const TR_KEY = "dd-tracker";
let trRun = null;        /* { mode, subject, task, link, start, phase, phaseStart, phaseEnd, round } */
let trPicked = null;     /* Tasks.md에서 고른 항목 { id, line, raw, text } — 할 일 칸을 고치면 끊는다 */
let trSub = "";          /* 손으로 고른 세부 과목 — 비어 있으면 할 일 글에서 찾는다 */
let trTick = null, trLast = null;

/* 기록(세션)의 과목 이름 — 새 기록은 subject 글자, 옛 기록은 subjectId */
function subjName(x){
  if (typeof x.subject === "string") return x.subject;
  if (!x.subjectId) return "";
  const s = (S.subjects||[]).find(y=>y.id===x.subjectId);
  return s ? s.name : tx("삭제된 과목");
}
/* Tasks.md 제목 → 과목 이름. 위키링크는 빼고, 끝의 괄호(날짜·회차 메모)는 뗀다 */
function trCleanHead(h){
  let s = String(h||"").replace(/\s*[—–-]\s*\[\[[^\]]*\]\]/g, "")
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").trim();
  /* 띄어 쓴 괄호만 뗀다 — 'SQLD 63회 (11/14)' → 'SQLD 63회', '수리통계학(2)'은 과목 이름이라 그대로 */
  const cut = s.replace(/\s+\([^()]*\)\s*$/, "").trim();
  return cut || s;
}
function trTaskSubject(x){ return trCleanHead(x.subsection || x.section || ""); }
/* 과목 이름 맞추기 — 같은 과목이 '수리통계학(2)'·'수리통계학2', '계리사 1차'·'보험계리사 1차'처럼
   갈라져 기록되면 과목별 합계가 틀어진다. 띄어쓰기·괄호·대소문자를 뺀 뒤 같거나, 짧은 쪽(3자 이상)이
   긴 쪽의 앞이나 끝과 같으면 같은 과목으로 본다. Tasks.md 제목 중 딱 하나에만 맞을 때만 그 이름으로 바꾼다. */
function subjNorm(s){ return String(s||"").toLowerCase().replace(/[\s()（）\[\]·.,_\-]/g, ""); }
function subjMatch(a, b){
  const x = subjNorm(a), y = subjNorm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const sh = x.length < y.length ? x : y, lo = x.length < y.length ? y : x;
  return sh.length >= 3 && (lo.indexOf(sh) === 0 || lo.slice(-sh.length) === sh);
}
function subjHeads(){
  const out = [];
  trHeadSubjects().forEach(g=>g.names.forEach(n=>{ if (out.indexOf(n) < 0) out.push(n); }));
  return out;
}
function canonSubject(name){
  const n = String(name||"").trim();
  if (!n) return n;
  const heads = subjHeads();
  if (heads.indexOf(n) > -1) return n;
  const hits = heads.filter(h=>subjMatch(n, h));
  return hits.length === 1 ? hits[0] : n;
}
/* 옛 기록의 과목 이름을 Tasks.md 제목으로 맞춘다 — 제목을 받은 뒤 한 번씩 */
function canonSessions(){
  if (!subjHeads().length) return 0;
  let n = 0;
  const fix = o=>{
    if (typeof o.subject !== "string") return;
    const c = canonSubject(o.subject);
    if (c !== o.subject){ o.subject = c; n++; }
  };
  S.sessions.forEach(x=>{ fix(x); if (Array.isArray(x.mix)) x.mix.forEach(p=>{ if (p) fix(p); }); });
  if (n) save();
  return n;
}
/* ── 3단계 분류: 시험 → 과목 → 세부 과목 ──
   1·2단계는 과목 이름의 ' — '로 나눈다('시험 A — 수학' → 시험 A / 수학). ' — '가 없으면 1단계뿐이다.
   3단계는 설정(S.settings.subjSubs)에 적은 세부 과목이고, 기록의 할 일 글에서 찾는다.
   기록의 subject·task는 바꾸지 않고 볼 때마다 계산한다 — 옛 기록도 그대로 나뉘고, 설정을 고치면 다시 나뉜다.
   손으로 고른 세부 과목만 기록에 sub로 남기며, 이것이 할 일 글보다 먼저다. */
function subjLevels(name){
  const p = String(name||"").split(/\s+[—–]\s+/).map(x=>x.trim()).filter(Boolean);
  return p.length < 2 ? [String(name||"").trim()] : [p[0], p.slice(1).join(" — ")];
}
let subDefsSrc = null, subDefsMemo = [];
/* "과목: 세부(말, 말), 세부" → [{ key, subs:[{ name, words }] }]. 세부 이름 자체도 찾을 말이다 */
function subDefs(){
  const src = String(S.settings.subjSubs||"");
  if (src === subDefsSrc) return subDefsMemo;
  const out = [];
  src.split(/\n/).forEach(line=>{
    const m = line.match(/^\s*([^:：]+)[:：](.+)$/); if (!m) return;
    const subs = [], re = /([^,，()（）]+)(?:[(（]([^)）]*)[)）])?/g;
    let x;
    while ((x = re.exec(m[2]))){
      const name = x[1].trim(); if (!name || subs.some(y=>y.name === name)) continue;
      subs.push({ name, words: [name].concat((x[2]||"").split(/[,，]/)).map(w=>w.trim().toLowerCase()).filter(Boolean) });
    }
    if (subs.length) out.push({ key: subjNorm(m[1]), subs });
  });
  subDefsSrc = src; subDefsMemo = out;
  return out;
}
/* 이 과목의 세부 과목 목록 — 설정에는 전체 이름('시험 A — 수학')이나 과목 이름('수학')으로 적는다 */
function subsOf(subject){
  if (!subject) return [];
  const full = subjNorm(subject), last = subjNorm(subjLevels(subject).slice(-1)[0]);
  const d = subDefs().find(x=>x.key === full) || subDefs().find(x=>x.key === last);
  return d ? d.subs : [];
}
/* 할 일 글 → 세부 과목. 앞부분(' — ' 앞)을 먼저 보고, 없으면 전체를 본다. 둘 이상 걸리면 추측하지 않고 비운다 */
function subInfer(subject, task){
  const subs = subsOf(subject); if (!subs.length) return "";
  const text = String(task||"").toLowerCase();
  const hits = t=>subs.filter(x=>x.words.some(w=>t.indexOf(w) > -1));
  const head = hits(text.split(/\s+[—–]\s+/)[0]);
  if (head.length) return head.length === 1 ? head[0].name : "";
  const all = hits(text);
  return all.length === 1 ? all[0].name : "";
}
function subPick(subject, task, sub){ return sub && subsOf(subject).some(x=>x.name === sub) ? sub : subInfer(subject, task); }
function sessSub(x){ return subPick(subjName(x), x.task, x.sub); }
function subjFull(subject, sub){ return sub ? subject + " › " + sub : subject; }
/* ── 여러 과목을 섞은 기록 ──
   복습·점검처럼 한 번에 여러 과목을 한 기록은 mix: [{ subject, sub?, min? }]에 과목을 모두 적는다(첫 과목 포함).
   subject·sub는 첫 과목 그대로라 mix를 모르는 옛 버전에서도 과목 하나인 기록으로 읽힌다.
   min이 없으면 시간을 똑같이 나누고, 있으면 그 비율로 나눈다. 나눈 분의 합은 늘 기록 시간과 같다.
   옛 버전에서 과목을 고쳐 첫 과목이 달라졌으면 mix는 낡은 것이므로 쓰지 않는다. */
const MIX_MAX = 5;
function mixSplit(total, ws){
  const sum = ws.reduce((a,w)=>a+Math.max(0,w||0), 0), use = ws.map(w=>sum ? Math.max(0,w||0)/sum : 1/ws.length);
  const raw = use.map(w=>total*w), out = raw.map(v=>Math.floor(v+1e-9));
  const left = Math.floor(total - out.reduce((a,v)=>a+v,0) + 1e-9);
  raw.map((v,i)=>({ i, d:v-out[i] })).sort((a,b)=>b.d-a.d || a.i-b.i).slice(0, left).forEach(y=>{ out[y.i]++; });
  if (out.length) out[0] += total - out.reduce((a,v)=>a+v,0);   /* 분이 정수가 아닌 옛 기록의 끝수 */
  return out;
}
function sessParts(x){
  const nm = subjName(x), mix = x.mix, one = [{ subject:nm, sub:x.sub||"", min:x.minutes||0 }];
  if (!Array.isArray(mix) || mix.length < 2 || !mix.every(p=>p && typeof p.subject === "string" && p.subject)) return one;
  if (canonSubject(mix[0].subject) !== canonSubject(nm)) return one;
  const mins = mixSplit(x.minutes||0, mix.every(p=>p.min > 0) ? mix.map(p=>p.min) : mix.map(()=>1));
  return mix.map((p,i)=>({ subject:p.subject, sub:(i ? p.sub : x.sub)||"", min:mins[i] }));
}
/* 고른 과목들을 기록에 적는다 — 빈 칸과 같은 과목(세부까지)은 뺀다. 하나만 남으면 보통 기록이다 */
function mixApply(sess, list){
  const seen = {}, l = [];
  list.forEach(p=>{
    const subject = canonSubject(String(p.subject||"").trim()); if (!subject) return;
    const sub = subsOf(subject).some(y=>y.name === p.sub) ? p.sub : "", k = subject+"\u0001"+sub;
    if (!seen[k]){ seen[k] = 1; l.push({ subject, sub, min:p.min }); }
  });
  const a = l[0] || { subject:"", sub:"" };
  sess.subject = a.subject;
  if (a.sub) sess.sub = a.sub; else delete sess.sub;
  if (l.length < 2){ delete sess.mix; return sess; }
  const own = l.every(p=>p.min > 0);
  sess.mix = l.map((p,i)=>Object.assign({ subject:p.subject }, i && p.sub ? { sub:p.sub } : {}, own ? { min:p.min } : {}));
  return sess;
}
/* 과목들의 이름을 ' + '로 잇는다. task를 주면 할 일 글에서 찾은 세부 과목도 붙인다 */
function partsLabel(list, task){
  return list.filter(p=>p.subject).map(p=>subjFull(p.subject, task === undefined ? p.sub : subPick(p.subject, task, p.sub))).join(" + ");
}
/* 기록들을 3단계로 묶는다. list = [{ x: 기록, k: "min"|"prev" }] → [{ name, min, prev, gone?, kids }] (시간 많은 순).
   아래 단계를 모르는 기록은 '과목 미지정'·'세부 미지정'으로 따로 보인다(나뉜 형제가 있을 때만) */
function subjTree(list){
  const top = [], none = tx("과목 없음");
  const at = (arr, name, gone)=>{ let n = arr.find(y=>y.name === name && !!y.gone === !!gone); if (!n){ n = { name, gone:!!gone, min:0, prev:0, kids:[] }; arr.push(n); } return n; };
  list.forEach(({ x, k })=>sessParts(x).forEach(p=>{
    const m = p.min; if (!(m > 0)) return;
    const nm = canonSubject(p.subject), lv = subjLevels(nm || none);
    const sub = subPick(nm, x.task, p.sub);
    let node = at(top, lv[0], !nm || nm === tx("삭제된 과목")); node[k] += m;
    /* 1단계뿐인 이름은 그 자체가 과목이라 세부 과목이 바로 아래에 온다 */
    [lv[1] || (sub ? null : ""), sub].forEach((name, i)=>{
      if (name === null || (i && !name && !subsOf(nm).length)) return;
      if (!i && !name && subsOf(nm).length) return;
      node = at(node.kids, name || (i ? tx("세부 미지정") : tx("과목 미지정")), !name); node[k] += m; if (i) node.sub = true;
    });
  }));
  const tidy = arr=>{
    arr.forEach(n=>{ n.kids = n.kids.some(y=>!y.gone) ? tidy(n.kids) : []; });
    return arr.sort((a,b)=>b.min-a.min || b.prev-a.prev);
  };
  return tidy(top);
}
/* 막대 줄 목록 — 시험(lv 1)과 과목(lv 2)까지만 막대를 그린다. 세부 과목은 과목과 같은 시간을 두 번 그리게 되므로
   하나뿐이면 이름에 붙이고(only: '과목 › 세부'), 둘 이상이면 막대 아래 작은 글씨(subs)로 보인다. */
function subjRows(tree, lv){
  return tree.reduce((a,n)=>{
    const subs = n.kids.filter(y=>y.sub), named = subs.some(y=>!y.gone);
    return a.concat([Object.assign({ lv: lv||1 }, n, { only: named && subs.length === 1 ? subs[0].name : "", subs: named && subs.length > 1 ? subs : [] })],
      subjRows(n.kids.filter(y=>!y.sub), (lv||1)+1));
  }, []);
}
function subjRowName(x){ return esc(x.name)+(x.only ? ' › <span class="sub1">'+esc(x.only)+'</span>' : ""); }
/* 세부 과목 줄. extra(y)는 시간 뒤에 붙일 글(주간 분석의 지난주 비교) */
function subjSubLine(x, extra){
  return x.subs.length ? '<div class="subs">'+x.subs.map(y=>'<span'+(y.gone ? ' class="gone"' : '')+'>'+esc(y.name)+' <b>'+fmtClock(y.min)+'</b>'+(extra ? extra(y) : "")+'</span>').join(" · ")+'</div>' : "";
}
/* 시간 추적 '과목' 고르기 목록 — Tasks.md 제목 구조 그대로: ### 가 있는 섹션은 ### 들을,
   ### 가 없는 섹션은 섹션 이름 하나를 과목으로 본다(trTaskSubject와 같은 규칙) */
function trHeadSubjects(){
  const groups = [], loose = [];
  vaultHeadings().forEach(h=>{
    if (h.subsections.length){
      const names = [];
      h.subsections.forEach(s=>{ const n = trCleanHead(s); if (n && names.indexOf(n) < 0) names.push(n); });
      groups.push({ label: h.section, names });
    } else {
      const n = trCleanHead(h.section); if (n && loose.indexOf(n) < 0) loose.push(n);
    }
  });
  if (loose.length) groups.push({ label: tx("섹션"), names: loose });
  return groups;
}
/* 할 일 글자에서 [영향:: …] 같은 인라인 필드를 뺀다 */
function trTaskText(x){ return String(x.text||"").replace(/\s*\[[^\]]*::[^\]]*\]/g, "").replace(/\s+/g, " ").trim(); }
function trOpenTasks(){ return vaultTasks.filter(x=>vtActive(x) && !x.pending); }
function trKey(x){ return x.id ? "i:"+x.id : "l:"+x.line; }
function trSubjects(){
  const out = [];
  const add = n=>{ n = (n||"").trim(); if (n && out.indexOf(n) < 0) out.push(n); };
  trOpenTasks().forEach(x=>add(trTaskSubject(x)));
  trHeadSubjects().forEach(g=>g.names.forEach(add));
  const from = addDays(today(), -30);
  S.sessions.filter(x=>x.date>=from).sort((a,b)=>(b.at||"").localeCompare(a.at||"")).forEach(x=>sessParts(x).forEach(p=>add(p.subject)));
  return out;
}
/* 과목을 차례로 고르는 목록 — 1단계는 시험(또는 시험 구분이 없는 과목)을 Tasks.md 섹션별로, 2단계는 그 시험의 과목.
   Tasks.md에 없는 최근 기록의 과목은 '그 밖'에, 지금 값(extra)이 어디에도 없으면 그것도 거기에 넣는다.
   ### 가 있는 섹션의 이름(섹션 바로 아래 할 일의 과목)은 묶음 제목과 겹쳐 두 번 보이므로,
   지금 값이거나 최근 기록에 있을 때만 제 묶음 안에 넣는다 */
function subjSteps(extra){
  const groups = [], kids = {}, seen = [];
  const add = (label, name)=>{
    const lv = subjLevels(name); if (!lv[0]) return;
    if (seen.indexOf(lv[0]) < 0){
      seen.push(lv[0]);
      let g = groups.find(x=>x.label === label); if (!g){ g = { label, tops:[] }; groups.push(g); }
      g.tops.push(lv[0]);
    }
    const k = kids[lv[0]] = kids[lv[0]] || [];
    if (lv[1] && k.indexOf(lv[1]) < 0) k.push(lv[1]);
  };
  trHeadSubjects().forEach(g=>g.names.forEach(n=>add(g.label, n)));
  const gone = tx("삭제된 과목"), from = addDays(today(), -30), secs = {};
  vaultHeadings().forEach(h=>{ if (h.subsections.length) secs[trCleanHead(h.section)] = h.section; });
  const used = n=>n === extra || S.sessions.some(x=>x.date >= from && sessParts(x).some(p=>p.subject === n));
  trSubjects().concat(extra || []).forEach(n=>{
    if (n === gone) return;
    if (!Object.hasOwn(secs, n)) add(tx("그 밖"), n);
    else if (used(n)) add(secs[n], n);
  });
  return { groups, kids };
}
/* 두 고르기 칸의 내용. typed면 1단계는 '직접 입력…'이고 2단계는 없다. top: 고른 1단계, kids: 2단계 목록 */
function subjStepHtml(subject, typed){
  const st = subjSteps(typed ? "" : subject), lv = subjLevels(subject), top = typed ? "" : lv[0], kids = (top && st.kids[top]) || [];
  const opt = (v, t, on)=>'<option value="'+esc(v)+'"'+(on ? " selected" : "")+'>'+esc(t)+'</option>';
  return { any: st.groups.length > 0, kids,
    one: opt("", tx("시험 · 과목 고르기"), !typed && !top)+
      st.groups.map(g=>'<optgroup label="'+esc(g.label)+'">'+g.tops.map(n=>opt(n, n, n === top)).join("")+'</optgroup>').join("")+
      opt("__type", tx("직접 입력…"), typed),
    two: kids.length ? opt("", tx("과목 고르기"), !lv[1])+kids.map(n=>opt(n, n, n === lv[1])).join("") : "" };
}
function subjJoin(top, sub){ return sub ? top + " — " + sub : top; }

function trLoad(){
  try{ const raw = localStorage.getItem(TR_KEY); trRun = raw ? JSON.parse(raw) : null; }catch(e){ trRun = null; }
  if (trRun && !(trRun.start > 0)) trRun = null;
}
function trStore(){
  try{ if (trRun) localStorage.setItem(TR_KEY, JSON.stringify(trRun)); else localStorage.removeItem(TR_KEY); }catch(e){}
}
function trMode(){ return (trRun && trRun.mode) || (function(){ try{ return localStorage.getItem("dd-tmode") || "watch"; }catch(e){ return "watch"; } })(); }
function pomoMin(k){
  const d = { pomoWork:25, pomoBreak:5, pomoLong:15, pomoEvery:4 }[k];
  const v = Number(S.settings[k]); return v > 0 ? v : d;
}
function clock(ms){
  const s = Math.max(0, Math.round(ms/1000)), h = Math.floor(s/3600);
  return (h ? h+":"+pad(Math.floor(s/60)%60) : pad(Math.floor(s/60))) + ":" + pad(s%60);
}

/* 기록 하나를 세션으로 남긴다. 1분 미만은 버린다. 자정을 넘기면 시작한 날 기록으로 둔다 */
async function trSave(subject, task, link, startMs, endMs, mode, sub, mix){
  const minutes = Math.round((endMs - startMs) / 60000);
  if (minutes < 1){ toast(tx("1분 미만은 기록하지 않습니다.")); return null; }
  const st = new Date(startMs), en = new Date(endMs);
  const sess = { id:uid(), subject, task, date: ymd(st), minutes,
    startTime: hm(st), endTime: hm(en), at: new Date().toISOString(), mode };
  if (link && link.id) sess.taskId = link.id;
  mixApply(sess, [{ subject, sub }].concat(mix || []));
  S.sessions.push(sess);
  save(); renderAll();
  trLast = { sess, link };
  renderTrAfter();
  if (S.settings.logSessions) await logSessionToCalendar(sessTitle(sess), minutes, sess.date, sess.startTime);
  return sess;
}
function trTitle(subject, task){ return [subject, task].filter(Boolean).join(" · ") || tx("공부"); }
function sessTitle(x){ return trTitle(sessParts(x).map(p=>p.subject).filter(Boolean).join(" + "), x.task); }
function runParts(r){ return [{ subject:r.subject, sub:r.sub }].concat(r.mix || []); }

function trStart(){
  const subject = document.getElementById("trSubject").value.trim();
  const task = document.getElementById("trTask").value.trim();
  const mode = trMode(), now = Date.now();
  const link = (trPicked && trPicked.text === task) ? trPicked : null;
  trRun = { mode, subject, task, sub: trSub, link, start: now, phase:"focus", phaseStart: now, round: 0 };
  if (mode === "pomo"){
    trRun.phaseEnd = now + pomoMin("pomoWork") * 60000;
    trAudioPrime();
    try{ if (window.Notification && Notification.permission === "default") Notification.requestPermission(); }catch(e){}
  }
  trLast = null;
  trStore(); renderTracker(); trEnsureTick();
}
/* 기록 종료 — 스톱워치는 시작~지금, 포모도로는 진행 중인 집중 구간만 남긴다(휴식 중이면 남길 것 없음) */
async function trStop(){
  if (!trRun) return;
  const r = trRun; trRun = null; trStore(); trEnsureTick();
  const end = Date.now();
  const willSave = r.phase === "focus" && Math.round((end - r.phaseStart) / 60000) >= 1;
  /* 기록이 남으면 다음 기록을 위해 할 일 칸을 비운다(과목은 이어서 쓰는 일이 많아 둔다).
     1분 미만이라 안 남으면 그대로 둔다 — 잘못 누른 경우 다시 시작하기 쉽게.
     캘린더 기록(네트워크)을 기다리지 않도록 저장보다 먼저 비운다 */
  if (willSave || r.round) trClearTask();
  if (r.phase === "focus") await trSave(r.subject, r.task, r.link, r.phaseStart, end, r.mode, r.sub, r.mix);
  renderTracker();   /* 1분 미만이면 trSave가 다시 그리지 않으므로 여기서 그린다 */
  if (r.mode === "pomo" && r.round) toast(tx("포모도로 {round}회를 마쳤습니다.",{round:r.round}));
}
function trClearTask(){
  trPicked = null;
  document.getElementById("trTask").value = "";
  document.getElementById("trPick").value = "";
}
async function trDiscard(){
  if (!trRun) return;
  if (!(await confirmDialog(tx("지금 재고 있는 시간을 기록하지 않고 버릴까요?")))) return;
  trRun = null; trStore(); trEnsureTick(); renderTracker();
}
/* 포모도로 다음 집중 — 휴식을 건너뛰거나 휴식이 끝난 뒤 */
function trNextFocus(){
  if (!trRun) return;
  const now = Date.now();
  Object.assign(trRun, { phase:"focus", phaseStart: now, phaseEnd: now + pomoMin("pomoWork") * 60000 });
  trStore(); renderTracker();
}

/* 1초마다 화면을 고치고, 포모도로 구간이 끝났으면 다음 구간으로 넘긴다.
   탭이 뒤에 있다 돌아와도 시각으로 계산하므로 집중 구간은 끝난 시각에 맞춰 남는다 */
async function trStep(){
  if (!trRun){ trEnsureTick(); return; }
  if (trRun.mode === "pomo" && trRun.phaseEnd && Date.now() >= trRun.phaseEnd){
    const r = trRun;
    if (r.phase === "focus"){
      const end = r.phaseEnd;
      r.round = (r.round||0) + 1;
      const long = r.round % pomoMin("pomoEvery") === 0;
      Object.assign(r, { phase:"break", phaseStart: end, phaseEnd: end + pomoMin(long ? "pomoLong" : "pomoBreak") * 60000 });
      trStore();
      await trSave(r.subject, r.task, r.link, end - pomoMin("pomoWork") * 60000, end, "pomo", r.sub, r.mix);
      trAlert(tx("집중 {round}회 끝 — {opt}휴식 {pomoMin}분",{round:r.round,opt:(long ? tx("긴")+" " : ""),pomoMin:pomoMin(long ? "pomoLong" : "pomoBreak")}));
    } else if (r.phase === "break"){
      Object.assign(r, { phase:"ready", phaseStart: r.phaseEnd, phaseEnd: null });
      trStore();
      trAlert(tx("휴식 끝 — 다음 집중을 시작하세요"));
    }
  }
  trPaint();
}
function trEnsureTick(){
  if (trRun && !trTick) trTick = setInterval(trStep, 1000);
  if (!trRun && trTick){ clearInterval(trTick); trTick = null; }
  if (!trRun) document.title = trBaseTitle;
}
const trBaseTitle = document.title;

/* 알림 — 소리(짧은 삐 두 번)·진동·시스템 알림(허용한 경우, 탭이 뒤에 있을 때만) */
let trAudio = null;
function trAudioPrime(){
  try{ if (!trAudio) trAudio = new (window.AudioContext || window.webkitAudioContext)(); if (trAudio.state === "suspended") trAudio.resume(); }catch(e){ trAudio = null; }
}
function trAlert(msg){
  toast(msg);
  try{
    if (trAudio){
      [0, 0.28].forEach(t0=>{
        const o = trAudio.createOscillator(), g = trAudio.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(trAudio.destination);
        const t = trAudio.currentTime + t0;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.start(t); o.stop(t + 0.22);
      });
    }
  }catch(e){}
  try{ if (navigator.vibrate) navigator.vibrate([180, 90, 180]); }catch(e){}
  try{
    if (document.visibilityState !== "visible" && window.Notification && Notification.permission === "granted")
      new Notification(tx("시간 추적"), { body: msg, icon: "icon-192.png" });
  }catch(e){}
}

/* 시계·버튼만 다시 그린다(1초마다) */
function trPaint(){
  const timeEl = document.getElementById("trTime"); if (!timeEl) return;
  const phaseEl = document.getElementById("trPhase"), whatEl = document.getElementById("trWhat");
  const main = document.getElementById("trStartBtn"), alt = document.getElementById("trAlt");
  const drop = document.getElementById("trDiscard");
  const r = trRun, now = Date.now();
  const box = document.getElementById("trClock");
  box.dataset.state = r ? r.phase : "idle";
  if (!r){
    phaseEl.textContent = trMode() === "pomo" ? tx("포모도로 {pomoMin}분 · 휴식 {pomoMin2}분",{pomoMin:pomoMin("pomoWork"),pomoMin2:pomoMin("pomoBreak")}) : tx("스톱워치");
    timeEl.textContent = trMode() === "pomo" ? pad(pomoMin("pomoWork")) + ":00" : "00:00";
    whatEl.textContent = "";
    main.textContent = tx("기록 시작"); alt.hidden = true; drop.hidden = true;
    return;
  }
  whatEl.textContent = trTitle(partsLabel(runParts(r), r.task), r.task);
  drop.hidden = r.phase !== "focus";
  if (r.mode === "watch"){
    phaseEl.textContent = tx("기록 중 · {hm} 시작",{hm:hm(new Date(r.start))});
    timeEl.textContent = clock(now - r.start);
    main.textContent = tx("기록 종료"); alt.hidden = true;
  } else if (r.phase === "focus"){
    phaseEl.textContent = tx("집중 {n}회차 · 남은 시간",{n:((r.round||0) + 1)});
    timeEl.textContent = clock(r.phaseEnd - now);
    main.textContent = tx("기록 종료"); alt.hidden = true;
  } else {
    phaseEl.textContent = r.phase === "break" ? tx("휴식 · 남은 시간 (집중 {round}회 끝)",{round:r.round}) : tx("휴식 끝 · 집중 {round}회 끝",{round:r.round});
    timeEl.textContent = r.phase === "break" ? clock(r.phaseEnd - now) : "00:00";
    main.textContent = tx("다음 집중 시작"); alt.hidden = false;
  }
  document.title = timeEl.textContent + " · " + (r.phase === "focus" ? trTitle(runParts(r).map(p=>p.subject).filter(Boolean).join(" + "), r.task) : tx("휴식")) + " — " + trBaseTitle;
}

/* 방금 남긴 기록 + (Tasks.md 항목이면) 완료 표시 버튼 */
function renderTrAfter(){
  const el = document.getElementById("trAfter"); if (!el) return;
  if (!trLast){ el.hidden = true; el.innerHTML = ""; return; }
  const s = trLast.sess, link = trLast.link;
  const open = link && vaultTasks.some(x=>vtActive(x) && ((link.id && x.id === link.id) || (!link.id && x.raw === link.raw)));
  el.hidden = false;
  el.innerHTML = "<span>"+tx("방금 기록:")+" <b>"+esc(trTitle(partsLabel(sessParts(s), s.task||""), s.task))+"</b>"+" "+s.startTime+"–"+s.endTime+" ("+fmtHM(s.minutes)+")"+"</span>"+(open && vaultWritable() ? "<button type=\"button\" class=\"ghost sm\" data-act=\"trdone\">"+tx("Tasks.md에서 완료 표시")+"</button>" : '');
}
async function trMarkDone(btn){
  const link = trLast && trLast.link; if (!link) return;
  const task = vaultTasks.find(x=>(link.id && x.id === link.id) || (!link.id && x.raw === link.raw));
  if (!task){ toast(tx("Tasks.md에서 그 항목을 찾지 못했습니다 — 새로고침 뒤 할 일 카드에서 체크해 주세요.")); return; }
  btn.disabled = true;
  const res = await vaultApply([{ type:"toggle", id: task.id, line: task.line, raw: task.raw, done: true }]);
  btn.disabled = false;
  if (!res){ toast(tx("볼트에 반영하지 못했습니다. 연결을 확인해 주세요.")); return; }
  if (!res.ok){ toast(tx("볼트 반영 실패: {v}",{v:(res.error || tx("알 수 없음"))})); fetchVaultTasks({silent:true}); return; }
  renderAll();
  toast(tx("'{trTaskText}' 완료로 표시했습니다.",{trTaskText:trTaskText(task)}));
  scheduleVaultVerify(task.id, true);
}

/* 고르기 목록·후보 — Tasks.md 미완료 항목을 과목별로 묶는다(가까운 기한 순) */
let trSubjTyped = false;
function renderTrPick(){
  const sel = document.getElementById("trPick"); if (!sel) return;
  sel.hidden = !vaultWritable();   /* 브리지가 없으면 직접 입력만 */
  const keep = sel.value;
  const groups = [];
  trOpenTasks().slice().sort((a,b)=>(vtDate(a)||"9999-99-99").localeCompare(vtDate(b)||"9999-99-99"))
    .forEach(x=>{
      const name = trTaskSubject(x) || tx("(제목 없음)");
      let g = groups.find(y=>y.name === name);
      if (!g){ g = { name, items:[] }; groups.push(g); }
      g.items.push(x);
    });
  const key = trKey;
  sel.innerHTML = '<option value="">'+(vaultAt ? (groups.length ? tx("Tasks.md 미완료 {n}개에서 고르기",{n:trOpenTasks().length}) : tx("Tasks.md에 미완료 항목이 없습니다")) : (vaultErr ? tx("Tasks.md를 불러오지 못했습니다") : tx("Tasks.md 불러오는 중…")))+'</option>'+
    groups.map(g=>'<optgroup label="'+esc(g.name)+'">'+g.items.map(x=>{
      const d = vtDate(x);
      return '<option value="'+esc(key(x))+'">'+(d ? shortDate(d)+" · " : "")+esc(trTaskText(x))+'</option>';
    }).join("")+'</optgroup>').join("");
  if (keep && sel.querySelector('option[value="'+CSS.escape(keep)+'"]')) sel.value = keep;
  document.getElementById("trSubjectList").innerHTML = trSubjects().map(n=>'<option value="'+esc(n)+'"></option>').join("");
  const subj = document.getElementById("trSubject").value.trim();
  /* 시험 → 과목 차례로 고르기. 입력칸(#trSubject)은 늘 값의 원본이고 '직접 입력…'일 때만 보인다 */
  const one = document.getElementById("trLv1"), two = document.getElementById("trLv2");
  const h = subjStepHtml(subj, trSubjTyped);
  const typed = trSubjTyped || !h.any;   /* 고를 과목이 하나도 없으면 입력칸만 */
  one.hidden = !h.any; two.hidden = typed || !h.kids.length;
  setHtmlIfChanged(one, h.one); setHtmlIfChanged(two, h.two);
  one.value = typed ? "__type" : subjLevels(subj)[0]; two.value = typed ? "" : (subjLevels(subj)[1] || "");
  document.getElementById("trSubject").hidden = !typed;
  document.getElementById("trTaskList").innerHTML = trOpenTasks()
    .filter(x=>!subj || trTaskSubject(x) === subj || subjLevels(trTaskSubject(x))[0] === subj)
    .map(x=>'<option value="'+esc(trTaskText(x))+'"></option>').join("");
}
function renderTracker(){
  const card = document.getElementById("cardTime"); if (!card) return;
  const running = !!trRun;
  /* 기록 중에도 과목·할 일을 고칠 수 있다 — 고치면 진행 중인 기록(trRun)에 바로 반영한다 */
  document.querySelectorAll("#trModes button").forEach(b=>{
    const on = b.dataset.tmode === trMode();
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.disabled = running;
  });
  if (running){
    const a = document.activeElement;   /* 입력 중인 칸은 덮어쓰지 않는다 */
    const se = document.getElementById("trSubject"), te = document.getElementById("trTask");
    if (a !== se) se.value = trRun.subject;
    if (a !== te) te.value = trRun.task;
    trSub = trRun.sub || "";
  }
  renderTrPick();
  renderTrSubs();
 
  renderTrRecent();
  const t = today();
  const todayMin = S.sessions.filter(x=>x.date===t).reduce((a,x)=>a+x.minutes,0);
  /* 포모도로 횟수는 집중 구간을 끝까지 채운 것만 센다(중간에 끝낸 구간은 시간만 합계에 들어간다) */
  const pomoN = S.sessions.filter(x=>x.date===t && x.mode==="pomo" && x.minutes >= pomoMin("pomoWork")).length;
  document.getElementById("trToday").textContent = tx("오늘 {fmtClock}{opt}",{fmtClock:fmtClock(todayMin),opt:(pomoN ? " "+tx("· 포모도로 {pomoN}회",{pomoN:pomoN}) : "")});
  renderTrAfter();
  trPaint();
  renderLedger();   /* 기록을 시작·종료하면 머리말 칸도 바로 바뀐다 */
}

/* 세부 과목 칩 — 설정에 세부 과목을 적은 과목을 골랐을 때만 보인다. 할 일 글에서 찾은 것이 켜져 있고, 누르면 바꾼다 */
function renderTrSubs(){
  const box = document.getElementById("trSubs"); if (!box) return;
  const subject = canonSubject(document.getElementById("trSubject").value.trim()), subs = subsOf(subject);
  box.hidden = !subs.length;
  const on = subPick(subject, document.getElementById("trTask").value, trSub);
  setHtmlIfChanged(box, '<span class="mini">'+esc(tx("세부 과목"))+'</span>'+subs.map(x=>'<button type="button" class="wchip'+(x.name === on ? " on" : "")+'" data-sub="'+esc(x.name)+'" aria-pressed="'+(x.name === on)+'">'+esc(x.name)+'</button>').join(""));
}
document.getElementById("trSubs").addEventListener("click", e=>{
  const b = e.target.closest("[data-sub]"); if (!b) return;
  const name = b.dataset.sub;
  trSub = trSub === name ? "" : name;
  trSyncRun(); renderTrSubs();
  const again = [...document.querySelectorAll("#trSubs [data-sub]")].find(x=>x.dataset.sub === name); if (again) again.focus();
});
/* ── 섞은 과목 줄 — 타임테이블의 고치기 줄에서만 쓴다(기록을 시작할 때는 과목 하나만 고른다).
   p = { subject, sub, typed } ── */
function subOpts(subject, task, sub){
  const auto = subInfer(subject, task);
  return '<option value="">'+esc(auto ? tx("자동: {sub}",{sub:auto}) : tx("세부 미지정"))+'</option>'+
    subsOf(subject).map(x=>'<option value="'+esc(x.name)+'"'+(x.name === sub ? " selected" : "")+'>'+esc(x.name)+'</option>').join("");
}
function mixMinHtml(i, min){
  return '<label class="mix-min"><input type="text" inputmode="numeric" maxlength="4" data-f="min" data-pi="'+i+'" aria-label="'+esc(tx("{n}번째 과목 시간(분)",{n:i+1}))+'" autocomplete="off" value="'+min+'">'+esc(tx("분"))+'</label>';
}
function mixRowHtml(p, i, task, min){
  const subj = canonSubject(p.subject.trim()), h = subjStepHtml(p.subject.trim(), !!p.typed), typed = p.typed || !h.any, n = i+2;
  return '<div class="mix-row" data-mi="'+i+'" role="group" aria-label="'+esc(tx("{n}번째 과목",{n:n}))+'">'+
    (h.any ? '<select data-f="lv1" aria-label="'+esc(tx("시험 또는 과목"))+'">'+h.one+'</select>' : "")+
    (!typed && h.kids.length ? '<select data-f="lv2" aria-label="'+esc(tx("과목"))+'">'+h.two+'</select>' : "")+
    (typed ? '<input type="text" data-f="subject" list="trSubjectList" placeholder="'+esc(tx("과목"))+'" aria-label="'+esc(tx("과목"))+'" autocomplete="off" value="'+esc(p.subject)+'">' : "")+
    (subsOf(subj).length ? '<select data-f="sub" aria-label="'+esc(tx("세부 과목"))+'">'+subOpts(subj, task, p.sub)+'</select>' : "")+
    '<span class="mix-end">'+mixMinHtml(i+1, min)+
    '<button type="button" class="icon-btn" data-act="mixdel" title="'+esc(tx("이 과목 빼기"))+'" aria-label="'+esc(tx("이 과목 빼기"))+'">×</button></span></div>';
}
/* 섞은 과목 줄의 입력 → p에 반영. 줄을 다시 그려야 하면 초점을 줄 칸 이름을 돌려준다 */
function mixInput(p, el){
  const f = el.dataset.f, row = el.closest(".mix-row");
  if (f === "sub"){ p.sub = el.value; return ""; }
  p.sub = "";
  if (f === "subject"){ p.subject = el.value; return ""; }
  const one = row.querySelector('[data-f="lv1"]').value;
  p.typed = one === "__type";
  if (!p.typed) p.subject = f === "lv1" ? one : subjJoin(one, el.value);
  return p.typed ? "subject" : "lv2";
}
function mixFocus(box, i, f){
  const row = box.querySelector('.mix-row[data-mi="'+i+'"]'); if (!row) return;
  const el = row.querySelector('[data-f="'+f+'"]') || row.querySelector("[data-f]"); if (el) el.focus();
}
/* 진행 중인 기록의 과목·할 일을 입력칸 값으로 맞춘다(이 기기 localStorage에만 저장) */
function trSyncRun(){
  if (!trRun) return;
  const subject = document.getElementById("trSubject").value.trim();
  const task = document.getElementById("trTask").value.trim();
  /* 1.15에서 여러 과목으로 시작해 아직 재는 중인 기록은 그대로 끝까지 가져간다. 과목을 바꾸면 그 과목 하나로 */
  if (subject !== trRun.subject) delete trRun.mix;
  trRun.subject = subject; trRun.task = task; trRun.sub = trSub;
  trRun.link = (trPicked && trPicked.text === task) ? trPicked : null;
  trStore(); trPaint();
}
/* Tasks.md 항목을 골랐을 때 — 과목·할 일 칸을 채우고 완료 표시 연결을 붙인다 */
function trChoose(x){
  trPicked = { id: x.id || null, line: x.line, raw: x.raw, text: trTaskText(x), subject: trTaskSubject(x) };
  trSubjTyped = false;
  document.getElementById("trSubject").value = trTaskSubject(x);
  document.getElementById("trTask").value = trPicked.text;
  trSub = "";
  trSyncRun(); renderTrPick(); renderTrRecent(); renderTrSubs();
}
document.getElementById("trPick").addEventListener("change", e=>{
  const v = e.target.value;
  if (!v){ trPicked = null; return; }
  const x = trOpenTasks().find(y=>trKey(y) === v);
  if (x) trChoose(x);
});
document.getElementById("trSubject").addEventListener("input", ()=>{ trSub = ""; renderTrPick(); trSyncRun(); renderTrRecent(); renderTrSubs(); });
/* 고르기 칸에서 과목을 바꾼다 — 다른 과목의 할 일을 골라 둔 상태면 그 연결과 할 일 칸을 비운다 */
function trSetSubject(v){
  trSubjTyped = false; trSub = "";
  document.getElementById("trSubject").value = v;
  if (trPicked && trPicked.subject !== v){
    trPicked = null; document.getElementById("trPick").value = ""; document.getElementById("trTask").value = "";
  }
  trSyncRun(); renderTrPick(); renderTrRecent(); renderTrSubs();
}
document.getElementById("trLv1").addEventListener("change", e=>{
  const v = e.target.value;
  if (v === "__type"){
    trSubjTyped = true; renderTrPick();
    const el = document.getElementById("trSubject"); el.focus(); el.select();
    return;
  }
  trSetSubject(v);
  const two = document.getElementById("trLv2"); if (!two.hidden) two.focus();
});
document.getElementById("trLv2").addEventListener("change", e=>{
  trSetSubject(subjJoin(document.getElementById("trLv1").value, e.target.value));
});
document.getElementById("trTask").addEventListener("input", e=>{
  /* 고른 항목과 글자가 달라지면 직접 입력으로 본다 — 완료 표시 연결을 끊는다 */
  if (trPicked && e.target.value.trim() !== trPicked.text){ trPicked = null; document.getElementById("trPick").value = ""; }
  /* 적은 글이 다른 세부 과목을 가리키면 전에 손으로 고른 것은 버린다 */
  if (trSub && subInfer(canonSubject(document.getElementById("trSubject").value.trim()), e.target.value)) trSub = "";
  trSyncRun(); renderTrRecent(); renderTrSubs();
});
document.getElementById("trTask").addEventListener("keydown", e=>{ if (e.key === "Enter" && !trRun) trStart(); });
document.getElementById("trModes").addEventListener("click", e=>{
  const b = e.target.closest("button[data-tmode]"); if (!b || trRun) return;
  try{ localStorage.setItem("dd-tmode", b.dataset.tmode); }catch(err){}
  renderTracker();
});
document.getElementById("trStartBtn").addEventListener("click", ()=>{
  if (!trRun) trStart();
  else if (trRun.mode === "pomo" && trRun.phase !== "focus") trNextFocus();
  else trStop();
});
document.getElementById("trAlt").addEventListener("click", trStop);
document.getElementById("trDiscard").addEventListener("click", trDiscard);
document.getElementById("trAfter").addEventListener("click", e=>{
  const b = e.target.closest('[data-act="trdone"]'); if (b) trMarkDone(b);
});

/* 최근 공부 칩 — 최근 30일 기록에서 (과목, 할 일) 조합을 최신순으로 5개. 한 번 눌러 채운다.
   여러 과목을 섞은 기록은 첫 과목으로 채운다 */
function trRecentList(){
  const from = addDays(today(), -30), seen = {}, out = [];
  S.sessions.filter(x=>x.date >= from)
    .sort((a,b)=>((b.date||"")+" "+(b.startTime||"")).localeCompare((a.date||"")+" "+(a.startTime||"")))
    .forEach(x=>{
      const subject = canonSubject(subjName(x)), task = (x.task||"").trim();
      if (!subject && !task) return;
      const sub = x.sub || "";
      const k = subject+"\u0001"+task+"\u0001"+sub;
      if (seen[k] || out.length >= 5) return;
      seen[k] = 1; out.push({ subject, task, sub });
    });
  return out;
}
function renderTrRecent(){
  const box = document.getElementById("trRecent"); if (!box) return;
  const list = trRecentList();
  const cs = document.getElementById("trSubject").value.trim(), ct = document.getElementById("trTask").value.trim();
  setHtmlIfChanged(box, list.map((w,i)=>{
    const on = w.subject === cs && w.task === ct && w.sub === trSub;
    const label = [partsLabel([w]), w.task].filter(Boolean).join(" · ");
    return '<button type="button" class="wchip'+(on ? " on" : "")+'" data-i="'+i+'" aria-pressed="'+on+'" title="'+esc(label)+'">'+esc(label)+'</button>';
  }).join(""));
  box.hidden = !list.length;
}
document.getElementById("trRecent").addEventListener("click", e=>{
  const b = e.target.closest(".wchip"); if (!b) return;
  const w = trRecentList()[+b.dataset.i]; if (!w) return;
  const x = w.task ? trOpenTasks().find(y=>trTaskText(y) === w.task && trTaskSubject(y) === w.subject) : null;
  if (x){ trChoose(x); if (w.sub){ trSub = w.sub; trSyncRun(); renderTrRecent(); renderTrSubs(); } return; }
  trPicked = null; document.getElementById("trPick").value = "";
  trSubjTyped = false;
  document.getElementById("trSubject").value = w.subject;
  document.getElementById("trTask").value = w.task;
  trSub = w.sub;
  trSyncRun(); renderTrPick(); renderTrRecent(); renderTrSubs();
});

/* Tasks.md에서 고르기 — 과목 칩으로 좁힌 짧은 목록 + 검색. 긴 드롭다운 대신 쓴다 */
let trSheetSubj = "", trSheetQ = "";
function trSheetData(){
  const groups = [];
  trOpenTasks().slice().sort((a,b)=>(vtDate(a)||"9999-99-99").localeCompare(vtDate(b)||"9999-99-99")).forEach(x=>{
    const name = trTaskSubject(x) || tx("(제목 없음)");
    let g = groups.find(y=>y.name === name);
    if (!g){ g = { name, items:[] }; groups.push(g); }
    g.items.push(x);
  });
  trSubjects().forEach(n=>{ if (!groups.some(g=>g.name === n)) groups.push({ name:n, items:[] }); });
  return groups;
}
function renderTrSheet(){
  const groups = trSheetData();
  const q = trSheetQ.trim().toLowerCase();
  if (!groups.some(g=>g.name === trSheetSubj)) trSheetSubj = groups.length ? groups[0].name : "";
  setHtmlIfChanged(document.getElementById("trSheetSubj"), q ? "" :
    groups.map(g=>'<button type="button" class="wchip'+(g.name === trSheetSubj ? " on" : "")+'" data-subj="'+esc(g.name)+'" aria-pressed="'+(g.name === trSheetSubj)+'">'+esc(g.name)+(g.items.length ? ' <b>'+g.items.length+'</b>' : '')+'</button>').join(""));
  const row = x=>{
    const d = vtDate(x);
    return '<button type="button" class="pick-item" data-key="'+esc(trKey(x))+'"><span class="pi-t">'+esc(trTaskText(x))+'</span><span class="pi-m">'+
      esc(subjFull(trTaskSubject(x), subInfer(trTaskSubject(x), trTaskText(x))))+(d ? " · "+esc(shortDate(d)) : "")+'</span></button>';
  };
  let html = "";
  if (q){
    const hit = trOpenTasks().filter(x=>(trTaskText(x)+" "+trTaskSubject(x)).toLowerCase().indexOf(q) > -1);
    html = hit.length ? hit.map(row).join("") : "<div class=\"empty\">"+tx("찾는 항목이 없습니다.")+"</div>";
  } else {
    const g = groups.find(y=>y.name === trSheetSubj);
    if (g){
      html = "<button type=\"button\" class=\"pick-item subj-only\" data-subj-only=\""+esc(g.name)+"\"><span class=\"pi-t\">"+tx("{name} (할 일 없이 과목만)",{name:esc(g.name)})+"</span></button>"+(g.items.length ? g.items.map(row).join("") : "<div class=\"empty\">"+tx("미완료 항목이 없습니다.")+"</div>");
    } else html = "<div class=\"empty\">"+tx("Tasks.md에 과목이 없습니다.")+"</div>";
  }
  setHtmlIfChanged(document.getElementById("trSheetList"), html);
}
function openTrSheet(){
  const cur = document.getElementById("trSubject").value.trim();
  trSheetSubj = cur; trSheetQ = "";
  document.getElementById("trSheetQ").value = "";
  renderTrSheet();
  document.getElementById("trSheet").classList.add("on");
  document.getElementById("trSheetList").scrollTop = 0;
}
function closeTrSheet(){ document.getElementById("trSheet").classList.remove("on"); }
document.getElementById("trOpenPick").addEventListener("click", openTrSheet);
document.getElementById("trSheetX").addEventListener("click", closeTrSheet);
document.getElementById("trSheet").addEventListener("click", e=>{ if (e.target.id === "trSheet") closeTrSheet(); });
document.addEventListener("keydown", e=>{ if (e.key === "Escape" && document.getElementById("trSheet").classList.contains("on")) closeTrSheet(); });
document.getElementById("trSheetQ").addEventListener("input", e=>{ trSheetQ = e.target.value; renderTrSheet(); });
document.getElementById("trSheetSubj").addEventListener("click", e=>{
  const b = e.target.closest("[data-subj]"); if (!b) return;
  trSheetSubj = b.dataset.subj; renderTrSheet(); document.getElementById("trSheetList").scrollTop = 0;
});
document.getElementById("trSheetList").addEventListener("click", e=>{
  const so = e.target.closest("[data-subj-only]");
  if (so){
    trPicked = null; document.getElementById("trPick").value = "";
    trSubjTyped = false;
    document.getElementById("trSubject").value = so.dataset.subjOnly;
    document.getElementById("trTask").value = ""; trSub = "";
    trSyncRun(); renderTrPick(); renderTrRecent(); renderTrSubs(); closeTrSheet(); return;
  }
  const b = e.target.closest("[data-key]"); if (!b) return;
  const x = trOpenTasks().find(y=>trKey(y) === b.dataset.key);
  if (x){ trChoose(x); closeTrSheet(); }
});

/* "15:55-19:00" 같은 시간 범위 문자열을 분으로 환산 — 타이머를 못 켠 지난 시간을 적을 때.
   구분자는 -, ~, – 모두 허용. 종료가 시작보다 이르면 자정을 넘긴 것으로 본다. */
function parseTimeRange(str){
  const m = String(str||"").trim().match(/^(\d{1,2}):(\d{2})\s*[-~–—]\s*(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h1=+m[1], mi1=+m[2], h2=+m[3], mi2=+m[4];
  if (h1>23||mi1>59||h2>23||mi2>59) return null;
  const start = h1*60+mi1;
  let end = h2*60+mi2;
  if (end<=start) end += 24*60;
  return { startTime:pad(h1)+":"+pad(mi1), endTime:pad(h2)+":"+pad(mi2), minutes:end-start };
}
document.getElementById("sessAdd").addEventListener("click", async ()=>{
  const rangeEl = document.getElementById("sessRange");
  const parsed = parseTimeRange(rangeEl.value);
  if(!parsed){ toast(tx("시간 형식이 올바르지 않습니다. 예: 15:55-19:00")); return; }
  if(parsed.minutes<1){ toast(tx("1분 미만은 기록하지 않습니다.")); return; }
  const date = document.getElementById("sessDate").value || today();
  const subject = canonSubject(document.getElementById("trSubject").value.trim());
  const task = document.getElementById("trTask").value.trim();
  const sess = mixApply({ id:uid(), subject, task, date, minutes:parsed.minutes,
    startTime:parsed.startTime, endTime:parsed.endTime,
    at:new Date().toISOString(), manual:true }, [{ subject, sub:trSub }]);
  S.sessions.push(sess);
  rangeEl.value = "";
  save(); renderAll();
  toast(tx("{fmtHM} 기록했습니다{opt}.",{fmtHM:fmtHM(parsed.minutes),opt:(subject||task ? " — " + sessTitle(sess) : "")}));
  if (S.settings.logSessions) await logSessionToCalendar(sessTitle(sess), parsed.minutes, date, parsed.startTime);
});
document.getElementById("sessRange").addEventListener("keydown", e=>{
  if(e.key==="Enter") document.getElementById("sessAdd").click();
});
/* 그날 기록된 시간 범위를 시간순으로 보여줘서, 하루를 돌아볼 수 있게 한다.
   시작·종료 시각이 있는 기록만 대상 — 옛 데이터 중 시간 없이 분량만 있던
   기록은 과목별 합계에는 잡히지만 타임테이블에는 나타나지 않는다. */
let ttEdit = null;   /* 타임테이블에서 고치는 중인 기록 { id, subject, sub, task, range } — 아래 '기록 고치기' 참고 */
/* 고치기 줄의 세부 과목 칸 — 첫 항목은 '자동'(할 일 글에서 찾음). 세부 과목이 없는 과목이면 숨긴다 */
function ttSubOpts(){ return subOpts(canonSubject(ttEdit.subject.trim()), ttEdit.task, ttEdit.sub); }
function ttSubHtml(){
  return '<select class="tt-e-sub" data-f="sub" aria-label="'+esc(tx("세부 과목"))+'"'+(subsOf(canonSubject(ttEdit.subject.trim())).length ? "" : " hidden")+'>'+ttSubOpts()+'</select>';
}
/* 섞은 과목의 나눈 시간 — ttEdit.mins가 없으면 똑같이 나눈다. 순서는 첫 과목, 더한 과목들 */
function ttTotal(){ const p = parseTimeRange(ttEdit.range); return p ? p.minutes : ttEdit.total; }
function ttMins(){ return ttEdit.mins || mixSplit(ttTotal(), [1].concat(ttEdit.mix.map(()=>1))); }
/* 한 과목의 시간을 적으면 아직 손대지 않은 과목이 나머지를 나눠 갖는다. 모두 손댔으면 가장 먼저 적은 것을 맞춘다 */
function ttMinSet(i, v){
  const cur = ttMins().slice(); cur[i] = Math.max(0, Math.round(Number(v)) || 0);
  ttEdit.held = ttEdit.held.filter(j=>j !== i).concat(i);
  if (ttEdit.held.length >= cur.length) ttEdit.held.shift();
  const free = cur.map((_,j)=>j).filter(j=>ttEdit.held.indexOf(j) < 0);
  const rest = Math.max(0, ttTotal() - ttEdit.held.reduce((a,j)=>a+cur[j], 0));
  mixSplit(rest, free.map(j=>cur[j])).forEach((m,k)=>{ cur[free[k]] = m; });
  ttEdit.mins = cur; ttMinShow(i);
}
function ttMinShow(skip){
  const m = ttMins();
  document.querySelectorAll('#ttList .tt-edit [data-f="min"]').forEach(el=>{ if (+el.dataset.pi !== skip) el.value = m[+el.dataset.pi]; });
}
function ttMixHtml(){
  const m = ttMins(), n = ttEdit.mix.length;
  return (n ? mixMinHtml(0, m[0]) : "")+ttEdit.mix.map((p,i)=>mixRowHtml(p, i, ttEdit.task, m[i+1])).join("")+
    (n ? '<span class="mini tt-e-note">'+esc(tx("한 과목의 시간을 고치면 나머지가 맞춰집니다."))+'</span>' : "");
}
/* 여러 과목을 함께 한 기록이면 이미 있는 과목을 하나 더 고른다 — 새 과목을 만드는 단추가 아니다. 취소·저장과 한 줄에 둔다 */
function ttMixAddHtml(){
  return ttEdit.mix.length < MIX_MAX-1 ? '<button type="button" class="ghost sm" data-act="mixadd">'+esc(tx("+ 함께 한 과목"))+'</button>' : "";
}
function ttTyped(){ return !!ttEdit.typed || !subjSteps(ttEdit.subject).groups.length; }
/* 고치기 줄의 시험 · 과목 칸 — 위 입력칸과 같은 방식 */
function ttStepHtml(){
  const h = subjStepHtml(ttEdit.subject.trim(), !!ttEdit.typed);
  return '<select class="tt-e-lv1" data-f="lv1" aria-label="'+esc(tx("시험 또는 과목"))+'"'+(h.any ? "" : " hidden")+'>'+h.one+'</select>'+
    '<select class="tt-e-lv2" data-f="lv2" aria-label="'+esc(tx("과목"))+'"'+(!ttEdit.typed && h.kids.length ? "" : " hidden")+'>'+h.two+'</select>';
}
function ttSubSync(){
  const el = document.querySelector("#ttList .tt-e-sub"); if (!el) return;
  el.innerHTML = ttSubOpts(); el.hidden = !subsOf(canonSubject(ttEdit.subject.trim())).length;
}
function renderTimetable(){
  const date = document.getElementById("sessDate").value || today();
  document.getElementById("ttHead").textContent =
    (date===today() ? tx("오늘의 타임테이블") : tx("{shortDate} 타임테이블",{shortDate:shortDate(date)}));
  const rows = S.sessions.filter(x=>x.date===date && x.startTime && x.endTime)
    .sort((a,b)=>a.startTime.localeCompare(b.startTime));
  if (ttEdit && !rows.some(x=>x.id===ttEdit.id)) ttEdit = null;
  const list = document.getElementById("ttList");
  const hadFocus = ttEdit && list.contains(document.activeElement) ? document.activeElement : null;
  const hadRow = hadFocus && hadFocus.closest(".mix-row");
  const hadSel = hadFocus && hadFocus.dataset.f ? (hadRow ? '.mix-row[data-mi="'+hadRow.dataset.mi+'"] ' : ".tt-edit > ")+(hadFocus.dataset.f === "min" && !hadRow ? ".mix-min " : "")+'[data-f="'+hadFocus.dataset.f+'"]' : "";
  list.innerHTML = rows.length ? rows.map(x=>{
    const name = subjName(x), parts = sessParts(x), many = parts.length > 1;
    if (ttEdit && ttEdit.id === x.id){
      return "<div class=\"tt-edit\" data-id=\""+x.id+"\">"+ttStepHtml()+"<input type=\"text\" class=\"tt-e-subj\" data-f=\"subject\"" + (ttTyped() ? "" : " hidden")+" list=\"trSubjectList\" placeholder=\""+tx("과목")+"\" aria-label=\""+tx("과목")+"\" autocomplete=\"off\" value=\""+esc(ttEdit.subject)+"\">"+ttSubHtml()+ttMixHtml()+"<input type=\"text\" class=\"tt-e-range\" data-f=\"range\" inputmode=\"numeric\" placeholder=\"15:55-19:00\" aria-label=\""+tx("시간 범위")+"\" autocomplete=\"off\" value=\""+esc(ttEdit.range)+"\"><input type=\"text\" class=\"tt-e-task\" data-f=\"task\" placeholder=\""+tx("할 일")+"\" aria-label=\""+tx("할 일")+"\" autocomplete=\"off\" value=\""+esc(ttEdit.task)+"\"><span class=\"tt-e-btns\">"+ttMixAddHtml()+"<button type=\"button\" class=\"ghost sm\" data-act=\"cancelsess\">"+tx("취소")+"</button><button type=\"button\" class=\"btn sm\" data-act=\"savesess\">"+tx("저장")+"</button></span></div>";
    }
    return "<div class=\"tt-row\" data-id=\""+x.id+"\"><span class=\"tt-time\">"+x.startTime+"–"+x.endTime+"</span><span class=\""+"tt-subj"+(many ? " many" : "")+(name && name!==tx("삭제된 과목")?"":" gone")+"\">"+(many ? parts.map(p=>'<span class="tt-part">'+esc(subjFull(p.subject, subPick(p.subject, x.task, p.sub)))+' <b>'+esc(fmtHM(p.min))+'</b></span>').join("")+
        '<span class="tt-many">'+esc(tx("여러 과목")+" · "+(x.mix.every(p=>p.min > 0) ? tx("시간 직접 나눔") : tx("시간 똑같이 나눔")))+'</span>'
      : esc(name ? subjFull(name, sessSub(x)) : tx("과목 없음")))+(x.task ? '<span class="tt-task">'+esc(x.task)+'</span>' : '')+"</span><span class=\"tt-dur\">"+(x.mode==="pomo" ? "<span class=\"tt-pomo\" title=\""+tx("포모도로")+"\">P</span>" : '')+fmtHM(x.minutes)+"</span><button class=\"icon-btn\" data-act=\"editsess\" title=\""+tx("수정")+"\" aria-label=\""+tx("수정")+"\">✎</button><button class=\"icon-btn\" data-act=\"delsess\" title=\""+tx("삭제")+"\" aria-label=\""+tx("삭제")+"\">×</button></div>";
  }).join("") : "<div class=\"empty\">"+tx("이 날짜에 기록된 시간이 없습니다.")+"</div>";
  /* 동기화 등으로 다시 그려져도 고치던 칸에 커서를 돌려준다 */
  if (hadSel){ const el = list.querySelector(hadSel); if (el) el.focus(); }
}

/* ── 타임테이블 기록 고치기 — 과목·할 일·시간 범위를 그 줄에서 바로 고친다.
   입력 중인 값은 ttEdit에 두어, 다른 이유로 목록을 다시 그려도 사라지지 않게 한다 */
function startSessEdit(id){
  const x = S.sessions.find(y=>y.id===id); if (!x) return;
  ttEdit = { id, subject: subjName(x) === tx("삭제된 과목") ? "" : subjName(x), sub: x.sub || "", task: x.task || "",
    range: x.startTime + "-" + x.endTime, total: x.minutes, held: [] };
  const parts = sessParts(x);
  ttEdit.mix = parts.slice(1).map(p=>({ subject:p.subject, sub:p.sub }));
  ttEdit.mins = parts.length > 1 && x.mix.every(p=>p.min > 0) ? parts.map(p=>p.min) : null;
  renderTimetable();
  const el = document.querySelector('#ttList .tt-edit [data-f="task"]');
  if (el){ el.focus(); try{ el.setSelectionRange(el.value.length, el.value.length); }catch(e){} }
}
function cancelSessEdit(){ ttEdit = null; renderTimetable(); }
function saveSessEdit(){
  if (!ttEdit) return;
  const x = S.sessions.find(y=>y.id===ttEdit.id);
  if (!x){ cancelSessEdit(); return; }
  const parsed = parseTimeRange(ttEdit.range);
  if (!parsed){ toast(tx("시간 형식이 올바르지 않습니다. 예: 15:55-19:00")); return; }
  const task = ttEdit.task.trim(), all = [{ subject:ttEdit.subject, sub:ttEdit.sub }].concat(ttEdit.mix);
  const mins = ttEdit.mix.length ? ttEdit.mins : null, even = mixSplit(parsed.minutes, all.map(()=>1));
  /* 과목을 안 고른 줄은 빠지므로 시간도 보지 않는다 */
  const used = all.map((p,i)=>i).filter(i=>all[i].subject.trim());
  if (mins && used.length > 1 && (used.some(i=>!(mins[i] > 0)) || mins.reduce((a,m)=>a+m,0) !== parsed.minutes)){
    toast(tx("과목마다 1분 이상, 모두 더해 {fmtHM}이 되게 적어 주세요.",{fmtHM:fmtHM(parsed.minutes)})); return;
  }
  if (mins && String(mins) !== String(even)) all.forEach((p,i)=>{ all[i] = Object.assign({}, p, { min:mins[i] }); });
  const next = mixApply({}, all), subject = next.subject, sub = next.sub || "";
  const changed = subject !== subjName(x) || sub !== (x.sub||"") || JSON.stringify(next.mix) !== JSON.stringify(x.mix) || task !== (x.task||"") ||
    parsed.startTime !== x.startTime || parsed.endTime !== x.endTime;
  if (!changed){ cancelSessEdit(); return; }
  snapUndo(["sessions"]);
  /* 옛 기록의 subjectId는 글자 과목으로 바꾼다. 할 일 글자를 바꾸면 Tasks.md 항목 연결(taskId)은 끊는다 */
  if (task !== (x.task||"")) delete x.taskId;
  delete x.subjectId;
  if (sub) x.sub = sub; else delete x.sub;
  if (next.mix) x.mix = next.mix; else delete x.mix;
  Object.assign(x, { subject, task, startTime: parsed.startTime, endTime: parsed.endTime,
    minutes: parsed.minutes, editedAt: new Date().toISOString() });
  ttEdit = null;
  save(); renderAll();
  const note = S.settings.logSessions ? " "+tx("캘린더에 남긴 일정은 그대로입니다.") : "";
  offerUndo(tx("기록을 고쳤습니다.{note}",{note:note}));   /* 데스크톱에서는 토스트로만 보인다 */
}
document.getElementById("ttList").addEventListener("input", e=>{
  const f = e.target.dataset && e.target.dataset.f;
  if (ttEdit && f === "min"){ ttMinSet(+e.target.dataset.pi, e.target.value); return; }
  const mr = ttEdit && f && e.target.closest(".mix-row");
  if (mr){
    const to = mixInput(ttEdit.mix[+mr.dataset.mi], e.target);
    if (to){ renderTimetable(); mixFocus(document.getElementById("ttList"), mr.dataset.mi, to); }
    return;
  }
  if (ttEdit && (f === "lv1" || f === "lv2")){
    const one = document.querySelector("#ttList .tt-e-lv1").value;
    ttEdit.typed = one === "__type";
    if (!ttEdit.typed){ ttEdit.subject = f === "lv1" ? one : subjJoin(one, e.target.value); ttEdit.sub = ""; }
    renderTimetable();
    const to = document.querySelector("#ttList "+(ttEdit.typed ? ".tt-e-subj" : f === "lv1" && !document.querySelector("#ttList .tt-e-lv2").hidden ? ".tt-e-lv2" : ".tt-e-"+f));
    if (to) to.focus();
    return;
  }
  if (ttEdit && f){ ttEdit[f] = e.target.value; if (f === "subject" || f === "task") ttSubSync();
    if (f === "range" && ttEdit.mix.length && parseTimeRange(ttEdit.range)){
      if (ttEdit.mins){ ttEdit.mins = mixSplit(ttTotal(), ttEdit.mins); ttEdit.held = []; }
      ttMinShow();
    } }
});
document.getElementById("ttList").addEventListener("keydown", e=>{
  if (!ttEdit || !e.target.dataset.f) return;
  if (e.key === "Enter"){ e.preventDefault(); saveSessEdit(); }
  else if (e.key === "Escape"){ e.preventDefault(); cancelSessEdit(); }
});
document.getElementById("sessDate").addEventListener("change", ()=>{ ttEdit = null; renderTimetable(); });
document.getElementById("ttList").addEventListener("click", e=>{
  const act = e.target.closest("button[data-act]"); if (!act) return;
  if (act.dataset.act === "editsess"){ startSessEdit(act.closest(".tt-row").dataset.id); return; }
  if (act.dataset.act === "mixadd" || act.dataset.act === "mixdel"){
    const list = document.getElementById("ttList");
    if (act.dataset.act === "mixadd") ttEdit.mix.push({ subject:"", sub:"" });
    else ttEdit.mix.splice(+act.closest(".mix-row").dataset.mi, 1);
    ttEdit.mins = null; ttEdit.held = [];   /* 과목 수가 바뀌면 다시 똑같이 나눈다 */
    renderTimetable();
    if (act.dataset.act === "mixadd") mixFocus(list, ttEdit.mix.length-1, "lv1"); else list.querySelector('[data-act="mixadd"]').focus();
    return;
  }
  if (act.dataset.act === "savesess"){ saveSessEdit(); return; }
  if (act.dataset.act === "cancelsess"){ cancelSessEdit(); return; }
  const btn = act.dataset.act === "delsess" ? act : null; if(!btn) return;
  const id = btn.closest(".tt-row").dataset.id;
  snapUndo(["sessions"]);
  S.sessions = S.sessions.filter(x=>x.id!==id);
  save(); renderAll();
  offerUndo(tx("공부 기록을 삭제했습니다."));
});
/* CSP(style-src-attr)에 'unsafe-inline'이 없어 HTML 문자열 속 style="…"은 막힌다.
   크기·위치는 data-sw(너비 %)·data-sy(top px)·data-sh(height px) 숫자로 적고,
   innerHTML을 넣은 직후 applySizes(그 요소)로 CSSOM(el.style)에 옮긴다. 숫자만 받는다. */
function applySizes(root){
  if (!root) return;
  root.querySelectorAll("[data-sw],[data-sy],[data-sh]").forEach(el=>{
    const d = el.dataset, n = v=>{ const x = parseFloat(v); return isFinite(x) ? x : 0; };
    if (d.sw != null) el.style.width = n(d.sw) + "%";
    if (d.sy != null) el.style.top = n(d.sy) + "px";
    if (d.sh != null) el.style.height = n(d.sh) + "px";
  });
}
function barSet(elId, from, to){
  const el = document.getElementById(elId);
  const tree = subjTree(S.sessions.filter(x=>x.date>=from && x.date<=to).map(x=>({ x, k:"min" })));
  if(!tree.length){ el.innerHTML = "<div class=\"empty\">"+tx("아직 기록이 없습니다.")+"</div>"; return; }
  const max = tree[0].min;
  el.innerHTML = subjRows(tree).map(x=>
    '<div class="bar-row lv'+x.lv+'"><div class="name'+(x.gone?" gone":"")+'" title="'+esc(subjFull(x.name, x.only))+'">'+subjRowName(x)+'</div>'+
    '<div class="track"><div class="fill'+(x.gone?" gone":"")+'" data-sw="'+Math.max(3,(x.min/max)*100)+'"></div></div>'+
    '<div class="val">'+fmtClock(x.min)+'</div>'+subjSubLine(x)+'</div>').join("");
  applySizes(el);
}

/* ══ 공부 계획 → Tasks.md ══════════════════════
   공부 계획은 Tasks.md에서 관리한다. 이 기기에 남은 진행 중 계획은
   할 일 카드의 안내 줄에서 한 번에 옮긴다. 옮긴 계획은 지우지 않고 migratedOn만 붙인다
   (JSON 내보내기에 남는다). 보류·완료한 계획은 옮기지 않는다. */
function plansLeft(){ return (S.plans||[]).filter(p=>!p.done && !p.paused && !p.migratedOn); }
function renderPlanMigrate(){
  const row = document.getElementById("planMigrateRow"); if (!row) return;
  const n = plansLeft().length;
  row.hidden = !(n && vaultWritable() && vaultAt);
  if (!row.hidden) document.getElementById("planMigrateText").innerHTML =
    tx("이 기기에 공부 계획")+" <b>"+tx("{n}개",{n:n})+"</b>"+tx("가 남아 있습니다. 계획은 이제 Tasks.md에서 관리합니다.");
}
document.getElementById("planMigrate").addEventListener("click", async ()=>{
  const list = plansLeft().slice(0, 50);
  if (!list.length) return;
  const section = document.getElementById("todoTag").value || vaultDefSec();
  const msg = tx("공부 계획 {n}개를 Tasks.md의 '{section}' 섹션으로 옮길까요?\n\n· 과목 이름을 앞에 붙이고, 마감일이 있으면 📅로 넣습니다.\n· 섹션을 바꾸려면 위 할 일 입력의 '섹션'을 먼저 골라 주세요.\n· 보류·완료한 계획은 옮기지 않습니다(JSON 내보내기에는 남아 있습니다).",{n:list.length,section:section});
  if (!(await confirmDialog(msg))) return;
  const ops = list.map(p=>{
    const subj = subjName(p);
    const op = { type:"add", section, text: (subj && subj!==tx("삭제된 과목") ? subj+" — " : "") + p.goal };
    if (p.deadline) op.due = p.deadline;
    return op;
  });
  const res = await vaultApply(ops);
  if (!res){ toast(tx("볼트에 반영하지 못했습니다. 연결을 확인해 주세요 — 같은 항목이 들어갔을 수 있으니 Tasks.md를 먼저 확인해 주세요.")); return; }
  if (!res.ok){ toast(tx("옮기기 실패: {v}",{v:(res.error || tx("알 수 없음"))})); return; }
  list.forEach(p=>{ p.migratedOn = today(); });
  save(); renderAll();
  toast(tx("공부 계획 {n}개를 Tasks.md로 옮겼습니다.",{n:list.length}));
});

/* ══ 습관 ═══════════════════════════════════════════════ */
/* '+ 습관'으로 카드 맨 위에 입력 줄을 연다(예전에는 카드 맨 아래 접힌 '습관 관리' 안에 있었다) */
function hbAddShow(on, focus){
  const row = document.getElementById("hbAddRow"), btn = document.getElementById("hbAddOpen");
  row.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false");
  if (on && focus) document.getElementById("habitName").focus();
}
document.getElementById("hbAddOpen").addEventListener("click", ()=>{
  hbAddShow(document.getElementById("hbAddRow").hidden, true);
});
document.getElementById("habitAdd").addEventListener("click", ()=>{
  const el = document.getElementById("habitName");
  const name = el.value.replace(/\s+/g, " ").trim(); if(!name){ el.focus(); return; }
  S.habits.push({ id:uid(), name, log:{} }); el.value="";
  save(); renderAll(); hbAddShow(false);
  toast(tx("'{name}'을 추가했습니다 — ⋯에서 하는 요일을 정하고 세트 입력·수면 자동 체크를 붙일 수 있습니다.",{name:name}));
});
document.getElementById("habitName").addEventListener("keydown", e=>{
  if(e.key==="Enter" && !e.isComposing) document.getElementById("habitAdd").click();
  if(e.key==="Escape"){ e.target.value = ""; hbAddShow(false); document.getElementById("hbAddOpen").focus(); }
});
/* 쉬는 날(hbOff: 쉬는 기간·쉬는 요일)은 연속을 끊지도, 늘리지도 않는다 */
function streaks(h){
  const t = today();
  let cur = 0;
  for (let i = h.log[t] ? 0 : 1; i < 400; i++){
    const d = addDays(t,-i);
    if (h.log[d]) cur++; else if (!hbOff(h, d)) break;
  }
  let best = 0, run = 0;
  for (let i = 399; i >= 0; i--){
    const d = addDays(t,-i);
    if (h.log[d]){ run++; best = Math.max(best, run); } else if (!hbOff(h, d)) run = 0;
  }
  return { cur, best };
}
/* ══ 오늘 계획 ═════════════════════════════════════════
   요일별 틀의 원본은 vault의 주간-틀.md 하나다. 브리지 getRoutine이 '블록' 표를
   JSON으로 주고, 이 카드는 그것을 날짜에 펼쳐 구글 일정과 한 시간축에 놓는다.
   - 블록마다 '과목'이 Tasks.md ### 제목과 맞는 열린 할 일을 붙인다(체크는 할 일에).
   - 밀리면 감축(최소판 분만) / 연기(다음 버퍼 블록으로) / 건너뜀(오늘만, 할 일은 그대로) — 고른 것은 S.dayPlan[날짜][블록]에 남는다(기기 간 동기화).
   - Tasks.md의 #밀리면뺌 할 일은 '빼기'로 [-] ❌ 날짜 — 밀려서 뺌이 된다(브리지 cancel).
   틀 자체(routineData)는 S에 넣지 않는다 — 원본이 둘이 되지 않게. 마지막으로 읽은 것만
   이 기기 localStorage에 두어 오프라인에서도 보이게 한다. */
const ROUTINE_SCHEMA = 1;
const DAY_KIND = { get class(){ return tx("수업"); }, get study(){ return tx("공부"); }, get fixed(){ return tx("고정"); }, get buffer(){ return tx("버퍼"); } };
const DAY_CACHE = "dd-routine";
let routineData = null, routineAt = null, routineErr = null, dayOffset = 0, dayBusy = false;
/* 보기: "0" 오늘 · "1" 내일 · "w" 주간(dayOffset = 고른 요일, 0~6). 주간 보기는 기기마다 기억한다 */
let dayView = "0";
try{ if (localStorage.getItem("dd-day-view") === "w") dayView = "w"; }catch(e){}
try{ const c = JSON.parse(localStorage.getItem(DAY_CACHE) || "null"); if (c && c.schema === ROUTINE_SCHEMA) routineData = c; }catch(e){}

function routineErrorText(res){
  if (res && /알 수 없는 요청/.test(res.error||"") && /getRoutine/.test(res.error||"")) return bridgeHint();
  if (res && res.ok && res.schema !== ROUTINE_SCHEMA) return tx("브리지 응답 형식이 다릅니다 — {hint}",{hint:bridgeHint()});
  if (res && res.ok && !Array.isArray(res.blocks)) return tx("웹 앱 응답에 블록이 없습니다");
  return vaultErrorText(res);
}
/* 브리지 응답(getRoutine·applyRoutine 공통)을 틀 데이터로. v20 브리지만 raw·removed·writable을 준다 */
function setRoutineData(res){
  routineErr = null;
  routineData = { schema: res.schema, blocks: res.blocks, config: res.config || null,
    warnings: Array.isArray(res.warnings) ? res.warnings : [], modifiedTime: res.modifiedTime || null,
    removed: Array.isArray(res.removed) ? res.removed : [], v20: Array.isArray(res.removed), writable: res.writable !== false,
    dated: Array.isArray(res.dated) ? res.dated : [], v21: Array.isArray(res.dated) };
  routineAt = new Date();
  try{ localStorage.setItem(DAY_CACHE, JSON.stringify(routineData)); }catch(e){}
}
async function fetchRoutine(opts){
  opts = opts || {};
  if (!goalsLinked()){ renderDay(); return; }
  const res = await bridgeFetch({ action:"getRoutine" });
  if (!res || !res.ok || res.schema !== ROUTINE_SCHEMA || !Array.isArray(res.blocks)){
    routineErr = routineErrorText(res); renderDay();
    if (!opts.silent) toast(tx("주간 틀을 불러오지 못했습니다 — {routineErr}",{routineErr:routineErr}));
    return;
  }
  setRoutineData(res);
  renderDay();
  if (!opts.silent) toast(tx("주간 틀 블록 {n}개를 불러왔습니다.",{n:res.blocks.length}));
}

function dayDow(d){ return new Date(d+"T00:00:00").getDay(); }
/* 블록 키는 주간 틀의 원래 시작 시각으로 — 오늘 안에서 옮겨도 키는 그대로다 */
function dayBlockKey(b){ return b.key || (b.start + "|" + b.title); }
function dayBlocksOn(d){
  if (!routineData) return [];
  if (dayIsDated(d)) return dayDatedOn(d);
  const w = dayDow(d);
  return routineData.blocks.filter(b=>b.days.indexOf(w) > -1);
}
/* 날짜별 블록(주간-틀.md '## 날짜별 블록', 브리지 v21) — 그 날짜에 행이 하나라도 있으면 그 날은 매주 표 대신 그 행들만 쓴다.
   Claude가 시험 주 같은 날짜별 계획을 적고, '이 날만' 수정·메모도 여기에 쓴다 */
function dayIsDated(d){ return !!(routineData && Array.isArray(routineData.dated) && routineData.dated.some(x=>x.date === d)); }
function dayDatedOn(d){
  const w = dayDow(d);
  return routineData.dated.filter(x=>x.date === d).map(x=>Object.assign({}, x, { days:[w], dated:true }));
}
function dayPlanOf(d){ return (S.dayPlan||{})[d] || {}; }
/* 그 날 실제로 놓일 블록 — S.dayPlan[날짜][키].at(분)이 있으면 그 시각으로 옮긴다(길이 유지) */
function dayEffBlocks(d){
  const pl = dayPlanOf(d);
  /* 날짜별 행은 이미 그날의 실제 시각이다 — 옮김(at·dur)·옮겨 옴을 얹지 않는다 */
  if (dayIsDated(d)) return dayBlocksOn(d).map(b=>Object.assign({}, b, { key: b.start + "|" + b.title, origStart: b.start, origEnd: b.end })).sort((a,b)=>a.start - b.start);
  return dayBlocksOn(d).map(b=>{
    const key = b.start + "|" + b.title, v = pl[key];
    const o = Object.assign({}, b, { key, origStart: b.start, origEnd: b.end });
    /* at = 그날 시작(분), dur = 그날 길이(분) — 블록 고치기 창의 '이번 주만' */
    if (v && v.k !== "move" && (typeof v.at === "number" || typeof v.dur === "number")){
      const len = typeof v.dur === "number" ? v.dur : b.end - b.start;
      o.start = typeof v.at === "number" ? v.at : b.start; o.end = o.start + len; o.shifted = true;
    }
    return o;
  }).concat(dayMovedInBlocks(d)).sort((a,b)=>a.start - b.start);
}
/* 다른 요일에서 '블록 수정'으로 옮겨 온 블록 — 원래 날의 기록 S.dayPlan[원래 날][키] = {k:"move", to, toAt, title}.
   옮겨 온 날에서의 키는 'in:원래 날|원래 키'라서 그날의 했음·감축·건너뜀은 따로 산다.
   toAt이 없는 옛 '연기'(버퍼로)는 블록이 아니라 버퍼 블록 아래 목록으로 보인다(dayMovedInto) */
function dayMovedInBlocks(d){
  const out = [];
  Object.keys(S.dayPlan||{}).forEach(from=>{
    if (from === d) return;
    const m = S.dayPlan[from];
    Object.keys(m).forEach(key=>{
      const v = m[key];
      if (!v || v.k !== "move" || v.to !== d || typeof v.toAt !== "number") return;
      /* 옮김 기록의 키는 매주 표 기준이다 — 원래 날이 나중에 날짜별 계획이 됐어도 매주 표에서 찾는다 */
      const w = dayDow(from);
      const src = (routineData ? routineData.blocks : []).filter(b=>b.days.indexOf(w) > -1).find(b=>b.start + "|" + b.title === key);
      if (!src) return;
      const len = typeof v.dur === "number" ? v.dur : src.end - src.start;
      out.push(Object.assign({}, src, { key: "in:" + from + "|" + key, origStart: src.start, origEnd: src.end, movedFrom: from, srcKey: key,
        start: v.toAt, end: v.toAt + len }));
    });
  });
  return out;
}
/* 블록 기록의 일부 칸만 바꾼다 — null이면 그 칸을 지운다. 'k'(했음·감축·건너뜀·연기)와 'at'(옮긴 시각)은 따로 산다 */
function dayPatch(d, key, patch){
  const cur = Object.assign({}, dayPlanOf(d)[key] || {});
  Object.keys(patch).forEach(k=>{ if (patch[k] === null || patch[k] === undefined) delete cur[k]; else cur[k] = patch[k]; });
  daySet(d, key, Object.keys(cur).length ? cur : null);
}
function daySet(d, key, val){
  S.dayPlan = S.dayPlan || {};
  const m = Object.assign({}, S.dayPlan[d]||{});
  if (val) m[key] = val; else delete m[key];
  if (Object.keys(m).length) S.dayPlan[d] = m; else delete S.dayPlan[d];
  /* 60일 지난 날짜는 지운다 — 동기화 파일이 끝없이 커지지 않게 */
  const old = addDays(today(), -60);
  Object.keys(S.dayPlan).forEach(k=>{ if (k < old) delete S.dayPlan[k]; });
  save(); renderDay();
}
/* d 다음 날부터 7일 안의 첫 '버퍼' 블록 */
function dayNextBuffer(d){
  for (let i=1;i<=7;i++){
    const nd = addDays(d,i);
    const b = dayBlocksOn(nd).find(x=>x.kind==="buffer");
    if (b) return { date: nd, block: b };
  }
  return null;
}
/* 다른 날에서 버퍼로 옮겨 온 블록들 — 그 날 버퍼 블록 아래에 보인다 */
function dayMovedInto(d){
  const out = [];
  Object.keys(S.dayPlan||{}).forEach(from=>{
    const m = S.dayPlan[from];
    Object.keys(m).forEach(key=>{
      const v = m[key];
      if (v && v.k === "move" && v.to === d && typeof v.toAt !== "number") out.push({ from, key, title: v.title || key.split("|").slice(1).join("|") });
    });
  });
  return out.sort((a,b)=>a.from.localeCompare(b.from));
}
/* 과목 칸 → 과목 이름 목록. 쉼표로 여러 과목을 적을 수 있다(예: '수리통계학(2), 행정수학') */
function daySubjects(b){
  return String(b.subject||"").split(/[,，]/).map(s=>s.trim()).filter(Boolean);
}
/* 블록 과목 → Tasks.md 열린 할 일. 과목 이름이 ### 제목 앞부분이면 맞는다(대소문자 무시).
   그 날 할 것만 붙인다: 기준일(📅/⏳)이 그 날이거나 지난 것, 또는 시작일(🛫)이 지나 기준일 전인 것.
   그런 것이 없으면 가장 가까운 다음 할 일 1개를 '다음'으로 붙인다(soon). 날짜 없는 할 일은 붙이지 않는다 */
function dayTasksFor(b, d){
  const keys = daySubjects(b).map(s=>s.toLowerCase());
  if (!keys.length) return [];
  const mine = vaultTasks.filter(x=>{
    if (!vtActive(x)) return false;
    const h = trCleanHead(x.subsection || x.section || "").toLowerCase();
    return keys.some(k=>h.indexOf(k) === 0);
  }).sort((a,b)=> (vtDate(a)||"9999-99-99").localeCompare(vtDate(b)||"9999-99-99"));
  const due = mine.filter(x=>{
    const dt = vtDate(x);
    if (dt && dt <= d) return true;
    return !!(x.start && x.start <= d && dt);
  });
  if (due.length) return due;
  const next = mine.find(x=>vtDate(x) && vtDate(x) > d && (!x.start || x.start <= vtDate(x)));
  return next ? [Object.assign({ soon:true }, next)] : [];
}
/* 블록 할 일 중 마감이 3일 안인 것 — '먼저 뺄 블록'이어도 건너뛰기 전에 경고한다 */
function dayUrgent(tasks, d){
  const lim = addDays(d, 3);
  return tasks.filter(x=>!x.soon && vtDate(x) && vtDate(x) <= lim && (x.due || vtIsDeadline(x)));
}
/* ══ 몫 판정 ══
   블록은 '그 시각에 할 일'이 아니라 '오늘 할 과목·분량(몫)'이다. 같은 과목 기록이면 오늘 언제 했든
   그 과목 블록을 시작 순서대로 채운다. 과목이 맞는 블록이 없는 기록(과목을 안 적은 기록 등)만
   예전처럼 시각이 겹치는 블록에 넣는다. 목표의 절반을 채우면 '했음'으로 본다(감축이면 감축 분 기준). */
const DAY_DONE_RATIO = 0.5;
function dayMatchNames(b){ const s = daySubjects(b); return s.length ? s : [b.title]; }
function dayTarget(b, v){ return v && v.k === "min" && b.min ? b.min : b.end - b.start; }
function dayAlloc(d){
  const pl = dayPlanOf(d);
  const blocks = dayEffBlocks(d).filter(b=>b.kind === "study" && !(pl[b.key] && /skip|move/.test(pl[b.key].k||"")));
  const out = {};
  blocks.forEach(b=>{ out[b.key] = { got: 0, target: dayTarget(b, pl[b.key]) }; });
  S.sessions.filter(x=>x.date === d && x.minutes > 0)
    .sort((a,b)=>(a.startTime||"").localeCompare(b.startTime||""))
    .forEach(x=>sessParts(x).forEach(p=>{
      if (!(p.min > 0)) return;
      const name = p.subject;
      const m = x.startTime ? (+x.startTime.split(":")[0])*60 + (+x.startTime.split(":")[1]) : null;
      const inWin = b=> m !== null && m >= b.start - 10 && m < b.end;
      let cands = name ? blocks.filter(b=>dayMatchNames(b).some(n=>subjMatch(n, name))) : [];
      if (!cands.length) cands = blocks.filter(inWin).slice(0,1);
      if (!cands.length) return;
      /* 시각이 겹치는 블록부터, 나머지는 시작 순서로 채운다. 넘친 분은 첫 블록에 */
      cands = cands.filter(inWin).concat(cands.filter(b=>!inWin(b)));
      let rem = p.min;
      cands.forEach(b=>{ const a = out[b.key], take = Math.min(rem, Math.max(0, a.target - a.got)); a.got += take; rem -= take; });
      if (rem > 0) out[cands[0].key].got += rem;
    }));
  return out;
}
/* 블록 상태: done(했음·직접) · auto(기록으로 채움) · late(오늘, 끝 시각이 지났는데 못 채움) · open */
function dayStatus(b, d, ctx, alloc){
  const v = dayPlanOf(d)[b.key] || {};
  if (v.k === "done") return "done";
  if (v.k === "skip" || v.k === "move") return v.k;
  const a = alloc[b.key];
  if (a && a.got >= a.target * DAY_DONE_RATIO) return "auto";
  if (b.kind === "study" && (d < ctx.t || (d === ctx.t && ctx.now >= b.end))) return "late";
  return "open";
}
/* ══ 빈 시간 · 블록 수정 ══
   하루는 08:00~24:00을 모두 보인다. 블록·수업·시각 있는 캘린더 일정이 차지하지 않은 15분 이상의 틈이 '빈 시간'.
   버퍼 블록은 밀린 블록을 받는 자리라 빈 시간 계산에서 차지한 것으로 보지 않는다(버퍼에도 '여기로'가 붙는다).
   블록은 '블록 수정' 모드에서만 옮긴다 — 평소 화면에서 잘못 눌러 움직이지 않게. 고른 블록(dayPick)은 요일을 바꿔도 남는다 */
const DAY_FROM = 8*60, DAY_TO = 24*60, DAY_GAP_MIN = 15;
let dayEditOn = false, dayPick = null, dayOpenKey = null;   /* dayPick = { date, key } · dayOpenKey = 버튼을 펼친 블록(날짜|키) */
function dayLive(d, b){ const v = dayPlanOf(d)[b.key]; return !(v && /skip|move/.test(v.k||"")); }
function dayBusyOf(d, exKey){
  const busy = dayEffBlocks(d).filter(x=>x.key !== exKey && x.kind !== "buffer" && dayLive(d, x)).map(x=>[x.start, x.end]);
  (mode() === "off" ? [] : eventsOn(d)).filter(e=>e.time).forEach(e=>{
    const p = e.time.split(":"), st = (+p[0])*60 + (+p[1]); busy.push([st, st + (e.dur||60)]);
  });
  return busy.sort((x,y)=>x[0]-y[0]);
}
function dayGaps(d, exKey){
  const out = []; let cur = DAY_FROM;
  dayBusyOf(d, exKey).forEach(([st, en])=>{
    if (Math.min(st, DAY_TO) - cur >= DAY_GAP_MIN) out.push([cur, Math.min(st, DAY_TO)]);
    cur = Math.max(cur, en);
  });
  if (DAY_TO - cur >= DAY_GAP_MIN) out.push([cur, DAY_TO]);
  return out;
}
function dayNowMin(){ const n = new Date(); return n.getHours()*60 + n.getMinutes(); }
/* 오늘이면 지금 이후(10분 단위로 올림)부터만 놓을 수 있다 */
function dayEarliest(d){ return d === today() ? Math.ceil((dayNowMin() + 1) / 10) * 10 : 0; }
function dayPickBlock(){
  if (!dayPick) return null;
  return dayEffBlocks(dayPick.date).find(x=>x.key === dayPick.key) || null;
}
function dayOverlaps(d, at, len, exKey){ return dayBusyOf(d, exKey).filter(([s,e])=>at < e && at + len > s); }
/* 블록 b(fromDate에 놓인)를 toDate의 at분으로 옮긴다. dur(분)이 있으면 그날 길이도 바꾼다(없으면 표의 길이).
   원래 날·원래 시각·원래 길이면 표시를 지운다 */
function dayMoveBlock(fromDate, b, toDate, at, dur){
  dur = typeof dur === "number" && dur !== b.origEnd - b.origStart ? dur : null;
  if (b.movedFrom){
    const od = b.movedFrom, ok = b.srcKey;
    if (toDate !== fromDate) daySet(fromDate, b.key, null);   /* 옮겨 갔던 날의 했음·감축 표시는 버린다 */
    if (toDate === od) dayPatch(od, ok, { k:null, to:null, toAt:null, title:null, at: at === b.origStart ? null : at, dur });
    else dayPatch(od, ok, { k:"move", to: toDate, toAt: at, title: b.title, at:null, dur });
  } else if (toDate === fromDate){
    const v = dayPlanOf(fromDate)[b.key] || {};
    dayPatch(fromDate, b.key, { at: at === b.origStart ? null : at, dur, k: v.k === "move" ? null : v.k, to:null, toAt:null,
      title: v.k === "move" ? null : v.title });
  } else {
    dayPatch(fromDate, b.key, { k:"move", to: toDate, toAt: at, title: b.title, at:null, dur });
  }
}
/* 그날 길이가 표와 다르면 그 길이(분), 같으면 null */
function dayDurOf(b){ const len = b.end - b.start; return len !== b.origEnd - b.origStart ? len : null; }
function dayWhere(d, m){ return shortDate(d) + " " + DOW[dayDow(d)] + " " + dayClock(m); }
async function dayPutPicked(toDate, at){
  const b = dayPickBlock();
  if (!b){ dayPick = null; renderDay(); toast(tx("고른 블록을 찾지 못했습니다 — 다시 골라 주세요.")); return; }
  const len = b.end - b.start;
  if (at < dayEarliest(toDate)){ toast(tx("지난 시각으로는 옮길 수 없습니다.")); return; }
  if (at + len > 26*60){ toast(tx("자정을 크게 넘깁니다 — 더 이른 시각을 고르세요.")); return; }
  const hit = dayOverlaps(toDate, at, len, b.key);
  if (hit.length && !(await confirmDialog(tx("'{title}'을(를) {dayWhere}로 옮기면 다른 블록·일정과 {join}에서 겹칩니다. 그래도 옮길까요?",{title:b.title,dayWhere:dayWhere(toDate, at),join:hit.map(([s,e])=>dayClock(s) + "–" + dayClock(e)).join(", ")})))) return;
  dayMoveBlock(dayPick.date, b, toDate, at, dayDurOf(b));
  dayPick = null;
  renderDay();
  toast(tx("'{title}'을(를) {dayWhere}로 옮겼습니다 — 수정 모드의 '원래 자리로'로 되돌립니다.",{title:b.title,dayWhere:dayWhere(toDate, at)}));
}
function dayRestore(d, b){
  if (b.movedFrom){ daySet(d, b.key, null); dayPatch(b.movedFrom, b.srcKey, { k:null, to:null, toAt:null, title:null, at:null, dur:null }); }
  else {
    const patch = { at:null, to:null, toAt:null, dur:null };
    if ((dayPlanOf(d)[b.key]||{}).k === "move"){ patch.k = null; patch.title = null; }
    dayPatch(d, b.key, patch);
  }
  dayPick = null; renderDay();
  toast(tx("'{title}'을(를) 원래 자리로 돌렸습니다.",{title:b.title}));
}
function dayClock(m){ return fmtClock(m % 1440); }

function dayTaskHtml(x, d){
  const dd = vtDday(vtDate(x));
  const drop = (x.tags||[]).indexOf("#밀리면뺌") > -1;
  if (x.soon) return "<li class=\"db-soon\" data-vid=\""+esc(x.id||"")+"\" data-vline=\""+x.line+"\"><span class=\"t-text\" title=\""+esc(trTaskText(x))+"\">"+tx("다음 · {trTaskText}",{trTaskText:esc(trTaskText(x))})+"</span><span class=\"dday\">"+dd.label+"</span></li>";
  return "<li data-vid=\""+esc(x.id||"")+"\" data-vline=\""+x.line+"\"><button type=\"button\" class=\"check\" data-act=\"dtoggle\" role=\"checkbox\" aria-checked=\"false\" aria-label=\""+tx("{text} 완료",{text:esc(trTaskText(x))})+"\"></button><span class=\"t-text\" title=\""+esc(trTaskText(x))+"\">"+esc(trTaskText(x))+"</span>"+(vtDate(x) ? '<span class="dday'+(dd.near?" near":"")+'">'+dd.label+'</span>' : '')+(drop ? "<button class=\"ghost sm\" data-act=\"dcancel\" title=\""+tx("Tasks.md에서 [-] ❌ 날짜 — 밀려서 뺌으로 바꿉니다")+"\">"+tx("빼기")+"</button>" : '')+"</li>";
}

function dayBlockHtml(b, d, ctx){
  const raw = dayPlanOf(d)[b.key] || null;
  const plan = raw && raw.k ? raw : null;
  const isToday = d === ctx.t;
  const past = isToday && ctx.now >= b.end, now = isToday && ctx.now >= b.start && ctx.now < b.end;
  const st = dayStatus(b, d, ctx, ctx.alloc), a = ctx.alloc[b.key];
  const tags = [];
  if (now && st !== "done" && st !== "auto") tags.push("<span class=\"db-tag now\">"+tx("지금")+"</span>");
  if (b.shifted) tags.push("<span class=\"db-tag alt\">"+(b.start !== b.origStart ? tx("옮김 · 원래 {dayClock}",{dayClock:dayClock(b.origStart)})
    : tx("길이 바꿈 · 원래 {fmtClock}",{fmtClock:fmtClock(b.origEnd - b.origStart)}))+"</span>");
  if (b.movedFrom) tags.push("<span class=\"db-tag alt\">"+tx("옮겨 옴 · 원래 {dayWhere}",{dayWhere:dayWhere(b.movedFrom, b.origStart)})+"</span>");
  if (plan && plan.k === "min") tags.push("<span class=\"db-tag alt\">"+tx("감축 {min}분",{min:b.min})+"</span>");
  if (plan && plan.k === "skip") tags.push("<span class=\"db-tag alt\">"+tx("건너뜀")+"</span>");
  if (st === "done") tags.push("<span class=\"db-tag ok\">"+tx("했음")+"</span>");
  if (st === "auto") tags.push("<span class=\"db-tag ok\">"+tx("했음 · 기록")+"</span>");
  if (plan && plan.k === "move") tags.push('<span class="db-tag alt">'+(typeof plan.toAt === "number"
    ? tx("옮김 → {dayWhere}",{dayWhere:dayWhere(plan.to, plan.toAt)}) : tx("연기 → {shortDate} {v}",{shortDate:shortDate(plan.to),v:DOW[dayDow(plan.to)]}))+'</span>');
  if (st === "late") tags.push("<span class=\"db-tag late\" title=\""+tx("오늘 안에 언제 해도 채워집니다")+"\">"+tx("밀린 몫 · 남은 {n}분",{n:Math.max(0, a.target - a.got)})+"</span>");
  if (a && a.got && b.kind !== "class") tags.push("<span class=\""+"db-tag"+(a.got >= a.target ? " ok" : "")+"\">"+tx("기록 {fmtClock} / {fmtClock2}",{fmtClock:fmtClock(a.got),fmtClock2:fmtClock(a.target)})+"</span>");

  const cls = ["db", "k-"+b.kind];
  if (past && st !== "late") cls.push("is-past"); if (now) cls.push("is-now");
  if (plan && (plan.k === "skip" || plan.k === "move")) cls.push("is-skip");
  if (st === "done" || st === "auto") cls.push("is-done");
  if (st === "late") cls.push("is-late");
  if (dayPick && dayPick.date === d && dayPick.key === b.key) cls.push("is-picked");

  let body = "";
  if (b.done) body += "<div class=\"db-done\">"+tx("끝: {done}",{done:esc(b.done)})+"</div>";
  if (b.memo) body += "<div class=\"db-memo\">"+tx("메모: {memo}",{memo:esc(b.memo)})+"</div>";
  if (b.kind === "buffer"){
    const moved = dayMovedInto(d);
    body += moved.length
      ? '<ul class="db-tasks">'+moved.map(m=>"<li><span class=\"t-text\">"+esc(m.title)+"</span><span class=\"dday\">"+tx("{shortDate}에서",{shortDate:shortDate(m.from)})+"</span></li>").join("")+'</ul>'
      : "<div class=\"db-done\">"+tx("옮겨 온 블록 없음 — 쉬거나 밀린 할 일을 한다")+"</div>";
  }
  const tasks = (plan && plan.k !== "min" && plan.k !== "done") ? [] : dayTasksFor(b, d);
  const urgent = plan ? [] : dayUrgent(tasks, d);
  if (urgent.length) tags.push("<span class=\"db-tag warn\" title=\""+esc(urgent.map(trTaskText).join(" / "))+"\">"+tx("마감 {label}",{label:vtDday(vtDate(urgent[0])).label})+"</span>");
  if (tasks.length){
    body += '<ul class="db-tasks">'+tasks.slice(0,3).map(x=>dayTaskHtml(x, d)).join("")+
      (tasks.length > 3 ? "<li class=\"db-more\">"+tx("외 {n}개 — 할 일 카드에서",{n:(tasks.length-3)})+"</li>" : '')+'</ul>';
  }

  /* 버튼 — 수업에는 없다. 지난 날에는 되돌리기만. 오늘은 끝 시각이 지나도 시작을 둔다(몫은 오늘 안에 언제든).
     블록 수정 모드에서는 옮기는 버튼만 보인다.
     평소에는 '했음'을 왼쪽 체크 칸으로 옮기고, 버튼 줄은 지금 블록에만 '시작 · ⋯'으로 보인다.
     다른 블록은 이름 줄 끝의 ⋯를 누르면 펼친다(.is-open) — 기말 주 시간표처럼 조용한 목록 */
  const acts = [];
  const finished = st === "done" || st === "auto";
  let ck = "";
  if (dayEditOn){
    const picked = dayPick && dayPick.date === d && dayPick.key === b.key;
    const pb = dayPickBlock();
    if (b.kind === "buffer" && pb && !picked && b.start >= dayEarliest(d))
      acts.push("<button class=\"btn sm\" data-act=\"dput\" data-at=\""+b.start+"\">"+tx("여기로 {dayClock} (버퍼)",{dayClock:dayClock(b.start)})+"</button>");
    if (b.kind !== "class" && !(plan && plan.k === "move")){
      acts.push(picked ? "<button class=\"ghost sm\" data-act=\"dunpick\">"+tx("고르기 취소")+"</button>"
                       : "<button class=\"ghost sm\" data-act=\"dpick\" title=\""+tx("이 블록을 옮길 블록으로 고른다")+"\">"+tx("고르기")+"</button>");
    }
    if (b.shifted || b.movedFrom || (plan && plan.k === "move"))
      acts.push("<button class=\"ghost sm\" data-act=\"dorig\">"+tx("원래 자리로")+"</button>");
    if (blkCanWrite() && blkTplOf(b))
      acts.push("<button class=\"ghost sm\" data-act=\"dtpl\" title=\""+tx("주간-틀.md의 이 블록을 고칩니다 — 매주 반복에 반영")+"\">"+tx("반복 수정")+"</button>");
  } else if (b.kind !== "class"){
    /* 체크 칸 — 했음(직접)은 눌러 되돌리고, 기록으로 채운 것은 표시만. 앞날 블록은 누를 수 없다 */
    if (st === "done") ck = "<button type=\"button\" class=\"db-ck on\" data-act=\"dundo\" role=\"checkbox\" aria-checked=\"true\" aria-label=\""+esc(tx("{title} 했음 — 눌러 되돌리기",{title:b.title}))+"\">✓</button>";
    else if (st === "auto") ck = "<span class=\"db-ck on auto\" role=\"img\" aria-label=\""+esc(tx("기록으로 채움"))+"\" title=\""+esc(tx("기록으로 채움"))+"\">✓</span>";
    else if ((!plan || plan.k === "min") && d <= ctx.t) ck = "<button type=\"button\" class=\"db-ck\" data-act=\"ddone\" role=\"checkbox\" aria-checked=\"false\" aria-label=\""+esc(tx("{title} 했음으로 표시",{title:b.title}))+"\"></button>";
    if (plan && plan.k !== "done"){
      acts.push("<button class=\"ghost sm\" data-act=\"dundo\">"+tx("되돌리기")+"</button>");
    } else if (!plan && (b.kind !== "buffer" || !past)){
      if (isToday && !finished) acts.push("<button class=\"btn sm\" data-act=\"dstart\">"+tx("시작")+"</button>");
      if (b.kind !== "buffer" && !finished){
        if (b.min) acts.push("<button class=\"ghost sm\" data-act=\"dmin\" title=\""+tx("오늘은 {min}분만 한다",{min:b.min})+"\">"+tx("감축 {min}분",{min:b.min})+"</button>");
        if (ctx.buffer && b.kind === "study" && !b.movedFrom){
          const bt = ctx.buffer.block, bd = ctx.buffer.date;
          acts.push("<button class=\"ghost sm\" data-act=\"dmove\" title=\""+tx("{n} 블록으로 옮긴다",{n:esc(shortDate(bd)+' '+DOW[dayDow(bd)]+' '+dayClock(bt.start)+' '+bt.title)})+"\">"+tx("연기 → {v}",{v:DOW[dayDow(bd)]})+"</button>");
        }
        acts.push(urgent.length
          ? "<button class=\"ghost sm\" data-act=\"dskip\" data-urgent=\"1\" title=\""+tx("마감이 3일 안인 할 일이 붙어 있습니다")+"\">"+tx("건너뜀 (마감 주의)")+"</button>"
          : "<button class=\"ghost sm\" data-act=\"dskip\" title=\""+tx("오늘은 하지 않는다(할 일은 그대로)")+"\">"+(b.drop ? tx("건너뜀 (먼저 뺄 블록)") : tx("건너뜀"))+"</button>");
      }
    }
  }
  if (!ck) ck = "<span class=\"db-ck none\" aria-hidden=\"true\"></span>";
  /* 평소 화면: 되돌리기(바뀐 블록)는 늘 보이고, 나머지는 지금 블록이면 시작 + ⋯, 아니면 ⋯만 */
  const quiet = !dayEditOn && !(plan && plan.k !== "done") && acts.length > 0;
  const open = quiet && dayOpenKey === d + "|" + b.key;
  if (open) cls.push("is-open");
  let actHtml = "";
  if (acts.length){
    if (!quiet) actHtml = '<div class="db-acts">'+acts.join("")+'</div>';
    else if (open) actHtml = '<div class="db-acts">'+acts.join("")+"<button class=\"ghost sm\" data-act=\"dless\" aria-expanded=\"true\">"+tx("접기")+"</button></div>";
    else if (now && isToday && !finished && acts[0].indexOf('data-act="dstart"') > -1)
      actHtml = '<div class="db-acts">'+acts[0]+"<button class=\"ghost sm db-more-btn\" data-act=\"dmore\" aria-expanded=\"false\" aria-label=\""+esc(tx("{title} 버튼 더 보기",{title:b.title}))+"\">⋯</button></div>";
  }
  const moreInline = quiet && !open && !actHtml
    ? "<button type=\"button\" class=\"db-more-i\" data-act=\"dmore\" aria-expanded=\"false\" aria-label=\""+esc(tx("{title} 버튼 더 보기",{title:b.title}))+"\">⋯</button>" : "";
  const subj = daySubjects(b)[0] || "";
  const chip = "<span class=\"db-subj "+(b.kind === "class" ? "sx-ink" : subj ? "s"+daySubjColor(subj) : "sx")+"\">"+esc(subj || DAY_KIND[b.kind])+"</span>";
  return '<li class="'+cls.join(" ")+'" data-bkey="'+esc(b.key)+'">'+ck+
    '<button type="button" class="db-time" data-act="dsheet" aria-label="'+esc(tx("{title} 고치기 — {dayClock}–{dayClock2}",{title:b.title,dayClock:dayClock(b.start),dayClock2:dayClock(b.end)}))+'">'+dayClock(b.start)+'<small>–'+dayClock(b.end)+'</small></button>'+
    '<div class="db-main"><div class="db-title">'+chip+'<span class="db-name">'+esc(b.title)+'</span>'+tags.join("")+moreInline+'</div>'+
    body+actHtml+'</div></li>';
}
/* 과목 색 — 주간 틀에 처음 나온 순서대로 5가지 색을 돌려 쓴다(한 주 안에서 같은 과목은 같은 색) */
function daySubjColor(name){
  const k = String(name).toLowerCase(), seen = [];
  (routineData ? routineData.blocks : []).forEach(x=>{ const s = (daySubjects(x)[0]||"").toLowerCase(); if (s && seen.indexOf(s) < 0) seen.push(s); });
  const i = seen.indexOf(k);
  return (i < 0 ? 0 : i) % 5 + 1;
}

/* 빈 시간 줄 — 블록 수정 모드에서 고른 블록이 있으면 '여기로'(빈 시간 시작, 오늘이면 지금 이후)와 '시각 지정' */
function dayGapHtml(g, d, ctx, sug){
  const [s, e] = g, past = d === ctx.t && ctx.now >= e;
  let acts = "";
  const pb = dayEditOn ? dayPickBlock() : null;
  if (pb && !past){
    const len = pb.end - pb.start, at = Math.max(s, dayEarliest(d));
    if (e - at >= len) acts = "<button class=\"btn sm\" data-act=\"dput\" data-at=\""+at+"\">"+tx("여기로 {dayClock}",{dayClock:dayClock(at)})+"</button>"+(e - at > len ? "<button class=\"ghost sm\" data-act=\"dputask\" data-from=\""+at+"\" data-to=\""+(e - len)+"\">"+tx("시각 지정")+"</button>" : '');
    else acts = "<span class=\"mini\">"+tx("{fmtClock} 모자라 들어가지 않음",{fmtClock:fmtClock(len - (e - at))})+"</span>";
  }
  /* 고른 블록이 없으면 빈 시간을 눌러 그 자리에 매주 블록을 더한다(주간-틀.md를 쓸 수 있을 때) */
  const canAdd = !pb && !past && blkCanWrite();
  const time = canAdd
    ? "<button type=\"button\" class=\"db-time\" data-act=\"dgapadd\" aria-label=\""+esc(tx("{dayClock}–{dayClock2} 빈 시간에 블록 추가",{dayClock:dayClock(s),dayClock2:dayClock(e)}))+"\">"+dayClock(s)+"<small>–"+dayClock(e)+"</small></button>"
    : "<div class=\"db-time\">"+dayClock(s)+"<small>–"+dayClock(e)+"</small></div>";
  return "<li class=\""+"db k-gap"+(past ? " is-past" : "")+(canAdd ? " can-add" : "")+"\" data-gap=\""+s+","+e+"\"><span class=\"db-ck none\" aria-hidden=\"true\"></span>"+time+"<div class=\"db-main\"><div class=\"db-gap\">"+tx("빈 시간 {fmtClock}",{fmtClock:fmtClock(e - s)})+(canAdd ? " <span class=\"db-gap-add\" aria-hidden=\"true\">"+tx("＋ 블록")+"</span>" : "")+daySugToggleHtml(d, s, sug)+"</div>"+(acts ? '<div class="db-acts">'+acts+'</div>' : '')+"</div></li>";
}
/* 주간 시간표(PC) — 오늘부터 7일 × 08:00~24:00. 블록을 누르면 그 날을 아래 목록에 연다(수정 모드면 고른다).
   수정 모드에서 블록을 골라 두고 빈 곳을 누르면 그 시각(10분 단위)으로 옮긴다 */
const WK_HR = 36;   /* app.css .wk-col의 --wk-hr(줄 간격 배경)와 같아야 한다 */
function dayWeekGridHtml(ctx){
  const t = ctx.t, H = (DAY_TO - DAY_FROM) / 60 * WK_HR, y = m=>(Math.max(DAY_FROM, Math.min(DAY_TO, m)) - DAY_FROM) / 60 * WK_HR;
  let head = '<div></div>', cols = '';
  let axis = '<div class="wk-axis" data-sh="'+H+'">';
  for (let h = DAY_FROM/60; h < DAY_TO/60; h++) axis += '<span data-sy="'+((h*60 - DAY_FROM)/60*WK_HR)+'">'+pad(h)+'</span>';
  axis += '</div>';
  for (let i = 0; i < 7; i++){
    const d = addDays(t, i), on = i === dayOffset, alloc = dayAlloc(d), c = { t, now: ctx.now, alloc };
    head += '<div class="wk-head'+(on ? " on" : "")+(i === 0 ? " is-today" : "")+'" data-wk="'+i+'" role="button" tabindex="0">'+
      '<b>'+DOW[dayDow(d)]+'</b>'+shortDate(d)+'</div>';
    let inner = '';
    dayEffBlocks(d).forEach(b=>{
      if (b.end <= DAY_FROM || b.start >= DAY_TO) return;
      const v = dayPlanOf(d)[b.key] || {}, st = dayStatus(b, d, c, alloc);
      const cl = ["wk-b", "k-"+b.kind];
      if (st === "done" || st === "auto") cl.push("is-done");
      if (v.k === "skip" || v.k === "move") cl.push("is-skip");
      if (b.shifted || b.movedFrom) cl.push("is-moved");
      if (dayPick && dayPick.date === d && dayPick.key === b.key) cl.push("is-picked");
      const top = y(b.start), hgt = Math.max(14, y(b.end) - top - 1);
      inner += '<div class="'+cl.join(" ")+'" data-wkb="'+esc(b.key)+'" data-sy="'+top+'" data-sh="'+hgt+'" title="'+
        esc(dayClock(b.start)+'–'+dayClock(b.end)+' '+b.title+(b.movedFrom ? " "+tx("(옮겨 옴)") : ''))+'"><i>'+dayClock(b.start)+'</i>'+esc(b.title)+'</div>';
    });
    (mode() === "off" ? [] : eventsOn(d)).filter(e=>e.time).forEach(e=>{
      const p = e.time.split(":"), s = (+p[0])*60 + (+p[1]), en = s + (e.dur||60);
      if (en <= DAY_FROM || s >= DAY_TO) return;
      const top = y(s);
      inner += '<div class="wk-b k-cal" data-sy="'+top+'" data-sh="'+Math.max(14, y(en) - top - 1)+'" title="'+esc(e.time+' '+e.title)+'"><i>'+e.time+'</i>'+esc(e.title)+'</div>';
    });
    if (i === 0 && ctx.now >= DAY_FROM && ctx.now < DAY_TO) inner += '<div class="wk-now" data-sy="'+y(ctx.now)+'"></div>';
    cols += '<div class="wk-col'+(on ? " on" : "")+(dayEditOn && dayPick ? " is-drop" : "")+'" data-wk="'+i+'" data-sh="'+H+'">'+inner+'</div>';
  }
  /* 머리줄 한 줄 + 축·열 한 줄 */
  return head + axis + cols;
}
function dayChipsHtml(ctx){
  let h = '';
  for (let i = 0; i < 7; i++){
    const d = addDays(ctx.t, i), on = i === dayOffset;
    const n = dayEffBlocks(d).filter(b=>b.kind === "study" && dayLive(d, b)).length;
    h += "<button type=\"button\" data-wk=\""+i+"\" class=\""+(on ? "on" : "")+(i === 0 ? " is-today" : "")+"\" aria-pressed=\""+on+"\">"+(DOW[dayDow(d)])+" "+(+d.slice(8))+"<small>"+tx("공부 {n}",{n:n})+"</small></button>";
  }
  return h;
}
function dayEditBarHtml(){
  const pb = dayPickBlock(), cw = blkCanWrite();
  /* 반복 수정(주간-틀.md): 브리지가 v20이고 사본이 하나일 때만. 아니면 이유를 한 줄로 */
  const add = cw ? "<button class=\"ghost sm\" data-act=\"dtpladd\" title=\""+tx("주간-틀.md에 새 블록을 더합니다 — 매주 반복")+"\">"+tx("블록 추가")+"</button>" : "";
  const why = cw ? "" : "<span class=\"mini grow\">"+(routineData && routineData.v20 ? tx("주간-틀.md 사본이 여러 개라 반복 수정은 쉽니다 — Drive에서 옛 사본을 정리하세요.") : tx("매주 고치려면 Apps Script 브리지를 v{ver} 이상으로 배포하세요.",{ver:BRIDGE_VERSION_REQUIRED}))+"</span>";
  if (!pb) return "<span class=\"grow\"><b>"+tx("블록 수정")+"</b> "+tx("— 옮길 블록의 '고르기'를 누르세요. 다른 요일로 옮기려면 고른 뒤 '주간'에서 요일을 바꿉니다.")+"</span>"+
    (cw ? "<span class=\"mini grow\">"+tx("고르기 = 이 날만 옮김 · 반복 수정 = 주간-틀.md를 고침")+"</span>" : why)+add+"<button class=\"btn sm\" data-act=\"dedit-off\">"+tx("수정 끝")+"</button>";
  return "<span class=\"grow\"><b>"+esc(pb.title)+"</b>"+tx("({dayWhere}, {fmtClock}) 고름 — 빈 시간의 '여기로'를 누르세요.",{dayWhere:dayWhere(dayPick.date, pb.start),fmtClock:fmtClock(pb.end - pb.start)})+"</span><button class=\"ghost sm\" data-act=\"dputany\">"+tx("시각 지정")+"</button>"+(cw && blkTplOf(pb) ? "<button class=\"ghost sm\" data-act=\"dtplpick\">"+tx("반복 수정")+"</button>" : "")+"<button class=\"ghost sm\" data-act=\"dunpick\">"+tx("고르기 취소")+"</button><button class=\"btn sm\" data-act=\"dedit-off\">"+tx("수정 끝")+"</button>";
}

function dayEventHtml(ev, d, ctx){
  const p = ev.time.split(":"), s = (+p[0])*60 + (+p[1]), e = s + (ev.dur||60);
  const past = d === ctx.t && ctx.now >= e, now = d === ctx.t && ctx.now >= s && ctx.now < e;
  return "<li class=\""+"db k-cal"+(past?" is-past":"")+(now?" is-now":"")+"\"><span class=\"db-ck none\" aria-hidden=\"true\"></span><div class=\"db-time\">"+dayClock(s)+"<small>–"+dayClock(e)+"</small></div><div class=\"db-main\"><div class=\"db-title\"><span class=\"db-subj sx-cal\">"+tx("캘린더")+"</span><span class=\"db-name\">"+esc(ev.title)+"</span>"+(now ? "<span class=\"db-tag now\">"+tx("지금")+"</span>" : '')+"</div></div></li>";
}

/* 이번 주(월~오늘) 공부 블록: 했음(직접·기록) / 계획 블록 · 감축 · 건너뜀 · 연기. 오늘 아직 안 끝난 블록은 세지 않는다 */
function dayWeekStats(){
  const t = today(), nowD = new Date(), now = nowD.getHours()*60 + nowD.getMinutes();
  let plan = 0, done = 0, min = 0, skip = 0, move = 0;
  for (let d = weekStart(); d <= t; d = addDays(d,1)){
    const pl = dayPlanOf(d), alloc = dayAlloc(d), ctx = { t, now };
    dayEffBlocks(d).filter(b=>b.kind === "study").forEach(b=>{
      const st = dayStatus(b, d, ctx, alloc);
      if (d === t && st === "open") return;
      plan++;
      if (st === "done" || st === "auto") done++;
      else if (st === "skip") skip++;
      else if (st === "move") move++;
      if (pl[b.key] && pl[b.key].k === "min") min++;
    });
  }
  return { plan, done, min, skip, move };
}
/* 오늘 몫 — 공부 블록(건너뜀·연기 제외) 목표 합계와 채운 분(블록마다 목표까지만) */
function dayShare(d, alloc){
  let got = 0, target = 0;
  Object.keys(alloc).forEach(k=>{ const a = alloc[k]; target += a.target; got += Math.min(a.got, a.target); });
  return { got, target };
}

function renderDay(){
  const card = document.getElementById("cardDay");
  if (!card) return;
  card.hidden = !goalsLinked();
  if (card.hidden) return;
  const t = today(), d = addDays(t, dayOffset);
  const nowD = new Date(), ctx = { t, now: nowD.getHours()*60 + nowD.getMinutes(), buffer: dayNextBuffer(d), alloc: dayAlloc(d) };
  document.getElementById("dayTitle").textContent = dayView === "w" ? tx("주간 계획") : dayOffset ? tx("내일 계획") : tx("오늘 계획");
  document.querySelectorAll("#daySeg button").forEach(x=>{ const on = x.dataset.dview === dayView; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
  const editBtn = document.getElementById("dayEdit");
  editBtn.setAttribute("aria-pressed", dayEditOn ? "true" : "false");
  editBtn.textContent = dayEditOn ? tx("수정 중") : tx("블록 수정");
  const barEl = document.getElementById("dayEditBar");
  barEl.hidden = !dayEditOn || !routineData;
  if (dayEditOn && routineData) barEl.innerHTML = dayEditBarHtml();
  renderDayRemoved();
  document.getElementById("dayAdd").hidden = !(routineData && blkCanWrite());
  const wkEl = document.getElementById("dayWk"), chipEl = document.getElementById("dayChips");
  wkEl.hidden = chipEl.hidden = !(dayView === "w" && routineData);
  if (dayView === "w" && routineData){ wkEl.innerHTML = dayWeekGridHtml(ctx); applySizes(wkEl); chipEl.innerHTML = dayChipsHtml(ctx); }
  document.getElementById("dayDate").textContent = shortDate(d) + " " + DOW[dayDow(d)];
  document.getElementById("daySync").textContent = routineAt ? tx("주간 틀 갱신 {hm}",{hm:hm(routineAt)}) : (routineData ? tx("주간 틀 · 저장본") : "—");
  const lineEl = document.getElementById("dayLine"), nowEl = document.getElementById("dayNow");
  const warnEl = document.getElementById("dayWarn"), allEl = document.getElementById("dayAllDay");

  const warns = [];
  if (routineErr) warns.push(tx("주간 틀을 불러오지 못했습니다 — {routineErr}{opt}",{routineErr:routineErr,opt:(routineData ? " "+tx("(마지막으로 읽은 틀을 보여 줍니다)") : "")}));
  const cfg = routineData && routineData.config;
  if (cfg && cfg.end && d > cfg.end) warns.push(tx("주간 틀 기간({v})이 끝났습니다 — 주간-틀.md를 새 국면에 맞게 고칠 때입니다.",{v:(cfg.period || tx("{end}까지",{end:cfg.end}))}));
  if (routineData && routineData.warnings.length) warns.push(tx("주간-틀.md에서 읽지 못한 줄 {n}개: {join}",{n:routineData.warnings.length,join:routineData.warnings.slice(0,2).map(w=>(w.line ? tx("{line}행",{line:w.line})+" " : "") + w.reason).join(" / ")}));
  warnEl.hidden = !warns.length; warnEl.innerHTML = warns.map(esc).join("<br>");

  if (!routineData){
    renderDayLoose([]);
    nowEl.innerHTML = ""; allEl.innerHTML = "";
    lineEl.innerHTML = '<div class="empty">'+(routineErr ? tx("주간 틀이 없습니다.") : tx("주간 틀 불러오는 중…"))+'</div>';
    document.getElementById("dayWeek").textContent = "";
    return;
  }

  const evs = (mode() === "off") ? [] : eventsOn(d);
  allEl.innerHTML = (dayIsDated(d) ? "<span class=\"day-dated\" title=\""+esc(tx("주간-틀.md '날짜별 블록' 표의 이 날짜 행을 씁니다 — 매주 표는 이 날 쓰지 않습니다"))+"\">"+tx("날짜별 계획")+"</span>" : "")+
    evs.filter(e=>!e.time).map(e=>"<span title=\""+esc(e.title)+"\">"+tx("종일 · {title}",{title:esc(e.title)})+"</span>").join("");
  /* 빈 시간은 고른 블록 자신이 차지한 자리도 빈 것으로 본다(그 블록을 옮길 때) */
  const exKey = dayEditOn && dayPick && dayPick.date === d ? dayPick.key : null;
  const gaps = dayGaps(d, exKey), free = dayPlanFree(d, gaps);
  renderDayLoose(free.loose);
  const items = dayEffBlocks(d).map(b=>({ s: b.start, o: 1, html: dayBlockHtml(b, d, ctx), b }))
    .concat(evs.filter(e=>e.time).map(e=>{ const p = e.time.split(":"); return { s: (+p[0])*60 + (+p[1]), o: 1, html: dayEventHtml(e, d, ctx) }; }))
    .concat(gaps.map(g=>({ s: g[0], o: 0, html: dayGapHtml(g, d, ctx, free.gaps[g[0]]) + (daySugIsOpen(d, g[0]) ? daySugHtml(free.gaps[g[0]], d, g[0]) : "") })))
    .sort((a,b)=>a.s - b.s || a.o - b.o);
  lineEl.innerHTML = items.length ? items.map(x=>x.html).join("")
    : "<div class=\"empty\">"+tx("이 요일에는 주간 틀에 블록이 없습니다.")+"</div>";

  /* 맨 위 — 오늘 몫 진행, 지금(없으면 다음) 블록, 밀린 몫. 했음·건너뜀·연기한 블록은 고르지 않는다 */
  const pl = dayPlanOf(d), eff = dayEffBlocks(d);
  const stOf = b=>dayStatus(b, d, ctx, ctx.alloc);
  const live = eff.filter(b=>b.kind !== "class" && b.kind !== "buffer" && /open|late/.test(stOf(b)));
  const late = live.filter(b=>stOf(b) === "late");
  let pick = null, label = "";
  if (dayOffset === 0){
    pick = live.find(b=>ctx.now >= b.start && ctx.now < b.end); label = tx("지금");
    if (!pick){ pick = live.find(b=>b.start > ctx.now); label = pick ? tx("다음 · {dayClock}부터",{dayClock:dayClock(pick.start)}) : ""; }
  } else { pick = live[0] || null; label = pick ? tx("{opt} 첫 블록 · {dayClock}",{opt:(dayOffset === 1 ? tx("내일") : shortDate(d) + " " + DOW[dayDow(d)]),dayClock:dayClock(pick.start)}) : ""; }
  const share = dayShare(d, ctx.alloc);
  let top = "";
  if (share.target){
    const pct = Math.min(100, Math.round(share.got / share.target * 100));
    top += "<div class=\"dn-share\"><span class=\"dn-lb\">"+(dayOffset === 0 ? tx("오늘 몫") : dayOffset === 1 ? tx("내일 몫") : tx("그날 몫"))+"</span><b>"+fmtClock(share.got)+"</b><span class=\"dn-s\">"+" / "+fmtClock(share.target)+"</span><span class=\"dn-bar\" role=\"img\" aria-label=\""+tx("오늘 몫 {pct}%",{pct:pct})+"\"><i data-sw=\""+pct+"\"></i></span></div>";
  }
  if (pick){
    const v = pl[pick.key], tk = dayTasksFor(pick, d).filter(x=>!x.soon)[0];
    top += '<span class="dn-lb">'+esc(label)+'</span>'+
      '<span class="dn-t">'+esc(pick.title)+(v && v.k === "min" ? " "+tx("— 감축 {min}분",{min:pick.min}) : "")+'</span>'+
      (pick.done ? "<span class=\"dn-s\">"+tx("끝: {done}",{done:esc(pick.done)})+"</span>" : '')+
      (tk ? "<span class=\"dn-s\">"+tx("할 일: {trTaskText}",{trTaskText:esc(trTaskText(tk))})+"</span>" : '');
  } else if (dayOffset === 0 && !late.length) top += "<span class=\"dn-lb\">"+tx("오늘 남은 블록이 없습니다")+"</span>";
  if (dayOffset === 0 && late.length){
    top += "<span class=\"dn-s dn-late\">"+tx("밀린 몫 {n}개 · {join} — 오늘 안에 하면 채워집니다",{n:late.length,join:late.slice(0,3).map(b=>{
      const a = ctx.alloc[b.key]; return tx("{title} {n}분",{title:esc(b.title),n:Math.max(0, a.target - a.got)}); }).join(' · ')})+"</span>";
  }
  nowEl.innerHTML = top; applySizes(nowEl);

  try{ renderPlanVs(); }catch(e){}
  const w = dayWeekStats();
  document.getElementById("dayWeek").innerHTML = w.plan
    ? tx("이번 주 공부 블록")+" <b>"+w.done+"/"+w.plan+"</b> "+tx("함{opt}{opt2}{opt3}",{opt:(w.min ? " "+tx("· 감축 {min}",{min:w.min}) : ''),opt2:(w.skip ? " "+tx("· 건너뜀 {skip}",{skip:w.skip}) : ''),opt3:(w.move ? " "+tx("· 연기 {move}",{move:w.move}) : '')})
    : '';
  updateDashboardSummary();
}

/* 블록의 과목으로 시간 추적을 시작한다 — 과목 칸은 Tasks.md 제목 이름, 할 일 칸은 블록 이름 */
function dayStart(b){
  const card = document.getElementById("cardTime");
  if (trRun){ toast(tx("이미 기록 중입니다 — 시간 추적 카드에서 끝낸 뒤 시작하세요.")); revealCard(card); card.scrollIntoView({behavior:"smooth", block:"center"}); return; }
  let subj = b.subject || b.title;
  const first = daySubjects(b)[0] || "";
  if (first){
    subj = first;
    const key = first.toLowerCase();
    trHeadSubjects().some(g=>g.names.some(n=>{ if (n.toLowerCase().indexOf(key) === 0){ subj = n; return true; } return false; }));
  }
  trSubjTyped = false;
  document.getElementById("trSubject").value = subj;
  document.getElementById("trTask").value = b.title;
  trPicked = null; trSub = ""; const pk = document.getElementById("trPick"); if (pk) pk.value = "";
  trStart();
  revealCard(card); card.scrollIntoView({behavior:"smooth", block:"center"});
  toast(tx("'{title}' 기록을 시작했습니다.",{title:b.title}));
}

async function dayCancel(li){
  const id = li.dataset.vid || null, line = Number(li.dataset.vline);
  const task = vaultTasks.find(x => (id && x.id === id) || (!id && x.line === line));
  if (!task){ fetchVaultTasks(); return; }
  if (task.pending || task.status !== "todo"){ toast(tx("이전 요청을 처리 중입니다.")); return; }
  if (!(await confirmDialog(tx("'{trTaskText}'을(를) 빼까요? Tasks.md에 [-] ❌ 오늘 — 밀려서 뺌으로 남습니다.",{trTaskText:trTaskText(task)})))) return;
  const cur = vaultFindByKey(vaultTaskKey(task)) || task;
  vaultEnqueue({ type:"cancel", heavy:true, key: vaultTaskKey(cur), note:"밀려서 뺌",
    fail: v=>tx("빼지 못했습니다: {v}",{v:v}),
    hint: ()=>tx("{hint} — '빼기'를 쓰려면 필요합니다.",{hint:bridgeHint()}) });
  toast(tx("뺐습니다 — 옵시디언에서 Pull하면 보입니다."));
}

document.getElementById("dayLine").addEventListener("click", async e=>{
  let btn = e.target.closest("button[data-act]");
  if (!btn){
    /* 블록·빈 시간 줄의 빈 곳을 눌러도 고치기 창을 연다(붙은 할 일 줄은 빼고) */
    if (e.target.closest(".db-tasks li, a, input, select, textarea")) return;
    const li = e.target.closest("li.db"); if (!li) return;
    btn = li.querySelector(":scope > button.db-time[data-act]"); if (!btn) return;
  }
  const act = btn.dataset.act;
  if (act === "dtoggle"){ vaultToggle(btn.closest("li")); return; }
  if (act === "lstart"){ dayStartVault(btn.closest("li")); return; }
  if (act === "dsug"){
    const k = addDays(today(), dayOffset) + "|" + btn.dataset.at;
    if (daySugOpen.has(k)) daySugOpen.delete(k); else daySugOpen.add(k);
    renderDay();
    const nb = document.querySelector('#dayLine button[data-act="dsug"][data-at="'+btn.dataset.at+'"]'); if (nb) nb.focus();
    return;
  }
  if (act === "dgapadd"){
    const g = (btn.closest("li").dataset.gap || "").split(",").map(Number);
    blkOpen("add", null, { d: addDays(today(), dayOffset), start: g[0], end: g[1] });
    return;
  }
  if (act === "dcancel"){ dayCancel(btn.closest("li")); return; }
  if (act === "dput"){ dayPutPicked(addDays(today(), dayOffset), Number(btn.dataset.at)); return; }
  if (act === "dputask"){ dayAskTime(addDays(today(), dayOffset), Number(btn.dataset.from), Number(btn.dataset.to)); return; }
  const row = btn.closest("li[data-bkey]"); if (!row) return;
  const d = addDays(today(), dayOffset), key = row.dataset.bkey;
  const b = dayEffBlocks(d).find(x=>x.key === key); if (!b) return;
  if (act === "dmore"){ dayOpenKey = d + "|" + key; renderDay(); const r = document.querySelector('#dayLine li[data-bkey="'+(window.CSS && CSS.escape ? CSS.escape(key) : key)+'"] .db-acts button'); if (r) r.focus(); return; }
  if (act === "dless"){ dayOpenKey = null; renderDay(); return; }
  dayOpenKey = null;
  if (act === "dstart") dayStart(b);
  else if (act === "dsheet") blkOpenBlock(d, b);
  else if (act === "dpick"){ dayPick = { date: d, key }; renderDay(); }
  else if (act === "dunpick"){ dayPick = null; renderDay(); }
  else if (act === "dorig") dayRestore(d, b);
  else if (act === "dtpl") blkOpen("edit", blkTplOf(b), { d, b, scope:"week" });
  else if (act === "dmin"){ dayPatch(d, key, { k:"min" }); toast(tx("'{title}' 오늘은 {min}분만 합니다 — 되돌리기로 원래대로",{title:b.title,min:b.min})); }
  else if (act === "ddone"){ dayPatch(d, key, { k:"done" }); toast(tx("'{title}' 했음으로 표시했습니다.",{title:b.title})); }
  else if (act === "dskip"){
    if (btn.dataset.urgent){
      const u = dayUrgent(dayTasksFor(b, d), d);
      if (!(await confirmDialog(tx("이 블록에 마감이 가까운 할 일이 있습니다: {join} — 그래도 건너뛸까요? 버퍼로 연기하는 편이 안전합니다.",{join:u.map(x=>trTaskText(x) + " (" + vtDday(vtDate(x)).label + ")").join(" / ")})))) return;
    }
    dayPatch(d, key, { k:"skip" }); toast(tx("'{title}' 오늘은 건너뜁니다(할 일은 그대로) — 되돌리기로 원래대로",{title:b.title})); }
  else if (act === "dmove"){
    const buf = dayNextBuffer(d); if (!buf){ toast(tx("7일 안에 버퍼 블록이 없습니다 — 주간-틀.md에 '버퍼' 블록을 넣으세요.")); return; }
    dayPatch(d, key, { k:"move", to: buf.date, title: b.title });
    toast(tx("'{title}'을(를) {shortDate} {v} {dayClock}로 연기했습니다.",{title:b.title,shortDate:shortDate(buf.date),v:DOW[dayDow(buf.date)],dayClock:dayClock(buf.block.start)}));
  }
  else if (act === "dundo"){
    const wasMove = (dayPlanOf(d)[key]||{}).k === "move";
    dayPatch(d, key, Object.assign({ k:null, to:null, toAt:null, title:null }, wasMove ? { dur:null } : {}));
  }
});
document.getElementById("daySeg").addEventListener("click", e=>{
  const b = e.target.closest("button[data-dview]"); if (!b) return;
  const v = b.dataset.dview;
  if (v === "w"){ if (dayView !== "w") dayOffset = 0; }
  else dayOffset = +v;
  dayView = v;
  try{ localStorage.setItem("dd-day-view", v === "w" ? "w" : "0"); }catch(err){}
  renderDay();
});
/* 시각 지정 — from~to(분) 안에서. from·to가 없으면 그 날 어디든(겹치면 확인) */
async function dayAskTime(d, from, to){
  const pb = dayPickBlock(); if (!pb) return;
  const range = isFinite(from) && isFinite(to) ? " "+tx("({dayClock}~{dayClock2} 사이)",{dayClock:dayClock(from),dayClock2:dayClock(to)}) : "";
  const v = await promptDialog(tx("'{title}'을(를) {shortDate} {v} 몇 시로 옮길까요?{range}",{title:pb.title,shortDate:shortDate(d),v:DOW[dayDow(d)],range:range}),
    { title:tx("블록 옮기기"), placeholder:tx("예: 20:30"), okLabel:tx("옮기기") });
  if (v === null) return;
  const mt = /^(\d{1,2})[:시 ]?(\d{2})?/.exec(v.replace(/\s+/g, ""));
  if (!mt || +mt[1] > 23 || +(mt[2]||0) > 59){ toast(tx("시각 형식이 올바르지 않습니다. 예: 20:30")); return; }
  const at = (+mt[1])*60 + (+(mt[2]||0));
  if (range && (at < from || at > to)){ toast(tx("이 빈 시간 안의 시각이 아닙니다{range}.",{range:range})); return; }
  dayPutPicked(d, at);
}
document.getElementById("dayEdit").addEventListener("click", ()=>{
  dayEditOn = !dayEditOn; if (!dayEditOn) dayPick = null;
  renderDay();
  if (dayEditOn) toast(tx("블록 수정 모드 — 옮길 블록의 '고르기'를 누르세요."));
});
document.getElementById("dayEditBar").addEventListener("click", e=>{
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const act = btn.dataset.act;
  if (act === "dedit-off"){ dayEditOn = false; dayPick = null; renderDay(); }
  else if (act === "dunpick"){ dayPick = null; renderDay(); }
  else if (act === "dputany") dayAskTime(addDays(today(), dayOffset));
  else if (act === "dtpladd") blkOpen("add", null);
  else if (act === "dtplpick"){ const pb = dayPickBlock(); if (pb && blkTplOf(pb)) blkOpen("edit", blkTplOf(pb), { d: dayPick.date, b: pb, scope:"week" }); }
});
/* ══ 반복 수정 (브리지 v20 applyRoutine) ═══════════════
   '블록 수정' 모드에서 주간-틀.md의 '## 블록' 표를 직접 고친다 — 블록 수정·추가·지움이 매주 반복에 반영된다.
   '고르기'(이 날만 옮김, S.dayPlan)와 다르다: 이쪽은 표의 행을 바꾼다. 원본은 여전히 그 표 하나이고,
   대시보드는 틀을 S에 넣지 않는다(마지막으로 읽은 것만 기기 캐시). 쓰기는 낙관적 잠금 — 그 사이 표가 바뀌었으면
   아무것도 쓰지 않고 최신 표를 다시 보여 준다. 지운 블록은 '## 지운 블록' 표로 옮겨 복원할 수 있다. */
function blkCanWrite(){ return !!(routineData && routineData.v20 && routineData.writable !== false && vaultEnabled()); }
/* 오늘 화면의 블록(옮김·옮겨 옴 포함) → 표의 원래 블록. 줄 번호와 원문이 같아야 한다 */
function blkTplOf(b){
  if (!routineData || b.line === undefined || typeof b.raw !== "string") return null;
  return routineData.blocks.find(x=>x.line === b.line && x.raw === b.raw) || null;
}
function blkDaysText(days){
  return days.slice().sort((a,b)=>((a+6)%7) - ((b+6)%7)).map(d=>DOW[d]).join("·");
}
function blkMinText(m){ return m ? fmtClock(m) : ""; }
function blkTimeVal(m){ return pad(Math.floor((m % 1440) / 60)) + ":" + pad(m % 60); }
/* 'HH:MM' → 분. 끝이 00:00이고 시작이 그보다 이르면 24:00으로 읽는다 */
function blkParseTime(v, isEnd, startMin){
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(v||"").trim());
  if (!m) return null;
  let t = (+m[1])*60 + (+m[2]);
  if (isEnd && t === 0 && startMin > 0) t = 1440;
  return t;
}
/* ══ 블록 고치기 창 ══
   블록(시각·이름·빈 곳)이나 빈 시간을 누르면 열린다. 범위는 둘:
   - 매주(week): 주간-틀.md '## 블록' 표의 행을 고친다(브리지 v20 applyRoutine) — 매주 반복에 반영
   - 이번 주만(once): 그날만 바꾼다(S.dayPlan의 at·dur·move) — 표는 그대로. 7일 안의 다른 날로도 옮긴다
   새 블록은 매주에만 더한다. 필수는 이름·요일·시작·끝이고 종류는 '공부'가 기본, 과목·끝나는 조건·최소판은 '더보기'.
   blkCur = { mode:"add"|"edit", tb(표의 행·없을 수 있음), d(연 날짜), b(그날 블록), scope, dirty } */
let blkCur = null, blkBusy = false;
const BLK_DAY_ORDER = [1,2,3,4,5,6,0];

async function routineApply(op){
  if (blkBusy) return null;
  blkBusy = true;
  const res = await bridgeFetch({ action:"applyRoutine", baseModifiedTime: routineData ? routineData.modifiedTime : null, op });
  blkBusy = false;
  /* 성공과 충돌 둘 다 최신 표를 싣고 온다 */
  if (res && res.schema === ROUTINE_SCHEMA && Array.isArray(res.blocks)){ setRoutineData(res); }
  return res;
}
/* 쓰기 결과를 말로. ok면 true */
function blkReport(res, okMsg){
  if (res && res.ok){ toast(okMsg); return true; }
  if (res && res.conflict) toast(tx("주간-틀.md가 그 사이에 바뀌어 저장하지 않았습니다 — 최신 표로 다시 불러왔으니 확인하고 다시 해 주세요."));
  else if (res && /알 수 없는 요청/.test(res.error||"")) toast(tx("{hint} — 반복 수정을 쓰려면 필요합니다.",{hint:bridgeHint()}));
  else toast(tx("주간-틀.md를 고치지 못했습니다: {v}",{v:(res ? vaultErrorText(res) : tx("연결 실패"))}));
  return false;
}

function blkCanWeek(){ return !!(blkCur && blkCanWrite() && (blkCur.mode === "add" || blkCur.tb)); }
function blkCanOnce(){ return !!(blkCur && ((blkCur.mode === "edit" && blkCur.b) || (blkCur.mode === "add" && blkDated()))); }
/* '이 날만'을 주간-틀.md '날짜별 블록' 표에 쓸 수 있는지(브리지 v21). 아니면 예전처럼 이 기기 기록(S.dayPlan) */
function blkDated(){ return !!(routineData && routineData.v21 && blkCanWrite()); }
/* 그날 옮겼거나 길이를 바꾼 블록인지 — '원래대로'를 보인다 */
function blkIsMoved(d, b){ return !!(b && (b.shifted || b.movedFrom || ((dayPlanOf(d)[b.key]||{}).k === "move"))); }
/* 그날 블록 b를 눌렀을 때 */
function blkOpenBlock(d, b){ blkOpen("edit", blkTplOf(b), { d, b }); }
function blkOpen(mode, tb, opts){
  opts = opts || {};
  const d = opts.d || addDays(today(), dayOffset), b = opts.b || null;
  if (mode === "add" && !blkCanWrite()) return;
  if (mode === "edit" && !b && !(tb && blkCanWrite())) return;
  blkCur = { mode, tb: tb || null, d, b, scope:"week", dirty:false, start: opts.start, end: opts.end };
  const canWeek = blkCanWeek();
  /* 그날 이미 옮겨 둔 블록이나 날짜별 계획인 날이면 '이 날만'으로 연다 */
  let scope = opts.scope || (blkIsMoved(d, b) || (blkDated() && dayIsDated(d)) ? "once" : "week");
  if (!canWeek) scope = "once";
  if (scope === "once" && !blkCanOnce()) scope = "week";
  if (scope === "week" && !canWeek){ blkCur = null; return; }
  blkCur.scope = scope;
  blkFill();
  document.getElementById("blkSheet").classList.add("on");
  /* 고치기는 키보드를 띄우지 않는다(±15분·저장만으로 끝나게). 추가는 이름부터 */
  if (mode === "add") document.getElementById("blkName").focus();
  else document.getElementById("blkHead").focus();
}
function blkFill(keep){
  const c = blkCur, once = c.scope === "once", tb = c.tb, b = c.b, canWeek = blkCanWeek();
  let v;
  const dated = once && blkDated();
  if (once && !b) v = { start: c.start, end: c.end, kind:"study", title:"", subject:"", done:"", min:null, drop:false, memo:"" };
  else if (once) v = { start: b.start, end: b.end, title: b.title, kind: b.kind, subject: b.subject || "", done: b.done || "", min: b.min, drop: b.drop, memo: b.memo || "" };
  else if (tb) v = { days: tb.days, start: tb.start, end: tb.end, kind: tb.kind, title: tb.title, subject: tb.subject || "", done: tb.done || "", min: tb.min, drop: tb.drop };
  else {
    let st = c.start, en = c.end;
    if (typeof st !== "number"){
      const gap = dayGaps(c.d, null).find(g=>g[1] - g[0] >= 30);
      st = gap ? gap[0] : 9*60; en = gap ? gap[1] : st + 60;
    }
    en = Math.min(en, st + 60, 1440);
    if (!(en > st)) en = Math.min(st + 60, 1440);
    v = { days:[dayDow(c.d)], start: st, end: en, kind:"study", title:"", subject:"", done:"", min:null, drop:false };
  }
  if (once && !b){
    let st = v.start, en = v.end;
    if (typeof st !== "number"){ const gap = dayGaps(c.d, null).find(g=>g[1] - g[0] >= 30); st = gap ? gap[0] : 9*60; en = gap ? gap[1] : st + 60; }
    en = Math.min(en, st + 60, 1440); if (!(en > st)) en = Math.min(st + 60, 1440);
    v.start = st; v.end = en;
  }
  if (keep){ v.start = keep.start; v.end = keep.end; }
  const head = document.getElementById("blkHead");
  head.textContent = c.mode === "add" ? tx("블록 추가") : tx("'{title}' 고치기",{title:(b || tb).title});
  /* 범위 — 추가는 매주뿐. 매주를 못 쓰면(옛 브리지·사본 여럿·표에 없는 블록) 이번 주만 */
  const scEl = document.getElementById("blkScope");
  scEl.hidden = (c.mode === "add" && !blkDated()) || !canWeek || !blkCanOnce();
  scEl.querySelector('button[data-scope="once"]').textContent = blkDated() ? tx("이 날만") : tx("이번 주만");
  scEl.querySelectorAll("button[data-scope]").forEach(x=>{ x.setAttribute("aria-pressed", x.dataset.scope === c.scope ? "true" : "false"); x.classList.toggle("on", x.dataset.scope === c.scope); });
  let note;
  if (dated) note = tx("{day} 하루만 바꿉니다 — 주간-틀.md '날짜별 블록' 표에 이 날 계획으로 적습니다(Claude도 읽고 고칩니다).",{day:shortDate(c.d) + " " + DOW[dayDow(c.d)]});
  else if (c.mode === "add") note = tx("주간-틀.md 표에 더합니다 — 매주 반복됩니다. 이름·요일·시작·끝만 채워도 됩니다.");
  else if (!once) note = tb.days.length > 1 ? tx("주간-틀.md 표를 고칩니다 — {days} 모두에 반영됩니다.",{days:blkDaysText(tb.days)}) : tx("주간-틀.md 표를 고칩니다 — 매주 반복에 반영됩니다.");
  else {
    note = tx("{day} 하루만 바꿉니다 — 주간-틀.md는 그대로입니다.",{day:shortDate(c.d) + " " + DOW[dayDow(c.d)]});
    if (!canWeek && !blkCanWrite()) note += " " + (routineData && routineData.v20 ? tx("주간-틀.md 사본이 여러 개라 반복 수정은 쉽니다 — Drive에서 옛 사본을 정리하세요.") : tx("매주 고치려면 Apps Script 브리지를 v{ver} 이상으로 배포하세요.",{ver:BRIDGE_VERSION_REQUIRED}));
  }
  if (!once && dayIsDated(c.d)) note += " " + tx("{day}은(는) 날짜별 계획이라 매주 표를 고쳐도 그날에는 보이지 않습니다.",{day:shortDate(c.d) + " " + DOW[dayDow(c.d)]});
  document.getElementById("blkNote").textContent = note;
  /* 요일 — 매주는 여러 개, 이번 주만은 오늘부터 7일 중 하루 */
  const daysEl = document.getElementById("blkDays");
  if (once){
    let h = "";
    for (let i = 0; i < 7; i++){
      const dd = addDays(today(), i);
      h += "<button type=\"button\" class=\"blk-day blk-date\" data-date=\""+dd+"\" aria-pressed=\""+(dd === c.d)+"\">"+DOW[dayDow(dd)]+"<small>"+(+dd.slice(8))+"</small></button>";
    }
    daysEl.innerHTML = h;
  } else daysEl.innerHTML = BLK_DAY_ORDER.map(i=>"<button type=\"button\" class=\"blk-day\" data-d=\""+i+"\" aria-pressed=\""+(v.days.indexOf(i) > -1)+"\">"+DOW[i]+"</button>").join("");
  document.getElementById("blkDaysLb").textContent = once ? tx("날짜") : tx("요일");
  document.getElementById("blkPresets").hidden = once;
  document.getElementById("blkStart").value = blkTimeVal(v.start);
  document.getElementById("blkEnd").value = blkTimeVal(v.end);
  /* 이름·종류·더보기는 매주와 날짜별(이 날만)에서 바꾼다. 메모는 날짜별에서만 */
  const full = !once || dated;
  document.getElementById("blkNameF").hidden = !full;
  document.getElementById("blkKindF").hidden = !full;
  document.getElementById("blkMore").hidden = !full;
  document.getElementById("blkMemoF").hidden = !dated;
  document.getElementById("blkMemo").value = dated ? (v.memo || "") : "";
  if (full){
    document.getElementById("blkKind").value = v.kind;
    document.getElementById("blkName").value = v.title;
    document.getElementById("blkSubj").value = v.subject;
    document.getElementById("blkDone").value = v.done;
    document.getElementById("blkMinMode").value = v.drop ? "drop" : v.min ? "min" : "";
    document.getElementById("blkMinN").value = v.min || "";
    document.getElementById("blkMore").open = false;
    blkSubjChips(); blkMinSync(); blkMoreSum();
  }
  document.getElementById("blkDel").hidden = !(c.mode === "edit" && (!once || dated));
  const origEl = document.getElementById("blkOrig");
  origEl.hidden = !(once && (dated ? dayIsDated(c.d) : blkIsMoved(c.d, b)));
  origEl.textContent = dated ? tx("이 날을 매주로 되돌리기") : tx("원래대로");
  document.getElementById("blkSave").textContent = c.mode === "add" ? tx("추가") : dated ? tx("이 날만 저장") : once ? tx("이번 주만 저장") : tx("매주 저장");
  blkWarn();
}
function blkClose(){ document.getElementById("blkSheet").classList.remove("on"); blkCur = null; }
function blkSubjList(){ return document.getElementById("blkSubj").value.split(/[,，]/).map(x=>x.trim()).filter(Boolean); }
/* 과목 칩 — Tasks.md ### 제목에서. 누르면 과목 칸에 더하고 뺀다 */
function blkSubjChips(){
  const cur = blkSubjList().map(x=>x.toLowerCase()), names = [];
  trHeadSubjects().forEach(g=>g.names.forEach(n=>{ if (names.indexOf(n) < 0) names.push(n); }));
  const el = document.getElementById("blkSubjChips");
  el.innerHTML = names.slice(0, 24).map(n=>{
    const on = cur.some(c=>n.toLowerCase().indexOf(c) === 0 && c);
    return "<button type=\"button\" class=\"blk-chip\" data-n=\""+esc(n)+"\" aria-pressed=\""+on+"\">"+esc(n)+"</button>";
  }).join("");
  el.hidden = !names.length;
}
function blkMinSync(){
  const m = document.getElementById("blkMinMode").value;
  document.getElementById("blkMinN").hidden = m !== "min";
}
/* '더보기' 옆 — 채운 칸이 있으면 무엇인지 */
function blkMoreSum(){
  const got = [];
  if (blkSubjList().length) got.push(tx("과목"));
  if (document.getElementById("blkDone").value.trim()) got.push(tx("끝나는 조건"));
  if (document.getElementById("blkMinMode").value) got.push(tx("최소판"));
  document.getElementById("blkMoreSum").textContent = got.length ? tx("채운 칸: {list}",{list:got.join(" · ")}) : tx("과목 · 끝나는 조건 · 최소판 (비워도 됩니다)");
}
/* 폼 → 블록. 틀렸으면 { error }. 이번 주만이면 { once:{ date, start, end } } */
function blkRead(){
  const once = blkCur && blkCur.scope === "once";
  const pressed = Array.from(document.querySelectorAll("#blkDays .blk-day")).filter(b=>b.getAttribute("aria-pressed") === "true");
  if (!pressed.length) return { error: once ? tx("날짜를 고르세요.") : tx("요일을 하나 이상 고르세요.") };
  const st = blkParseTime(document.getElementById("blkStart").value, false);
  const en = st === null ? null : blkParseTime(document.getElementById("blkEnd").value, true, st);
  if (st === null || en === null) return { error: tx("시작·끝 시각을 입력하세요.") };
  if (en <= st) return { error: tx("끝이 시작보다 늦어야 합니다.") };
  if (once && !blkDated()) return { once: { date: pressed[0].dataset.date, start: st, end: en } };
  const days = once ? [dayDow(pressed[0].dataset.date)] : pressed.map(b=>+b.dataset.d);
  const title = document.getElementById("blkName").value.replace(/\s+/g, " ").trim();
  if (!title) return { error: tx("이름을 입력하세요.") };
  const mm = document.getElementById("blkMinMode").value;
  let min = null, drop = false;
  if (mm === "drop") drop = true;
  else if (mm === "min"){
    min = parseInt(document.getElementById("blkMinN").value, 10);
    if (!(min >= 1 && min < en - st)) return { error: tx("최소판은 블록보다 짧은 분이어야 합니다.") };
  }
  const block = { days, start: st, end: en, kind: document.getElementById("blkKind").value || "study", title,
    subject: blkSubjList().join(", "), done: document.getElementById("blkDone").value.replace(/\s+/g, " ").trim(), min, drop };
  if (once){ block.memo = document.getElementById("blkMemo").value.replace(/\s+/g, " ").trim(); return { once: { date: pressed[0].dataset.date, start: st, end: en }, block }; }
  return { block };
}
/* 겹치는 다른 블록(같은 요일, 버퍼는 제외) — 저장 전에 보여 주고 한 번 더 묻는다 */
function blkOverlaps(b){
  if (!routineData || b.kind === "buffer") return [];
  const out = [];
  routineData.blocks.forEach(x=>{
    if (x.kind === "buffer" || (blkCur && blkCur.tb && x.line === blkCur.tb.line)) return;
    if (!(b.start < x.end && b.end > x.start)) return;
    const shared = x.days.filter(d=>b.days.indexOf(d) > -1);
    if (shared.length) out.push(blkDaysText(shared) + " " + dayClock(x.start) + "–" + dayClock(x.end) + " " + x.title);
  });
  return out;
}
/* 이번 주만 — 그날 겹치는 블록·일정 */
function blkOnceOverlaps(o){
  const c = blkCur;
  return dayOverlaps(o.date, o.start, o.end - o.start, o.date === c.d && c.b ? c.b.key : null).map(([s,e])=>dayClock(s) + "–" + dayClock(e));
}
function blkWarn(){
  const r = blkRead(), el = document.getElementById("blkWarn");
  const hit = r.once ? blkOnceOverlaps(r.once) : r.block ? blkOverlaps(r.block) : [];
  el.hidden = !hit.length;
  el.textContent = hit.length ? tx("겹치는 블록: {join}",{join:hit.slice(0,3).join(" / ") + (hit.length > 3 ? " …" : "")}) : "";
  const o = r.once || r.block;
  document.getElementById("blkLen").textContent = o ? tx("길이 {fmtClock}",{fmtClock:fmtClock(o.end - o.start)}) : "";
}
/* ±15분 — 시작·끝을 함께 옮긴다(길이 유지) */
function blkShift(delta){
  const st = blkParseTime(document.getElementById("blkStart").value, false);
  const en = st === null ? null : blkParseTime(document.getElementById("blkEnd").value, true, st);
  if (st === null || en === null || en <= st) return;
  const len = en - st, ns = Math.max(0, Math.min(1440 - len, st + delta));
  document.getElementById("blkStart").value = blkTimeVal(ns);
  document.getElementById("blkEnd").value = blkTimeVal(ns + len);
  if (blkCur) blkCur.dirty = true;
  blkWarn();
}
/* 시작·제목이 바뀌면 S.dayPlan 키(시작|제목)도 바뀐다 — 오늘 이후의 했음·건너뜀 표시가 떨어지지 않게 옮긴다 */
function blkMigrateKeys(oldB, newB){
  const ok = oldB.start + "|" + oldB.title, nk = newB.start + "|" + newB.title;
  if (ok === nk) return;
  const t = today(); let n = 0;
  Object.keys(S.dayPlan||{}).forEach(d=>{
    if (d < t || !S.dayPlan[d][ok] || S.dayPlan[d][nk]) return;
    S.dayPlan[d][nk] = S.dayPlan[d][ok]; delete S.dayPlan[d][ok]; n++;
  });
  if (n) save();
}
async function blkSave(){
  if (!blkCur || blkBusy) return;
  const r = blkRead();
  if (r.error){ toast(r.error); return; }
  if (r.once && r.block) return blkSaveDated(r.once, r.block);
  if (r.once) return blkSaveOnce(r.once);
  const b = r.block, tb = blkCur.tb, mode = blkCur.mode;
  const hit = blkOverlaps(b);
  if (hit.length && !(await confirmDialog(tx("'{title}'이(가) 다른 블록과 겹칩니다: {join} — 그래도 저장할까요?",{title:b.title,join:hit.slice(0,3).join(" / ")})))) return;
  const btn = document.getElementById("blkSave"); btn.disabled = true;
  const res = await routineApply(mode === "add" ? { type:"add", block:b } : { type:"edit", line:tb.line, raw:tb.raw, block:b });
  btn.disabled = false;
  const ok = blkReport(res, mode === "add"
    ? tx("'{title}'을(를) 주간-틀.md에 더했습니다 — 옵시디언에서 Pull하면 보입니다.",{title:b.title})
    : tx("'{title}'을(를) 주간-틀.md에서 고쳤습니다 — 매주 반복에 반영됩니다. 옵시디언에서 Pull하면 보입니다.",{title:b.title}));
  if (ok && mode === "edit") blkMigrateKeys(tb, b);
  if (ok || (res && res.conflict)){ blkClose(); dayPick = null; renderDay(); }
}
/* 이번 주만 — 그날 블록을 다른 시각·날짜로 옮기거나 길이를 바꾼다(S.dayPlan). 표는 그대로 */
async function blkSaveOnce(o){
  const c = blkCur, b = c.b, len = o.end - o.start;
  const moved = o.date !== c.d || o.start !== b.start;
  if (!moved && len === b.end - b.start){ blkClose(); return; }
  if (moved && o.start < dayEarliest(o.date)){ toast(tx("지난 시각으로는 옮길 수 없습니다.")); return; }
  const hit = blkOnceOverlaps(o);
  if (hit.length && !(await confirmDialog(tx("'{title}'을(를) {dayWhere}로 옮기면 다른 블록·일정과 {join}에서 겹칩니다. 그래도 옮길까요?",{title:b.title,dayWhere:dayWhere(o.date, o.start),join:hit.join(", ")})))) return;
  dayMoveBlock(c.d, b, o.date, o.start, len);
  blkClose(); dayPick = null; renderDay();
  toast(tx("'{title}'을(를) {dayWhere}–{dayClock}로 바꿨습니다(이번 주만) — 다시 눌러 '원래대로'로 되돌립니다.",{title:b.title,dayWhere:dayWhere(o.date, o.start),dayClock:dayClock(o.end)}));
}
/* ── 날짜별(이 날만, 브리지 v21) ── 그 날의 블록 전체를 '날짜별 블록' 표에 한 번에 쓴다(dayset) */
function dayRowOf(b){ return { start: b.start, end: b.end, kind: b.kind || "study", title: b.title, subject: b.subject || "", done: b.done || "",
  min: b.min || null, drop: !!b.drop, memo: b.memo || "" }; }
/* 그 날 지금 보이는 블록(옮겨 간 것 제외, 옮겨 온 것 포함)을 표에 쓸 행으로. exKey 블록은 뺀다 */
function dayRowsOf(d, exKey){
  return dayEffBlocks(d).filter(x=>x.key !== exKey && (dayPlanOf(d)[x.key]||{}).k !== "move").map(x=>({ row: dayRowOf(x), oldKey: x.key }));
}
/* 쓴 뒤 — 했음·건너뜀·감축 표시를 새 키(시작|이름)로 옮기고 옮김(at·dur)은 버린다(행에 이미 들어갔다) */
function dayMigrateStatus(d, list){
  const m = Object.assign({}, (S.dayPlan||{})[d] || {}), add = {};
  list.forEach(x=>{
    if (!x.oldKey) return;
    const v = m[x.oldKey]; delete m[x.oldKey];
    if (v && /^(done|skip|min)$/.test(v.k||"")) add[x.row.start + "|" + x.row.title] = { k: v.k };
  });
  Object.assign(m, add);
  S.dayPlan = S.dayPlan || {};
  if (Object.keys(m).length) S.dayPlan[d] = m; else delete S.dayPlan[d];
  save();
}
async function dayWriteDate(d, list){
  const res = await routineApply({ type:"dayset", date: d, blocks: list.map(x=>x.row), purgeBefore: addDays(today(), -14) });
  if (res && res.ok) dayMigrateStatus(d, list);
  return res;
}
async function blkSaveDated(o, blk){
  const c = blkCur, b = c.b;
  if (o.date !== c.d && o.start < dayEarliest(o.date)){ toast(tx("지난 시각으로는 옮길 수 없습니다.")); return; }
  const hit = blkOnceOverlaps(o);
  if (hit.length && !(await confirmDialog(tx("'{title}'이(가) 그날 다른 블록·일정과 {join}에서 겹칩니다. 그래도 저장할까요?",{title:blk.title,join:hit.join(", ")})))) return;
  const nb = { row: dayRowOf(Object.assign({}, blk, { start: o.start, end: o.end })), oldKey: o.date === c.d && b ? b.key : null };
  const btn = document.getElementById("blkSave"); btn.disabled = true;
  let res;
  if (o.date === c.d) res = await dayWriteDate(c.d, dayRowsOf(c.d, b ? b.key : null).concat([nb]));
  else {
    res = b ? await dayWriteDate(c.d, dayRowsOf(c.d, b.key)) : { ok:true };
    if (res && res.ok) res = await dayWriteDate(o.date, dayRowsOf(o.date, null).concat([nb]));
  }
  btn.disabled = false;
  const ok = blkReport(res, tx("'{title}'을(를) {day} 계획에 적었습니다 — 주간-틀.md '날짜별 블록' 표.",{title:blk.title,day:shortDate(o.date) + " " + DOW[dayDow(o.date)]}));
  if (ok || (res && res.conflict)){ blkClose(); dayPick = null; renderDay(); }
}
async function blkDeleteDated(){
  const c = blkCur, b = c.b;
  if (!(await confirmDialog(tx("'{title}'을(를) {day}에서 지울까요? 이 날 계획(날짜별 블록)에서만 빠지고 매주 표는 그대로입니다.",{title:b.title,day:shortDate(c.d) + " " + DOW[dayDow(c.d)]})))) return;
  const rest = dayRowsOf(c.d, b.key);
  if (!rest.length){ toast(tx("이 날의 마지막 블록이라 지우면 매주 표로 돌아갑니다 — '이 날을 매주로 되돌리기'를 쓰세요.")); return; }
  const res = await dayWriteDate(c.d, rest);
  const ok = blkReport(res, tx("'{title}'을(를) 이 날 계획에서 지웠습니다.",{title:b.title}));
  if (ok || (res && res.conflict)){ blkClose(); renderDay(); }
}
async function blkRevertDate(){
  const c = blkCur, day = shortDate(c.d) + " " + DOW[dayDow(c.d)];
  if (!(await confirmDialog(tx("{day}의 날짜별 계획을 지우고 매주 표로 되돌릴까요? 주간-틀.md '날짜별 블록' 표에서 그날 행이 모두 빠집니다.",{day:day})))) return;
  const res = await routineApply({ type:"dayset", date: c.d, blocks: [], purgeBefore: addDays(today(), -14) });
  const ok = blkReport(res, tx("{day}을(를) 매주 표로 되돌렸습니다.",{day:day}));
  if (ok || (res && res.conflict)){ blkClose(); renderDay(); }
}
async function blkDelete(){
  if (blkCur && blkCur.scope === "once" && blkDated() && blkCur.b && !blkBusy) return blkDeleteDated();
  if (!blkCur || !blkCur.tb || blkBusy) return;
  const tb = blkCur.tb;
  if (!(await confirmDialog(tx("'{title}'을(를) 매주에서 지울까요? 주간-틀.md의 '지운 블록' 표로 옮겨지고, 이 화면의 '지운 블록'에서 되살릴 수 있습니다.",{title:tb.title})))) return;
  const res = await routineApply({ type:"remove", line:tb.line, raw:tb.raw });
  const ok = blkReport(res, tx("'{title}'을(를) 지웠습니다 — 위쪽 '지운 블록'에서 복원할 수 있습니다.",{title:tb.title}));
  if (ok){ dayRemovedShow = true; dayRemovedOpen = true; }
  if (ok || (res && res.conflict)){ blkClose(); dayPick = null; renderDay(); }
}
/* 지운 블록 목록 — 수정 모드에서, 그리고 고치기 창에서 지운 뒤(새로고침 전까지) */
let dayRemovedOpen = false, dayRemovedShow = false;
function renderDayRemoved(){
  const el = document.getElementById("dayRemoved");
  const list = (routineData && routineData.removed) || [];
  el.hidden = !((dayEditOn || dayRemovedShow) && blkCanWrite() && list.length);
  if (el.hidden) return;
  el.open = dayRemovedOpen;
  el.querySelector("summary").textContent = tx("지운 블록 {n}개",{n:list.length});
  el.querySelector("ul").innerHTML = list.map(x=>"<li data-line=\""+x.line+"\" data-raw=\""+esc(x.raw||"")+"\"><span class=\"rm-t\"><b>"+esc(x.title)+"</b> <small>"+esc(blkDaysText(x.days))+" "+dayClock(x.start)+"–"+dayClock(x.end)+"</small></span>"+
    "<button type=\"button\" class=\"ghost sm\" data-act=\"rmrestore\">"+tx("복원")+"</button><button type=\"button\" class=\"ghost sm danger\" data-act=\"rmpurge\">"+tx("완전히 지우기")+"</button></li>").join("");
}
document.getElementById("dayRemoved").addEventListener("toggle", e=>{ dayRemovedOpen = e.target.open; });
document.getElementById("dayRemoved").addEventListener("click", async e=>{
  const btn = e.target.closest("button[data-act]"), li = btn && btn.closest("li[data-line]");
  if (!li || blkBusy) return;
  const x = ((routineData && routineData.removed) || []).find(r=>String(r.line) === li.dataset.line && r.raw === li.dataset.raw);
  if (!x){ fetchRoutine({silent:true}); return; }
  if (btn.dataset.act === "rmrestore"){
    const res = await routineApply({ type:"restore", line:x.line, raw:x.raw });
    blkReport(res, tx("'{title}'을(를) 되살렸습니다.",{title:x.title}));
  } else if (btn.dataset.act === "rmpurge"){
    if (!(await confirmDialog(tx("'{title}'을(를) 주간-틀.md에서 완전히 지울까요? 되돌릴 수 없습니다.",{title:x.title})))) return;
    const res = await routineApply({ type:"purge", line:x.line, raw:x.raw });
    blkReport(res, tx("'{title}'을(를) 완전히 지웠습니다.",{title:x.title}));
  }
  renderDay();
});
document.getElementById("blkScope").addEventListener("click", e=>{
  const b = e.target.closest("button[data-scope]"); if (!b || !blkCur || b.dataset.scope === blkCur.scope) return;
  if (b.dataset.scope === "week" && !blkCanWeek()) return;
  if (b.dataset.scope === "once" && !blkCanOnce()) return;
  /* 이미 고친 시각은 범위를 바꿔도 남긴다 */
  let keep = null;
  if (blkCur.dirty){
    const st = blkParseTime(document.getElementById("blkStart").value, false);
    const en = st === null ? null : blkParseTime(document.getElementById("blkEnd").value, true, st);
    if (st !== null && en !== null && en > st) keep = { start: st, end: en };
  }
  blkCur.scope = b.dataset.scope;
  blkFill(keep);
});
document.getElementById("blkDays").addEventListener("click", e=>{
  const b = e.target.closest(".blk-day"); if (!b) return;
  if (blkCur && blkCur.scope === "once") document.querySelectorAll("#blkDays .blk-day").forEach(x=>x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
  if (blkCur) blkCur.dirty = true;
  blkWarn();
});
document.getElementById("blkPresets").addEventListener("click", e=>{
  const p = e.target.closest("button[data-p]"); if (!p) return;
  const set = { wk:[1,2,3,4,5], we:[6,0], all:[0,1,2,3,4,5,6] }[p.dataset.p];
  document.querySelectorAll("#blkDays .blk-day").forEach(b=>b.setAttribute("aria-pressed", set.indexOf(+b.dataset.d) > -1 ? "true" : "false"));
  blkWarn();
});
document.getElementById("blkShift").addEventListener("click", e=>{
  const b = e.target.closest("button[data-shift]"); if (b) blkShift(+b.dataset.shift);
});
document.getElementById("blkSubjChips").addEventListener("click", e=>{
  const c = e.target.closest(".blk-chip"); if (!c) return;
  const n = c.dataset.n, list = blkSubjList(), i = list.findIndex(x=>n.toLowerCase().indexOf(x.toLowerCase()) === 0);
  if (i > -1) list.splice(i, 1); else list.push(n);
  document.getElementById("blkSubj").value = list.join(", "); blkSubjChips(); blkMoreSum();
});
document.getElementById("blkSubj").addEventListener("input", ()=>{ blkSubjChips(); blkMoreSum(); });
document.getElementById("blkDone").addEventListener("input", blkMoreSum);
["blkStart","blkEnd"].forEach(id=>document.getElementById(id).addEventListener("input", ()=>{ if (blkCur) blkCur.dirty = true; blkWarn(); }));
["blkKind","blkMinN"].forEach(id=>document.getElementById(id).addEventListener("input", blkWarn));
document.getElementById("blkMinMode").addEventListener("change", ()=>{ blkMinSync(); blkMoreSum(); blkWarn(); });
document.getElementById("blkSave").addEventListener("click", blkSave);
document.getElementById("blkDel").addEventListener("click", blkDelete);
document.getElementById("blkOrig").addEventListener("click", ()=>{
  if (blkCur && blkCur.scope === "once" && blkDated()){ if (!blkBusy) blkRevertDate(); return; }
  if (!blkCur || !blkCur.b) return;
  const c = blkCur; blkClose(); dayRestore(c.d, c.b);
});
document.getElementById("blkCancel").addEventListener("click", blkClose);
document.getElementById("blkX").addEventListener("click", blkClose);
document.getElementById("blkSheet").addEventListener("click", e=>{ if (e.target.id === "blkSheet") blkClose(); });
document.getElementById("blkSheet").addEventListener("keydown", e=>{
  if (e.key === "Escape" && !document.getElementById("confirmSheet").classList.contains("on")){ e.stopPropagation(); blkClose(); }
  else if (e.key === "Enter" && !e.isComposing && e.target.tagName === "INPUT" && e.target.type !== "time"){ e.preventDefault(); blkSave(); }
});
document.getElementById("dayAdd").addEventListener("click", ()=>blkOpen("add", null));

/* ══ 블록에 안 붙은 할 일 · 빈 시간 제안 ══
   그날 블록(건너뜀·연기 제외) 과목 어디에도 안 붙은 열린 할 일을 두 갈래로 본다.
   - 꼭 볼 것: 📅(또는 ⏳)가 그날+3일 안이거나 지난 것
   - 해도 되는 것: 🛫가 지났고 📅가 그 뒤인 것
   할 일 글의 '(N분'(예: '(15분, 끝: …)', '(30~45분')을 길이로 읽어, 오늘이면 지금 이후의 빈 시간에
   날짜가 이른 것부터 차례로 넣어 '빈 시간에 넣을 만한 일'로 보여 준다(제안만, Tasks.md·주간-틀은 그대로).
   블록 사이 쉬는 틈은 빼려고 30분 이상 남은 빈 시간만 쓴다. 폰에서 길지 않게 제안 줄은 ' — ' 앞 제목만 보인다.
   빈 시간 줄의 '할 일 N ▾' 토글을 눌러야 펼쳐진다(기본 닫힘, 12-21 성호 요청).
   길이가 안 적혔거나 자리가 없는 '꼭 볼 것'은 맨 위 '블록에 안 붙은 할 일'에 남는다. 블록 수정 중에는 제안하지 않는다 */
const DAY_SUG_SOON = 3, DAY_SUG_END = 23*60, DAY_SUG_ROOM = 30;
let dayLooseOpen = false;
function dayTaskMinutes(x){
  const m = /\(([^()]*?)(\d{1,3})\s*(?:[~～-]\s*\d{1,3}\s*)?분/.exec(String(x.text||""));
  const n = m ? Number(m[2]) : 0;
  return n > 0 && n <= 240 ? n : 0;
}
function dayShortTitle(x){
  const t = trTaskText(x), head = t.split(/\s+[—–]\s+/)[0].replace(/\s*\([^()]*분[^()]*\)\s*/g, " ").trim();
  return head || t;
}
function dayFreeTasks(d){
  const keys = [];
  dayEffBlocks(d).filter(b=>dayLive(d, b)).forEach(b=>daySubjects(b).forEach(s=>keys.push(s.toLowerCase())));
  const soon = addDays(d, DAY_SUG_SOON), must = [], can = [];
  vaultTasks.forEach(x=>{
    if (!vtActive(x) || x.pending) return;
    const h = trCleanHead(x.subsection || x.section || "").toLowerCase();
    if (keys.some(k=>h.indexOf(k) === 0)) return;
    const dt = vtDate(x);
    if (!dt) return;
    if (dt <= soon) must.push(x);
    else if (x.start && x.start <= d) can.push(x);
  });
  const byDate = (a,b)=>vtDate(a).localeCompare(vtDate(b));
  return { must: must.sort(byDate), can: can.sort(byDate) };
}
/* 빈 시간에 넣기 — { gaps: {빈 시간 시작: [{x, min}]}, loose: [못 넣은 꼭 볼 것] } */
function dayPlanFree(d, gaps){
  const f = dayFreeTasks(d), out = {}, loose = [];
  const room = dayEditOn ? [] : gaps.map(([s, e])=>{
    const from = Math.max(s, dayEarliest(d)), to = Math.min(e, DAY_SUG_END);
    return { s, left: to - from };
  }).filter(g=>g.left >= DAY_SUG_ROOM);
  const place = (x, keep)=>{
    const min = dayTaskMinutes(x);
    const g = min ? room.find(r=>r.left >= min) : null;
    if (g){ g.left -= min; (out[g.s] = out[g.s] || []).push({ x, min }); }
    else if (keep) loose.push(x);
  };
  f.must.forEach(x=>place(x, true));
  f.can.forEach(x=>place(x, false));
  return { gaps: out, loose };
}
function dayFreeRowHtml(x, min){
  const dd = vtDday(vtDate(x)), where = trCleanHead(x.subsection || x.section || "");
  return "<li data-vid=\""+esc(x.id||"")+"\" data-vline=\""+x.line+"\"><button type=\"button\" class=\"check\" data-act=\"dtoggle\" role=\"checkbox\" aria-checked=\"false\" aria-label=\""+tx("{text} 완료",{text:esc(trTaskText(x))})+"\"></button>"+
    "<span class=\"t-text\" title=\""+esc(trTaskText(x))+"\">"+esc(min ? dayShortTitle(x) : trTaskText(x))+
    (min ? " <small class=\"lo-min\">"+tx("{n}분",{n:min})+"</small>" : "")+(where ? " <small class=\"lo-where\">"+esc(where)+"</small>" : "")+"</span>"+
    "<span class=\"dday"+(dd.near ? " near" : "")+"\">"+dd.label+"</span>"+
    "<button type=\"button\" class=\"ghost sm\" data-act=\"lstart\">"+tx("시작")+"</button></li>";
}
/* 빈 시간 줄 바로 아래에 붙는 제안 줄 — 빈 시간 줄 '＋ 블록' 옆 토글로 연다(기본 닫힘, 연 칸은 이 화면에서만 기억) */
const daySugOpen = new Set();
function daySugIsOpen(d, s){ return daySugOpen.has(d + "|" + s); }
function daySugToggleHtml(d, s, list){
  if (!list || !list.length) return "";
  const open = daySugIsOpen(d, s);
  return " <button type=\"button\" class=\"db-sug-tg"+(open ? " on" : "")+"\" data-act=\"dsug\" data-at=\""+s+"\" aria-expanded=\""+open+"\""+(open ? " aria-controls=\"daySug"+s+"\"" : "")+
    " aria-label=\""+esc(tx("빈 시간에 넣을 만한 일 {n}개 {opt}",{n:list.length,opt:open ? tx("접기") : tx("펼치기")}))+"\">"+tx("할 일 {n}",{n:list.length})+"<span aria-hidden=\"true\">"+(open ? " ▴" : " ▾")+"</span></button>";
}
function daySugHtml(list, d, s){
  if (!list || !list.length) return "";
  const sum = list.reduce((a, r)=>a + r.min, 0);
  return "<li class=\"db-sug\" id=\"daySug"+s+"\"><div class=\"sug-box\"><div class=\"sug-h\">"+tx("빈 시간에 넣을 만한 일 · {n}분",{n:sum})+"</div><ul class=\"db-tasks\">"+
    list.map(r=>dayFreeRowHtml(r.x, r.min)).join("")+"</ul></div></li>";
}
function renderDayLoose(list){
  const el = document.getElementById("dayLoose");
  el.hidden = !list.length;
  if (el.hidden) return;
  el.open = dayLooseOpen;
  el.querySelector("summary").textContent = tx("블록에 안 붙은 할 일 {n}개",{n:list.length});
  el.querySelector("ul").innerHTML = list.map(x=>dayFreeRowHtml(x, 0)).join("");
}
function dayStartVault(li){
  const id = li.dataset.vid || null, line = Number(li.dataset.vline);
  const x = vaultTasks.find(t=>(id && t.id === id) || (!id && t.line === line));
  if (x) dayStartTask(x);
}
function dayStartTask(x){
  const card = document.getElementById("cardTime");
  if (trRun){ toast(tx("이미 기록 중입니다 — 시간 추적 카드에서 끝낸 뒤 시작하세요.")); revealCard(card); card.scrollIntoView({behavior:"smooth", block:"center"}); return; }
  trChoose(x); trStart();
  revealCard(card); card.scrollIntoView({behavior:"smooth", block:"center"});
  toast(tx("'{title}' 기록을 시작했습니다.",{title:trTaskText(x)}));
}
document.getElementById("dayLoose").addEventListener("toggle", e=>{ dayLooseOpen = e.target.open; });
document.getElementById("dayLoose").addEventListener("click", e=>{
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const li = btn.closest("li[data-vline]"); if (!li) return;
  if (btn.dataset.act === "dtoggle"){ vaultToggle(li); return; }
  if (btn.dataset.act === "lstart") dayStartVault(li);
});

function daySelectWk(i){ dayOffset = Math.max(0, Math.min(6, i)); renderDay(); }
document.getElementById("dayChips").addEventListener("click", e=>{
  const b = e.target.closest("button[data-wk]"); if (b) daySelectWk(+b.dataset.wk);
});
document.getElementById("dayWk").addEventListener("click", e=>{
  const head = e.target.closest(".wk-head"); if (head){ daySelectWk(+head.dataset.wk); return; }
  const col = e.target.closest(".wk-col"); if (!col) return;
  const i = +col.dataset.wk, d = addDays(today(), i);
  const blk = e.target.closest(".wk-b[data-wkb]");
  if (blk){
    const b = dayEffBlocks(d).find(x=>x.key === blk.dataset.wkb);
    if (dayEditOn){
      const v = b && dayPlanOf(d)[b.key];
      if (b && b.kind !== "class" && !(v && v.k === "move")) dayPick = { date: d, key: b.key };
    }
    daySelectWk(i);
    if (!dayEditOn && b) blkOpenBlock(d, b);
    return;
  }
  if (dayEditOn && dayPick && !e.target.closest(".wk-b")){
    const r = col.getBoundingClientRect();
    const at = DAY_FROM + Math.round((e.clientY - r.top) / WK_HR * 6) * 10;
    dayOffset = i;
    dayPutPicked(d, Math.max(DAY_FROM, Math.min(DAY_TO - 10, at)));
    return;
  }
  daySelectWk(i);
});
document.getElementById("dayWk").addEventListener("keydown", e=>{
  const head = e.target.closest(".wk-head");
  if (head && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); daySelectWk(+head.dataset.wk); }
});
document.getElementById("dayRefresh").addEventListener("click", ()=>{ fetchRoutine(); fetchVaultTasks({silent:true}); });
/* '지금' 표시가 시간에 맞게 넘어가도록 1분마다 다시 그린다(보이는 동안만) */
setInterval(()=>{ if (document.visibilityState === "visible") { try{ renderDay(); }catch(e){} } }, 60000);

/* ══ 습관 기록 ════════════════════════════════════════
   S.habits = [{id,name,log}] (+ 선택 칸 pause·weekdays·archive) — 기본 형식은 그대로(목표 카드 성실성·습관 정원이 같은 형식을 읽는다).
   S.habitNotes = { 날짜:{ 습관id:"한 것" } } — '한 것' 한 줄. 적으면 그날 체크된다.
   S.habitCfg = { sleepHabitId, bedTarget:"HH:MM" } — 수면 기록으로 자동 체크할 습관.
   세트 입력을 붙일 습관은 운동 기록의 S.workout.habitId를 그대로 쓴다.
   날짜는 운동 기록과 같은 woDay(카드 머리의 날짜 칸)를 쓴다. */
function hbNotes(){ S.habitNotes = S.habitNotes || {}; return S.habitNotes; }
function hbCfg(){ S.habitCfg = S.habitCfg || {}; return S.habitCfg; }
/* 잠시 쉬기(2026-12-18~) — h.pause = { 시작일:"끝일" } ("" = 끝 날짜 없음, '다시 시작'을 누를 때까지).
   시작일을 키로 둔 객체라 두 기기 합치기(syncMerge)가 기간별로 합친다. 예전 버전은 모르는 칸이라 그대로 둔다.
   쉬는 날 중 체크하지 않은 날은 놓친 날로 세지 않는다(연속·30일·달성률·배지 모두). 체크한 날은 그대로 센다. */
function hbInSpan(p, d){
  if (!p) return false;
  for (const s in p){ if (s <= d && (!p[s] || d <= p[s])) return true; }
  return false;
}
function hbPausedOn(h, d){ return hbInSpan(h.pause, d); }
/* 보관(2026-12-30~) — 더는 기록하지 않는 습관. h.archive = { 보관일:"끝일" } ("" = 지금 보관 중), 쉬기와 같은 꼴이라 합치기도 같다.
   보관한 날부터 목록·오늘 개수·배지·달성률·수면 자동 체크에서 빠지고, 그 전 기록과 계산은 그대로다.
   지난 날짜를 고르면 그날 하던 습관으로 다시 보인다. 세트 입력·수면 연결은 풀지 않고 두어 복원하면 이어진다. */
function hbArchivedOn(h, d){ return hbInSpan(h.archive, d); }
/* 지금 보관 중이면 보관을 시작한 날, 아니면 "" */
function hbArcSince(h){
  const t = today();
  return Object.keys(h.archive||{}).filter(s=>s <= t && (!h.archive[s] || t <= h.archive[s])).sort()[0] || "";
}
/* 하는 요일(2026-12-25~) — h.weekdays = { 적용 시작일:"136" } (0=일 … 6=토). 그 날짜부터 다음 시작일 전까지 그 요일만 센다.
   HB_WD_START는 '처음부터'. 이 칸이 없거나 첫 시작일보다 앞이면 매일이다. 시작일을 키로 두어 요일을 바꿔도
   지난 기록의 계산이 그대로이고, 두 기기 합치기도 쉬기 기간과 같은 방식으로 된다. */
const HB_WD_ALL = "0123456", HB_WD_START = "0000-00-00";
function hbWeekdays(h, d){
  const w = h.weekdays; if (!w) return HB_WD_ALL;
  let key = "";
  for (const s in w){ if (s <= d && s > key) key = s; }
  return (key && typeof w[key] === "string" && w[key]) || HB_WD_ALL;
}
function hbRestDay(h, d){ return !!h.weekdays && hbWeekdays(h, d).indexOf(String(dayDow(d))) < 0; }
/* fromToday: 오늘부터만 바꾼다. 아니면 지난 기록까지 이 요일로 센다 */
function hbSetWeekdays(h, days, fromToday){
  const w = fromToday ? Object.assign({}, h.weekdays) : {};
  w[fromToday ? today() : HB_WD_START] = days;
  const out = {}; let last = HB_WD_ALL;
  Object.keys(w).sort().forEach(k=>{ if (w[k] !== last){ out[k] = w[k]; last = w[k]; } });
  if (Object.keys(out).length) h.weekdays = out; else delete h.weekdays;
}
/* 세지 않는 날 = 보관·쉬는 기간이나 쉬는 요일이고 체크도 없는 날 */
function hbOff(h, d){ return !(h.log && h.log[d]) && (hbArchivedOn(h, d) || hbPausedOn(h, d) || hbRestDay(h, d)); }
/* 지금 쉬는 중이거나 앞으로 쉴 기간 하나 — [시작, 끝] 또는 null */
function hbPauseCur(h){
  const p = h.pause || {}, t = today();
  const ks = Object.keys(p).filter(s=>!p[s] || p[s] >= t).sort();
  const now = ks.find(s=>s <= t);
  const k = now || ks[0];
  return k ? [k, p[k]] : null;
}
/* 겹치거나 맞붙은 기간을 하나로 — 지난 날짜부터 쉬기를 넣었을 때 */
function hbPauseNorm(h, key){
  key = key || "pause";
  const p = h[key] || {}, list = Object.keys(p).sort().map(s=>[s, p[s]]), out = [];
  list.forEach(([s, e])=>{
    const last = out[out.length-1];
    if (last && (!last[1] || addDays(last[1], 1) >= s)){ if (last[1] && (!e || e > last[1])) last[1] = e; }
    else out.push([s, e]);
  });
  if (!out.length){ delete h[key]; return; }
  h[key] = {}; out.forEach(([s, e])=>{ h[key][s] = e; });
}
/* 오늘이나 앞으로 걸친 기간을 모두 닫는다(다른 기기와 합쳐 기간이 둘일 수도 있다).
   아직 시작 전이거나 오늘 시작이면 없애고, 이미 시작했으면 어제까지로 — 오늘부터 다시 센다 */
function hbSpanClose(h, key){
  const t = today();
  Object.keys(h[key]||{}).forEach(k=>{
    const e = h[key][k]; if (e && e < t) return;
    if (k >= t) delete h[key][k]; else h[key][k] = addDays(t, -1);
  });
  hbPauseNorm(h, key);
}
let hbPauseFormFor = null;
function hbPauseFormHtml(h){
  const t = today();
  return "<div class=\"hb-pform\" role=\"group\" aria-label=\""+tx("{name} 잠시 쉬기",{name:esc(h.name)})+"\">"+
    "<label>"+tx("시작")+" <input type=\"date\" class=\"hb-ps\" value=\""+t+"\"></label>"+
    "<label>"+tx("끝 (선택)")+" <input type=\"date\" class=\"hb-pe\" min=\""+t+"\"></label>"+
    "<div class=\"hb-pbtns\"><button class=\"btn sm\" data-act=\"pausego\">"+tx("쉬기")+"</button><button class=\"ghost sm\" data-act=\"pausecancel\">"+tx("취소")+"</button></div>"+
    "<p class=\"mini\">"+tx("쉬는 날은 놓친 날로 세지 않아 연속 기록이 이어집니다. 끝 날짜를 비우면 '다시 시작'을 누를 때까지 쉽니다.")+"</p></div>";
}
function hbPauseLineHtml(h){
  const c = hbPauseCur(h); if (!c) return "";
  const t = today(), [s, e] = c;
  const msg = s > t ? (e ? tx("{s}부터 {e}까지 쉬기 예정",{s:shortDate(s),e:shortDate(e)}) : tx("{s}부터 쉬기 예정",{s:shortDate(s)}))
    : (e ? tx("쉬는 중 · {e}까지",{e:shortDate(e)}) : tx("쉬는 중 · 끝 날짜 없음"));
  return "<div class=\"hb-pause\"><span class=\"hb-ptag\">"+msg+"</span><button class=\"ghost sm\" data-act=\"resume\">"+(s > t ? tx("쉬기 취소") : tx("다시 시작"))+"</button></div>";
}
let hbDaysFormFor = null;
function hbDaysFormHtml(h){
  const cur = hbWeekdays(h, today()), fromToday = !!h.weekdays;   /* 처음 정할 때는 지난 기록까지, 바꿀 때는 오늘부터가 기본 */
  const seg = (v, on, label)=>"<button type=\"button\" data-act=\"dayscope\" data-v=\""+v+"\" class=\""+(on ? "on" : "")+"\" aria-pressed=\""+on+"\">"+label+"</button>";
  return "<div class=\"hb-pform\" role=\"group\" aria-label=\""+tx("{name} 하는 요일",{name:esc(h.name)})+"\">"+
    "<div class=\"hb-wd\">"+BLK_DAY_ORDER.map(i=>"<button type=\"button\" class=\"blk-day\" data-act=\"daypick\" data-d=\""+i+"\" aria-pressed=\""+(cur.indexOf(String(i)) > -1)+"\" aria-label=\""+dowLong(i)+"\">"+DOW[i]+"</button>").join("")+"</div>"+
    "<div class=\"seg\" role=\"group\" aria-label=\""+tx("적용 범위")+"\">"+seg("all", !fromToday, tx("지난 기록까지"))+seg("today", fromToday, tx("오늘부터"))+"</div>"+
    "<div class=\"hb-pbtns\"><button class=\"btn sm\" data-act=\"daysgo\">"+tx("저장")+"</button><button class=\"ghost sm\" data-act=\"pausecancel\">"+tx("취소")+"</button></div>"+
    "<p class=\"mini\">"+tx("고르지 않은 요일은 놓친 날로 세지 않아 연속 기록이 이어집니다. 그날에도 했으면 체크하세요. 한 날로 셉니다.")+"</p></div>";
}
function hbNote(d, id){ const n = hbNotes()[d]; return (n && n[id]) || ""; }
function hbSetNote(d, id, v){
  const N = hbNotes();
  if (v){ N[d] = N[d] || {}; N[d][id] = v; }
  else if (N[d]){ delete N[d][id]; if (!Object.keys(N[d]).length) delete N[d]; }
}
let woOpen = false;
try{ woOpen = localStorage.getItem("dd-wo-open") === "1"; }catch(e){}
function hbKind(h){
  if (h.id === woState().habitId) return "wo";
  const c = hbCfg(); if (h.id === c.sleepHabitId) return "sleep";
  return "note";
}
/* 습관 줄의 ⋯ 메뉴 — 세트 입력·수면 자동 체크를 그 습관에서 바로 붙이고 뗀다(2026-11-08~).
   예전에는 카드 아래 '습관 관리'의 선택 칸 두 개로 골라야 해서 찾기 어려웠다 */
let hbMenuFor = null;
function hbMenuHtml(h){
  const k = hbKind(h), W = woState(), c = hbCfg();
  const woOther = W.habitId && W.habitId !== h.id && S.habits.find(x=>x.id === W.habitId);
  const slOther = c.sleepHabitId && c.sleepHabitId !== h.id && S.habits.find(x=>x.id === c.sleepHabitId);
  const b = (act, label, title)=>'<button class="ghost sm" data-act="'+act+'"'+(title ? ' title="'+esc(title)+'"' : '')+'>'+label+'</button>';
  return "<div class=\"hb-menu\" role=\"group\" aria-label=\""+tx("{name} 메뉴",{name:esc(h.name)})+"\">"+(k === "wo" ? b("wooff", tx("세트 입력 떼기")) : b("woon", tx("세트 입력 붙이기"), woOther ? tx("'{name}'에서 옮겨 옵니다",{name:woOther.name}) : tx("운동처럼 세트를 적는 습관")))+(k === "sleep" ? b("sleepoff", tx("수면 자동 체크 끄기")) : b("sleepon", tx("수면으로 자동 체크"), slOther ? tx("'{name}'에서 옮겨 옵니다",{name:slOther.name}) : tx("목표 시각 전에 자면 체크")))+b("days", tx("하는 요일"), tx("월·수·토처럼 정한 요일만 세기"))+(hbPauseCur(h) ? "" : b("pause", tx("잠시 쉬기"), tx("시험·여행 기간 — 놓친 날로 세지 않음")))+b("rename", tx("이름 바꾸기"))+b("archive", tx("보관"), tx("더는 기록하지 않는 습관 — 지난 기록은 남습니다"))+"<button class=\"ghost sm danger\" data-act=\"delhabit\">"+tx("삭제")+"</button></div>";
}
function hbDays(){ const t = today(), days = []; for (let i=29;i>=0;i--) days.push(addDays(t,-i)); return days; }
/* 습관 이름이 길면 제목 + 설명으로 나눠 보여 준다 — 첫 괄호 앞까지가 제목, 나머지는 작은 설명.
   저장된 이름은 그대로 두고 표시만 나눈다 */
function hbNameHtml(name, tag){
  tag = tag || "";
  const i = name.search(/\s[(（]/);
  if (i >= 3 && name.length - i > 6){
    return "<span class=\"hb-title\">"+esc(name.slice(0, i))+tag+"</span><span class=\"hb-detail\" role=\"button\" tabindex=\"0\" aria-expanded=\"false\" title=\""+tx("누르면 펼치거나 접습니다")+"\">"+esc(name.slice(i+1))+"</span>";
  }
  return '<span class="hb-title">'+esc(name)+tag+'</span>';
}
function hbTopHtml(h, day){
  const t = today(), days = hbDays();
  const st = streaks(h), n30 = days.filter(d=>h.log[d]).length, on = !!h.log[day];
  const act = days.filter(d=>!hbOff(h, d)).length;
  const wd = hbWeekdays(h, day);
  const rest = !on && !hbArchivedOn(h, day) && !hbPausedOn(h, day) && hbRestDay(h, day);
  const lead = wd !== HB_WD_ALL ? blkDaysText(wd.split("").map(Number))+" · "+tx("{a}일 중",{a:act})
    : act < 30 ? tx("쉰 날 빼고 {a}일 중",{a:act}) : tx("30일 중");
  return "<button class=\""+"hb-chk"+(on?" on":"")+(hbOff(h, day) ? " paused" : "")+"\" data-act=\"tick\" aria-pressed=\""+on+"\" aria-label=\""+esc(h.name)+" — "+shortDate(day)+" "+(on?tx("체크됨"):tx("체크 안 됨"))+"\" title=\""+(on?tx("체크 풀기"):tx("체크"))+"\">✓</button><span class=\"n\">"+hbNameHtml(h.name, rest ? "<span class=\"hb-rest\">"+tx("쉬는 요일")+"</span>" : "")+"</span><span class=\"streak\">"+lead+" <b>"+n30+"</b>"+tx("일{opt} · 최장 {best}일",{n:n30,opt:(st.cur>1 ? " "+tx("· 연속 {cur}일",{cur:st.cur}) : ''),best:st.best})+"</span>"+(hbArcSince(h) ? "" : "<button class=\"icon-btn hb-more\" data-act=\"hbmenu\" title=\""+tx("습관 메뉴")+"\" aria-haspopup=\"true\" aria-expanded=\""+(hbMenuFor===h.id)+"\" aria-label=\""+tx("{name} 메뉴",{name:esc(h.name)})+"\">⋯</button>");
}
/* 습관 설명(긴 부분)을 눌러 펼치기·접기 */
function hbToggleDetail(e){
  const d = e.target.closest && e.target.closest(".hb-detail"); if (!d) return;
  if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  const open = d.classList.toggle("open"); d.setAttribute("aria-expanded", open);
}
document.getElementById("habitList").addEventListener("click", hbToggleDetail);
document.getElementById("habitList").addEventListener("keydown", hbToggleDetail);
function hbGrassHtml(h, day){
  const t = today();
  return hbDays().map(d=>{
    const note = hbNote(d, h.id);
    const off = hbOff(h, d), arc = off && hbArchivedOn(h, d), rest = off && !arc && !hbPausedOn(h, d), offT = arc ? tx("보관 중") : rest ? tx("쉬는 요일") : tx("쉼");
    return '<button class="gd'+(h.log[d]?" on":"")+(rest?" rest":off?" off":"")+(d===t?" today":"")+'" data-d="'+d+
      '" title="'+d+(off ? " · "+offT : "")+(note ? " · "+esc(note) : "")+'" aria-label="'+d+(h.log[d]?" "+tx("체크됨"):"")+(off?" "+offT:"")+(note ? ", "+esc(note) : "")+'"></button>';
  }).join("");
}
function woSummary(day){
  const W = woState(), rec = W.log[day];
  if (!rec || !rec.sets) return "";
  return W.exercises.filter(ex=>(rec.sets[ex.id]||"").trim()).map(ex=>esc(ex.name)+" "+esc(rec.sets[ex.id])).join(" · ");
}
function hbLineHtml(h, day){
  const k = hbKind(h);
  if (k === "wo"){
    const sum = woSummary(day);
    return "<button class=\"ghost sm\" data-act=\"wo\" aria-expanded=\""+woOpen+"\">"+tx("세트 입력 {opt}",{opt:(woOpen?"▴":"▾")})+"</button>"+(sum ? '<span class="hb-sum">'+sum+'</span>' : "<span class=\"mini\">"+tx("아직 적은 세트 없음")+"</span>");
  }
  if (k === "sleep"){
    const bt = hbCfg().bedTarget;
    return '<span class="hb-auto">'+(bt ? tx("수면 기록에서 자동 — 취침 {bt} 이전이면 체크",{bt:esc(bt)}) : tx("목표 취침 시각을 '습관 관리'에서 정하면 수면 기록으로 자동 체크합니다"))+'</span>';
  }
  return "<input type=\"text\" class=\"hb-note grow\" value=\""+esc(hbNote(day, h.id))+"\" placeholder=\""+tx("무엇을 했나요 (선택)")+"\" aria-label=\""+tx("{name} — 한 것",{name:esc(h.name)})+"\">";
}
/* 운동 패널은 한 벌의 고정 DOM이다(입력 이벤트가 붙어 있음). 목록을 다시 그리기 전에 보관소로
   빼 두고, 그린 뒤 세트 입력을 붙인 습관 행 안으로 옮긴다 */
function hbPlacePanel(){
  const panel = document.getElementById("woPanel"), hold = document.getElementById("woHold");
  if (!panel || !hold) return;
  const W = woState();
  const row = W.habitId && document.querySelector('#habitList .habit[data-id="'+W.habitId+'"]');
  panel.classList.remove("wo-orphan");
  if (row && woOpen){ row.insertBefore(panel, row.querySelector(".grass")); }
  else if (W.habitId && !S.habits.some(h=>h.id === W.habitId) && W.exercises.length){
    /* 붙여 둔 습관을 지웠을 때만 — 기록이 사라져 보이지 않게 목록 맨 위에 '붙은 습관 없음'으로 둔다.
       '붙이지 않음'을 고른 것(habitId 빈 값)이면 숨긴다. 예전에는 둘 다 목록 아래에 두어
       방금 추가한 마지막 습관에 붙은 것처럼 보였다(2026-11-08) */
    panel.classList.add("wo-orphan");
    const list = document.getElementById("habitList");
    list.insertBefore(panel, list.firstChild);
  } else hold.appendChild(panel);
}
/* 오늘 n/m — 그날 쉬거나 보관한 습관은 m에서 뺀다 */
function hbCountText(day){
  const act = S.habits.filter(h=>!hbArchivedOn(h, day) && !hbOff(h, day));
  return act.filter(h=>h.log[day]).length+"/"+act.length;
}
function renderHabits(){
  if (!woDay) woDay = today();
  const day = woDay;
  const dateEl = document.getElementById("woDate");
  if (dateEl && dateEl.value !== day) dateEl.value = day;
  const el = document.getElementById("habitList");
  const panel = document.getElementById("woPanel");
  if (panel) document.getElementById("woHold").appendChild(panel);
  document.getElementById("habitCount").textContent = S.habits.length ? hbCountText(day) : "0";
  const vis = S.habits.filter(h=>!hbArchivedOn(h, day));
  if (S.habits.length && !vis.length){
    el.innerHTML = "<div class=\"empty\">"+tx("지금 기록하는 습관이 없습니다. '+ 습관'으로 추가하거나 아래 '보관한 습관'에서 복원하세요.")+"</div>";
  } else if(!S.habits.length){
    el.innerHTML = "<div class=\"empty\">"+tx("아래 '습관 관리'에서 기록할 습관을 추가해 보세요. 최근 30일이 한눈에 보입니다.")+"</div>";
    hbAddShow(true);
  } else {
    el.innerHTML = vis.map(h=>
      '<div class="habit" data-id="'+esc(h.id)+'">'+
        '<div class="habit-top">'+hbTopHtml(h, day)+'</div>'+
        (hbMenuFor === h.id ? (hbPauseFormFor === h.id ? hbPauseFormHtml(h) : hbDaysFormFor === h.id ? hbDaysFormHtml(h) : hbMenuHtml(h)) : '')+
        (hbArcSince(h) ? hbArcLineHtml(h) : hbPauseLineHtml(h))+
        '<div class="hb-line">'+hbLineHtml(h, day)+'</div>'+
        '<div class="grass">'+hbGrassHtml(h, day)+'</div></div>').join("");
  }
  hbPlacePanel();
  renderHbArchive();
  const c = hbCfg();
  const bt = document.getElementById("hbBedTarget");
  if (document.activeElement !== bt) bt.value = c.bedTarget || "";
}
/* 지난 날짜를 골라 보는 동안, 그날엔 하던 습관이지만 지금은 보관 중이라는 표시 */
function hbArcLineHtml(h){
  return "<div class=\"hb-pause\"><span class=\"hb-ptag\">"+tx("{d}부터 보관 중",{d:shortDate(hbArcSince(h))})+"</span><button class=\"ghost sm\" data-act=\"unarchive\">"+tx("복원")+"</button></div>";
}
/* 카드 아래 접힌 '보관한 습관' — 처음 체크한 날부터 끝까지의 요약과 달마다 한 줄 기록(보기만) */
let hbArcOpen = null;
function hbHistory(h){
  const ds = Object.keys(h.log||{}).filter(d=>h.log[d]).sort(), first = ds[0], last = ds[ds.length-1];
  let run = 0, best = 0;
  if (first) for (let d = first; d <= last; d = addDays(d, 1)){
    if (h.log[d]){ run++; best = Math.max(best, run); } else if (!hbOff(h, d)) run = 0;
  }
  return { first, last, n:ds.length, best, months:Array.from(new Set(ds.map(d=>d.slice(0, 7)))).reverse() };
}
function hbHistoryHtml(h, H){
  const rows = H.months.map(m=>{
    const [y, mo] = m.split("-").map(Number), len = new Date(y, mo, 0).getDate();
    let n = 0, cells = "";
    for (let i = 1; i <= len; i++){
      const d = m+"-"+String(i).padStart(2, "0"), on = !!h.log[d]; if (on) n++;
      const off = d < H.first || d > H.last || hbOff(h, d);
      cells += "<i class=\""+(on ? "on" : off ? "off" : "")+"\" title=\""+d+"\"></i>";
    }
    const cnt = tx("{n}일",{n:n});
    return "<div class=\"hb-mrow\"><span class=\"mini\">"+y+"."+mo+"</span><span class=\"hb-mgrid\" aria-hidden=\"true\">"+cells+"</span><span class=\"mini ta-r\">"+cnt+"</span></div>";
  }).join("");
  const N = hbNotes(), notes = Object.keys(N).filter(d=>N[d] && N[d][h.id]).sort().reverse();
  return "<div class=\"hb-hist\">"+rows+(notes.length ? "<div class=\"mini hb-hn\">"+tx("한 것")+"</div><ul>"+notes.map(d=>"<li><span class=\"mini\">"+d+"</span> "+esc(N[d][h.id])+"</li>").join("")+"</ul>" : "")+"</div>";
}
function renderHbArchive(){
  const box = document.getElementById("hbArchive"), list = S.habits.filter(hbArcSince);
  box.hidden = !list.length;
  document.getElementById("hbArcCount").textContent = list.length;
  document.getElementById("hbArcList").innerHTML = list.sort((a,b)=>hbArcSince(a) < hbArcSince(b) ? 1 : -1).map(h=>{
    const H = hbHistory(h), open = hbArcOpen === h.id, nm = esc(h.name);
    return "<div class=\"hb-arc\" data-id=\""+esc(h.id)+"\"><div class=\"hb-title\">"+nm+"</div><div class=\"mini\">"+
      (H.n ? tx("체크 {n}일 · 최장 {best}일",{n:H.n,best:H.best}) : tx("체크한 날 없음"))+"<br>"+(H.n ? H.first+" ~ "+H.last+" · " : "")+tx("{d}부터 보관",{d:shortDate(hbArcSince(h))})+"</div>"+
      "<div class=\"hb-pbtns\">"+(H.n ? "<button class=\"ghost sm\" data-act=\"hist\" aria-expanded=\""+open+"\" aria-label=\""+tx("{name} 기록 보기",{name:nm})+"\">"+(open ? tx("기록 접기") : tx("기록 보기"))+"</button>" : "")+
      "<button class=\"ghost sm\" data-act=\"unarchive\" aria-label=\""+tx("{name} 복원",{name:nm})+"\">"+tx("복원")+"</button>"+
      "<button class=\"ghost sm danger\" data-act=\"delhabit\" aria-label=\""+tx("{name} 삭제",{name:nm})+"\">"+tx("삭제")+"</button></div>"+
      (open ? hbHistoryHtml(h, H) : "")+"</div>";
  }).join("");
}
function hbArchive(h){
  h.archive = h.archive || {}; h.archive[today()] = ""; hbPauseNorm(h, "archive");
  hbMenuFor = hbPauseFormFor = hbDaysFormFor = null;
  save(); renderHabits(); renderWorkout(); hbAfterChange();
  document.querySelector("#hbArchive summary").focus({ preventScroll:true });
  toast(tx("'{name}'을 보관했습니다. 지난 기록은 카드 아래 '보관한 습관'에 있습니다.",{name:h.name}));
}
function hbUnarchive(h){
  hbSpanClose(h, "archive");
  if (hbArcOpen === h.id) hbArcOpen = null;
  save(); renderHabits(); renderWorkout(); hbAfterChange();
  const f = document.querySelector('#habitList .habit[data-id="'+h.id+'"] .hb-more'); if (f) f.focus({ preventScroll:true });
  toast(tx("'{name}'을 복원했습니다. 오늘부터 다시 셉니다.",{name:h.name}));
}
async function hbDelete(h){
  const W = woState(), c = hbCfg();
  const extra = W.habitId === h.id ? " "+tx("세트 입력 연결도 풀립니다(세트 기록은 남습니다).") : c.sleepHabitId === h.id ? " "+tx("수면 자동 체크 연결도 풀립니다.") : "";
  if (!(await confirmDialog(tx("'{name}' 습관과 그동안의 기록을 모두 삭제할까요?{extra}",{name:h.name,extra:extra})))) return;
  S.habits = S.habits.filter(x=>x.id!==h.id);
  Object.keys(hbNotes()).forEach(d=>hbSetNote(d, h.id, ""));
  if (W.habitId === h.id) W.habitId = "";
  if (c.sleepHabitId === h.id) c.sleepHabitId = "";
  hbMenuFor = null;
  save(); renderAll();
}
document.getElementById("hbArcList").addEventListener("click", e=>{
  const b = e.target.closest("[data-act]"), box = e.target.closest(".hb-arc"); if (!b || !box) return;
  const h = S.habits.find(x=>x.id === box.dataset.id); if (!h) return;
  if (b.dataset.act === "unarchive") hbUnarchive(h);
  else if (b.dataset.act === "delhabit") hbDelete(h);
  else if (b.dataset.act === "hist"){
    hbArcOpen = hbArcOpen === h.id ? null : h.id; renderHbArchive();
    const f = document.querySelector('#hbArcList .hb-arc[data-id="'+h.id+'"] [data-act="hist"]'); if (f) f.focus();
  }
});
/* 한 습관 행의 체크·잔디만 다시 칠한다 — '한 것' 입력칸은 건드리지 않아 다른 칸의 포커스가 살아 있다 */
function hbRefreshRow(h){
  const row = document.querySelector('#habitList .habit[data-id="'+h.id+'"]'); if (!row) return;
  const day = woDay || today();
  row.querySelector(".habit-top").innerHTML = hbTopHtml(h, day);
  row.querySelector(".grass").innerHTML = hbGrassHtml(h, day);
  if (hbKind(h) === "wo"){
    const sum = row.querySelector(".hb-sum, .hb-line > .mini"), s2 = woSummary(day);
    if (sum) sum.outerHTML = s2 ? '<span class="hb-sum">'+s2+'</span>' : "<span class=\"mini\">"+tx("아직 적은 세트 없음")+"</span>";
  }
  document.getElementById("habitCount").textContent = hbCountText(day);
}
/* 습관이 바뀌면 습관을 읽는 다른 카드도 다시 그린다(습관 카드 자체는 행 단위로 고쳤으므로 빼고) */
function hbAfterChange(){
  [renderWeek, renderGoals, renderClosing, updateDashboardSummary].forEach(fn=>{
    try{ fn(); }catch(err){ console.error("렌더 오류:", fn.name, err); }
  });
}
document.getElementById("habitList").addEventListener("click", async e=>{
  const box = e.target.closest(".habit"); if(!box) return;
  if (e.target.closest("#woPanel")) return;          /* 운동 패널 안의 클릭은 운동 쪽이 처리 */
  const h = S.habits.find(x=>x.id===box.dataset.id); if(!h) return;
  const act = (e.target.closest("[data-act]") || {}).dataset ? e.target.closest("[data-act]").dataset.act : null;
  if (act === "hbmenu"){ hbMenuFor = hbMenuFor === h.id ? null : h.id; hbPauseFormFor = hbDaysFormFor = null; renderHabits(); renderWorkout();
    const f = document.querySelector('#habitList .habit[data-id="'+h.id+'"] .hb-menu button'); if (f) f.focus(); return; }
  if (act === "pause"){ hbPauseFormFor = h.id; renderHabits(); renderWorkout();
    const f = document.querySelector('#habitList .habit[data-id="'+h.id+'"] .hb-ps'); if (f) f.focus(); return; }
  if (act === "pausecancel"){ hbPauseFormFor = hbDaysFormFor = null; hbMenuFor = null; renderHabits(); renderWorkout(); return; }
  if (act === "days"){ hbDaysFormFor = h.id; renderHabits(); renderWorkout();
    const f = document.querySelector('#habitList .habit[data-id="'+h.id+'"] .hb-wd button'); if (f) f.focus(); return; }
  if (act === "daypick"){
    const b = e.target.closest("[data-act]"); b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); return;
  }
  if (act === "dayscope"){
    const b = e.target.closest("[data-act]");
    b.parentNode.querySelectorAll("button").forEach(x=>{ x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); return;
  }
  if (act === "daysgo"){
    const days = Array.from(box.querySelectorAll('.hb-wd [aria-pressed="true"]')).map(b=>b.dataset.d).sort().join("");
    if (!days){ toast(tx("요일을 하나 이상 골라 주세요.")); return; }
    hbSetWeekdays(h, days, box.querySelector('[data-act="dayscope"].on').dataset.v === "today");
    hbDaysFormFor = null; hbMenuFor = null;
    save(); renderHabits(); renderWorkout(); hbAfterChange();
    toast(days === HB_WD_ALL ? tx("'{name}'을 매일 셉니다.",{name:h.name}) : tx("'{name}'을 {days}만 셉니다.",{name:h.name,days:blkDaysText(days.split("").map(Number))})); return;
  }
  if (act === "pausego"){
    const s = box.querySelector(".hb-ps").value, e2 = box.querySelector(".hb-pe").value || "";
    if (!/^\d{4}-\d\d-\d\d$/.test(s)){ toast(tx("시작 날짜를 골라 주세요.")); return; }
    if (e2 && e2 < s){ toast(tx("끝 날짜가 시작보다 앞입니다.")); return; }
    h.pause = h.pause || {}; h.pause[s] = e2; hbPauseNorm(h);
    hbPauseFormFor = null; hbMenuFor = null;
    save(); renderHabits(); renderWorkout(); hbAfterChange();
    toast(tx("'{name}' 쉬는 동안은 놓친 날로 세지 않습니다.",{name:h.name})); return;
  }
  if (act === "resume"){
    const c = hbPauseCur(h); if (!c) return;
    const t = today(), [s] = c;
    hbSpanClose(h, "pause");
    save(); renderHabits(); renderWorkout(); hbAfterChange();
    toast(s > t ? tx("쉬기 예정을 취소했습니다.") : tx("'{name}'을 오늘부터 다시 셉니다.",{name:h.name})); return;
  }
  if (act === "archive"){ hbArchive(h); return; }
  if (act === "unarchive"){ hbUnarchive(h); return; }
  if (act === "delhabit"){ hbDelete(h); return; }
  if (act === "rename"){
    const v = await promptDialog(tx("새 이름"), { title:tx("습관 이름 바꾸기"), value:h.name, okLabel:tx("바꾸기") });
    if (v){ h.name = v; hbMenuFor = null; save(); renderAll(); toast(tx("이름을 바꿨습니다.")); }
    return;
  }
  if (act === "woon"){
    const W = woState();
    W.habitId = h.id; hbMenuFor = null; woOpen = true;
    try{ localStorage.setItem("dd-wo-open", "1"); }catch(err){}
    save(); renderHabits(); renderWorkout();
    if (!W.exercises.length){
      const m = document.getElementById("woManage"); if (m) m.open = true;
      const n = document.getElementById("woName"); if (n) n.focus();
      toast(tx("'{name}'에 세트 입력을 붙였습니다 — 종목을 추가하세요.",{name:h.name}));
    } else toast(tx("'{name}'에 세트 입력을 붙였습니다.",{name:h.name}));
    return;
  }
  if (act === "wooff"){
    if (!(await confirmDialog(tx("'{name}'에서 세트 입력을 뗄까요? 종목과 세트 기록은 남고, 다른 습관에 다시 붙일 수 있습니다.",{name:h.name})))) return;
    woState().habitId = ""; hbMenuFor = null; save(); renderHabits(); renderWorkout(); toast(tx("세트 입력을 뗐습니다.")); return;
  }
  if (act === "sleepon"){
    const c = hbCfg(); c.sleepHabitId = h.id; hbMenuFor = null;
    if (/^\d\d:\d\d$/.test(c.bedTarget||"")){ hbSleepBackfill(); save(); renderHabits(); hbAfterChange(); toast(tx("'{name}'을 수면 기록으로 자동 체크합니다.",{name:h.name})); }
    else {
      save(); renderHabits();
      const m = document.getElementById("hbManage"); m.open = true;
      const bt = document.getElementById("hbBedTarget"); bt.scrollIntoView({behavior:"smooth", block:"center"}); bt.focus();
      toast(tx("목표 취침 시각을 정하면 그 전에 잔 날을 체크합니다."));
    }
    return;
  }
  if (act === "sleepoff"){
    if (!(await confirmDialog(tx("'{name}'의 수면 자동 체크를 끌까요? 이미 체크된 날은 그대로 둡니다.",{name:h.name})))) return;
    hbCfg().sleepHabitId = ""; hbMenuFor = null; save(); renderHabits(); toast(tx("수면 자동 체크를 껐습니다.")); return;
  }
  if (e.target.closest(".hb-menu")) return;
  if (e.target.closest('[data-act="wo"]')){
    woOpen = !woOpen;
    try{ localStorage.setItem("dd-wo-open", woOpen ? "1" : "0"); }catch(err){}
    renderHabits(); renderWorkout(); return;
  }
  let d = null;
  if (e.target.closest('[data-act="tick"]')) d = woDay || today();
  else { const cell = e.target.closest(".gd"); if (cell) d = cell.dataset.d; }
  if (!d || (hbArcSince(h) && hbArchivedOn(h, d))) return;   /* 보관한 뒤의 칸은 체크하지 않는다 */
  if (h.log[d]) delete h.log[d]; else h.log[d] = true;
  hbAutoClear(h, d);
  save(); hbRefreshRow(h); hbAfterChange();
});
document.getElementById("habitList").addEventListener("change", e=>{
  const inp = e.target.closest(".hb-note"); if (!inp) return;
  const h = S.habits.find(x=>x.id === inp.closest(".habit").dataset.id); if (!h) return;
  const d = woDay || today(), v = inp.value.replace(/\s+/g, " ").trim();
  hbSetNote(d, h.id, v);
  if (v && !h.log[d]) h.log[d] = true;               /* 적으면 체크. 지워도 체크는 풀지 않는다 */
  if (v) hbAutoClear(h, d);
  save(); hbRefreshRow(h); hbAfterChange();
});
document.getElementById("habitList").addEventListener("keydown", e=>{
  if (e.key === "Enter" && e.target.closest(".hb-note")) e.target.blur();
});

/* 수면 연동 — 날짜 X의 습관 = X일 밤의 취침. 그 밤은 X칸의 저녁 시각이나 X+1칸의 새벽 시각에
   적혀 있으므로 수면 카드와 같은 bedStartFor(X+1)로 찾는다. 목표 이전이면 체크를 켠다.
   자동으로 켠 날은 h.sleepAuto = { 날짜:true }에 적어 두고, 취침을 고치거나 지워 목표 이전이 아니게 되면 그 체크만 푼다.
   손으로 누른 체크와 이 표시가 없던 때(1.16.0까지)의 체크는 풀지 않는다.
   opts.tickOnly — 목표 시각을 바꿔 지난 날을 훑을 때는 켜기만 한다.
   반환: { on:켠 날 수, off:푼 날 수 } */
function hbAutoClear(h, d){
  if (!h.sleepAuto) return;
  delete h.sleepAuto[d];
  if (!Object.keys(h.sleepAuto).length) delete h.sleepAuto;
}
function hbSleepSync(dates, opts){
  const o = opts || {}, out = { on:0, off:0 };
  const c = hbCfg(); if (!c.sleepHabitId || !/^\d\d:\d\d$/.test(c.bedTarget||"")) return out;
  const h = S.habits.find(x=>x.id === c.sleepHabitId); if (!h) return out;
  dates.forEach(X=>{
    if (X > today() || hbArchivedOn(h, X)) return;
    const start = bedStartFor(addDays(X, 1));
    const tgtDay = c.bedTarget >= "12:00" ? X : addDays(X, 1);
    if (start && start <= new Date(tgtDay+"T"+c.bedTarget+":00")){
      if (!h.log[X]){ h.log[X] = true; h.sleepAuto = h.sleepAuto || {}; h.sleepAuto[X] = true; out.on++; }
    } else if (!o.tickOnly && h.sleepAuto && h.sleepAuto[X]){
      if (h.log[X]){ delete h.log[X]; out.off++; }
      hbAutoClear(h, X);
    }
  });
  if (!o.quiet){
    if (out.on) toast(tx("수면 기록으로 '{name}'을 체크했습니다.",{name:h.name}));
    else if (out.off) toast(tx("고친 취침 시각에 맞춰 '{name}' 자동 체크를 풀었습니다.",{name:h.name}));
  }
  return out;
}
function hbSleepBackfill(){
  const n = hbSleepSync(hbDays(), { quiet:true, tickOnly:true }).on;
  if (n) toast(tx("최근 30일 수면 기록으로 {n}일을 체크했습니다.",{n:n}));
}
/* 키보드로 치면 한 자리마다 change가 온다 — 목표 시각은 바로 저장하되, 지난 30일 체크는 칸을 떠나거나 Enter를 누를 때 한다 */
let hbTargetPending = false;
function commitBedTarget(){
  if (!hbTargetPending) return;
  hbTargetPending = false;
  hbSleepBackfill(); save(); renderHabits(); renderWorkout(); hbAfterChange();
}
document.getElementById("hbBedTarget").addEventListener("change", e=>{
  hbCfg().bedTarget = e.target.value || ""; hbTargetPending = true; save();
});
document.getElementById("hbBedTarget").addEventListener("blur", e=>{
  if (document.activeElement !== e.target) commitBedTarget();   /* 시각 선택 창이 떠서 창 초점만 잃은 것은 제외 */
});
document.getElementById("hbBedTarget").addEventListener("keydown", e=>{ if (e.key === "Enter") commitBedTarget(); });

/* ══ 운동 기록 ═════════════════════════════════════════
   S.workout = { exercises:[{id,name,unit,sets,target}], log:{ 날짜:{ sets:{종목id:"12/12/10"}, test, note } }, habitId }
   - 종목·목표는 카드에서 정한다(공개 코드에 개인 루틴을 두지 않는다).
   - 목표 = 세트 수 × 세트당 목표. 모든 세트가 목표 이상이면 '채움', 그 종목에서 직전 기록도 채웠으면 '올릴 때'.
   - 'N3'처럼 N을 붙인 세트는 보조(네거티브 등)라 채움으로 세지 않는다.
   - 기록하면 고른 습관의 그날 칸을 체크한다(지워도 체크는 풀지 않는다 — 습관 칸은 손으로 고친다). */
function woState(){
  S.workout = S.workout || {};
  S.workout.exercises = S.workout.exercises || [];
  S.workout.log = S.workout.log || {};
  return S.workout;
}
let woDay = null, woEditing = null;
function woParse(str){
  const parts = String(str||"").split(/[\/,\s]+/).map(x=>x.trim()).filter(Boolean);
  const sets = [];
  parts.forEach(x=>{
    const m = /^([Nn])?(\d{1,4})$/.exec(x);
    if (m) sets.push({ n: +m[2], assist: !!m[1] });
  });
  return { sets, bad: parts.length !== sets.length };
}
function woFilled(ex, str){
  if (!ex.target || !ex.sets) return null;
  const p = woParse(str);
  if (!p.sets.length || p.bad) return null;
  return p.sets.length >= ex.sets && p.sets.slice(0, ex.sets).every(x=>!x.assist && x.n >= ex.target);
}
/* 그 종목을 기록한 날짜들(최근 순) — d보다 앞의 것만 */
function woHistory(ex, beforeDate){
  const log = woState().log;
  return Object.keys(log).filter(d=>d < beforeDate && log[d].sets && (log[d].sets[ex.id]||"").trim())
    .sort().reverse().map(d=>({ d, v: log[d].sets[ex.id], test: !!log[d].test }));
}
function woSum(str){ return woParse(str).sets.reduce((a,x)=>a + x.n, 0); }
function renderWorkout(){
  const panel = document.getElementById("woPanel"); if (!panel) return;
  const W = woState();
  if (!woDay) woDay = today();
  const day = W.log[woDay] || {};
  const listEl = document.getElementById("woList");
  if (!W.exercises.length){
    listEl.innerHTML = "<div class=\"empty\">"+tx("종목이 없습니다. 아래 '종목 관리'에서 먼저 추가하세요.")+"</div>";
    document.getElementById("woManage").open = true;
  } else {
    listEl.innerHTML = W.exercises.map(ex=>{
      const v = (day.sets && day.sets[ex.id]) || "";
      const hist = woHistory(ex, woDay), last = hist[0];
      const meta = [];
      if (ex.target && ex.sets) meta.push("<span>"+tx("목표 {sets}×{target}{unit}",{sets:ex.sets,target:ex.target,unit:unitLabel(ex.unit)})+"</span>");
      if (last) meta.push("<span>"+tx("지난번 {shortDate}",{shortDate:shortDate(last.d)})+" <b>"+esc(last.v)+"</b>"+(last.test ? " "+tx("(측정)") : '')+"</span>");
      if (v.trim()){
        const p = woParse(v);
        if (p.bad) meta.push("<span class=\"db-tag alt\">"+tx("숫자와 / 만 적어 주세요")+"</span>");
        else {
          meta.push("<span>"+tx("합 {woSum}{unit}",{woSum:woSum(v),unit:unitLabel(ex.unit)})+"</span>");
          const f = woFilled(ex, v);
          if (f === true){
            const prevFilled = last && !last.test ? woFilled(ex, last.v) : false;
            meta.push(prevFilled ? "<span class=\"db-tag ok\">"+tx("두 번 연속 채움 — 올릴 때")+"</span>" : "<span class=\"db-tag ok\">"+tx("목표 채움")+"</span>");
          } else if (f === false) meta.push("<span class=\"db-tag\">"+tx("목표 미달")+"</span>");
        }
      }
      return "<div class=\"wo-row\" data-ex=\""+esc(ex.id)+"\"><div class=\"wo-name\">"+esc(ex.name)+"<small>"+(ex.unit === "초" ? tx("세트별 초") : tx("세트별 횟수"))+"</small></div><input type=\"text\" class=\"wo-in\" inputmode=\"numeric\" value=\""+esc(v)+"\" placeholder=\""+(ex.sets ? Array(ex.sets).fill(ex.target||"").join("/") || tx("예: 10/10/8") : tx("예: 10/10/8"))+"\" aria-label=\""+tx("{name} 세트 기록",{name:esc(ex.name)})+"\">"+(meta.length ? '<div class="wo-meta">'+meta.join("")+'</div>' : '')+"</div>";
    }).join("");
  }
  const n = W.exercises.filter(ex=>day.sets && (day.sets[ex.id]||"").trim()).length;
  document.getElementById("woCount").textContent = n;
  document.getElementById("woTest").checked = !!day.test;
  const noteEl = document.getElementById("woNote");
  if (document.activeElement !== noteEl) noteEl.value = day.note || "";

  document.getElementById("woExList").innerHTML = W.exercises.map((ex,i)=>
    "<li data-ex=\""+esc(ex.id)+"\"><div class=\"t-body\"><div class=\"t-text\">"+esc(ex.name)+"</div><div class=\"t-meta\"><span class=\"tag\">"+(ex.sets && ex.target ? ex.sets+'×'+ex.target+unitLabel(ex.unit) : tx("목표 없음 · {unit}",{unit:unitLabel(ex.unit)}))+"</span></div></div>"+(i ? "<button class=\"icon-btn\" data-act=\"woup\" title=\""+tx("위로")+"\" aria-label=\""+tx("위로")+"\">↑</button>" : '')+"<button class=\"icon-btn\" data-act=\"woedit\" title=\""+tx("목표 고치기")+"\" aria-label=\""+tx("목표 고치기")+"\">✎</button><button class=\"icon-btn\" data-act=\"wodel\" title=\""+tx("삭제")+"\" aria-label=\""+tx("삭제")+"\">×</button></li>").join("");
}
function woDayRec(){
  const W = woState();
  W.log[woDay] = W.log[woDay] || { sets:{} };
  W.log[woDay].sets = W.log[woDay].sets || {};
  return W.log[woDay];
}
function woCleanDay(){
  const W = woState(), r = W.log[woDay]; if (!r) return;
  Object.keys(r.sets||{}).forEach(k=>{ if (!String(r.sets[k]).trim()) delete r.sets[k]; });
  if (!Object.keys(r.sets||{}).length && !r.test && !(r.note||"").trim()) delete W.log[woDay];
}
function woTickHabit(){
  const W = woState(); if (!W.habitId) return;
  const h = S.habits.find(x=>x.id === W.habitId); if (!h || hbArchivedOn(h, woDay)) return;
  if (!h.log[woDay]){ h.log[woDay] = true; toast(tx("습관 '{name}'도 체크했습니다.",{name:h.name})); }
  hbAutoClear(h, woDay);
}
/* 운동 기록이 바뀌면 붙어 있는 습관 행(체크·요약)만 고친다 */
function woSyncHabitRow(){
  const W = woState(), h = W.habitId && S.habits.find(x=>x.id === W.habitId);
  if (h){ hbRefreshRow(h); hbAfterChange(); }
}
document.getElementById("woList").addEventListener("change", e=>{
  const inp = e.target.closest(".wo-in"); if (!inp) return;
  const id = inp.closest(".wo-row").dataset.ex, v = inp.value.replace(/\s*\/\s*/g, "/").trim();
  const r = woDayRec();
  if (v) r.sets[id] = v; else delete r.sets[id];
  if (v) woTickHabit();
  woCleanDay(); save(); renderWorkout(); woSyncHabitRow();
});
document.getElementById("woList").addEventListener("keydown", e=>{
  if (e.key !== "Enter" || !e.target.closest(".wo-in")) return;
  e.target.blur();
});
document.getElementById("woTest").addEventListener("change", e=>{
  const r = woDayRec(); r.test = e.target.checked; woCleanDay(); save(); renderWorkout();
});
document.getElementById("woNote").addEventListener("change", e=>{
  const r = woDayRec(); r.note = e.target.value.trim(); woCleanDay(); save(); renderWorkout();
});
document.getElementById("woDate").addEventListener("change", e=>{ if (e.target.value){ woDay = e.target.value; renderHabits(); renderWorkout(); } });
document.getElementById("woToday").addEventListener("click", ()=>{ woDay = today(); renderHabits(); renderWorkout(); });
document.getElementById("woAdd").addEventListener("click", ()=>{
  const name = document.getElementById("woName").value.trim();
  if (!name){ document.getElementById("woName").focus(); return; }
  const sets = parseInt(document.getElementById("woSets").value, 10), target = parseInt(document.getElementById("woTarget").value, 10);
  const rec = { name, unit: document.getElementById("woUnit").value,
    sets: sets > 0 ? Math.min(sets, 10) : 0, target: target > 0 ? target : 0 };
  const cur = woEditing && woState().exercises.find(x=>x.id === woEditing);
  if (cur) Object.assign(cur, rec); else woState().exercises.push(Object.assign({ id: uid() }, rec));
  woEditing = null; document.getElementById("woAdd").textContent = tx("추가");
  ["woName","woSets","woTarget"].forEach(id=>{ document.getElementById(id).value = ""; });
  save(); renderWorkout();
});
document.getElementById("woName").addEventListener("keydown", e=>{ if (e.key === "Enter") document.getElementById("woAdd").click(); });
document.getElementById("woExList").addEventListener("click", async e=>{
  const btn = e.target.closest("button[data-act]"); if (!btn) return;
  const W = woState(), id = btn.closest("li").dataset.ex, i = W.exercises.findIndex(x=>x.id === id);
  if (i < 0) return;
  const ex = W.exercises[i];
  if (btn.dataset.act === "wodel"){
    if (!(await confirmDialog(tx("'{name}' 종목을 목록에서 뺄까요? 지난 기록은 남습니다(다시 추가해도 이어지지는 않습니다).",{name:ex.name})))) return;
    W.exercises.splice(i, 1);
  } else if (btn.dataset.act === "woup"){
    W.exercises.splice(i-1, 0, W.exercises.splice(i, 1)[0]);
  } else if (btn.dataset.act === "woedit"){
    /* 위 추가 칸을 고치기 칸으로 쓴다 — '저장'을 누르면 이 종목이 바뀐다 */
    woEditing = ex.id;
    document.getElementById("woName").value = ex.name;
    document.getElementById("woUnit").value = ex.unit;
    document.getElementById("woSets").value = ex.sets || "";
    document.getElementById("woTarget").value = ex.target || "";
    document.getElementById("woAdd").textContent = tx("저장");
    document.getElementById("woName").focus();
    return;
  }
  save(); renderWorkout();
});


/* ══ 목표 카드 접기 ═══ 접으면 요약 타일만. 상태는 이 기기에만 기억한다 */
function goalsFoldApply(){
  let folded = true;
  try{ folded = localStorage.getItem("dd-goals-open") !== "1"; }catch(e){}
  const card = document.getElementById("cardGoals"), btn = document.getElementById("goalsFold");
  if (!card || !btn) return;
  card.classList.toggle("folded", folded);
  btn.textContent = folded ? tx("펼치기") : tx("접기");
  btn.setAttribute("aria-expanded", folded ? "false" : "true");
}
document.getElementById("goalsFold").addEventListener("click", ()=>{
  const folded = document.getElementById("cardGoals").classList.contains("folded");
  try{ localStorage.setItem("dd-goals-open", folded ? "1" : "0"); }catch(e){}
  goalsFoldApply();
});
goalsFoldApply();

/* ══ 오늘 마감 ══════════════════════════════════════════ */
/* 저녁 단계를 순서대로 놓는다. 상태는 따로 저장하지 않고 실제 데이터에서
   읽는다 — 체크만 하고 실제로는 안 한 상태가 생기지 않게 하기 위해서다. */
function closingSteps(){
  const t = today(), tm = addDays(t,1);

  const sessMin = S.sessions.filter(s=>s.date===t).reduce((a,s)=>a+s.minutes,0);
  const jr = (S.journal[t]||"").trim();
  const tomorrow = S.todos.filter(td=>td.due===tm && !td.done).length +
    vaultTasks.filter(x=>x.status==="todo" && x.due===tm).length;

  /* 복습 단계(새 개념 → 복습 질문, 복습 큐 비우기)는 2026-11-08 문제은행으로 옮기며 뺐다 —
     문제은행 풀이는 대시보드가 읽을 수 없어 '실제 데이터로 판정'하는 원칙을 지킬 수 없다 */
  return [
    { n:"01", t:tx("공부시간 기록"), ok: sessMin>0,
      s: sessMin ? tx("{fmtClock} 기록됨",{fmtClock:fmtClock(sessMin)}) : tx("아직 없음"),
      go:"cardTime", focus:"trStartBtn" },
    { n:"02", t:tx("하루 회고 한 줄"), ok: jr.length>0,
      s: jr.length ? tx("{n}자 작성",{n:jr.length}) : tx("비어 있음"),
      go:"cardJournal", focus:"journal" },
    { n:"03", t:tx("내일 할 일 3~5개"), ok: tomorrow>=3,
      s: tomorrow ? tx("내일 {tomorrow}개",{tomorrow:tomorrow}) : tx("아직 없음"),
      go:"cardTodo", focus:"todoText", intent:"planTomorrow" },
    { n:"04", t:tx("갈무리 두 줄"), ok: gmDone(t),
      s: gmDone(t) ? tx("남길 곳 · {v}",{v:GM_KEEP[gmEntry(t).keep||"none"]})
         : (gmEntry(t).miss||"").trim() ? tx("'다음엔'이 비어 있음") : tx("비어 있음"),
      go:"cardJournal", focus: (gmEntry(t).miss||"").trim() ? "gmNext" : "gmMiss" }
  ];
}
function renderClosing(){
  const steps = closingSteps();
  const doneN = steps.filter(x=>x.ok).length, allN = steps.length;
  document.getElementById("closeCount").textContent = doneN+"/"+allN;
  document.getElementById("cardClosing").classList.toggle("is-closed", doneN===allN);
  document.getElementById("closeStamp").hidden = doneN!==allN;
  document.getElementById("closeState").textContent =
    doneN===allN ? tx("오늘 닫힘") : tx("남은 단계 {n}개",{n:(allN-doneN)});
  document.getElementById("closeGrid").innerHTML = steps.map(x=>
    '<div class="close-step'+(x.ok?" ok":"")+'">'+
      '<span class="cn">'+x.n+(x.ok?" ✓":"")+'</span>'+
      '<span class="ct">'+esc(x.t)+'</span>'+
      '<span class="cs" title="'+esc(x.s)+'">'+esc(x.s)+'</span>'+
      '<button class="cgo" data-go="'+x.go+'"'+(x.focus?' data-focus="'+x.focus+'"':'')+(x.intent?' data-intent="'+x.intent+'"':'')+'>'+
        (x.ok?tx("확인"):tx("하러 가기"))+'</button>'+
    '</div>').join("");
  renderNight();   /* 단계가 바뀌면 밤 알림도 함께 */
}
/* 카드로 이동 — 폰에서는 그 카드의 탭을 먼저 열고, 잠깐 테두리를 밝힌 뒤 칸에 커서를 둔다 */
function goCard(id, focusId){
  const card = document.getElementById(id); if (!card || card.hidden) return false;
  if (cardOff(id)){ toast(tx("'{name}' 카드를 숨겨 두었습니다. 설정의 '카드 구성'에서 켤 수 있습니다.",{name:tx(CARD_NAMES[id]||id)})); return false; }
  revealCard(card);
  card.scrollIntoView({ behavior:"smooth", block:"center" });
  card.classList.add("flash");
  setTimeout(()=>card.classList.remove("flash"), 1400);
  if (focusId) setTimeout(()=>{ const el=document.getElementById(focusId); if(el) el.focus(); }, 420);
  return true;
}
document.getElementById("closeGrid").addEventListener("click", e=>{
  const btn = e.target.closest("button[data-go]"); if(!btn) return;
  /* '내일 할 일' 단계 — 날짜를 내일로 맞추고 '내일' 목록을 연 채로 보낸다(2026-12-18: 예전엔 오늘 날짜로 들어가 단계가 안 채워졌다) */
  if (btn.dataset.intent === "planTomorrow") todoPlanTomorrow();
  goCard(btn.dataset.go, btn.dataset.focus);
});
/* 머리말의 '할 일 · 오늘 몫 · 하루 닫기' 칸을 누르면 그 카드로 간다 */
document.querySelector(".today-summary").addEventListener("click", e=>{
  const b = e.target.closest("button[data-card]"); if (b) goCard(b.dataset.card);
});

/* ══ 밤 알림 ════════════════════════════════════════════
   21:00~23:29 — 하루 닫기가 남았으면 남은 단계와 '하러 가기'.
   23:30~04:59 — 오늘 밤 취침을 아직 안 적었으면 '지금 취침'. 늦게 잔 다음 날 공부가 얼마나 줄었는지를
   이 기기의 기록(수면·공부)으로 계산해 함께 보인다. 숫자는 코드에 두지 않는다.
   늦은 취침의 기준은 습관 설정의 '목표 취침'이 있으면 그것, 없으면 02:30. 닫으면(×) 그날 밤은 다시 안 뜬다 */
const NIGHT_LINE = "02:30", NIGHT_X_KEY = "dd-night-x";
function nightLine(){ const bt = hbCfg().bedTarget; return /^\d\d:\d\d$/.test(bt||"") ? bt : NIGHT_LINE; }
/* 기상한 날 D의 취침이 기준보다 늦었나. 기준이 저녁 시각(12:00 이후)이면 D-1 밤, 새벽이면 D 새벽과 비교 */
function nightLineAt(D){ const l = nightLine(); return new Date((l >= "12:00" ? addDays(D,-1) : D)+"T"+l+":00"); }
/* 최근 60일 — 늦게 잔 다음 날과 아닌 날의 평균 공부(분). 기상일 D의 공부 = D 날짜의 기록 합 */
function nightStats(){
  const t = today(), late = [], ok = [];
  for (let i = 1; i <= 60; i++){
    const D = addDays(t, -i), st = bedStartFor(D); if (!st) continue;
    const m = S.sessions.filter(x=>x.date === D).reduce((a,x)=>a + (x.minutes||0), 0);
    (st > nightLineAt(D) ? late : ok).push(m);
  }
  const avg = a=>a.reduce((x,y)=>x+y,0) / a.length;
  if (late.length < 2 || ok.length < 3) return null;   /* 비교할 만큼 쌓이지 않았으면 숫자를 보이지 않는다 */
  return { late: avg(late), ok: avg(ok), n: late.length + ok.length };
}
/* 오늘 밤 취침을 이미 적었나 — 자정 전이면 오늘 칸의 저녁 시각, 자정 뒤면 오늘 칸의 새벽 시각이나 어제 칸의 저녁 시각 */
function nightBedLogged(now){
  const t = today(), cur = (S.sleep[t]||{}).bed, prev = (S.sleep[addDays(t,-1)]||{}).bed;
  if (now.getHours() >= 12) return !!cur && cur >= "12:00";
  return (!!cur && cur < "12:00") || (!!prev && prev >= "12:00");
}
function nightMode(now){
  const m = now.getHours()*60 + now.getMinutes();
  if (m >= 23*60 + 30 || m < 5*60) return nightBedLogged(now) ? null : "bed";
  if (m >= 21*60){ if (cardOff("cardClosing")) return null; const st = closingSteps(); return st.every(x=>x.ok) ? null : "close"; }
  return null;
}
/* 닫은 밤 — 새벽은 전날 밤에 속한다(23:50에 닫으면 01:00에도 안 뜬다) */
function nightKey(now, mode){ const d = now.getHours() < 12 ? addDays(today(),-1) : today(); return d+":"+mode; }
function renderNight(){
  const el = document.getElementById("nightBar"); if (!el) return;
  const now = new Date(), mode = nightMode(now);
  let x = ""; try{ x = localStorage.getItem(NIGHT_X_KEY) || ""; }catch(e){}
  if (!mode || x === nightKey(now, mode)){ el.hidden = true; el.innerHTML = ""; el._act = ""; delete el.dataset.mode; return; }
  let head, sub, act;
  if (mode === "close"){
    const st = closingSteps(), left = st.filter(s=>!s.ok);
    head = tx("하루 닫기 {done}/{all}",{done:st.length - left.length, all:st.length});
    sub = tx("남은 것 · {steps}",{steps:left.map(s=>s.t).join(" · ")});
    act = '<button type="button" class="btn sm" data-night="go" data-go="'+left[0].go+'" data-focus="'+(left[0].focus||"")+'">'+tx("하러 가기")+'</button>';
  } else {
    const line = nightLine(), lineAt = new Date((line >= "12:00" && now.getHours() < 12 ? addDays(today(),-1) : today())+"T"+line+":00");
    const past = now > lineAt, left = Math.round((lineAt - now) / 60000);
    head = past ? tx("{line}이 지났어요 · 지금 자는 게 내일에 가장 좋아요",{line:line})
         : left <= 180 ? tx("{line}까지 {left} 남음",{line:line, left:fmtHM(left)}) : tx("잘 준비를 할 시간이에요");
    const ns = nightStats();
    if (ns && ns.ok > ns.late) sub = tx("{line} 넘어 잔 다음 날은 평균 {late}, 그 전에 잔 날은 {ok} 공부했어요 (최근 {n}밤)",{line:line, late:fmtHM(Math.round(ns.late)), ok:fmtHM(Math.round(ns.ok)), n:ns.n});
    else {
      const wake = new Date(now.getTime() + (S.settings.sleepGoal||7)*3600000);
      sub = tx("지금 자면 {h}시간 자고 {wake}에 일어나요",{h:(S.settings.sleepGoal||7), wake:hm(wake)});
    }
    act = '<button type="button" class="btn sm" data-night="bed">'+tx("지금 취침")+'</button>';
  }
  /* 매분 다시 그려도 버튼은 그대로 둔다 — 낭독기 초점이 버튼에 있을 때 사라지지 않게(글자만 바뀐 경우 글자 칸만 고친다) */
  const tHtml = '<b>'+esc(head)+'</b><span>'+esc(sub)+'</span>',
        aHtml = act + '<button type="button" class="icon-btn night-x" data-night="x" aria-label="'+tx("오늘 밤은 닫기")+'">×</button>';
  const tEl = el.querySelector(".night-t");
  if (tEl && el.dataset.mode === mode && el._act === aHtml) setHtmlIfChanged(tEl, tHtml);
  else { el.innerHTML = '<div class="night-t">'+tHtml+'</div>'+aHtml; el._act = aHtml; }
  el.dataset.mode = mode;
  el.hidden = false;
}
document.getElementById("nightBar").addEventListener("click", e=>{
  const b = e.target.closest("button[data-night]"); if (!b) return;
  const k = b.dataset.night, el = document.getElementById("nightBar");
  if (k === "go") goCard(b.dataset.go, b.dataset.focus || null);
  else if (k === "bed") document.getElementById("bedNow").click();
  else if (k === "x"){ try{ localStorage.setItem(NIGHT_X_KEY, nightKey(new Date(), el.dataset.mode)); }catch(e){} }
  renderNight();
});

/* ══ 주간 리뷰 ══════════════════════════════════════════ */
/* 이번 주(월~일) 기준으로 통일한다. 계획 카드의 "이번 주"와 같은 구간이어야
   두 숫자가 맞는다. 완료율처럼 미래 날짜가 분모에 들어가면 안 되는 항목은
   주 시작~오늘까지만 센다. */
function renderWeek(){
  const t = today(), ws = weekStart(), we = weekEnd();
  const days = []; for(let i=0;i<7;i++) days.push(addDays(ws,i));
  const past = days.filter(d=>d<=t);
  const mins = days.map(d=>S.sessions.filter(s=>s.date===d).reduce((a,s)=>a+s.minutes,0));
  const max = Math.max(60, ...mins);
  const weekTotal = mins.reduce((a,b)=>a+b,0);
  document.getElementById("weekChart").innerHTML = !weekTotal
    ? "<div class=\"empty week-empty\">"+tx("이번 주 공부 기록이 쌓이면 요일별 공부 시간이 여기에 막대로 그려집니다.")+"<br>"+tx("시간 추적에서 기록을 시작해 보세요.")+"</div>"
    : days.map((d,i)=>{
    const h = Math.round((mins[i]/max)*66);
    const dow = DOW[new Date(d+"T00:00:00").getDay()];
    const future = d>t;
    return '<div class="wcol'+(d===t?" today":"")+(future?" is-future":"")+'">'+
      '<div class="wlabel">'+(mins[i]?fmtClock(mins[i]):"")+'</div>'+
      '<div class="wb" data-sh="'+h+'"></div>'+
      '<div class="wlabel">'+dow+'</div></div>';
  }).join("");
  applySizes(document.getElementById("weekChart"));
  document.getElementById("weekRange").textContent = shortDate(ws)+" – "+shortDate(we);

  const actualMin = mins.reduce((a,b)=>a+b,0);
  document.getElementById("stHours").textContent = fmtClock(actualMin);

  const inRange = S.todos.filter(td=>td.due && td.due>=ws && td.due<=t);
  /* 할 일의 원본은 Tasks.md라 볼트 항목도 완료율에 넣는다(취소는 제외) */
  const vRange = vaultTasks.filter(x=>x.due && x.due>=ws && x.due<=t && (x.status==="todo" || x.status==="done"));
  const totalN = inRange.length + vRange.length;
  const doneN = inRange.filter(td=>td.done).length + vRange.filter(x=>x.status==="done").length;
  document.getElementById("stTodo").textContent = totalN? Math.round(doneN/totalN*100)+"%" : "—";

  let slots=0, hits=0;
  S.habits.forEach(h=>past.forEach(d=>{ if (hbOff(h, d)) return; slots++; if(h.log[d]) hits++; }));
  document.getElementById("stHabit").textContent = slots? Math.round(hits/slots*100)+"%" : "—";

  const sl = past.map(sleepMinutes).filter(x=>x);
  const slAvg = sl.length ? sl.reduce((a,b)=>a+b,0)/sl.length : null;
  document.getElementById("stSleep").textContent = slAvg ? fmtClock(slAvg) : "—";

  renderCap(actualMin, ws, we);
  renderPlanVs();
  renderWrapWeek(days);
  renderInsight();
}
/* 계획 대비(월요일~오늘) — 주간 틀의 공부 블록 목표(감축이면 감축 분, 건너뜀·옮겨 간 블록 제외, 옮겨 온 블록 포함)와
   실제 공부 기록, 그리고 그날 첫 기록 시각과 첫 공부 블록 시각. 오늘은 아직 남은 블록도 계획에 들어간다.
   05시 전 기록은 전날 밤의 연장으로 보고 24시를 더해 평균한다 */
function pvMin(hhmm){ const p = String(hhmm||"").split(":"); if (p.length < 2) return null; let m = (+p[0])*60 + (+p[1]); if (m < 300) m += 1440; return m; }
function renderPlanVs(){
  const el = document.getElementById("pvWeek"); if (!el) return;
  const t = today(), days = [];
  for (let d = weekStart(); d <= t; d = addDays(d,1)) days.push(d);
  if (!routineData){
    el.hidden = !goalsLinked();
    if (el.hidden) return;
    document.getElementById("pvNote").textContent = tx("주간 틀을 읽으면 보입니다");
    ["pvTime","pvFirst"].forEach(id=>document.getElementById(id).textContent = "—");
    ["pvTimeSub","pvFirstSub"].forEach(id=>document.getElementById(id).textContent = "");
    return;
  }
  el.hidden = false;
  let plan = 0, act = 0; const diffs = [], firsts = [], planFirsts = []; let noRec = 0;
  days.forEach(d=>{
    const pl = dayPlanOf(d);
    const blocks = dayEffBlocks(d).filter(b=>b.kind === "study" && dayLive(d, b));
    blocks.forEach(b=>{ plan += dayTarget(b, pl[b.key]); });
    const ss = S.sessions.filter(x=>x.date === d && x.minutes > 0);
    act += ss.reduce((a,x)=>a + x.minutes, 0);
    const f = ss.map(x=>pvMin(x.startTime)).filter(x=>x !== null).sort((a,b)=>a-b)[0];
    const pf = blocks.length ? Math.min.apply(null, blocks.map(b=>b.start)) : null;
    if (f !== undefined) firsts.push(f);
    if (pf !== null) planFirsts.push(pf);
    if (f !== undefined && pf !== null) diffs.push(f - pf);
    if (pf !== null && f === undefined && d < t) noRec++;
  });
  const avg = a=>a.reduce((x,y)=>x+y,0) / a.length;
  document.getElementById("pvNote").textContent = tx("{n}일{opt}",{n:days.length,opt:(days.length ? " "+tx("· 오늘 남은 블록 포함") : "")});
  document.getElementById("pvTime").textContent = plan ? fmtClock(act) + " / " + fmtClock(plan) : fmtClock(act);
  document.getElementById("pvTimeSub").textContent = plan ? Math.round(act / plan * 100) + "%" : tx("이번 주 계획 블록 없음");
  const fEl = document.getElementById("pvFirst");
  fEl.textContent = firsts.length ? tx("평균 {dayClock}",{dayClock:dayClock(Math.round(avg(firsts)))}) : "—";
  let sub = planFirsts.length ? tx("계획 첫 블록 평균 {dayClock}",{dayClock:dayClock(Math.round(avg(planFirsts)))}) : "";
  if (diffs.length){
    const dv = Math.round(avg(diffs));
    sub += " "+tx("· {opt} ({n}일 비교)",{opt:(Math.abs(dv) < 10 ? tx("거의 계획대로") : fmtClock(Math.abs(dv)) + (dv > 0 ? " "+tx("늦음") : " "+tx("일찍"))),n:diffs.length});
    fEl.classList.toggle("pv-late", dv >= 60);
  } else fEl.classList.remove("pv-late");
  if (noRec) sub += " "+tx("· 기록 없는 날 {noRec}",{noRec:noRec});
  document.getElementById("pvFirstSub").textContent = sub;
}
/* 이번 주(월~일) 갈무리 — 두 칸을 채운 날 수와, '남길 곳'을 고른 항목 */
function renderWrapWeek(days){
  const nDone = days.filter(gmDone).length;
  document.getElementById("gmWeekN").textContent = nDone+"/7";
  const kept = days.map(d=>[d, gmStore()[d]]).filter(([d,w])=>w && w.keep && w.keep!=="none");
  document.getElementById("gmWeekList").innerHTML = kept.length
    ? kept.map(([d,w])=>{
        const dow = DOW[new Date(d+"T00:00:00").getDay()];
        const txt = [(w.miss||"").trim(), (w.next||"").trim()].filter(Boolean).join(" → ");
        return '<li><span class="gm-d">'+esc(shortDate(d))+' '+dow+'</span>'+
          '<span class="gm-k">'+esc(GM_KEEP[w.keep])+'</span>'+esc(txt || tx("(내용 없음)"))+'</li>';
      }).join("")
    : "<li class=\"mini\">"+tx("'남길 곳'을 고른 갈무리가 여기에 모입니다.")+"</li>";
}
/* 주간 상한 게이지 — 실적 / 상한만 보여준다. */
function renderCap(actualMin, ws, we){
  const capMin = Math.round((S.settings.weeklyCap||25)*60);
  document.getElementById("capActual").textContent = fmtClock(actualMin);
  document.getElementById("capLimit").textContent = fmtClock(capMin);
  const scale = Math.max(capMin, actualMin, 1);
  const fill = document.getElementById("capFill");
  fill.style.width = Math.min(100, (actualMin/scale)*100) + "%";
  fill.classList.toggle("over", actualMin > capMin);

  const left = capMin - actualMin;
  document.getElementById("capText").textContent = actualMin > capMin
    ? tx("상한 {fmtClock} 초과",{fmtClock:fmtClock(actualMin-capMin)})
    : tx("남은 여유 {fmtClock}",{fmtClock:fmtClock(left)});
}

/* ══ 주간 분석 ═══════════════════════════════════════════
   한 주(월~일)의 공부 기록·수면·습관·할 일·하루 닫기를 이 기기에서 계산만 한다. 새로 저장하는 값은 없다
   (그래서 동기화·HAS_DATA와 상관없다). 처음엔 '지난 주'(다 끝난 주)를 보이고 ‹ › 로 옮긴다.
   - 공부 합계·과목별은 주간 리뷰와 같게 기록의 date로 센다.
   - 시간대 지도는 05시를 하루의 시작으로 본다: 05시 전 기록은 전날 줄의 밤 칸(24~28시)에 들어간다.
   - 늦은 취침과 다음 날 공부는 그 주 끝에서 거꾸로 8주를 본다(한 주로는 표본이 너무 적다). */
let insOff = -1;
const INS_H0 = 5;   /* 시간대 지도의 첫 칸(05시) */
function insWeek(off){ const ws = addDays(weekStart(), off*7); return { ws, we: addDays(ws,6) }; }
function insDays(ws){ const a = []; for (let i=0;i<7;i++) a.push(addDays(ws,i)); return a; }
function insStudy(ws, we){ return S.sessions.filter(s=>s.date>=ws && s.date<=we).reduce((a,s)=>a+(s.minutes||0),0); }
/* 막대 너비 — HTML 문자열에 style="…"을 쓰지 않는다(CSP 강화, PR #58). data-sw(%)를 DOM 속성으로 옮긴다.
   #58의 applySizes가 있으면 그것을 쓴다 */
function insSizes(el){
  if (typeof applySizes === "function") return applySizes(el);
  el.querySelectorAll("[data-sw]").forEach(x=>{ x.style.width = x.dataset.sw + "%"; });
}
function insSign(m){ return (m >= 0 ? "+" : "−") + fmtClock(Math.abs(m)); }
/* 시간대 지도: 날짜 → 24칸(05시부터 한 시간씩) 공부 분 */
function insHeat(days){
  const grid = {}; days.forEach(d=>grid[d] = new Array(24).fill(0));
  S.sessions.forEach(s=>{
    const m = pvMin(s.startTime); if (m === null || !(s.minutes > 0)) return;
    const row = m >= 1440 ? addDays(s.date,-1) : s.date;
    if (!grid[row]) return;
    let at = m - INS_H0*60, left = s.minutes;
    while (left > 0){
      const c = Math.min(23, Math.max(0, Math.floor(at/60)));
      const take = c === 23 ? left : Math.min(left, (c+1)*60 - at);
      grid[row][c] += take; left -= take; at += take;
    }
  });
  return grid;
}
/* 하루의 첫 기록 시각(05시 기준 분) */
function insFirst(d){
  const v = S.sessions.filter(s=>s.date===d && s.minutes>0).map(s=>pvMin(s.startTime)).filter(x=>x!==null).sort((a,b)=>a-b);
  return v.length ? v[0] : null;
}
/* 늦게 잔 다음 날 vs 아닌 날의 공부(분) — we에서 거꾸로 56일. nightStats와 같은 기준(습관의 목표 취침, 없으면 02:30) */
function insNight(we){
  const late = [], ok = [], t = today();
  for (let i=0;i<56;i++){
    const D = addDays(we,-i); if (D >= t) continue;
    const st = bedStartFor(D); if (!st) continue;
    const m = S.sessions.filter(x=>x.date===D).reduce((a,x)=>a+(x.minutes||0),0);
    (st > nightLineAt(D) ? late : ok).push(m);
  }
  if (late.length < 2 || ok.length < 3) return null;
  const avg = a=>a.reduce((x,y)=>x+y,0)/a.length;
  return { late: avg(late), ok: avg(ok), nl: late.length, nk: ok.length };
}
function insData(off){
  const { ws, we } = insWeek(off), t = today(), days = insDays(ws), past = days.filter(d=>d<=t);
  const total = insStudy(ws, we);
  const trend = [-3,-2,-1,0].map(k=>{ const w = insWeek(off+k); return { ws:w.ws, min:insStudy(w.ws, w.we) }; });
  const prev = trend[2].min;
  const inSubj = S.sessions.map(x=>({ x, k: x.date>=ws && x.date<=we ? "min" : x.date>=addDays(ws,-7) && x.date<ws ? "prev" : "" })).filter(y=>y.k);
  /* 이번 주에 안 한 과목은 지난주에 30분 이상 했을 때만 남긴다 */
  const keep = arr=>arr.filter(n=>n.min || n.prev>=30).map(n=>Object.assign(n, { kids: keep(n.kids) }));
  const subj = keep(subjTree(inSubj));
  const heat = insHeat(days);
  const firsts = past.map(insFirst).filter(x=>x!==null);
  const studyDays = past.filter(d=>S.sessions.some(s=>s.date===d && s.minutes>0)).length;
  /* 가장 많이 한 연속 3시간 */
  const cols = new Array(24).fill(0); days.forEach(d=>heat[d].forEach((v,i)=>cols[i]+=v));
  let peak = -1, peakV = 0; for (let i=0;i<=21;i++){ const v = cols[i]+cols[i+1]+cols[i+2]; if (v > peakV){ peakV = v; peak = i; } }
  const heatSum = cols.reduce((a,b)=>a+b,0);
  const afterNoon = cols.slice(12-INS_H0).reduce((a,b)=>a+b,0);
  /* 수면 */
  const sl = past.map(sleepMinutes).filter(x=>x);
  const beds = past.map(d=>{ const st = bedStartFor(d); return st ? { d, late: st > nightLineAt(d), m: pvMin(hm(st)) } : null; }).filter(Boolean);
  /* 할 일 — 마감 지난 할 일은 매일 오늘로 옮겨지므로(carryOver) 마감 기준 완료율은 늘 높게 나온다.
     그래서 '그 주에 끝낸 개수'(대시보드 doneAt, 볼트 doneOn)와 그중 한 번 이상 옮겨졌던 것, 지금 옮겨지고 있는 것을 센다 */
  const inW = d=>!!d && d>=ws && d<=we;
  const tdDoneL = S.todos.filter(x=>x.done && inW(x.doneAt));
  const tdDone = tdDoneL.length + vaultTasks.filter(x=>x.status==="done" && inW(x.doneOn)).length;
  const tdLate = tdDoneL.filter(x=>(x.carried||0)>0).length;
  const carried = (ws <= t && t <= we) ? S.todos.filter(x=>!x.done && (x.carried||0)>0).length : 0;
  /* 습관 */
  /* 쉬는 날(습관 '잠시 쉬기', PR #56의 hbOff)은 분모에서 뺀다 — hbOff가 없는 버전에서는 모든 날을 센다 */
  const hbIsOff = (h,d)=>typeof hbOff === "function" && hbOff(h,d);
  /* 그 주 내내 보관 중이던 습관은 줄을 만들지 않는다. 주 중에 보관했으면 그 전날까지만 센다 */
  const habits = S.habits.filter(h=>!days.every(d=>hbArchivedOn(h, d) && !(h.log||{})[d])).map(h=>({ name:h.name, hits: days.map(d=>d>t ? null : hbIsOff(h,d) ? "off" : !!(h.log||{})[d]) }));
  const hbSlots = habits.reduce((a,h)=>a+h.hits.filter(v=>v===true || v===false).length,0), hbHits = habits.reduce((a,h)=>a+h.hits.filter(v=>v===true).length,0);
  const gm = past.filter(gmDone).length;
  return { ws, we, days, past, total, prev, trend, subj, heat, cols, peak, peakV, heatSum, afterNoon,
    firsts, studyDays, sl, beds, night: insNight(we), tdDone, tdLate, carried, habits, hbSlots, hbHits, gm };
}
/* 핵심 몇 줄 — 쓸 만한 것만, 많아야 4줄 */
function insKeys(D){
  const out = [];
  if (D.total || D.prev){
    const avg4 = D.trend.reduce((a,w)=>a+w.min,0)/4;
    let s = tx("공부 {total}", {total:fmtClock(D.total)});
    if (D.prev) s += " · " + tx("지난주보다 {d}", {d:insSign(D.total-D.prev)});
    out.push({ k:"study", html: esc(s) + " <span class=\"mini\">" + esc(tx("4주 평균 {avg}", {avg:fmtClock(avg4)})) + "</span>" });
  }
  if (D.night){
    const r = D.night.ok ? Math.round((1 - D.night.late/D.night.ok)*100) : 0;
    if (r >= 15) out.push({ k:"sleep", html: esc(tx("{line} 넘겨 잔 다음 날 공부 {late}, 아닌 날 {ok} ({r}% 적음)",
      {line:nightLine(), late:fmtClock(D.night.late), ok:fmtClock(D.night.ok), r}))
      + " <span class=\"mini\">" + esc(tx("최근 8주 {n}일", {n:D.night.nl+D.night.nk})) + "</span>" });
  }
  if (D.firsts.length >= 2){
    const pm = D.firsts.filter(m=>m >= 720).length, avg = Math.round(D.firsts.reduce((a,b)=>a+b,0)/D.firsts.length);
    out.push({ k:"start", html: esc(tx("첫 공부 시작 평균 {t} · 12시 넘어 시작한 날 {pm}/{n}", {t:dayClock(avg), pm, n:D.firsts.length})) });
  }
  if (D.heatSum && D.peak >= 0 && D.peakV/D.heatSum >= .3){
    const a = (D.peak+INS_H0)%24, b = (D.peak+INS_H0+3)%24;
    out.push({ k:"peak", html: esc(tx("가장 많이 한 시간대 {a}–{b}시 ({p}%)", {a, b, p:Math.round(D.peakV/D.heatSum*100)})) });
  }
  if (D.carried >= 3) out.push({ k:"todo", html: esc(tx("며칠째 옮겨지고 있는 할 일 {n}개", {n:D.carried})) });
  return out.slice(0,4);
}
function renderInsight(){
  const card = document.getElementById("cardInsight"); if (!card) return;
  const D = insData(insOff), t = today();
  const cur = D.ws <= t && t <= D.we;
  document.getElementById("insLabel").textContent =
    (insOff === 0 ? tx("이번 주") : insOff === -1 ? tx("지난 주") : tx("{n}주 전", {n:-insOff})) + " · " + shortDate(D.ws) + "–" + shortDate(D.we);
  document.getElementById("insNext").disabled = insOff >= 0;
  const empty = !D.total && !D.prev && !D.sl.length && !D.hbHits && !D.tdDone && !D.gm;
  const keys = insKeys(D);
  document.getElementById("insKeys").innerHTML = empty
    ? "<li class=\"empty\">" + esc(tx("이 주에는 분석할 기록이 없습니다.")) + "</li>"
    : keys.map(x=>"<li data-k=\""+x.k+"\">"+x.html+"</li>").join("") || "<li class=\"mini\">"+esc(tx("기록이 더 쌓이면 눈에 띄는 점을 여기에 적습니다."))+"</li>";
  card.querySelectorAll(".ins-sec").forEach(el=>el.hidden = empty);
  if (empty) return;
  /* 4주 추세 */
  const tMax = Math.max(60, ...D.trend.map(w=>w.min));
  document.getElementById("insTrend").innerHTML = D.trend.map((w,i)=>
    "<div class=\"ins-tw"+(i===3?" on":"")+"\"><span class=\"mini\">"+esc(shortDate(w.ws))+"</span>"+
    "<span class=\"ins-tb\"><i data-sw=\""+Math.round(w.min/tMax*100)+"\"></i></span>"+
    "<b class=\"mono\">"+fmtClock(w.min)+"</b></div>").join("");
  insSizes(document.getElementById("insTrend"));
  document.getElementById("insTrendNote").textContent = cur ? tx("이번 주는 오늘까지") : "";
  /* 시간대 지도 */
  const hMax = Math.max(30, ...D.days.map(d=>Math.max(...D.heat[d])));
  const head = "<div class=\"ins-hr\"><span></span>"+Array.from({length:24},(_,i)=>{
    const h = (i+INS_H0)%24; return "<span>"+(i%3===1 ? h : "")+"</span>"; }).join("")+"</div>";
  document.getElementById("insHeat").innerHTML = head + D.days.map(d=>{
    const dow = DOW[new Date(d+"T00:00:00").getDay()], fut = d > t;
    return "<div class=\"ins-hr"+(fut?" fut":"")+"\"><span>"+dow+"</span>"+D.heat[d].map((v,i)=>{
      const lv = v ? Math.min(4, Math.ceil(v/hMax*4)) : 0;
      return "<i class=\"l"+lv+"\" title=\""+esc(dow+" "+((i+INS_H0)%24)+tx("시")+" · "+(v?fmtClock(v):"—"))+"\"></i>";
    }).join("")+"</div>";
  }).join("");
  document.getElementById("insHeat").setAttribute("aria-label", tx("요일·시간대별 공부 시간. 가장 많이 한 시간대 {a}–{b}시",
    {a:D.peak>=0?(D.peak+INS_H0)%24:"—", b:D.peak>=0?(D.peak+INS_H0+3)%24:"—"}));
  document.getElementById("insHeatNote").textContent = D.heatSum ? tx("12시 이후 {p}%", {p:Math.round(D.afterNoon/D.heatSum*100)}) : "";
  /* 과목별 */
  const sMax = Math.max(1, ...D.subj.map(x=>x.min));
  document.getElementById("insSubj").innerHTML = D.subj.length ? subjRows(D.subj.slice(0,6)).map(x=>{
    const d = x.min - x.prev;
    return "<li class=\"lv"+x.lv+"\"><span class=\"ins-sn"+(x.gone?" gone":"")+"\" title=\""+esc(subjFull(x.name, x.only))+"\">"+subjRowName(x)+"</span><span class=\"ins-tb\"><i data-sw=\""+Math.round(x.min/sMax*100)+"\"></i></span>"+
    "<b class=\"mono\">"+fmtClock(x.min)+"</b><span class=\"mini ins-d"+(d>0?" up":d<0?" down":"")+"\">"+(d ? insSign(d) : "±0")+"</span>"+
    subjSubLine(x, y=>" ("+(y.min-y.prev ? insSign(y.min-y.prev) : "±0")+")")+"</li>"; }).join("")
    : "<li class=\"mini\">"+esc(tx("이 주 공부 기록 없음"))+"</li>";
  insSizes(document.getElementById("insSubj"));
  /* 생활 리듬 */
  const avgSl = D.sl.length ? D.sl.reduce((a,b)=>a+b,0)/D.sl.length : null;
  const bedAvg = D.beds.length ? Math.round(D.beds.reduce((a,b)=>a+b.m,0)/D.beds.length) : null;
  const lateN = D.beds.filter(b=>b.late).length;
  const row = (l, v, sub, warn)=>"<div class=\"ins-lr\"><span class=\"pv-l\">"+esc(l)+"</span><b class=\"mono"+(warn?" pv-late":"")+"\">"+esc(v)+"</b><span class=\"mini\">"+esc(sub||"")+"</span></div>";
  let html = row(tx("수면"), avgSl ? fmtClock(avgSl) : "—",
    bedAvg !== null ? tx("평균 취침 {t} · {line} 넘김 {n}일", {t:dayClock(bedAvg), line:nightLine(), n:lateN}) : tx("기록 없음"), lateN >= 3);
  html += row(tx("할 일"), tx("{n}개", {n:D.tdDone}), [tx("끝낸 할 일"), D.tdLate ? tx("미뤘다 끝낸 것 {n}", {n:D.tdLate}) : "", D.carried ? tx("지금 옮겨지는 것 {n}", {n:D.carried}) : ""].filter(Boolean).join(" · "));
  html += row(tx("습관"), D.hbSlots ? Math.round(D.hbHits/D.hbSlots*100)+"%" : "—", D.hbSlots ? D.hbHits+"/"+D.hbSlots : tx("습관 없음"));
  html += row(tx("하루 닫기"), D.gm+"/"+D.past.length, tx("공부한 날 {n}/{m}", {n:D.studyDays, m:D.past.length}), D.past.length >= 5 && D.gm <= 1);
  if (D.habits.length) html += "<ul class=\"ins-hb\">"+D.habits.map(h=>
    "<li><span class=\"ins-sn\">"+esc(h.name)+"</span><span class=\"ins-dots\">"+h.hits.map(v=>"<i class=\""+(v===null?"f":v==="off"?"off":v?"on":"")+"\"></i>").join("")+"</span>"+
    "<span class=\"mini\">"+h.hits.filter(v=>v===true).length+"/"+h.hits.filter(v=>v===true || v===false).length+"</span></li>").join("")+"</ul>";
  document.getElementById("insLife").innerHTML = html;
}
/* 회고 노트에 붙일 마크다운 */
function insText(){
  const D = insData(insOff), lines = [];
  lines.push("## "+tx("주간 분석")+" "+D.ws+" ~ "+D.we);
  const strip = h=>h.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  insKeys(D).forEach(k=>lines.push("- "+strip(k.html)));
  /* 아래 단계는 괄호로: 시험 A 3:00 (수학 2:00 [대수 1:00, 해석 1:00], 영어 › 독해 1:00) */
  const subText = (arr, lv)=>arr.filter(x=>x.min).map(x=>{
    const ks = x.kids.filter(y=>y.min);
    if (ks.length === 1 && ks[0].sub) return subjFull(x.name, ks[0].gone ? "" : ks[0].name)+" "+fmtClock(x.min);
    const t = subText(x.kids, lv+1); return x.name+" "+fmtClock(x.min)+(t ? (lv === 1 ? " ("+t+")" : " ["+t+"]") : ""); }).join(", ");
  if (D.subj.length) lines.push("- "+tx("과목별")+": "+subText(D.subj, 1));
  const avgSl = D.sl.length ? D.sl.reduce((a,b)=>a+b,0)/D.sl.length : null;
  lines.push("- "+tx("수면 평균 {v} · 끝낸 할 일 {td} · 습관 {hb} · 하루 닫기 {gm}",
    {v: avgSl ? fmtClock(avgSl) : "—", td: tx("{n}개", {n:D.tdDone}),
     hb: D.hbSlots ? Math.round(D.hbHits/D.hbSlots*100)+"%" : "—", gm: D.gm+"/"+D.past.length}));
  return lines.join("\n");
}
document.getElementById("insPrev").addEventListener("click", ()=>{ insOff--; renderInsight(); });
document.getElementById("insNext").addEventListener("click", ()=>{ if (insOff < 0){ insOff++; renderInsight(); } });
document.getElementById("insCopy").addEventListener("click", async ()=>{
  const txt = insText();
  try{ await navigator.clipboard.writeText(txt); toast(tx("주간 분석을 복사했습니다.")); }
  catch(e){ toast(tx("복사하지 못했습니다.")); console.warn(e); }
});

/* ══════════════════════════════════════════════════════
   구글 캘린더
   ══════════════════════════════════════════════════════ */
const SCOPE_URL = "https://www.googleapis.com/auth/calendar.events";
const API = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
let tokenClient = null, accessToken = null, pendingResolve = null;

function mode(){ return S.settings.calMode || "script"; }
/* 캘린더를 실제로 읽을 수 있는 설정인지 — 방식만 고르고 URL·클라이언트 ID가 비면 false */
function calConfigured(){
  const m = mode();
  return (m === "script" && !!(S.settings.scriptUrl||"").trim()) || (m === "oauth" && !!(S.settings.clientId||"").trim());
}
function setCalStatus(text, kind){
  const html =
    '<span class="dot'+(kind==="live"?" live":kind==="err"?" err":"")+'"></span>'+esc(text);
  document.querySelectorAll("#calStatus,[data-cal-status]").forEach(el=>{ el.innerHTML = html; });
}
function renderModeLabel(){
  const m = mode();
  const card = document.getElementById("cardGcal");
  if (card) card.classList.toggle("is-off", m==="off");
  const off = document.getElementById("gcalOff");
  if (off) off.hidden = m!=="off";
}
async function scriptCall(payload){
  const url = (S.settings.scriptUrl||"").trim();
  if (!url){ toast(tx("설정에서 웹 앱 URL을 입력해 주세요.")); return null; }
  const quiet = !!payload._quiet; delete payload._quiet;
  const data = await bridgeFetch(payload);
  if (!data.ok){
    setCalStatus(data.error || tx("요청 실패"), "err");
    /* 백그라운드 새로고침 실패는 상태 표시만 — 토스트 연타 방지 */
    if (!quiet){
      toast(data.network ? tx("웹 앱에 연결하지 못했습니다 — {error}",{error:data.error})
                         : tx("캘린더 오류: {v}",{v:(data.error || tx("알 수 없음"))}));
    }
    return null;
  }
  setCalStatus(tx("연결됨 · {hm}",{hm:hm(new Date())}), "live");
  return data;
}
function initTokenClient(){
  if (!window.google || !google.accounts || !google.accounts.oauth2) return false;
  if (!S.settings.clientId) return false;
  if (tokenClient) return true;
  try{
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: S.settings.clientId,
      scope: SCOPE_URL,
      callback: res=>{
        if (res && res.access_token){
          accessToken = res.access_token;
          setCalStatus(tx("연결됨"),"live");
          if (pendingResolve){ pendingResolve(true); pendingResolve=null; }
          syncCalendar();
        } else {
          setCalStatus(tx("인증 실패"),"err");
          if (pendingResolve){ pendingResolve(false); pendingResolve=null; }
        }
      },
      error_callback: ()=>{
        setCalStatus(tx("인증 실패"),"err");
        toast(tx("구글 인증이 취소되었거나 실패했습니다."));
        if (pendingResolve){ pendingResolve(false); pendingResolve=null; }
      }
    });
    return true;
  }catch(e){ console.warn(e); return false; }
}
/* OAuth 직접 연동을 쓸 때만 구글 로그인 스크립트를 불러온다 — 쓰지 않는 사용자에겐 구글로 요청이 나가지 않는다 */
let gsiPromise = null;
function loadGsi(){
  if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve(true);
  if (gsiPromise) return gsiPromise;
  gsiPromise = new Promise(resolve=>{
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.async = true; el.defer = true;
    el.onload = ()=>resolve(true);
    el.onerror = ()=>{ gsiPromise = null; el.remove(); resolve(false); };
    document.head.appendChild(el);
  });
  return gsiPromise;
}
async function requestToken(silent){
  await loadGsi();
  return new Promise(resolve=>{
    if (!initTokenClient()){
      toast(tx("설정에서 클라이언트 ID를 먼저 입력해 주세요."));
      resolve(false); return;
    }
    pendingResolve = resolve;
    tokenClient.requestAccessToken({ prompt: silent ? "" : "consent" });
  });
}
async function oauthFetch(url, opts, retry){
  if (!accessToken){ const ok = await requestToken(false); if(!ok) return null; }
  opts = opts || {};
  opts.headers = Object.assign({ "Authorization":"Bearer "+accessToken, "Content-Type":"application/json" }, opts.headers||{});
  const res = await fetch(url, opts);
  if (res.status===401 && !retry){
    accessToken = null;
    const ok = await requestToken(true);
    if (!ok) return null;
    return oauthFetch(url, opts, true);
  }
  if (!res.ok){
    console.warn("Calendar API", res.status, await res.text());
    toast(tx("캘린더 요청 실패 ({status})",{status:res.status}));
    setCalStatus(tx("요청 실패"),"err");
    return null;
  }
  return res.status===204 ? {} : res.json();
}

/* 달을 빠르게 넘기면 요청이 겹치는데, 응답이 순서대로 온다는 보장이 없다.
   늦게 도착한 이전 달 응답이 eventsByDate를 덮어쓰지 않도록 가장 마지막 요청의 응답만 반영한다. */
let calSeq = 0, calLastOk = 0, calErr = false;
async function syncCalendar(opts){
  opts = opts || {};
  if (mode()==="off"){ eventsByDate={}; calErr=false; renderCalendar(); renderEventList(); return; }
  const mySeq = ++calSeq;
  const grid = gridDays(calMonth), t = today();
  const from = grid[0] < t ? grid[0] : t;
  const to = grid[41] > addDays(t,7) ? grid[41] : addDays(t,7);
  let raw = null;

  if (mode()==="script"){
    const d = await scriptCall({
      action:"list", days:7,
      from: localISO(from,"00:00"), to: localISO(addDays(to,1),"00:00"),
      _quiet: !!opts.quiet
    });
    if (mySeq !== calSeq) return;      /* 더 최근 요청이 있다 — 버린다 */
    if (!d){ calErr = true; renderCalToday(); return; }
    raw = d.events || [];
  } else {
    if (!accessToken) return;
    const url = API+"?timeMin="+encodeURIComponent(localISO(from,"00:00"))+
      "&timeMax="+encodeURIComponent(localISO(addDays(to,1),"00:00"))+
      "&singleEvents=true&orderBy=startTime&maxResults=250";
    const data = await oauthFetch(url);
    if (mySeq !== calSeq) return;
    if (!data){ calErr = true; renderCalToday(); return; }
    raw = (data.items||[]).map(ev=>{
      const allDay = !!(ev.start && ev.start.date);
      return {
        id: ev.id, title: ev.summary || tx("제목 없음"),
        start: allDay ? ev.start.date+"T00:00:00" : (ev.start ? ev.start.dateTime : ""),
        end: ev.end ? (ev.end.dateTime || (ev.end.date+"T00:00:00")) : "",
        allDay
      };
    });
  }

  eventsByDate = {};
  raw.forEach(ev=>{
    if (!ev.start) return;
    const sd = new Date(ev.start);
    const date = ymd(sd);
    let dur = null;
    if (!ev.allDay && ev.end){
      const m = Math.round((new Date(ev.end)-sd)/60000);
      if (m>0 && m<1440) dur = m;
    }
    (eventsByDate[date] = eventsByDate[date] || []).push({
      id: ev.id, title: ev.title, allDay: ev.allDay,
      time: ev.allDay ? "" : hm(sd), dur
    });
  });
  calLastOk = Date.now(); calErr = false;
  renderCalendar(); renderEventList();
}
/* 할 일 카드 안의 캘린더 일정 — 오늘/내일/이번 주/전체 탭을 따른다.
   "오늘 뭐 하지"를 한 화면에서 보려는 용도라 읽기 전용이고 S에 넣지 않는다.
   이미 할 일로 가져온 일정은 아래 '대시보드 할 일'에 뜨므로 eventsOn()으로 뺀다.
   syncCalendar가 항상 오늘~7일 뒤를 받아 오므로 그 범위 안에서만 보여준다. */
function calScopeDays(){
  const t = today();
  if (scope==="tomorrow") return [addDays(t,1)];
  let n = 1;
  if (scope==="week") n = diffDays(t, todoWeekEnd()) + 1;
  else if (scope==="all") n = 8;
  const out = [];
  for (let i=0;i<n;i++) out.push(addDays(t,i));
  return out;
}
function renderCalToday(){
  const wrap = document.getElementById("calTodayWrap");
  if (!wrap) return;
  /* 날짜 없음 탭에 일정은 없다. 연동이 꺼졌거나 아직 설정이 비어 있으면 기다릴 것도 없다 */
  if (!calConfigured() || scope==="nodate"){ wrap.style.display = "none"; return; }
  wrap.style.display = "";
  const t = today(), days = calScopeDays(), multi = days.length > 1;
  const now = new Date(), nowMin = now.getHours()*60 + now.getMinutes();
  const rows = [];
  days.forEach(d=>{
    eventsOn(d).slice().sort((a,b)=>(a.time||"").localeCompare(b.time||""))
      .forEach(ev=>rows.push({ d, ev }));
  });
  document.getElementById("calTodayLabel").textContent =
    ({ today:tx("오늘 일정"), tomorrow:tx("내일 일정"), week:tx("이번 주 남은 일정"), all:tx("앞으로 7일 일정") }[scope] || tx("일정"))
    + " · Google Calendar";
  const statEl = document.getElementById("calTodayStatus");
  if (calErr) statEl.textContent = calLastOk ? tx("연결 실패 · {hm} 기준",{hm:hm(new Date(calLastOk))}) : tx("연결 실패");
  else statEl.textContent = calLastOk ? tx("{n}건 · 갱신 {hm}",{n:rows.length,hm:hm(new Date(calLastOk))}) : tx("불러오는 중…");

  const listEl = document.getElementById("calTodayList");
  if (!rows.length){
    listEl.innerHTML = '<li class="empty">'+
      (!calLastOk ? (calErr ? tx("캘린더 일정을 불러오지 못했습니다.") : "…")
                  : tx("{v} 캘린더 일정이 없습니다.",{v:({ today:tx("오늘"), tomorrow:tx("내일"), week:tx("이번 주 남은"), all:tx("앞으로 7일간") }[scope] || "")}))+'</li>';
    return;
  }
  listEl.innerHTML = rows.map(({d,ev})=>{
    let past = false;
    if (d===t && ev.time){
      const p = ev.time.split(":");
      past = (parseInt(p[0],10)*60 + parseInt(p[1],10) + (ev.dur||60)) <= nowMin;
    }
    const meta = [];
    if (multi) meta.push('<span class="due">'+(d===t ? tx("오늘") : shortDate(d)+" "+DOW[new Date(d+"T00:00:00").getDay()])+'</span>');
    let when = ev.time || tx("종일");
    if (ev.time && ev.dur){
      const p = ev.time.split(":");
      when += "–"+fmtClock((parseInt(p[0],10)*60 + parseInt(p[1],10) + ev.dur) % 1440);
    }
    return '<li class="ce'+(past?" is-past":"")+'">'+
      '<span class="ce-time">'+when+'</span>'+
      '<div class="t-body"><div class="t-text">'+esc(ev.title)+'</div>'+
      (meta.length?'<div class="t-meta">'+meta.join("")+'</div>':"")+'</div></li>';
  }).join("");
}
function renderEventList(){
  try{ renderCalToday(); }catch(err){ console.error("렌더 오류: renderCalToday", err); }
  renderUpcoming();
}
/* 다가오는 일정·마감 — 캘린더 일정(앞으로 7일)과 시험·마감(30일 안, 설정 D-day + Tasks.md #deadline)을
   날짜순 한 목록으로. 같은 날이면 마감이 먼저 */
function renderUpcoming(){
  const el = document.getElementById("evList"), t = today();
  if (!el) return;
  const taken = importedIds();
  const rows = [];
  if (mode() !== "off"){
    for (let i=0;i<8;i++){
      const d = addDays(t,i);
      (eventsByDate[d]||[]).slice().sort((a,b)=>(a.time||"").localeCompare(b.time||""))
        .forEach(ev=>rows.push({ d, ev }));
    }
  }
  const until = addDays(t,30), seen = new Set();
  S.deadlines.filter(x=>x.date>=t && x.date<=until).map(x=>({ d:x.date, title:x.title }))
    .concat(vaultDeadlines().filter(x=>x.due>=t && x.due<=until).map(x=>({ d:x.due, title:x.text })))
    .forEach(x=>{ const k = x.d+"|"+x.title; if (seen.has(k)) return; seen.add(k); rows.push({ d:x.d, dl:x }); });
  rows.sort((a,b)=> a.d.localeCompare(b.d) || (a.dl ? 0 : 1) - (b.dl ? 0 : 1));
  if (!rows.length){
    el.innerHTML = '<div class="empty">'+(mode()==="off" ? tx("30일 안의 시험·마감이 없습니다.") : tx("앞으로 7일 일정과 30일 안의 시험·마감이 없습니다."))+'</div>';
    return;
  }
  el.innerHTML = rows.map(({d,ev,dl})=>{
    if (dl){
      const dd = vtDday(d);
      return "<div class=\"ev is-dl\"><div class=\"ev-time\">"+(d===t ? tx("오늘") : shortDate(d)+" "+DOW[new Date(d+"T00:00:00").getDay()])+"</div><div class=\"ev-title\"><span class=\"tag dl\">"+tx("마감")+"</span>"+esc(dl.title)+"</div><span class=\""+"ev-dday"+(dd.near?" near":"")+"\">"+dd.label+"</span></div>";
    }
    const label = d===t ? tx("오늘") : shortDate(d);
    const isTaken = taken.has(ev.id);
    return '<div class="ev'+(isTaken?" taken":"")+'" data-eid="'+esc(ev.id)+'" data-title="'+esc(ev.title)+
      '" data-date="'+d+'" data-time="'+(ev.time||"")+'" data-dur="'+(ev.dur||"")+'">'+
      '<div class="ev-time">'+label+' '+(ev.time||tx("종일"))+'</div>'+
      '<div class="ev-title">'+esc(ev.title)+'</div>'+
      (isTaken ? "<span class=\"taken-badge\">"+tx("할 일에 있음")+"</span>"
               : "<button class=\"ghost\" data-act=\"import\">"+tx("할 일로 가져오기")+"</button>")+
      '</div>';
  }).join("");
}
document.getElementById("evList").addEventListener("click", e=>{
  if (!e.target.closest('[data-act="import"]')) return;
  const d = e.target.closest(".ev").dataset;
  if (S.todos.some(td=>td.gcalId===d.eid)){ toast(tx("이미 가져온 일정입니다.")); return; }
  S.todos.push({ id:uid(), text:d.title, priority:"normal", tag:"일정",
    due:d.date || today(), time:d.time || "",
    duration: d.dur ? parseInt(d.dur,10) : null,
    done:false, doneAt:null, carried:0, gcalId:d.eid,
    createdAt:new Date().toISOString() });
  save(); renderAll(); renderEventList();
  toast(tx("{shortDate}{opt}로 가져왔습니다.",{shortDate:shortDate(d.date),opt:(d.time?" "+d.time:" "+tx("종일"))}));
});

async function calCreate(title, date, time, durationMin){
  const dur = durationMin || S.settings.duration || 60;
  if (mode()==="script"){
    const payload = time
      ? { action:"addTimed", title, start:localISO(date,time), end:localISO(date,time,dur) }
      : { action:"addAllDay", title, date };
    payload.description = "개인 대시보드에서 등록";
    const d = await scriptCall(payload);
    return d ? d.id : null;
  }
  const body = time
    ? { summary:title, description:"개인 대시보드에서 등록",
        start:{ dateTime: localISO(date,time) }, end:{ dateTime: localISO(date,time,dur) } }
    : { summary:title, description:"개인 대시보드에서 등록",
        start:{ date }, end:{ date: addDays(date,1) } };
  const r = await oauthFetch(API, { method:"POST", body: JSON.stringify(body) });
  return r ? r.id : null;
}
async function calUpdate(id, title, date, time, durationMin){
  const dur = durationMin || S.settings.duration || 60;
  if (mode()==="script"){
    const payload = time
      ? { action:"update", id, title, start:localISO(date,time), end:localISO(date,time,dur) }
      : { action:"update", id, title, date };
    return !!(await scriptCall(payload));
  }
  const body = time
    ? { summary:title, start:{ dateTime: localISO(date,time) }, end:{ dateTime: localISO(date,time,dur) } }
    : { summary:title, start:{ date }, end:{ date: addDays(date,1) } };
  return !!(await oauthFetch(API+"/"+encodeURIComponent(id), { method:"PATCH", body: JSON.stringify(body) }));
}
async function calDelete(id){
  if (mode()==="off") return;
  if (mode()==="script"){ await scriptCall({ action:"delete", id }); syncCalendar(); return; }
  await oauthFetch(API+"/"+encodeURIComponent(id), { method:"DELETE" });
  syncCalendar();
}
async function pushTodo(td){
  if (mode()==="off"){ toast(tx("설정에서 캘린더 연동을 켜 주세요.")); return; }
  const date = td.due || today();
  if (td.gcalId){
    if (await calUpdate(td.gcalId, td.text, date, td.time, td.duration)){
      toast(tx("캘린더 일정을 수정했습니다.")); syncCalendar();
    }
    return;
  }
  const id = await calCreate(td.text, date, td.time, td.duration);
  if (id){ td.gcalId = id; save(); renderTodos(); toast(tx("캘린더에 등록했습니다.")); syncCalendar(); }
}
document.getElementById("calPush").addEventListener("click", async ()=>{
  if (mode()==="off"){ toast(tx("설정에서 캘린더 연동을 켜 주세요.")); return; }
  const targets = S.todos.filter(td=>!td.done && !td.gcalId && td.due);
  if (!targets.length){ toast(tx("보낼 할 일이 없습니다.")); return; }
  let n = 0;
  for (const td of targets){
    const id = await calCreate(td.text, td.due, td.time, td.duration);
    if (id){ td.gcalId = id; n++; } else break;
  }
  save(); renderAll(); syncCalendar();
  toast(tx("{n}개를 캘린더로 보냈습니다.",{n:n}));
});
async function logSessionToCalendar(name, minutes, date, startTime){
  if (mode()==="off") return;
  const title = (name||tx("공부"))+" "+fmtHM(minutes);
  const startIso = localISO(date, startTime);
  const endIso = localISO(date, startTime, minutes);
  if (mode()==="script"){
    await scriptCall({ action:"addTimed", title,
      start:startIso, end:endIso, description:"공부 기록" });
  } else {
    if (!accessToken) return;
    await oauthFetch(API, { method:"POST", body: JSON.stringify({
      summary:title, description:"공부 기록",
      start:{ dateTime:startIso }, end:{ dateTime:endIso } })});
  }
  syncCalendar();
}
document.getElementById("calConnect").addEventListener("click", async ()=>{
  /* 설정 안의 버튼 — 입력한 URL·토큰을 먼저 저장(시트를 닫는 것과 같은 순서)한 뒤 확인한다 */
  if (document.getElementById("sheet").classList.contains("on")) await closeSheet();
  const m = mode();
  if (m==="off"){ openSheet(); toast(tx("연동 방식을 먼저 선택해 주세요.")); return; }
  if (m==="script"){
    if (!S.settings.scriptUrl){ openSheet(); toast(tx("웹 앱 URL을 입력해 주세요.")); return; }
    setCalStatus(tx("확인 중…"),"");
    await syncCalendar();
  } else {
    if (!S.settings.clientId){ openSheet(); toast(tx("클라이언트 ID를 입력해 주세요.")); return; }
    setCalStatus(tx("확인 중…"),"");
    await requestToken(false);
  }
});
document.getElementById("calRefresh").addEventListener("click", syncCalendar);
document.getElementById("logSessions").addEventListener("change", e=>{
  S.settings.logSessions = e.target.checked; save();
});

/* ══ .ics 내보내기 ══════════════════════════════════════ */
document.getElementById("btnIcs").addEventListener("click", ()=>{
  const stamp = new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
  const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//daily-dashboard//KO","CALSCALE:GREGORIAN"];
  const clean = s => String(s).replace(/([,;\\])/g,"\\$1");
  const stampLocal = (date, time, addMin) => {
    const d = new Date(date+"T"+(time||"00:00")+":00");
    if (addMin) d.setMinutes(d.getMinutes()+addMin);
    return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+
           pad(d.getHours())+pad(d.getMinutes())+"00";
  };
  const pushAllDay = (u,title,date)=>{
    lines.push("BEGIN:VEVENT","UID:"+u+"@dashboard","DTSTAMP:"+stamp,
      "DTSTART;VALUE=DATE:"+date.replace(/-/g,""),
      "DTEND;VALUE=DATE:"+addDays(date,1).replace(/-/g,""),
      "SUMMARY:"+clean(title),"END:VEVENT");
  };
  const pushTimed = (u,title,date,time,dur)=>{
    lines.push("BEGIN:VEVENT","UID:"+u+"@dashboard","DTSTAMP:"+stamp,
      "DTSTART:"+stampLocal(date,time),
      "DTEND:"+stampLocal(date,time,dur||S.settings.duration||60),
      "SUMMARY:"+clean(title),"END:VEVENT");
  };
  /* 이미 캘린더에 있는 항목은 다시 내보내지 않는다 */
  S.todos.filter(td=>!td.done && td.due && !td.gcalId).forEach(td=>{
    if (td.time) pushTimed(td.id, td.text, td.due, td.time, td.duration);
    else pushAllDay(td.id, td.text, td.due);
  });
  S.deadlines.forEach(dd=>pushAllDay(dd.id, dd.title, dd.date));
  lines.push("END:VCALENDAR");
  if (lines.length<=5){ toast(tx("내보낼 일정이 없습니다.")); return; }
  download(new Blob([lines.join("\r\n")],{type:"text/calendar"}), "dashboard.ics");
  toast(tx("구글 캘린더에서 '가져오기'로 불러오세요."));
});
function download(blob, name){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1200);
}

/* ══ 설정 ═══════════════════════════════════════════════ */
/* 앱 버전(assets/js/version.js의 APP_VERSION)과 이 앱이 요구하는 브리지 버전을 설정 맨 아래에 보여 준다 */
function renderVersionInfo(){
  const el = document.getElementById("appVersionInfo");
  if (!el) return;
  const v = (typeof APP_VERSION === "string" && APP_VERSION) ? APP_VERSION : "?";
  el.textContent = tx("앱 {app} · Apps Script 브리지 v{bridge} 이상 필요", {app:v, bridge:BRIDGE_VERSION_REQUIRED});
}
function syncModeBoxes(){
  const m = document.getElementById("cfgMode").value;
  document.getElementById("boxScript").style.display = m==="script" ? "" : "none";
  document.getElementById("boxOauth").style.display  = m==="oauth"  ? "" : "none";
}
function openSheet(){
  document.getElementById("cfgMode").value = mode();
  document.getElementById("cfgTheme").value = S.settings.theme || "system";
  document.getElementById("cfgLang").value = LANG;
  document.getElementById("cfgScriptUrl").value = S.settings.scriptUrl||"";
  document.getElementById("cfgScriptToken").value = S.settings.scriptToken||"";
  document.getElementById("cfgClientId").value = S.settings.clientId||"";
  /* 설정이 생기기 전부터 쓰던 사람(값 없음 + 브리지 있음)은 켜진 것으로 보여 준다 */
  document.getElementById("cfgVault").checked = S.settings.vaultEnabled === undefined
    ? !!(S.settings.scriptUrl||"").trim() : !!S.settings.vaultEnabled;
  document.getElementById("cfgVaultDefSec").value = S.settings.vaultDefaultSection || DEFAULTS.vaultDefaultSection;
  document.getElementById("cfgVaultSubSec").value = S.settings.vaultSubjectSection || DEFAULTS.vaultSubjectSection;
  document.getElementById("cfgSubjSubs").value = S.settings.subjSubs || "";
  syncVaultBox();
  document.getElementById("cfgDuration").value = S.settings.duration;
  document.getElementById("cfgSleepGoal").value = S.settings.sleepGoal;
  document.getElementById("cfgWeeklyCap").value = S.settings.weeklyCap;
  ["pomoWork","pomoBreak","pomoLong","pomoEvery"].forEach(k=>{
    document.getElementById("cfg"+k[0].toUpperCase()+k.slice(1)).value = pomoMin(k);
  });
  syncModeBoxes(); renderDeadlines(); renderCardCfg(); renderVersionInfo();
  document.getElementById("sheet").classList.add("on");
}
document.getElementById("cfgMode").addEventListener("change", syncModeBoxes);
function syncVaultBox(){ document.getElementById("vaultCfgBox").style.display = document.getElementById("cfgVault").checked ? "" : "none"; }
document.getElementById("cfgVault").addEventListener("change", syncVaultBox);
document.getElementById("btnSettings").addEventListener("click", openSheet);
document.getElementById("gcalOffOpen").addEventListener("click", ()=>{
  openSheet();
  const el = document.getElementById("cfgMode");
  el.scrollIntoView({block:"center"}); el.focus();
});
document.getElementById("sheetX").addEventListener("click", ()=>document.getElementById("sheetClose").click());
document.getElementById("sheetClose").addEventListener("click", closeSheet);
async function closeSheet(){
  S.settings.calMode = document.getElementById("cfgMode").value;
  S.settings.theme = document.getElementById("cfgTheme").value || "system";
  S.settings.lang = document.getElementById("cfgLang").value;
  applyTheme();
  S.settings.scriptUrl = document.getElementById("cfgScriptUrl").value.trim();
  S.settings.scriptToken = document.getElementById("cfgScriptToken").value.trim();
  S.settings.clientId = document.getElementById("cfgClientId").value.trim();
  S.settings.vaultEnabled = document.getElementById("cfgVault").checked;
  S.settings.vaultDefaultSection = document.getElementById("cfgVaultDefSec").value.trim() || DEFAULTS.vaultDefaultSection;
  S.settings.vaultSubjectSection = document.getElementById("cfgVaultSubSec").value.trim() || DEFAULTS.vaultSubjectSection;
  S.settings.subjSubs = document.getElementById("cfgSubjSubs").value.trim();
  S.settings.duration = Math.max(5, parseInt(document.getElementById("cfgDuration").value,10)||60);
  S.settings.sleepGoal = Math.max(4, parseFloat(document.getElementById("cfgSleepGoal").value)||7);
  S.settings.weeklyCap = Math.max(5, parseFloat(document.getElementById("cfgWeeklyCap").value)||25);
  [["pomoWork",5,120],["pomoBreak",1,60],["pomoLong",1,60],["pomoEvery",2,8]].forEach(([k,lo,hi])=>{
    const v = parseInt(document.getElementById("cfg"+k[0].toUpperCase()+k.slice(1)).value,10);
    S.settings[k] = v ? Math.min(hi, Math.max(lo, v)) : DEFAULTS[k];
  });
  tokenClient = null; accessToken = null;
  document.getElementById("sheet").classList.remove("on");
  renderModeLabel(); setCalStatus(tx("연결 안 됨"),"");
  /* 동기화 URL을 새로 넣은 경우, 로컬을 저장(=savedAt 갱신)하기 전에
     먼저 원격 데이터부터 확인한다 — 순서를 바꾸면 방금 연 빈 기기의
     savedAt이 "지금"이 되어 버려서 원격의 실제 데이터보다 최신처럼
     보이는 사고가 생긴다. */
  if (mode()==="script" && S.settings.scriptUrl) await initialSync({render:true});
  save();
  renderAll();
  if (mode()==="script" && S.settings.scriptUrl){ syncCalendar(); fetchVaultTasks({silent:true}); fetchGoals({silent:true}); }
}
document.getElementById("btnSyncNow").addEventListener("click", ()=>initialSync({render:true}));
document.getElementById("sheet").addEventListener("click", e=>{
  if (e.target.id==="sheet") document.getElementById("sheetClose").click();
});
document.addEventListener("keydown", e=>{
  if (e.key!=="Escape") return;
  if (document.getElementById("confirmSheet").classList.contains("on")){
    document.getElementById("confirmCancel").click(); return;
  }
  if (document.getElementById("sheet").classList.contains("on"))
    document.getElementById("sheetClose").click();
});
function renderDeadlines(){
  const el = document.getElementById("ddList");
  el.innerHTML = S.deadlines.length
    ? S.deadlines.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(dd=>
        '<li data-id="'+dd.id+'"><div class="t-body"><div class="t-text">'+esc(dd.title)+
        '</div><div class="t-meta"><span class="due">'+dd.date+'</span></div></div>'+
        '<button class="icon-btn" data-act="deldd" title="'+tx("삭제")+'" aria-label="'+tx("{text} 삭제",{text:esc(dd.title)})+'">×</button></li>').join("")
    : "<li class=\"empty\">"+tx("등록된 일정이 없습니다.")+"</li>";
}
document.getElementById("ddAdd").addEventListener("click", ()=>{
  const title = document.getElementById("ddTitle").value.trim();
  const date = document.getElementById("ddDate").value;
  if(!title || !date){ toast(tx("이름과 날짜를 모두 입력하세요.")); return; }
  S.deadlines.push({ id:uid(), title, date });
  document.getElementById("ddTitle").value="";
  save(); renderDeadlines(); renderHeader(); renderCalendar(); renderUpcoming();
});
document.getElementById("ddList").addEventListener("click", e=>{
  if(!e.target.closest('[data-act="deldd"]')) return;
  const id = e.target.closest("li").dataset.id;
  S.deadlines = S.deadlines.filter(x=>x.id!==id);
  save(); renderDeadlines(); renderHeader(); renderCalendar(); renderUpcoming();
});

/* 설정(S.settings.lang)이 가리키는 언어로 바꾼다. 상태를 불러오거나 동기화한 뒤, 설정을 닫을 때 부른다.
   화면 다시 그리기는 부르는 쪽의 renderAll()이 맡는다. */
function applyLang(){
  const hadData = !isEmptyState();
  if (!setLang(i18nResolve(hadData))) return;
  /* 자바스크립트가 한 번 써 넣고 마는 칸은 renderAll이 다시 쓰지 않으므로 여기서 다시 쓴다 */
  goalsFoldApply();
}

/* ══ 테마 · 데이터 ══════════════════════════════════════ */
function applyTheme(){
  applyLang();
  const theme = S.settings.theme || "system";
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("btnTheme");
  if (btn){
    /* 버튼은 지금 상태를 보여 주고, 누르면 시스템 → 밝게 → 어둡게 순서로 바뀐다 */
    const name = { system:tx("시스템"), light:tx("밝게"), dark:tx("어둡게") };
    const next = { system:"light", light:"dark", dark:"system" }[theme] || "light";
    btn.textContent = tx("테마: {v}",{v:(name[theme] || tx("시스템"))});
    btn.title = tx("누르면 '{v}'로 바뀝니다",{v:name[next]});
    btn.setAttribute("aria-label", tx("테마 {v}, 누르면 {v2}로 바꿈",{v:(name[theme] || tx("시스템")),v2:name[next]}));
  }
}
document.getElementById("btnTheme").addEventListener("click", ()=>{
  const current = S.settings.theme || "system";
  S.settings.theme = current === "system" ? "light" : (current === "light" ? "dark" : "system");
  applyTheme(); save();
});
/* ══ 백업 파일 내보내기·불러오기 (2026-12-18 고침, 같은 날 Codex 재검토로 다시 설계) ══════════════════
   - 내보내기: 기본으로 연동 정보(웹 앱 URL·토큰·OAuth 클라이언트 ID)를 뺀다. 설정의 체크를 켰을 때만 넣는다.
   - 불러오기는 두 단계다. ① 파일 → 형식 검사 → '미리보기'(메모리에만 둔다. 이 기기의 저장 키·원격·다른 탭·예전 버전
     탭 어디에도 안 보인다) ② '확정'하면 그때 지금 상태를 dd-restore-backup에 두고, 바꾸고, 이 기기에 저장이 성공한
     뒤에 동기화 서버와 다시 비교해 올린다(기준본 이후 다른 기기가 더한 기록은 병합으로 남는다).
     예전 설계(바꾼 뒤 '이대로 쓰기'까지 원격만 막음)는 확정 전 데이터가 운영 저장 키에 들어가, 진행 중이던 동기화·
     다른 탭·예전 버전 탭이 그대로 올려 버릴 수 있었다.
   - 이 기기의 연동 설정(URL·토큰·클라이언트 ID·캘린더 방식·볼트 연동)은 그대로 두고, 파일 속 연동 정보는 쓰지 않는다.
   - 되돌리기는 '불러오기가 바꾼 것만' 거꾸로 되돌린다(불러온 뒤 상태 → 지금 → 불러오기 전 상태의 세 쪽 병합).
     그래서 불러온 뒤 이 탭이나 다른 탭에서 더한 기록은 남는다. */
const LINK_KEYS = ["scriptUrl", "scriptToken", "clientId"];                 /* 파일에 넣지 않는 비밀 */
const DEVICE_KEYS = LINK_KEYS.concat(["calMode", "vaultEnabled"]);          /* 불러와도 이 기기 값을 지키는 설정 */
const RESTORE_BACKUP = "dd-restore-backup";
const BK_ARRAYS = ["todos","sessions","plans","subjects","habits","deadlines","reviews","routine","applications","dismissedPlans"];
const BK_OBJECTS = ["settings","sleep","journal","wrap","dayPlan","workout"];
try{ localStorage.removeItem("dd-restore-hold"); }catch(e){}   /* 예전 설계의 보류 표시가 남아 있으면 지운다 */
function exportState(withLinks){
  const o = JSON.parse(JSON.stringify(S));
  o.settings = Object.assign({}, o.settings||{});
  if (!withLinks) LINK_KEYS.forEach(k=>{ delete o.settings[k]; });
  o._export = { app:"daily-dashboard", at:new Date().toISOString(), links:!!withLinks };
  return o;
}
document.getElementById("btnExport").addEventListener("click", async ()=>{
  const withLinks = document.getElementById("exportLinks").checked;
  if (withLinks && !(await confirmDialog(tx("웹 앱 URL과 토큰을 파일에 넣습니다. 이 파일을 가진 사람은 내 캘린더·드라이브 연동에 접근할 수 있습니다. 계속할까요?")))) return;
  download(new Blob([JSON.stringify(exportState(withLinks),null,2)],{type:"application/json"}), "dashboard-"+today()+".json");
});
/* 형식 검사 — 문제가 있으면 이유 문자열, 괜찮으면 null */
function backupProblem(d){
  if (!d || typeof d !== "object" || Array.isArray(d)) return tx("JSON 객체가 아닙니다");
  if (!Array.isArray(d.todos)) return tx("할 일 목록(todos)이 없습니다");
  for (const k of BK_ARRAYS){
    if (d[k] === undefined) continue;
    if (!Array.isArray(d[k])) return tx("'{k}' 칸의 형식이 맞지 않습니다",{k:k});
    if (k !== "dismissedPlans" && d[k].some(x=>!x || typeof x !== "object" || Array.isArray(x))) return tx("'{k}' 칸의 형식이 맞지 않습니다",{k:k});
  }
  for (const k of BK_OBJECTS){
    if (d[k] === undefined) continue;
    if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) return tx("'{k}' 칸의 형식이 맞지 않습니다",{k:k});
  }
  if (d.savedAt !== undefined && typeof d.savedAt !== "number") return tx("'{k}' 칸의 형식이 맞지 않습니다",{k:"savedAt"});
  return null;
}
function backupCounts(st){
  const n = v=>Array.isArray(v) ? v.length : (v && typeof v === "object" ? Object.keys(v).length : 0);
  return [
    [tx("할 일"), n(st.todos)], [tx("공부 기록"), n(st.sessions)], [tx("공부 계획"), n(st.plans)],
    [tx("습관"), n(st.habits)], [tx("수면 기록"), n(st.sleep)], [tx("회고"), n(st.journal)],
    [tx("운동 기록"), n((st.workout||{}).log)], [tx("날짜별 계획"), n(st.dayPlan)]
  ];
}
/* 전체를 바꾼다(남는 칸 없이) — 이 기기의 연동 설정은 지킨다 */
function replaceState(next, keepFrom){
  const keep = {}; DEVICE_KEYS.forEach(k=>{ if (keepFrom[k] !== undefined) keep[k] = keepFrom[k]; });
  const onb = keepFrom.onboardDone;
  Object.keys(S).forEach(k=>{ delete S[k]; });
  Object.assign(S, { version:5, savedAt:0, deadlines:[], todos:[], subjects:[], sessions:[], plans:[], habits:[],
    sleep:{}, journal:{}, wrap:{}, reviews:[], routine:[], applications:[], dayPlan:{}, workout:{}, dismissedPlans:[] }, next);
  const st = Object.assign({}, S.settings||{});
  DEVICE_KEYS.forEach(k=>{ delete st[k]; });
  S.settings = Object.assign({}, DEFAULTS, st, keep);
  if (onb !== undefined) S.settings.onboardDone = onb;
  delete S._lw; delete S._export;
}
function restoreBackupLoad(){ try{ return JSON.parse(localStorage.getItem(RESTORE_BACKUP) || "null"); }catch(e){ return null; } }
function renderRestoreUndo(){
  const row = document.getElementById("restoreUndoRow"); if (!row) return;
  const bk = restoreBackupLoad();
  row.hidden = !(bk && bk.before && bk.after);
}
function afterReplace(){
  applyTheme(); renderModeLabel();
  document.getElementById("journal").dataset.d = "";
  renderAll(); renderRestoreUndo();
}
/* 이 기기에 바로 쓰고 결과를 돌려준다 — 실패하면 호출한 쪽이 되돌린다 */
function commitLocalNow(){
  S.savedAt = Date.now();
  noteEmptyIntent();
  return persistNow() === true && !lwFailed;
}
async function restoreUndo(){
  const bk = restoreBackupLoad();
  if (!bk || !bk.before || !bk.after){ toast(tx("되돌릴 백업이 없습니다.")); return; }
  const at = String(bk.at||"").slice(0,16).replace("T"," ");
  if (!(await confirmDialog(tx("불러오기 전 상태({at})로 되돌릴까요? 불러온 뒤에 더하거나 고친 기록은 남깁니다.",{at:at})))) return;
  lwFlushNow();
  const prev = JSON.parse(JSON.stringify(S));
  const keep = Object.assign({}, S.settings);
  /* 불러온 직후(after) → 지금(S) → 불러오기 전(before): 불러오기가 바꾼 것만 되돌리고, 그 뒤의 편집은 지금 쪽을 따른다 */
  const merged = syncMerge(lwStrip(bk.after), Object.assign({}, S), lwStrip(bk.before), true);
  replaceState(merged, keep);
  if (!commitLocalNow()){
    replaceState(prev, prev.settings); afterReplace();
    toast(tx("이 기기에 저장하지 못해 되돌리지 않았습니다."));
    return;
  }
  try{ localStorage.removeItem(RESTORE_BACKUP); }catch(e){}
  afterReplace();
  const r = await pushRemoteState();
  toast(r === "fail" ? tx("되돌렸습니다. 동기화 서버에는 아직 올리지 못했습니다.") : tx("불러오기 전 상태로 되돌렸습니다."));
}
document.addEventListener("click", e=>{
  const t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest("#btnRestoreUndo")) restoreUndo();
});
document.getElementById("btnImport").addEventListener("click", ()=>document.getElementById("fileImport").click());
let restoreBusy = false;
document.getElementById("fileImport").addEventListener("change", e=>{
  const f = e.target.files[0]; if(!f) return;
  const fr = new FileReader();
  fr.onload = async ()=>{
    if (restoreBusy){ toast(tx("이전 불러오기를 처리 중입니다.")); return; }
    let data;
    try{ data = JSON.parse(fr.result); }catch(err){ data = undefined; }
    const bad = data === undefined ? tx("JSON 파일이 아닙니다") : backupProblem(data);
    if (bad){ toast(tx("불러오기 실패: {why}. 대시보드에서 내보낸 JSON 파일인지 확인해 주세요.",{why:bad})); return; }
    lwStrip(data);
    const hadLinks = !!(data.settings && LINK_KEYS.some(k=>data.settings[k]));
    delete data._export;
    /* ① 미리보기 — 파일 내용은 이 함수 안(메모리)에만 있다 */
    const cur = backupCounts(S), nxt = backupCounts(data);
    lwFlushNow();
    const seen = lwStrip(JSON.parse(JSON.stringify(S)));   /* 미리보기에 보여 준 '지금' */
    const lines = cur.map((c,i)=>"· "+c[0]+"  "+c[1]+" → "+nxt[i][1]);
    const when = data.savedAt ? new Date(data.savedAt) : null;
    const msg = tx("이 기기의 기록을 파일 내용으로 바꿉니다.")+"\n"+
      (when ? tx("파일 저장 시각: {d}",{d:ymd(when)+" "+hm(when)})+"\n" : "")+
      tx("지금 → 파일")+"\n"+lines.join("\n")+"\n\n"+
      (hadLinks ? tx("파일에 연동 정보가 있지만 적용하지 않고, 이 기기의 연동 설정을 그대로 둡니다.")+"\n" : "")+
      tx("확정하기 전에는 이 기기와 동기화 서버에 아무것도 쓰지 않습니다. 확정하면 지금 상태를 되돌리기용으로 보관하고, 동기화 서버와 다시 비교해 다른 기기의 새 기록은 남깁니다.");
    restoreBusy = true;
    try{
      if (!(await confirmDialog(msg))) return;
      /* ② 확정 */
      lwFlushNow();
      const prev = JSON.parse(JSON.stringify(S));
      const oldBackup = (()=>{ try{ return localStorage.getItem(RESTORE_BACKUP); }catch(err){ return null; } })();
      replaceState(data, prev.settings);
      /* 미리보기를 연 뒤 다른 탭·동기화로 바뀐 것이 있으면(Codex 3차) 미리보기 때 상태를 기준으로 합친다:
         파일이 바꾼 것은 파일대로, 그 사이 새로 생긴 변경은 남긴다(겹치면 새 변경 쪽) */
      const moved = !syncSame(lwStrip(JSON.parse(JSON.stringify(prev))), seen);
      if (moved) replaceState(syncMerge(seen, lwStrip(JSON.parse(JSON.stringify(prev))), JSON.parse(JSON.stringify(S)), true), prev.settings);
      const after = JSON.parse(JSON.stringify(S));
      try{
        localStorage.setItem(RESTORE_BACKUP, JSON.stringify({ at:new Date().toISOString(), before:prev, after:after }));
      }catch(err){
        replaceState(prev, prev.settings);
        toast(tx("되돌리기용 백업을 저장할 공간이 없어 불러오지 않았습니다."));
        return;
      }
      let drawn = true;
      try{ afterReplace(); }catch(err){ console.warn("불러오기 적용 실패", err); drawn = false; }
      if (!drawn || !commitLocalNow()){
        replaceState(prev, prev.settings);
        try{ if (oldBackup) localStorage.setItem(RESTORE_BACKUP, oldBackup); else localStorage.removeItem(RESTORE_BACKUP); }catch(err){}
        lwDirty = true; lwFlushNow();
        afterReplace();
        toast(drawn ? tx("이 기기에 저장하지 못해 불러오지 않았습니다.") : tx("불러온 데이터를 화면에 그리지 못해 원래대로 두었습니다."));
        return;
      }
      /* 이 기기에 저장된 뒤에만 원격과 비교해 올린다 */
      const r = await pushRemoteState();
      toast((r === "fail" ? tx("데이터를 불러왔습니다. 동기화 서버에는 아직 올리지 못했습니다(다음 동기화 때 다시).")
        : tx("데이터를 불러왔습니다. 설정의 데이터 항목에서 되돌릴 수 있습니다."))
        + (moved ? " " + tx("미리보기 뒤에 다른 탭에서 바뀐 내용도 남겼습니다.") : ""));
    } finally { restoreBusy = false; }
  };
  fr.readAsText(f); e.target.value = "";
});

/* ══ 모바일 하단 탭 ══════════════════════════════════════ */
const MOBILE = window.matchMedia("(max-width:820px)");
const tabScrollPositions = {};
function showTab(t, restoreScroll=true){
  const previous = document.body.dataset.mtab;
  if (previous && MOBILE.matches) tabScrollPositions[previous] = window.scrollY;
  document.body.dataset.mtab = t;
  document.querySelectorAll("#mnav button").forEach(b=>{ const on = b.dataset.go===t; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  try{ localStorage.setItem("dd-mtab", t); }catch(e){}
  try{ updateTabEmpty(); }catch(e){}
  if (MOBILE.matches && restoreScroll){
    requestAnimationFrame(()=>window.scrollTo({top:tabScrollPositions[t]||0, behavior:"auto"}));
  }
}
/* 다른 탭에 있는 카드로 이동해야 할 때 먼저 그 탭을 연다 */
function revealCard(el){
  const sec = el && el.closest("section[data-tab]");
  if (sec && MOBILE.matches && document.body.dataset.mtab !== sec.dataset.tab) showTab(sec.dataset.tab);
}

/* ══ 데스크톱 2단 ══════════════════════════════════════
   1101px 이상에서 카드를 두 세로 줄(.dcol)로 옮긴다. 줄마다 높이가 따로라 CSS 그리드로는 빈칸이 생긴다.
   좁아지면 원래 DOM 순서로 되돌린다 — 모바일 탭 CSS가 .grid>section을 기대한다 */
const DESK_SPLIT = window.matchMedia("(min-width:1101px)");
const GRID = document.querySelector(".grid");
const GRID_CARDS = [...GRID.children];
const SPLIT_MAIN = ["cardDay","cardTodo","cardTime","cardHabit","cardClosing","cardJournal","cardGoals"];
const SPLIT_SIDE = ["cardCalendar","cardSleep","cardWeek","cardInsight","cardGcal"];
function applyDeskLayout(){
  const cols = GRID.querySelector(".dcols");
  if (DESK_SPLIT.matches && !cols){
    const wrap = document.createElement("div"); wrap.className = "dcols";
    const main = document.createElement("div"); main.className = "dcol dcol-main";
    const side = document.createElement("div"); side.className = "dcol dcol-side";
    SPLIT_MAIN.forEach(id=>{ const el = document.getElementById(id); if (el) main.appendChild(el); });
    SPLIT_SIDE.forEach(id=>{ const el = document.getElementById(id); if (el) side.appendChild(el); });
    GRID_CARDS.forEach(el=>{ if (el.parentNode === GRID) main.appendChild(el); });   /* 목록에 없는 새 카드는 왼쪽 끝 */
    wrap.append(main, side); GRID.appendChild(wrap);
  } else if (!DESK_SPLIT.matches && cols){
    GRID_CARDS.forEach(el=>GRID.appendChild(el));
    cols.remove();
  }
}
DESK_SPLIT.addEventListener("change", ()=>{ applyDeskLayout(); applyCardLayout(); renderGoals(); });   /* 그래프 폭이 카드 폭을 따른다 */
applyDeskLayout();

/* ══ 카드 구성 (보이기·숨기기·순서) ══════════════════════
   설정 '화면 > 카드 구성'에서 카드를 켜고 끄고, 같은 탭 안에서 위·아래로 옮긴다.
   저장: S.settings.cardLayout = { order:[카드 id…], hidden:[카드 id…] } — 설정과 함께 기기 간 동기화된다.
   order가 없으면(한 번도 옮기지 않음) 예전과 똑같이 CSS의 #cardX{order:n} 순서를 쓴다.
   order가 있으면 모든 폭에서 그 순서: 1100px 이하는 DOM 순서 + el.style.order(CSSOM이라 CSP 안전),
   1101px 이상 두 줄(.dcol)은 줄마다 그 순서로 다시 쌓는다(카드가 줄을 바꾸지는 않는다).
   숨김은 .card-off(display:none) — 연동 여부로 코드가 켜고 끄는 hidden 속성과 따로 논다.
   821~1100px에서 짝을 짓는 반폭 카드(수면·하루 닫기)가 짝 없이 남으면 .card-full로 전체폭(빈 칸 방지). */
const CARD_TABS = [["today","오늘"],["study","공부"],["plan","일정"],["look","돌아보기"]];
const CARD_NAMES = { cardDay:"오늘 계획", cardTodo:"할 일", cardSleep:"수면", cardHabit:"습관 기록", cardTime:"시간 추적",
  cardCalendar:"달력", cardGcal:"다가오는 일정·마감", cardInsight:"주간 분석", cardClosing:"하루 닫기", cardJournal:"기록",
  cardWeek:"주간 리뷰", cardGoals:"목표" };
/* 기본 순서 = 지금 폰에서 보이는 순서(CSS order: 주간 분석 0, 오늘 계획 1, 할 일 2, 수면 3, …) */
const CARD_DEFAULT = ["cardInsight","cardDay","cardTodo","cardSleep","cardTime","cardHabit","cardClosing","cardJournal",
  "cardWeek","cardGoals","cardCalendar","cardGcal"].filter(id=>document.getElementById(id));
GRID_CARDS.forEach(el=>{ if (el.id && CARD_DEFAULT.indexOf(el.id) < 0) CARD_DEFAULT.push(el.id); });   /* 목록에 없는 새 카드는 끝 */
/* 821~1100px의 기본 시각 순서(CSS order) — 짝 계산용 */
const CARD_MID_DEFAULT = ["cardInsight","cardDay","cardTodo","cardTime","cardHabit","cardSleep","cardClosing","cardJournal",
  "cardWeek","cardGoals","cardCalendar","cardGcal"];
const CARD_HALF = ["cardSleep","cardClosing"];
/* 저장값을 읽어 고친다 — 모르는 id·중복은 버리고, 저장 뒤에 생긴 카드는 기본 순서의 앞 카드 뒤에 끼운다 */
function cardLayout(){
  const L = (S && S.settings && S.settings.cardLayout) || {};
  const known = id=>CARD_DEFAULT.indexOf(id) >= 0;
  let order = null;
  if (Array.isArray(L.order)){
    order = [];
    L.order.forEach(id=>{ if (known(id) && order.indexOf(id) < 0) order.push(id); });
    CARD_DEFAULT.forEach((id, i)=>{
      if (order.indexOf(id) >= 0) return;
      let at = 0;
      for (let j = i - 1; j >= 0; j--){ const p = order.indexOf(CARD_DEFAULT[j]); if (p >= 0){ at = p + 1; break; } }
      order.splice(at, 0, id);
    });
  }
  const hidden = Array.isArray(L.hidden) ? L.hidden.filter((id, i, a)=>known(id) && a.indexOf(id) === i) : [];
  return { custom: !!order, order: order || CARD_DEFAULT.slice(), hidden };
}
/* 스크립트가 다 읽히기 전(밤 알림 등)에 불려도 깨지지 않게 */
function cardOff(id){ try{ return cardLayout().hidden.indexOf(id) >= 0; }catch(e){ return false; } }
function cardTab(id){ const el = document.getElementById(id); return el ? el.dataset.tab : ""; }
function setCardLayout(order, hidden){
  S.settings.cardLayout = { order: order.slice(), hidden: hidden.slice() };
  save(); applyCardLayout(); renderCardCfg();
  try{ updateDashboardSummary(); renderNight(); }catch(e){}
}
function applyCardLayout(){
  const L = cardLayout(), rank = {};
  L.order.forEach((id, i)=>{ rank[id] = i; });
  CARD_DEFAULT.forEach(id=>{
    const el = document.getElementById(id); if (!el) return;
    el.classList.toggle("card-off", L.hidden.indexOf(id) >= 0);
    el.style.order = L.custom ? String(rank[id] + 1) : "";
  });
  const cols = GRID.querySelector(".dcols");
  if (cols){
    cols.querySelectorAll(".dcol").forEach(col=>{
      const kids = [...col.children];
      const ordered = L.custom ? kids.slice().sort((a, b)=>(rank[a.id] ?? 99) - (rank[b.id] ?? 99))
        : kids.slice().sort((a, b)=>{ const ls = SPLIT_MAIN.concat(SPLIT_SIDE); return ls.indexOf(a.id) - ls.indexOf(b.id); });
      ordered.forEach(el=>col.appendChild(el));
    });
  } else {
    /* 낭독기가 읽는 순서(DOM)도 보이는 순서와 맞춘다 */
    (L.custom ? L.order.map(id=>document.getElementById(id)).filter(Boolean) : GRID_CARDS).forEach(el=>GRID.appendChild(el));
  }
  /* 반폭 짝: 보이는 순서에서 반폭 카드 둘이 붙어 있으면 그대로, 혼자면 전체폭 */
  const seq = (L.custom ? L.order : CARD_MID_DEFAULT).filter(id=>{
    const el = document.getElementById(id); return el && !el.hidden && L.hidden.indexOf(id) < 0;
  });
  CARD_DEFAULT.forEach(id=>{ const el = document.getElementById(id); if (el) el.classList.remove("card-full"); });
  for (let i = 0; i < seq.length; i++){
    if (CARD_HALF.indexOf(seq[i]) < 0) continue;
    if (CARD_HALF.indexOf(seq[i+1]) >= 0){ i++; continue; }
    document.getElementById(seq[i]).classList.add("card-full");
  }
  /* 머리말 요약 칸 — 숨긴 카드로 가는 칸은 감춘다 */
  document.querySelectorAll(".today-summary .summary-item[data-card]").forEach(b=>{ b.hidden = L.hidden.indexOf(b.dataset.card) >= 0; });
  updateTabEmpty();
}
/* 폰에서 지금 탭의 카드를 모두 숨겼으면 빈 화면 대신 안내를 보인다 */
function updateTabEmpty(){
  const box = document.getElementById("tabEmpty"); if (!box) return;
  const t = document.body.dataset.mtab || "today", L = cardLayout();
  const ids = CARD_DEFAULT.filter(id=>cardTab(id) === t);
  box.hidden = !ids.length || !ids.every(id=>L.hidden.indexOf(id) >= 0);
}
function renderCardCfg(){
  const box = document.getElementById("cardCfg"); if (!box) return;
  const L = cardLayout();
  const focus = document.activeElement && box.contains(document.activeElement)
    ? { id: document.activeElement.dataset.ccId, act: document.activeElement.dataset.ccAct } : null;
  box.innerHTML = CARD_TABS.map(([t, tname])=>{
    const ids = L.order.filter(id=>cardTab(id) === t);
    if (!ids.length) return "";
    return '<div class="cc-tab" id="ccTab-'+t+'">'+esc(tx(tname))+'</div><ul class="cc-list" aria-labelledby="ccTab-'+t+'">'+ids.map((id, i)=>{
      const off = L.hidden.indexOf(id) >= 0, name = tx(CARD_NAMES[id] || id), el = document.getElementById(id);
      const cond = el && el.hidden && !off ? '<span class="cc-note">'+esc(tx("연동하면 보임"))+'</span>' : "";
      return '<li class="cc-row'+(off ? " off" : "")+'">'+
        '<label class="cc-name"><input type="checkbox" data-cc-id="'+id+'" data-cc-act="show"'+(off ? "" : " checked")+'>'+
        '<span>'+esc(name)+'</span></label>'+cond+
        '<button type="button" class="cc-mv" data-cc-id="'+id+'" data-cc-act="up"'+(i === 0 ? " disabled" : "")+
          ' aria-label="'+esc(tx("{name} 위로",{name:name}))+'">↑</button>'+
        '<button type="button" class="cc-mv" data-cc-id="'+id+'" data-cc-act="down"'+(i === ids.length - 1 ? " disabled" : "")+
          ' aria-label="'+esc(tx("{name} 아래로",{name:name}))+'">↓</button>'+
      '</li>';
    }).join("")+'</ul>';
  }).join("");
  document.getElementById("cardCfgReset").disabled = !L.custom && !L.hidden.length;
  if (focus && focus.id){
    let el = box.querySelector('[data-cc-id="'+focus.id+'"][data-cc-act="'+focus.act+'"]');
    if (el && el.disabled) el = box.querySelector('[data-cc-id="'+focus.id+'"][data-cc-act="'+(focus.act === "up" ? "down" : "up")+'"]');
    if (el && !el.disabled) el.focus();
  }
}
document.getElementById("cardCfg").addEventListener("change", e=>{
  const cb = e.target.closest('input[data-cc-act="show"]'); if (!cb) return;
  const L = cardLayout(), id = cb.dataset.ccId;
  const hidden = L.hidden.filter(x=>x !== id);
  if (!cb.checked) hidden.push(id);
  /* 순서를 옮긴 적이 없으면 order는 비워 둔다 — 예전 순서(CSS) 그대로 */
  S.settings.cardLayout = L.custom ? { order:L.order, hidden } : { hidden };
  save(); applyCardLayout(); renderCardCfg();
  try{ updateDashboardSummary(); renderNight(); }catch(err){}
});
document.getElementById("cardCfg").addEventListener("click", e=>{
  const b = e.target.closest('button[data-cc-act]'); if (!b || b.disabled) return;
  const L = cardLayout(), id = b.dataset.ccId, order = L.order.slice(), t = cardTab(id);
  const same = order.filter(x=>cardTab(x) === t), k = same.indexOf(id);
  const other = same[b.dataset.ccAct === "up" ? k - 1 : k + 1]; if (!other) return;
  const i = order.indexOf(id), j = order.indexOf(other);
  order[i] = other; order[j] = id;
  setCardLayout(order, L.hidden);
});
document.getElementById("cardCfgReset").addEventListener("click", ()=>{
  delete S.settings.cardLayout;
  save(); applyCardLayout(); renderCardCfg();
  try{ updateDashboardSummary(); renderNight(); }catch(err){}
  toast(tx("카드를 기본 배치로 되돌렸습니다."));
});
document.getElementById("tabEmptyGo").addEventListener("click", ()=>{
  openSheet();
  const el = document.getElementById("cardCfgH");
  if (el){ el.scrollIntoView({block:"start"}); }
  const first = document.querySelector('#cardCfg input[data-cc-act="show"]:not(:checked)');
  if (first) first.focus();
});
applyCardLayout();
document.getElementById("mnav").addEventListener("click", e=>{
  const b = e.target.closest("button[data-go]"); if(!b) return;
  showTab(b.dataset.go, true);
});
(function(){
  let t = "today";
  try{ t = localStorage.getItem("dd-mtab") || "today"; }catch(e){}
  if (!["today","study","plan","look"].includes(t)) t = "today";
  showTab(t, false);
})();

/* ══ 삭제 되돌리기 ══════════════════════════════════════
   지우기 직전 해당 배열만 복사해 두고, 5초 안에 되돌리기를 누르면 복원한다.
   (구글 캘린더에서 이미 지운 일정은 되살리지 않는다) */
let undoSnap = null, undoTimer = null;
function snapUndo(keys){
  undoSnap = {};
  keys.forEach(k=>{ undoSnap[k] = JSON.parse(JSON.stringify(S[k])); });
}
function offerUndo(msg){
  if (!undoSnap) return;
  if (!MOBILE.matches){ toast(msg); return; }
  document.getElementById("undoMsg").textContent = msg;
  const bar = document.getElementById("undo");
  bar.classList.add("on");
  clearTimeout(undoTimer);
  undoTimer = setTimeout(()=>{ bar.classList.remove("on"); undoSnap = null; }, 5000);
}
document.getElementById("undoBtn").addEventListener("click", ()=>{
  if (!undoSnap) return;
  Object.assign(S, undoSnap); undoSnap = null;
  clearTimeout(undoTimer);
  document.getElementById("undo").classList.remove("on");
  save(); renderAll(); if (typeof renderDeadlines==="function") renderDeadlines();
  toast(tx("되돌렸습니다."));
});


/* ══ 상태 요약 · 모바일 배지 · 짧은 피드백 ═════════════════════ */
function pulseValue(id){ const el=document.getElementById(id); if(!el) return; el.classList.remove("is-updated"); void el.offsetWidth; el.classList.add("is-updated"); }
function updateDashboardSummary(){
  const t=today(), tomorrow=addDays(t,1);
  const activeTodos=S.todos.filter(x=>!x.done && (!x.due || x.due<=t)).length +
    vaultTasks.filter(x=>x.status==="todo" && x.due && x.due<=t).length;
  /* 오늘 몫 — 오늘 계획 카드와 같은 계산(주간 틀이 없으면 —) */
  let shareTxt = "—", lateN = 0;
  try{
    if (routineData){
      const al = dayAlloc(t), sh = dayShare(t, al);
      if (sh.target) shareTxt = fmtClock(sh.got) + "/" + fmtClock(sh.target);
      const nowD = new Date(), cx = { t, now: nowD.getHours()*60 + nowD.getMinutes() };
      lateN = dayEffBlocks(t).filter(b=>b.kind === "study" && dayStatus(b, t, cx, al) === "late").length;
    }
  }catch(e){}
  const studyMin=S.sessions.filter(x=>x.date===t).reduce((a,x)=>a+(x.minutes||0),0);
  /* 닫기 단계 수는 closingSteps()에서 직접 계산한다 — 다른 렌더 함수가 그린 글자에 기대지 않는다 */
  const closeSteps = closingSteps();
  const closeDoneN = closeSteps.filter(x=>x.ok).length;
  const close = closeDoneN + "/" + closeSteps.length;
  /* 임박 마감은 오늘~7일 뒤만 센다(지난 마감 제외) */
  const nearDeadlines=S.deadlines.filter(x=>x.date>=t && x.date<=addDays(t,7)).length +
    vaultDeadlines().filter(x=>x.due>=t && x.due<=addDays(t,7)).length;
  const values={sumClosing:close,sumTodos:String(activeTodos),sumStudy:fmtClock(studyMin),sumShare:shareTxt};
  Object.entries(values).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v;});
  /* 배지 — 오늘: 할 일 + 체크 안 한 습관, 공부: 밀린 몫(공부 블록), 일정: 마감 */
  const habitsLeft=(S.habits||[]).filter(h=>(!h.log||!h.log[t]) && !hbOff(h, t)).length;
  const badges={navToday:activeTodos+habitsLeft,navStudy:lateN,navPlan:nearDeadlines};
  Object.entries(badges).forEach(([id,n])=>{const el=document.getElementById(id);if(!el)return;el.textContent=String(n);el.dataset.empty=n?"false":"true";});
  /* 돌아보기는 숫자 없이 점 하나 — 저녁 6시 이후 하루 닫기가 남았을 때만 */
  const look=document.getElementById("navLook");
  if(look){const due=closeDoneN<closeSteps.length && new Date().getHours()>=18 && !cardOff("cardClosing");look.textContent="";look.classList.add("is-dot");look.dataset.empty=due?"false":"true";}
}

/* ══ 전체 렌더 ══════════════════════════════════════════ */
/* 각 단계를 개별 try/catch로 감싼다 — 한 단계가 실패해도 나머지 카드는 계속 그려진다. */
/* 볼트 연동 켬/끔을 화면에 반영한다. 끄면 읽어 둔 볼트 데이터도 메모리에서 비운다
   (캐시된 주간 틀이 꺼진 뒤에도 남아 화면에 비치는 일이 없도록). */
function applyVaultMode(){
  const on = vaultEnabled();
  document.body.dataset.vault = on ? "on" : "off";
  if (!on){
    vaultTasks = []; vaultAt = null; vaultBase = null; vaultErr = null; vaultHeadsRaw = null;
    goalsData = null; goalsAt = null; goalsErr = null;
    routineData = null; routineAt = null; routineErr = null;
    editingVault = null;
  }
  const dl = document.getElementById("todoDeadline");
  if (dl && dl.parentElement) dl.parentElement.title = on
    ? tx("시험·제출처럼 날짜가 정해진 마감이면 체크 — Tasks.md에 #deadline을 붙이고, 달력 빨간 점과 머리말 D-day에 나타납니다")
    : tx("시험·제출처럼 날짜가 정해진 마감이면 체크 — 달력 빨간 점과 머리말 D-day에 나타납니다");
}

/* 키보드·낭독기 접근성 — 목록 단추(완료·삭제 등)를 키보드로 눌러 목록이 다시 그려지면
   포커스가 문서 맨 위로 날아간다. 누른 단추를 기억해 두었다가 다시 그린 뒤 같은 자리로 돌려놓는다.
   그 단추가 없어졌으면(삭제·완료 목록으로 이동) 그 카드의 제목으로 보낸다 */
let focusMemo = null;
document.addEventListener("click", e=>{
  focusMemo = null;
  if (e.detail !== 0) return;   // 포인터가 아니라 키보드(Enter·Space)로 누른 경우만
  const b = e.target.closest && e.target.closest("li button[data-act]"); if (!b) return;
  const li = b.closest("li"); const key = li.dataset.id ? "data-id" : (li.dataset.vid ? "data-vid" : null);
  if (!key) return;
  const sec = b.closest("section"); const head = sec && sec.querySelector("h2");
  if (head && !head.hasAttribute("tabindex")) head.setAttribute("tabindex","-1");
  focusMemo = { sel:'li['+key+'="'+CSS.escape(li.getAttribute(key))+'"] button[data-act="'+b.dataset.act+'"]', head, at:Date.now() };
}, true);
function restoreFocus(){
  const m = focusMemo; if (!m || Date.now() - m.at > 5000) return;
  const a = document.activeElement;
  if (a && a !== document.body && document.contains(a)) return;
  const el = document.querySelector(m.sel);
  if (el) el.focus({preventScroll:true});
  if (document.activeElement !== el && m.head) m.head.focus({preventScroll:true});   // 접힌 완료 목록 등 보이지 않는 자리면 카드 제목으로
  focusMemo = null;
}
/* 동작 줄이기 설정을 쓰는 사람에게는 코드가 부르는 부드러운 스크롤도 끈다 */
(function(){
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(o){
    if (rm.matches && o && typeof o === "object" && o.behavior === "smooth") o = Object.assign({}, o, { behavior:"auto" });
    return orig.call(this, o);
  };
  const origTo = window.scrollTo.bind(window);
  window.scrollTo = function(a, b){
    if (rm.matches && a && typeof a === "object" && a.behavior === "smooth") a = Object.assign({}, a, { behavior:"auto" });
    return origTo(a, b);
  };
})();
function renderAll(){
  applyVaultMode();
  const steps = [
    applyCardLayout, renderHeader, renderLedger, renderCalendar, renderTodos, renderVaultTasks, renderTimetable,
    ()=>barSet("todayBars", today(), today()),
    renderTracker, renderDay, renderHabits, renderWorkout, renderSleep,
    renderJournal, renderWeek, renderGoals, renderClosing, renderEventList, updateDashboardSummary
  ];
  steps.forEach(fn=>{
    try{ fn(); }
    catch(err){ console.error("렌더 오류:", fn.name || tx("(익명)"), err); }
  });
  ["closeCount","todoCount","reviewDue","stHours"].forEach(pulseValue);
  restoreFocus();
}

/* ══ 첫 실행 안내 ═══════════════════════════════════════
   처음 여는 사람에게만 보인다: 저장된 데이터가 없고, 브리지(URL)도 OAuth 클라이언트 ID도 없고,
   안내를 끝낸/건너뛴 적이 없을 때. 예전부터 쓰던 사람(데이터나 브리지가 있는 쪽)에게는 절대 뜨지 않는다.
   진행 상황은 S.settings.onboardDone 하나뿐이다. 연결 설정은 설정 시트와 같은 S.settings 칸을 쓴다. */
let onbStep = 1, onbManual = false;
function onbNeeded(){
  const st = S.settings;
  return !st.onboardDone && !(st.scriptUrl||"").trim() && !(st.clientId||"").trim() && isEmptyState();
}
function onbOn(){ return document.getElementById("onb").classList.contains("on"); }
function onbVaultAvailable(){ return !!document.getElementById("onbUrl").value.trim(); }
function onbRenderStep(){
  document.querySelectorAll("#onb .onb-step").forEach(el=>el.classList.toggle("on", +el.dataset.step === onbStep));
  document.querySelectorAll("#onb .onb-dots i").forEach((el,i)=>el.classList.toggle("on", i < onbStep));
  document.getElementById("onbCount").textContent = tx("{step} / 3단계",{step:onbStep});
  document.getElementById("onbBack").hidden = onbStep === 1;
  const hasUrl = onbVaultAvailable();
  document.getElementById("onbNext").textContent =
    onbStep === 1 ? tx("시작하기") : onbStep === 2 ? (hasUrl ? tx("다음") : tx("나중에 연결하기")) : tx("완료");
  if (onbStep === 3){
    const v = document.getElementById("onbVault");
    v.disabled = !hasUrl; if (!hasUrl) v.checked = false;
    document.getElementById("onbVaultHint").textContent = hasUrl
      ? tx("끄면 할 일은 이 대시보드 안에만 저장되고, 볼트가 필요한 칸은 모두 숨겨집니다. 설정에서 언제든 바꿀 수 있습니다.")
      : tx("볼트 연동은 앞 단계에서 웹 앱을 연결해야 켤 수 있습니다. 설정에서 나중에 켤 수 있습니다.");
    onbSyncVault();
  }
  const h = document.getElementById("onbH" + onbStep);
  if (h) h.focus({preventScroll:true});
  document.querySelector("#onb .sheet-in").scrollTop = 0; document.getElementById("onb").scrollTop = 0;
}
function onbSyncVault(){ document.getElementById("onbVaultBox").style.display = document.getElementById("onbVault").checked ? "" : "none"; }
function openOnboarding(manual){
  onbManual = !!manual; onbStep = 1;
  const st = S.settings;
  document.getElementById("onbUrl").value = st.scriptUrl || "";
  document.getElementById("onbToken").value = st.scriptToken || "";
  /* 설정 시트와 같은 규칙: 값이 없으면(예전부터 쓰던 사람) 브리지가 있을 때 켜진 것으로 본다 */
  document.getElementById("onbVault").checked = st.vaultEnabled === undefined ? !!(st.scriptUrl||"").trim() : !!st.vaultEnabled;
  document.getElementById("onbVaultDef").value = st.vaultDefaultSection || DEFAULTS.vaultDefaultSection;
  document.getElementById("onbVaultSub").value = st.vaultSubjectSection || DEFAULTS.vaultSubjectSection;
  document.getElementById("onb").classList.add("on");
  onbRenderStep();
}
/* 입력한 URL·토큰을 설정에 저장한다. 처음 연결할 때 vaultEnabled를 비워 두면 "예전부터 쓰던 사람" 규칙으로
   볼트가 켜져 버리므로, 값이 없으면 여기서 명시적으로 끈다. */
function onbSaveConn(){
  const url = document.getElementById("onbUrl").value.trim(), tok = document.getElementById("onbToken").value.trim();
  const st = S.settings;
  if (url !== (st.scriptUrl||"") || tok !== (st.scriptToken||"")){
    st.scriptUrl = url; st.scriptToken = tok;
    if (url){ st.calMode = "script"; if (st.vaultEnabled === undefined) st.vaultEnabled = false; }
    save();
  }
  return url;
}
function closeOnb(){
  document.getElementById("onb").classList.remove("on");
  S.settings.onboardDone = true;
  save(); renderModeLabel(); renderAll();
  if (mode()==="script" && S.settings.scriptUrl){
    syncCalendar({quiet:true}); fetchVaultTasks({silent:true}); fetchGoals({silent:true}); fetchRoutine({silent:true});
  }
}
function onbFinish(){
  const url = onbSaveConn(), st = S.settings;
  st.vaultEnabled = !!url && document.getElementById("onbVault").checked;
  if (st.vaultEnabled){
    st.vaultDefaultSection = document.getElementById("onbVaultDef").value.trim() || DEFAULTS.vaultDefaultSection;
    st.vaultSubjectSection = document.getElementById("onbVaultSub").value.trim() || DEFAULTS.vaultSubjectSection;
  }
  closeOnb();
}
document.getElementById("onbNext").addEventListener("click", ()=>{
  if (onbStep === 3){ onbFinish(); return; }
  if (onbStep === 2) onbSaveConn();
  onbStep++; onbRenderStep();
});
document.getElementById("onbBack").addEventListener("click", ()=>{ if (onbStep > 1){ onbStep--; onbRenderStep(); } });
document.getElementById("onbSkip").addEventListener("click", ()=>{ onbSaveConn(); closeOnb(); });
document.getElementById("onbVault").addEventListener("change", onbSyncVault);
document.getElementById("onbUrl").addEventListener("input", ()=>{
  document.getElementById("onbNext").textContent = document.getElementById("onbUrl").value.trim() ? tx("다음") : tx("나중에 연결하기");
});
document.getElementById("onbConnect").addEventListener("click", async ()=>{
  const url = document.getElementById("onbUrl").value.trim(), tok = document.getElementById("onbToken").value.trim();
  if (!url){ toast(tx("웹 앱 URL을 입력해 주세요.")); document.getElementById("onbUrl").focus(); return; }
  if (!tok){ toast(tx("토큰을 입력해 주세요.")); document.getElementById("onbToken").focus(); return; }
  onbSaveConn();
  setCalStatus(tx("확인 중…"),"");
  const t = today();
  const d = await scriptCall({ action:"list", days:1, from:localISO(t,"00:00"), to:localISO(addDays(t,1),"00:00") });
  if (!d) return;   /* 실패 표시와 안내는 scriptCall이 이미 했다 */
  /* 이미 쓰던 웹 앱이면 저장돼 있던 데이터를 받아 온다 — 받았다면 새 사용자가 아니므로 안내를 닫는다 */
  await initialSync({silent:true, render:true});
  if (!isEmptyState()){
    toast(tx("연결했습니다. 저장돼 있던 데이터를 불러왔습니다."));
    closeOnb(); return;
  }
  syncCalendar({quiet:true});
  toast(tx("연결했습니다."));
  onbRenderStep();
});
document.addEventListener("keydown", e=>{
  if (e.key === "Escape" && onbOn()) document.getElementById("onbSkip").click();
});
document.getElementById("btnOnbAgain").addEventListener("click", async ()=>{
  await closeSheet();
  openOnboarding(true);
});

/* ══ 시작 ═══════════════════════════════════════════════ */
(async function boot(){
  const loaded = await Store.load();
  if (loaded) S = Object.assign(S, loaded);
  S.dismissedPlans = S.dismissedPlans||[];
  lwStrip(S);
  lwPrevNonEmpty = !isEmptyState();
  S.settings = Object.assign({}, DEFAULTS, S.settings||{});
  S.sleep = S.sleep||{}; S.journal = S.journal||{}; S.wrap = S.wrap||{}; S.reviews = S.reviews||[];
  S.routine = S.routine||[];
  S.applications = S.applications||[];
  S.dayPlan = S.dayPlan||{};
  S.workout = S.workout||{};

  await initialSync({silent:true});

  applyTheme(); renderModeLabel();
  document.getElementById("logSessions").checked = !!S.settings.logSessions;
  document.getElementById("todoDue").value = today();
  document.getElementById("sessDate").value = today();

  const carried = carryOver();
  trLoad();
  renderAll(); trEnsureTick();
  if (onbNeeded()) openOnboarding(false);

  if (carried) toast(tx("어제까지 남은 할 일 {carried}개를 오늘로 옮겼습니다.",{carried:carried}));
  renderRestoreUndo();

  if (mode()==="script" && S.settings.scriptUrl){
    syncCalendar();
    fetchVaultTasks({silent:true});
    fetchGoals({silent:true});
    fetchRoutine({silent:true});
  } else if (mode()==="oauth" && S.settings.clientId){
    loadGsi();
    let tries = 0;
    const wait = setInterval(()=>{
      tries++;
      if (window.google && google.accounts && google.accounts.oauth2){
        clearInterval(wait);
        setCalStatus(tx("연결 대기 중"),"");
        initTokenClient(); requestToken(true);
      } else if (tries>24) clearInterval(wait);
    }, 500);
  }

  /* PWA를 며칠씩 열어 둬도 캘린더·Tasks.md가 묵지 않게, 화면에 다시 돌아오면
     새로 읽고 열려 있는 동안에도 10분마다 읽는다. 최소 간격 60초. */
  let lastRefresh = Date.now();
  function refreshRemote(reason){
    if (mode()==="off") return;
    if (Date.now() - lastRefresh < 60000) return;
    lastRefresh = Date.now();
    if (mode()==="script" && S.settings.scriptUrl){
      syncCalendar({quiet:true});
      fetchVaultTasks({silent:true});
      fetchGoals({silent:true});
      fetchRoutine({silent:true});
      if (reason === "resume") initialSync({silent:true, render:true});
    } else if (mode()==="oauth" && accessToken){
      syncCalendar({quiet:true});
    }
  }
  document.addEventListener("visibilitychange", ()=>{
    if (document.visibilityState === "visible") refreshRemote("resume");
  });
  window.addEventListener("online", ()=>{ lastRefresh = 0; refreshRemote("resume"); });
  /* 같은 브라우저의 다른 탭이 저장소를 바꾸면 합친다(2026-12-18 고침 — 예전엔 savedAt이 큰 쪽 전체를 골라
     동시에 넣은 할 일 하나가 사라졌다). 이 탭에만 있는 변경이 남으면 다시 쓰고, 없으면 받기만 한다(되쓰기 반복 없음).
     다른 탭의 저장은 원격에 올라갔다는 뜻이 아니므로 lastKnownRemoteSavedAt은 건드리지 않는다. */
  window.addEventListener("storage", e=>{
    if (e.key !== KEY || !e.newValue || e.newValue === lwBaseRaw || lwAsync()) return;
    lwFlushers.forEach(f=>{ try{ f(); }catch(err){} });
    const mineLeft = lwMergeFrom(e.newValue);
    lwSeen(e.newValue);
    if (mineLeft || lwDirty){ S.savedAt = Math.max(Date.now(), (S.savedAt||0) + 1); lwSchedule(); }
    renderAll();
  });
  setInterval(()=>{
    if (document.visibilityState === "visible" && Date.now() - lastRefresh >= 600000) refreshRemote("tick");
  }, 60000);

  let curDay = today();
  setInterval(()=>{
    if (today()!==curDay){
      curDay = today(); carryOver();
      if (selectedDate < curDay) selectedDate = curDay;
      calMonth = curDay.slice(0,7);
      document.getElementById("journal").dataset.d = "";
      renderAll();
      fetchVaultTasks({silent:true});
    }
  }, 60000);
})();
