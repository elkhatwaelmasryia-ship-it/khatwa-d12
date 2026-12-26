/* ================= d12 · Aurora — core ================= */
const $ = (s,r)=> (r||document).querySelector(s);
const $$ = (s,r)=> Array.from((r||document).querySelectorAll(s));
const esc = (s)=> String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ACCENTS = {
  aurora:{a1:'#7C5CFF',a2:'#C86DFF',a3:'#57C7FF',n:{ar:'أورورا',en:'Aurora'}},
  violet:{a1:'#6A3DF5',a2:'#9F6BFF',a3:'#C9A7FF',n:{ar:'بنفسجي',en:'Violet'}},
  ocean:{a1:'#2E7CF6',a2:'#46B6FF',a3:'#7CE3FF',n:{ar:'محيط',en:'Ocean'}},
  rose:{a1:'#F0468A',a2:'#FF7AB0',a3:'#FFB0D4',n:{ar:'وردي',en:'Rose'}},
  mint:{a1:'#0EA97A',a2:'#2ED3A8',a3:'#8AE9C6',n:{ar:'نعناعي',en:'Mint'}},
  sunset:{a1:'#FF6A3D',a2:'#FF9B54',a3:'#FFC96B',n:{ar:'غروب',en:'Sunset'}}
};

const DEF = {
  lang:'ar', theme:'light', accent:'aurora', motion:false, role:'student',
  saved:['c3','c5'], read:[], chat:null, quiz:null, notes:{}, rating:0,
  filters:{cat:'all', q:'', sort:'new'}, teachersView:'grid', adminRange:'week', lessonTab:'next',
  enrolled:{c1:62, c6:12}, completed:[]
};
const S = (function(){
  let v = {};
  try{ v = JSON.parse(localStorage.getItem('khatwa-d12')||'{}') || {}; }catch(e){ v = {}; }
  return Object.assign({}, DEF, v, {filters:Object.assign({},DEF.filters,v.filters||{})});
})();
function save(){ try{ localStorage.setItem('khatwa-d12', JSON.stringify(S)); }catch(e){} }

const t = (k)=> (L[S.lang] && L[S.lang][k]) || (L.ar[k] || k);
const tx = (o)=> !o ? '' : (typeof o==='string' ? o : (o[S.lang] || o.ar || ''));
const num = (n)=> Number(n||0).toLocaleString('en-US');
const price = (n)=> n>0 ? num(n)+' '+t('egp') : t('free');
const isEnrolled = (id)=> Object.prototype.hasOwnProperty.call(S.enrolled||{}, id);
const isSaved = (id)=> (S.saved||[]).indexOf(id)>=0;

/* ---------- icons ---------- */
const ICONS = {
  home:'M3 10.6 12 3l9 7.6V21a.9.9 0 0 1-.9.9H15v-7H9v7H3.9A.9.9 0 0 1 3 21z',
  book:'M4 4.6A2.6 2.6 0 0 1 6.6 2H20v18H6.6A2.6 2.6 0 0 0 4 22zM20 16H6.6A2.6 2.6 0 0 0 4 18.6',
  bag:'M6.2 8h11.6l1 12H5.2zM9 8V6.2a3 3 0 0 1 6 0V8',
  user:'M12 4.6a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8zM4.6 21c.5-4 3.5-6.4 7.4-6.4s6.9 2.4 7.4 6.4',
  search:'M11 4.4a6.6 6.6 0 1 1 0 13.2 6.6 6.6 0 0 1 0-13.2zM16 16l4.4 4.4',
  bell:'M6.2 9.4a5.8 5.8 0 0 1 11.6 0c0 4.6 1.8 5.9 1.8 5.9H4.4s1.8-1.3 1.8-5.9zM9.8 19.4a2.3 2.3 0 0 0 4.4 0',
  lock:'M5.4 10.6h13.2V21H5.4zM8.4 10.6V8a3.6 3.6 0 0 1 7.2 0v2.6',
  unlock:'M5.4 10.6h13.2V21H5.4zM8.4 10.6V8a3.6 3.6 0 0 1 6.9-1.3',
  play:'M8.4 5.2 19 12 8.4 18.8z',
  check:'M4.6 12.4 9.4 17.2 19.4 6.8',
  x:'M6 6l12 12M18 6 6 18',
  chev:'M14.6 4.8 7.4 12l7.2 7.2',
  chevD:'M5 9l7 7 7-7',
  chevU:'M5 15l7-7 7 7',
  star:'M12 3.4l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.5 6.6 20.3l1-6.1L3.2 9.9l6.1-.9z',
  filter:'M3.4 5.4h17.2M6.6 12h10.8M10 18.6h4',
  sort:'M7 4.6v15M4 16.6l3 3 3-3M17 19.4v-15M14 7.4l3-3 3 3',
  grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list:'M8.4 6.2h12M8.4 12h12M8.4 17.8h12M4 6.2h.01M4 12h.01M4 17.8h.01',
  wallet:'M3.4 7.4h17.2v12.2H3.4zM3.4 11h17.2M16.4 14.8h2',
  gear:'M12 8.9a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 0 1 0-6.2zM12 2.8v2.6M12 18.6v2.6M4.6 7.6l2.2 1.3M17.2 15.1l2.2 1.3M4.6 16.4l2.2-1.3M17.2 8.9l2.2-1.3',
  headset:'M4.2 14v-2a7.8 7.8 0 0 1 15.6 0v2M2.6 14.4h3.2v6H4.6a2 2 0 0 1-2-2zM21.4 14.4h-3.2v6h1.2a2 2 0 0 0 2-2z',
  chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',
  users:'M9 4.8a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 0 1 0-6.2zM2.8 20c.5-3.6 3-5.8 6.2-5.8s5.7 2.2 6.2 5.8M16 5.4a3 3 0 0 1 0 5.9M17.4 14.6c2.2.5 3.6 2.4 3.9 5.4',
  logout:'M15 4.2h4.2A1.6 1.6 0 0 1 20.8 5.8v12.4a1.6 1.6 0 0 1-1.6 1.6H15M10 8.4 6 12l4 3.6M6 12h9.4',
  plus:'M12 5.2v13.6M5.2 12h13.6',
  clock:'M12 4.2a7.8 7.8 0 1 1 0 15.6 7.8 7.8 0 0 1 0-15.6zM12 8v4.4l3 1.8',
  video:'M3.4 6.4h11v11h-11zM14.4 10l6.2-3.4v10.8L14.4 14',
  download:'M12 4v9.6M8.2 10.2 12 14l3.8-3.8M4.4 19.4h15.2',
  edit:'M4 20h4L20.2 7.8 16.2 3.8 4 16z',
  sparkles:'M12 3l1.9 4.8 4.8 1.9-4.8 1.9L12 16.4l-1.9-4.8L5.3 9.7l4.8-1.9zM18.6 15.4l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z',
  moon:'M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z',
  sun:'M12 7.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zM12 2.4v2.2M12 19.4v2.2M4.2 12H2M22 12h-2.2M5.9 5.9 4.4 4.4M19.6 19.6l-1.5-1.5M5.9 18.1 4.4 19.6M19.6 4.4l-1.5 1.5',
  globe:'M12 3.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8zM3.8 12h16.4M12 3.6c2.4 2.4 3.6 5.2 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.2-3.6-8.4s1.2-6 3.6-8.4z',
  send:'M4 12 20.6 4.2 13.6 20.8l-2.8-6.4z',
  phone:'M6.2 3.4h3.2l1.9 4.8-2.4 1.5a12.4 12.4 0 0 0 5.9 5.9l1.5-2.4 4.8 1.9v3.2a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.2 5.6a2 2 0 0 1 2-2.2z',
  chat:'M20.8 11.6a8.6 8.6 0 0 1-12.7 7.7L3.4 20.6l1.4-4.5A8.6 8.6 0 1 1 20.8 11.6z',
  card:'M3.4 6.4h17.2v11.2H3.4zM3.4 10.4h17.2M6.6 14.4h3.2',
  gift:'M4.2 9.4h15.6V20H4.2zM3 9.4h18M12 9.4V20M12 9.4C9.4 9.4 8 8.4 8 6.8S9 4 10.4 4c1.6 0 1.6 2.6 1.6 5.4zM12 9.4c2.6 0 4-1 4-2.6S15 4 13.6 4C12 4 12 6.6 12 9.4z',
  bookmark:'M7 4h10v17l-5-4.2L7 21z',
  doc:'M7 3.4h7l4 4V20.6H7zM14 3.4v4h4',
  quiz:'M12 3.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8zM9.6 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.3-1 .9-1 1.6M12 17h.01',
  award:'M12 3.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8zM8.6 13.6 7 21l5-2.4L17 21l-1.6-7.4',
  shield:'M12 3 19 6v5.4c0 4.8-3 8.1-7 9.6-4-1.5-7-4.8-7-9.6V6z',
  heart:'M12 20.4s-7.2-4.4-7.2-9.2a3.9 3.9 0 0 1 7.2-2.3 3.9 3.9 0 0 1 7.2 2.3c0 4.8-7.2 9.2-7.2 9.2z',
  code:'M9 7.2 3.8 12 9 16.8M15 7.2 20.2 12 15 16.8',
  flask:'M9.4 3h5.2M10.4 3v5.2L5.2 19a1.2 1.2 0 0 0 1.1 1.6h11.4a1.2 1.2 0 0 0 1.1-1.6L13.6 8.2V3',
  atom:'M12 10.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM12 3.6c4.6 0 8.4 3.8 8.4 8.4S16.6 20.4 12 20.4 3.6 16.6 3.6 12 7.4 3.6 12 3.6zM4.6 7.2c2.3-4 8.2-5.4 12.2-3.1s5.4 8.2 3.1 12.2M19.4 16.8c-2.3 4-8.2 5.4-12.2 3.1',
  dna:'M8 3.6c0 4 8 5.2 8 9.2M16 3.6c0 4-8 5.2-8 9.2M7.4 20.4c0-1.6 1-2.6 2.4-3.2M13.8 6.8c1.4-.6 2.4-1.6 2.4-3.2M9.8 8.4h4.4M9.6 13.2h4.6',
  beaker:'M6.6 4.2h10.8M8.2 4.2v8.4L4.8 19a1.2 1.2 0 0 0 1.1 1.6h12.2A1.2 1.2 0 0 0 19.2 19l-3.4-6.4V4.2M7.4 14.6h9.2',
  shirt:'M8.6 4 4 6.2l1.6 4L8 9.4V20h8V9.4l2.4.8L20 6.2 15.4 4a3.4 3.4 0 0 1-6.8 0z',
  pen:'M4 20l4.4-1 10-10-3.4-3.4-10 10zM14.4 5.6l3.4 3.4',
  cards:'M6 6.6h9.4v12.8H6zM9.2 4h9.4v12.8',
  refresh:'M20.4 12a8.4 8.4 0 1 1-2.4-5.9M20.4 4.2v5.4h-5.4',
  fire:'M12 21.4c3.8 0 5.8-2.6 5.8-5.8 0-3.8-3.8-4.8-2.9-9.6-2.9 1-4.8 3.8-4.8 6.7 0 1 .3 1.9 1 2.4-.9-.4-1.9-1.4-1.9-3.3-1.4 1.4-1.9 3.3-1.9 5.8 0 3.2 1.9 5.8 4.7 5.8z',
  mail:'M3.4 6.4h17.2v11.2H3.4zM3.8 6.8 12 13l8.2-6.2'
};
function ic(n, s, cls){
  const p = ICONS[n] || ICONS.sparkles;
  return '<svg class="ic '+(cls||'')+'" width="'+(s||20)+'" height="'+(s||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>';
}
const star = (f)=> '<svg width="'+(f||13)+'" height="'+(f||13)+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.7 6.2 20.8l1.1-6.5L2.6 9.7l6.5-.9z"/></svg>';

/* ---------- chrome ---------- */
const NAV = [
  {id:'home', href:'#/home', k:'nav.home', ic:'home', match:['home']},
  {id:'courses', href:'#/courses', k:'nav.courses', ic:'book', match:['courses','course','lesson','quiz','teachers','teacher','packages','mycourses','saved']},
  {id:'store', href:'#/store', k:'nav.store', ic:'bag', match:['store']},
  {id:'account', href:'#/account', k:'nav.account', ic:'user', match:['account','notifications','wallet','settings','support','admin']}
];
const HEAD = {
  home:{title:()=> t('t.home'), sub:()=> tx(DATA.profile.name), logo:true},
  courses:{title:()=> t('t.courses'), sub:()=> num(DATA.courses.length)+' '+t('courses')},
  course:{title:(r)=>{const c=DATA.courseById(r.param); return c?tx(c.t):t('t.course');}, sub:(r)=>{const c=DATA.courseById(r.param); const tt=c&&DATA.teacherById(c.teacher); return tt?tx(tt.n):'';}, back:'#/courses'},
  lesson:{title:(r)=> t('t.lesson'), sub:(r)=>{const c=DATA.courseById(r.q.get('c')||'c1'); return c?tx(c.t):'';}, back:(r)=>'#/course/'+(r.q.get('c')||'c1')},
  quiz:{title:()=> t('t.quiz'), sub:()=> tx(DATA.quiz.title), back:(r)=>'#/lesson/l1?c='+(r.q.get('c')||'c1')},
  teachers:{title:()=> t('t.teachers'), sub:()=> num(DATA.teachers.length)+' '+t('teacherUnit')},
  teacher:{title:(r)=>{const x=DATA.teacherById(r.param); return x?tx(x.n):t('t.teacher');}, sub:(r)=>{const x=DATA.teacherById(r.param); return x?tx(x.s):'';}, back:'#/teachers'},
  packages:{title:()=> t('t.packages'), sub:()=> t('packages.sub')},
  store:{title:()=> t('t.store'), sub:()=> t('store.sub')},
  account:{title:()=> t('t.account'), sub:()=> t('account.sub')},
  mycourses:{title:()=> t('t.mycourses'), sub:()=> '', back:'#/account'},
  saved:{title:()=> t('t.saved'), sub:()=> '', back:'#/account'},
  notifications:{title:()=> t('t.notifications'), sub:()=> '', back:'#/account'},
  wallet:{title:()=> t('t.wallet'), sub:()=> '', back:'#/account'},
  settings:{title:()=> t('t.settings'), sub:()=> '', back:'#/account'},
  support:{title:()=> t('t.support'), sub:()=> t('support.online'), back:'#/account'},
  admin:{title:()=> t('t.admin'), sub:()=> t('admin.demoNote'), back:'#/account'},
  auth:{title:()=> t('t.auth'), sub:()=> t('brand')},
  splash:{}
};
const NO_NAV = ['splash','auth','lesson','quiz','course'];

function renderHeader(){
  const r = route(); const h = HEAD[r.name] || {};
  if(r.name==='splash'){ $('#hdr').innerHTML = ''; $('#hdr').style.display='none'; return; }
  $('#hdr').style.display='';
  const backHref = typeof h.back === 'function' ? h.back(r) : h.back;
  const title = h.title ? h.title(r) : t('brand');
  const sub = h.sub ? h.sub(r) : '';
  const isHome = r.name==='home';
  const logo = (isHome || h.logo) ? '<div class="hdr-logo"><img src="logo.png" alt="'+esc(t('brand'))+'"></div>' : '';
  const back = backHref ? '<button class="icon-btn" data-go="'+backHref+'" aria-label="'+esc(t('back'))+'">'+ic('chev',20,S.lang==='ar'?'flip':'')+'</button>' : '';
  const right = isHome
    ? '<button class="icon-btn" data-go="#/notifications" aria-label="'+esc(t('t.notifications'))+'">'+ic('bell',20)+'<i class="dot"></i></button>'
    : (r.name==='auth' ? '' : '<button class="icon-btn" data-go="#/support" aria-label="'+esc(t('t.support'))+'">'+ic('headset',20)+'</button>');
  $('#hdr').innerHTML = (logo||back) + '<div class="hdr-mid"><div class="hdr-t">'+esc(title)+'</div>'+(sub?'<div class="hdr-s">'+esc(sub)+'</div>':'')+'</div>' + right;
}
function renderNav(){
  const r = route();
  const hidden = NO_NAV.indexOf(r.name)>=0;
  const nav = $('#nav');
  nav.innerHTML = NAV.map(n=>{
    const on = n.match.indexOf(r.name)>=0;
    return '<button class="'+(on?'on':'')+'" data-go="'+n.href+'" aria-current="'+(on?'page':'false')+'"><span class="nv-ic">'+ic(n.ic,21)+'</span>'+esc(t(n.k))+'</button>';
  }).join('');
  nav.classList.toggle('hide', hidden);
  nav.dataset.off = hidden ? '1' : '';
}
function applyTheme(){
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang==='ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.dataset.motion = S.motion ? 'reduce' : '';
  const a = ACCENTS[S.accent] || ACCENTS.aurora;
  const st = document.documentElement.style;
  st.setProperty('--a1', a.a1); st.setProperty('--a2', a.a2); st.setProperty('--a3', a.a3);
  const meta = document.querySelector('meta[name=theme-color]');
  if(meta) meta.setAttribute('content', S.theme==='dark' ? '#0A0716' : a.a1);
}

/* ---------- router ---------- */
function route(){
  const raw = (location.hash||'').replace(/^#\/?/,'');
  const [path, qs] = raw.split('?');
  const seg = path.split('/').filter(Boolean);
  return {name: seg[0]||'splash', param: seg[1]||'', q: new URLSearchParams(qs||'')};
}
function go(href){ if(location.hash === href){ render(); } else { location.hash = href; } }
function render(){
  applyTheme();
  const r = route();
  const v = VIEWS[r.name] || VIEWS.home;
  const html = typeof v === 'function' ? v(r) : v.html(r);
  $('#app').innerHTML = '<div class="screen">'+html+'</div>';
  renderHeader(); renderNav();
  window.scrollTo(0,0);
  const m = v.mount || (v.mount === undefined ? null : v.mount);
  if(typeof m === 'function') m(r);
}

/* ---------- toast / sheet ---------- */
let toastT = null;
function toast(msg){
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(()=> el.classList.remove('show'), 2400);
}
function sheet(html){
  const w = $('#sheet');
  w.innerHTML = '<div class="sheet-bd" data-act="sheet-close"></div><div class="sheet-card" role="dialog" aria-modal="true"><div class="sheet-grip"></div>'+html+'</div>';
  w.hidden = false;
  document.body.style.overflow = 'hidden';
  const f = w.querySelector('[data-autofocus]'); if(f) setTimeout(()=>f.focus(),120);
}
function sheetClose(){
  const w = $('#sheet');
  w.hidden = true; w.innerHTML = '';
  document.body.style.overflow = '';
}

/* ---------- actions ---------- */
const ACT = {
  'sheet-close':()=> sheetClose(),
  'go':(el)=> go(el.dataset.go),
  'toast':(el)=> toast(el.dataset.msg || t('toast.soon')),
  'lang':(el)=>{ S.lang = el.dataset.lang; save(); render(); toast(t('toast.lang')); },
  'theme':(el)=>{ S.theme = el.dataset.theme; save(); applyTheme(); render(); },
  'accent':(el)=>{ S.accent = el.dataset.accent; save(); applyTheme(); render(); },
  'motion':()=>{ S.motion = !S.motion; save(); applyTheme(); render(); },
  'reset':()=>{ localStorage.removeItem('khatwa-d12'); Object.assign(S, JSON.parse(JSON.stringify(DEF))); save(); applyTheme(); render(); toast(t('toast.reset')); },
  'save-course':(el)=>{ const id=el.dataset.id; const i=(S.saved||[]).indexOf(id); if(i>=0){S.saved.splice(i,1); toast(t('toast.unsave'));} else {S.saved.push(id); toast(t('toast.save'));} save(); render(); },
  'enroll':(el)=>{ const id=el.dataset.id; const c=DATA.courseById(id);
    if(c.price===0){ S.enrolled[id]=0; save(); sheetClose(); render(); toast(t('toast.sub')); return; }
    sheet('<div class="center" style="padding:6px 4px 2px"><div class="badge b-grad" style="height:26px">'+esc(t('demo'))+'</div><h3 class="h2 mt10">'+esc(tx(c.t))+'</h3><p class="sm mut mt6">'+esc(t('store.methods'))+'</p></div>'
      +'<div class="mt14 col gap8">'
      +['card','wallet','phone'].map((m,i)=>'<button class="list-row" data-act="pay" data-id="'+id+'"><span class="li-ic">'+ic(['card','wallet','phone'][i],18)+'</span><span class="grow"><span class="h3" style="font-size:13px">'+esc(['Visa / Mastercard','Khatwa wallet','Vodafone Cash'][i])+'</span></span><span class="price">'+esc(price(c.price))+'</span></button>').join('')
      +'</div><button class="btn btn-pri btn-block mt14" data-act="pay" data-id="'+id+'">'+esc(t('course.enroll'))+' · '+esc(price(c.price))+'</button>'
      +'<p class="xs dim center mt10">'+esc(t('packages.note'))+'</p>');
  },
  'pay':(el)=>{ const id=el.dataset.id; S.enrolled[id]=0; save(); sheetClose(); toast(t('toast.sub')); go('#/course/'+id); render(); },
  'complete-lesson':(el)=>{ const k=el.dataset.id; if((S.completed||[]).indexOf(k)<0){ S.completed.push(k); } save(); render(); toast(t('toast.complete')); },
  'lesson-tab':(el)=>{ S.lessonTab = el.dataset.tab; save(); render(); },
  'save-note':()=>{ const v = ($('#noteIn')||{}).value || ''; S.notes[S.lessonKey||'l1'] = v; save(); toast(t('toast.note')); },
  'rate':(el)=>{ S.rating = Number(el.dataset.n); save(); render(); toast(t('toast.rating')); },
  'quiz-opt':(el)=>{ if(S.quiz && S.quiz.done) return; S.quiz = S.quiz || {}; S.quiz.sel = Number(el.dataset.i); save(); render(); },
  'quiz-next':()=>{ const q=S.quiz||{}; if(q.sel==null){ toast(t('quiz.next')); return; } q.ans=q.ans||[]; q.ans[q.i||0]=q.sel; q.i=(q.i||0)+1; q.sel=null; if(q.i>=DATA.quiz.qs.length){ q.done=true; q.i=DATA.quiz.qs.length-1; } save(); render(); },
  'quiz-again':()=>{ S.quiz={i:0,sel:null,ans:[],done:false}; save(); render(); },
  'quiz-review':()=>{ S.quiz.done=true; S.quiz.review=!S.quiz.review; save(); render(); },
  'notif-read':(el)=>{ const id=el.dataset.id; if((S.read||[]).indexOf(id)<0) S.read.push(id); save(); render(); },
  'notif-all':()=>{ S.read = DATA.notifications.map(n=>n.id); save(); render(); },
  'teacher-view':(el)=>{ S.teachersView = el.dataset.v; save(); render(); },
  'filter':(el)=>{ S.filters.cat = el.dataset.cat; save(); render(); },
  'sort':()=>{ const order=['new','rate','low','high']; const i=order.indexOf(S.filters.sort); S.filters.sort=order[(i+1)%order.length]; save(); render(); },
  'cart':(el)=>{ const p=DATA.products.find(x=>x.id===el.dataset.id); if(!p) return; sheet(
      '<div class="row gap12"><div class="cover" style="width:78px;aspect-ratio:1;border-radius:14px;--c1:'+p.c1+';--c2:'+p.c2+'"><span class="cover-ic">'+ic(p.ic,22)+'</span></div>'
      +'<div class="grow"><div class="h3">'+esc(tx(p.t))+'</div><div class="price mt6">'+esc(price(p.price))+'</div></div></div>'
      +'<div class="divider"></div>'
      +'<div class="row between"><span class="sm mut">'+esc(t('store.ship'))+'</span><span class="badge b-ok">'+esc(t('store.free'))+'</span></div>'
      +'<div class="row between mt10"><span class="h3">'+esc(t('store.total'))+'</span><span class="price" style="font-size:17px">'+esc(price(p.price))+'</span></div>'
      +'<button class="btn btn-pri btn-block mt14" data-act="checkout" data-id="'+p.id+'">'+esc(t('store.checkout'))+'</button>'
      +'<p class="xs dim center mt10">'+esc(t('demo'))+'</p>');
  },
  'checkout':(el)=>{ const p=DATA.products.find(x=>x.id===el.dataset.id); sheet(
      '<div class="center" style="padding:8px 0 4px"><div class="li-ic ok" style="margin:0 auto;width:52px;height:52px;border-radius:50%">'+ic('check',26)+'</div>'
      +'<h3 class="h2 mt14">'+esc(t('store.success'))+'</h3><p class="sm mut mt6">'+esc(t('store.successSub'))+'</p>'
      +(p?'<div class="pill mt14">'+esc(tx(p.t))+' · '+esc(price(p.price))+'</div>':'')+'</div>'
      +'<button class="btn btn-pri btn-block mt18" data-act="sheet-close">'+esc(t('store.close'))+'</button>');
  },
  'topup':()=>{ sheet('<h3 class="h2 center">'+esc(t('wallet.topupTitle'))+'</h3><p class="sm mut center mt6">'+esc(t('wallet.topupNote'))+'</p>'
      +'<div class="mt14 col gap8">'+[100,250,500,1000].map(v=>'<button class="list-row" data-act="toast" data-msg="'+esc(t('wallet.soon'))+'"><span class="li-ic">'+ic('wallet',18)+'</span><span class="grow h3" style="font-size:13px">'+esc(price(v))+'</span><span class="chev">'+ic('chev',16,S.lang==='ar'?'flip':'')+'</span></button>').join('')+'</div>'
      +'<button class="btn btn-ghost btn-block mt14" data-act="sheet-close">'+esc(t('cancel'))+'</button>');
  },
  'follow':(el)=>{ el.classList.toggle('btn-pri'); el.classList.toggle('btn-soft'); toast(t('toast.follow')); },
  'chat-send':()=>{ const i=$('#chatIn'); if(!i) return; const v=i.value.trim(); if(!v) return;
    (S.chat = S.chat||[]).push({in:false,t:v,ts:Date.now()}); i.value=''; save(); render();
    setTimeout(()=>{ (S.chat=S.chat||[]).push({in:true,t:t('support.autoReply'),ts:Date.now()}); save(); render(); },900);
  },
  'admin-range':(el)=>{ S.adminRange = el.dataset.r; save(); render(); },
  'logout':()=>{ go('#/auth'); toast(t('toast.logout')); }
};
document.addEventListener('click', (e)=>{
  const a = e.target.closest('[data-act]');
  if(a){ const fn = ACT[a.dataset.act]; if(fn){ e.preventDefault(); fn(a, e); } return; }
  const g = e.target.closest('[data-go]');
  if(g){ e.preventDefault(); go(g.getAttribute('data-go')); }
});
document.addEventListener('input', (e)=>{
  if(e.target.id==='q'){ S.filters.q = e.target.value; const list=$('#courseList'); if(list){ const html=courseListHTML(); list.innerHTML=html; const c=$('#resCount'); if(c) c.textContent = countCourses(); } }
});
document.addEventListener('keydown', (e)=>{
  if(e.key==='Enter' && e.target.id==='chatIn'){ e.preventDefault(); ACT['chat-send'](); }
});

/* ---------- scroll behaviour ---------- */
let lastY = 0;
window.addEventListener('scroll', ()=>{
  const nav = $('#nav'); if(!nav) return;
  if(nav.dataset.off==='1'){ nav.classList.add('hide'); return; }
  const y = window.scrollY;
  if(y > lastY + 6 && y > 60){ nav.classList.add('hide'); }
  else if(y < lastY - 6 || y < 40){ nav.classList.remove('hide'); }
  lastY = y;
}, {passive:true});

/* ---------- boot ---------- */
window.addEventListener('hashchange', ()=>{ render(); });
document.addEventListener('DOMContentLoaded', ()=>{
  applyTheme();
  if(!location.hash) history.replaceState(null,'','#/splash');
  render();
});
