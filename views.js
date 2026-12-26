/* ================= d12 · Aurora — views ================= */
const VIEWS = {};

/* ---------- shared bits ---------- */
function coverHTML(o, cls){
  return '<div class="cover '+(cls||'')+'" style="--c1:'+(o.c1||'#7C5CFF')+';--c2:'+(o.c2||'#57C7FF')+'">'
    + '<span class="cover-ic">'+ic(o.ic||'book', 44)+'</span>'
    + '</div>';
}
function starsHTML(r, n){
  const full = Math.round(r);
  return '<span class="stars">'+Array.from({length:5},(_,i)=>'<span style="opacity:'+(i<full?1:.28)+'">'+star(13)+'</span>').join('')
    + '<span class="s-n">'+(n||r.toFixed(1))+'</span></span>';
}
function stateBadge(c){
  if(isEnrolled(c.id)) return '<span class="badge b-ok">'+ic('check',11)+esc(t('subscribed'))+'</span>';
  if(c.price===0) return '<span class="badge b-ok">'+esc(t('free'))+'</span>';
  return '<span class="badge b-glass">'+star(10)+' '+c.r.toFixed(1)+'</span>';
}
function courseCard(c, opts){
  const o = opts||{};
  const teacher = DATA.teacherById(c.teacher);
  const badge = o.my ? '<span class="badge b-ok">'+esc((S.enrolled[c.id]||0)+'%')+'</span>' : stateBadge(c);
  return '<button class="cour-card '+(o.wide?'wide':'')+'" data-go="#/course/'+c.id+'">'
    + '<div class="cover" style="--c1:'+c.c1+';--c2:'+c.c2+'">'
    +   '<div class="cover-tags"><span class="badge b-glass">'+esc(t('cat.'+c.cat))+'</span>'+badge+'</div>'
    +   '<span class="cover-ic">'+ic(c.ic,40)+'</span>'
    + '</div>'
    + '<div class="cc-body">'
    +   '<div class="cc-t clamp2">'+esc(tx(c.t))+'</div>'
    +   (o.list && teacher ? '<div class="xs dim mt6">'+esc(tx(teacher.n))+'</div>' : '')
    +   '<div class="cc-meta"><span class="price">'+esc(price(c.price))+'</span>'
    +     (o.my ? '<span class="xs dim">'+esc(S.enrolled[c.id]||0)+'%</span>' : '<span class="xs dim">'+esc(c.ln)+' '+esc(t('lessons'))+'</span>')
    +   '</div>'
    +   (o.my ? '<div class="bar thin mt10"><i style="width:'+(S.enrolled[c.id]||0)+'%"></i></div>' : '')
    + '</div></button>';
}
function filteredCourses(){
  const f = S.filters;
  let list = DATA.courses.slice();
  if(f.cat && f.cat!=='all') list = list.filter(c=>c.cat===f.cat);
  if(f.q && f.q.trim()){
    const q = f.q.trim().toLowerCase();
    list = list.filter(c=>{
      const tt = DATA.teacherById(c.teacher);
      return (tx(c.t)+' '+tx(c.sub)+' '+(tt?tx(tt.n):'')+' '+t('cat.'+c.cat)).toLowerCase().indexOf(q)>=0;
    });
  }
  const s = f.sort;
  if(s==='rate') list.sort((a,b)=>b.r-a.r);
  else if(s==='low') list.sort((a,b)=>a.price-b.price);
  else if(s==='high') list.sort((a,b)=>b.price-a.price);
  return list;
}
function courseListHTML(){
  const list = filteredCourses();
  if(!list.length) return '<div class="empty">'+ic('search',30)+'<div class="h3 mt6">'+esc(t('courses.empty'))+'</div><div class="sm">'+esc(t('courses.emptySub'))+'</div></div>';
  return list.map(c=>courseCard(c,{wide:true,list:true})).join('');
}
function countCourses(){ return filteredCourses().length; }

/* ================= splash ================= */
VIEWS.splash = (r)=>{
  return '<div class="splash">'
    + '<div class="logo-tile"><img src="logo.png" alt="'+esc(t('brand'))+'"></div>'
    + '<div><h1>'+esc(t('brand'))+'</h1><div class="tag mt6">'+esc(t('splash.tag'))+'</div></div>'
    + '<div class="splash-bar"><i></i></div>'
    + '<div class="foot">'+esc(t('splash.foot'))+'</div>'
    + '</div>';
};
VIEWS.splash.mount = ()=>{
  clearTimeout(VIEWS.splash._t);
  VIEWS.splash._t = setTimeout(()=>{ if(route().name==='splash') go('#/auth'); }, 1900);
};

/* ================= auth ================= */
VIEWS.auth = (r)=>{
  const roles = [['student','user'],['parent','users'],['teacher','award']];
  return '<div class="stagger">'
    + '<div class="auth-head"><div class="logo-tile"><img src="logo.png" alt=""></div>'
    +   '<div><h1 class="h1" style="font-size:21px">'+esc(t('auth.welcome'))+'</h1><p class="sm mut mt6">'+esc(t('auth.sub'))+'</p></div></div>'
    + '<div class="roles mt18">'+roles.map(([k,i])=>
        '<button class="role '+(S.role===k?'on':'')+'" data-act="role" data-role="'+k+'">'
        + '<span class="ri">'+ic(i,20)+'</span>'
        + '<span class="grow"><span class="h3">'+esc(t('auth.'+k))+'</span>'
        + '<span class="xs dim" style="display:block">'+esc(t('auth.'+k+'Sub'))+'</span></span>'
        + '<span class="tick">'+(S.role===k?ic('check',12):'')+'</span></button>').join('')
    + '</div>'
    + '<div class="col gap10 mt18">'
    +   '<div class="field"><label>'+esc(t('auth.phone'))+'</label><input class="input num" inputmode="tel" placeholder="'+esc(t('auth.phone.ph'))+'" value="01012345678" aria-label="'+esc(t('auth.phone'))+'"></div>'
    +   '<div class="field"><label>'+esc(t('auth.pass'))+'</label><input class="input" type="password" placeholder="'+esc(t('auth.pass.ph'))+'" value="demo1234" aria-label="'+esc(t('auth.pass'))+'"></div>'
    + '</div>'
    + '<button class="btn btn-pri btn-block mt14" data-act="login">'+esc(t('auth.login'))+'</button>'
    + '<div class="or mt14">'+esc(t('auth.or'))+'</div>'
    + '<div class="social mt10">'
    +   '<button class="btn btn-ghost" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('globe',18)+esc(t('auth.google'))+'<span class="soon">'+esc(t('soon'))+'</span></button>'
    +   '<button class="btn btn-ghost" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('user',18)+esc(t('auth.apple'))+'<span class="soon">'+esc(t('soon'))+'</span></button>'
    + '</div>'
    + '<button class="btn btn-soft btn-block mt10" data-act="guest">'+esc(t('auth.guest'))+'</button>'
    + '<p class="xs dim center mt14">'+esc(t('auth.terms'))+'</p>'
    + '</div>';
};

/* ================= home ================= */
function sparkPath(vals, w, h){
  const max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
  const pts = vals.map((v,i)=>{
    const x = (i/(vals.length-1))*w;
    const y = h - ((v-min)/((max-min)||1))*(h-3) - 1.5;
    return x.toFixed(1)+','+y.toFixed(1);
  });
  return pts.join(' ');
}
VIEWS.home = (r)=>{
  const me = DATA.profile;
  const cont = DATA.courseById('c1');
  const mine = Object.keys(S.enrolled||{}).map(id=>DATA.courseById(id)).filter(Boolean);
  return '<div class="stagger">'
    + '<div class="greet"><div class="avatar">'+esc(tx(me.initials))+'</div>'
    +   '<div class="grow"><div class="h1" style="font-size:20px">'+esc(t('home.morning'))+'</div>'
    +   '<div class="xs dim">'+esc(t('home.sub'))+'</div></div>'
    +   '<button class="icon-btn" data-go="#/wallet" aria-label="'+esc(t('t.wallet'))+'">'+ic('wallet',19)+'</button></div>'

    + '<button class="input-wrap w100" data-go="#/courses" style="width:100%;display:flex"><span class="in-ic">'+ic('search',18)+'</span>'
    +   '<span class="input" style="display:flex;align-items:center;color:var(--ink3);font-size:13px">'+esc(t('home.search'))+'</span></button>'

    + '<div class="hero-play mt14">'
    +   coverHTML(cont)
    +   '<button class="resume" data-go="#/lesson/1-2?c=c1" aria-label="'+esc(t('home.resume'))+'">'+ic('play',22)+'</button>'
    +   '<div class="hp-body"><div class="hp-t">'+esc(t('home.continue'))+'</div>'
    +     '<div class="hp-s">'+esc(tx(cont.t))+' · '+esc(t('home.lessonsLeft'))+'</div>'
    +     '<div class="bar"><i style="width:'+S.enrolled.c1+'%"></i></div></div>'
    + '</div>'

    + '<div class="stats">'
    +   '<div class="stat"><div class="sv num">'+S.enrolled.c1+'<span style="font-size:11px">%</span></div><div class="sl">'+esc(t('home.progress'))+'</div>'
    +     '<svg class="spark" viewBox="0 0 60 16" preserveAspectRatio="none"><polyline fill="none" stroke="var(--a1)" stroke-width="1.8" points="'+sparkPath([8,22,18,34,30,48,62],60,16)+'"/></svg></div>'
    +   '<div class="stat"><div class="sv num">'+me.hours+'</div><div class="sl">'+esc(t('home.watch'))+'</div>'
    +     '<svg class="spark" viewBox="0 0 60 16" preserveAspectRatio="none"><polyline fill="none" stroke="var(--a2)" stroke-width="1.8" points="'+sparkPath([10,14,11,18,20,22,34],60,16)+'"/></svg></div>'
    +   '<div class="stat"><div class="sv num">'+num(me.points)+'</div><div class="sl">'+esc(t('home.points'))+'</div>'
    +     '<svg class="spark" viewBox="0 0 60 16" preserveAspectRatio="none"><polyline fill="none" stroke="var(--a3)" stroke-width="1.8" points="'+sparkPath([4,9,16,13,28,36,44],60,16)+'"/></svg></div>'
    + '</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('home.yourCourses'))+'</span><button class="more" data-go="#/mycourses">'+esc(t('seeAll'))+ic('chev',14,S.lang==='ar'?'flip':'')+'</button></div>'
    + '<div class="scroll-x">'+mine.map(c=>courseCard(c,{my:true})).join('')+'</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('home.packages'))+'</span><button class="more" data-go="#/packages">'+esc(t('seeAll'))+ic('chev',14,S.lang==='ar'?'flip':'')+'</button></div>'
    + '<div class="pkg-strip">'+DATA.packages.map(p=>'<button class="pkg-mini" data-go="#/packages">'+coverHTML(p)
        + '<div class="pm-body"><div class="pm-t">'+esc(tx(p.t))+'</div><div class="pm-p">'+esc(price(p.price))+(p.old>p.price?'<s>'+esc(price(p.old))+'</s>':'')+'</div></div></button>').join('')+'</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('home.teachers'))+'</span><button class="more" data-go="#/teachers">'+esc(t('seeAll'))+ic('chev',14,S.lang==='ar'?'flip':'')+'</button></div>'
    + '<div class="teach-strip">'+DATA.teachers.map(x=>'<button class="teach-mini" data-go="#/teacher/'+x.id+'">'
        + '<div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(tx(x.n).split(' ').map(w=>w[0]).slice(0,2).join(' '))+'</div>'
        + '<div class="tm-n ellip">'+esc(tx(x.n))+'</div><div class="tm-s">'+esc(t('cat.'+(x.id==='t1'?'physics':x.id==='t2'?'nursing':x.id==='t3'?'chemistry':x.id==='t4'?'programming':x.id==='t5'?'languages':'biology')))+'</div></button>').join('')+'</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('home.store'))+'</span><button class="more" data-go="#/store">'+esc(t('seeAll'))+ic('chev',14,S.lang==='ar'?'flip':'')+'</button></div>'
    + '<div class="scroll-x">'+DATA.products.slice(0,4).map(p=>'<button class="store-mini" data-go="#/store">'+coverHTML(p)
        + '<div class="sm-b"><div class="sm-t clamp2">'+esc(tx(p.t))+'</div><div class="price mt6">'+esc(price(p.price))+'</div></div></button>').join('')+'</div>'

    + '<div class="home-foot"><div class="logo-tile"><img src="logo.png" alt="'+esc(t('brand'))+'"></div>'
    +   '<div class="hf-t">'+esc(t('brand'))+' · '+esc(t('home.foot'))+'</div></div>'
    + '</div>';
};

/* ================= courses ================= */
VIEWS.courses = (r)=>{
  const cats = ['all','physics','chemistry','biology','nursing','programming','languages'];
  const sortLabel = {new:'courses.sortNew', rate:'courses.sortRate', low:'courses.sortLow', high:'courses.sortHigh'}[S.filters.sort];
  return '<div class="stagger">'
    + '<div class="searchbar"><div class="input-wrap"><span class="in-ic">'+ic('search',18)+'</span>'
    +   '<input id="q" class="input" placeholder="'+esc(t('courses.search'))+'" value="'+esc(S.filters.q||'')+'" aria-label="'+esc(t('courses.search'))+'"></div>'
    +   '<button class="icon-btn" data-go="#/teachers" aria-label="'+esc(t('t.teachers'))+'">'+ic('users',19)+'</button></div>'
    + '<div class="filter-row">'+cats.map(k=>'<button class="chip '+(S.filters.cat===k?'on':'')+'" data-act="filter" data-cat="'+k+'">'+esc(t('cat.'+k))+'</button>').join('')+'</div>'
    + '<div class="res-ult"><span class="sm mut"><b id="resCount" class="num">'+countCourses()+'</b> '+esc(t('courses.results'))+'</span>'
    +   '<button class="sort-btn" data-act="sort">'+ic('sort',15)+esc(t(sortLabel))+'</button></div>'
    + '<div class="course-list" id="courseList">'+courseListHTML()+'</div>'
    + '</div>';
};

/* ================= course page ================= */
VIEWS.course = (r)=>{
  const c = DATA.courseById(r.param) || DATA.courses[0];
  const teacher = DATA.teacherById(c.teacher);
  const enrolled = isEnrolled(c.id);
  const prog = S.enrolled[c.id]||0;
  const lessonsTotal = DATA.totalLessons(c);
  return '<div class="stagger">'
    + '<div class="course-hero"><div class="cover" style="--c1:'+c.c1+';--c2:'+c.c2+'"><span class="cover-ic">'+ic(c.ic,64)+'</span></div>'
    +   '<div class="ch-body"><div class="ch-t">'+esc(tx(c.t))+'</div>'
    +     '<div class="ch-s">'+esc(tx(c.sub))+'</div>'
    +     '<div class="ch-meta">'
    +       '<span class="badge">'+ic('star',11)+' '+c.r.toFixed(1)+'</span>'
    +       '<span class="badge">'+esc(c.ln)+' '+esc(t('lessons'))+'</span>'
    +       '<span class="badge">'+esc(c.hr)+' '+esc(t('hours'))+'</span>'
    +       '<span class="badge">'+esc(tx(c.lvl))+'</span>'
    +     '</div></div></div>'

    + '<div class="card pad mt14">'
    +   '<div class="row between">'
    +     '<div><div class="price" style="font-size:22px">'+esc(price(c.price))+'</div>'
    +       (c.old? '<div class="xs dim"><s>'+esc(price(c.old))+'</s> · '+esc(t('packages.save'))+' '+esc(price(c.old-c.price))+'</div>':'')
    +     '</div>'
    +     (enrolled
          ? '<span class="badge b-ok" style="height:28px">'+ic('check',12)+esc(t('course.enrolled'))+'</span>'
          : '<span class="badge b-dim" style="height:28px">'+ic('lock',12)+esc(t('locked'))+'</span>')
    +   '</div>'
    +   (enrolled? '<div class="bar mt14"><i style="width:'+prog+'%"></i></div><div class="row between mt6"><span class="xs dim">'+esc(t('home.progress'))+' '+prog+'%</span><span class="xs dim">'+lessonsTotal+' '+esc(t('lessons'))+'</span></div>':'')
    +   '<div class="btn-row mt14">'
    +     '<button class="btn btn-pri grow" data-'+(enrolled?'go="#/lesson/1-2?c='+c.id+'"':'act="enroll" data-id="'+c.id+'"')+'>'
    +       (enrolled? ic('play',17)+esc(t('course.continue')) : esc(t('course.enroll'))+' · '+esc(price(c.price)))+'</button>'
    +     '<button class="icon-btn" style="width:48px;height:48px;border-radius:16px'+(isSaved(c.id)?';color:var(--a1);border-color:color-mix(in srgb,var(--a1) 45%,transparent);background:color-mix(in srgb,var(--a1) 10%,var(--glass))':'')+'" data-act="save-course" data-id="'+c.id+'" aria-pressed="'+(isSaved(c.id)?'true':'false')+'" aria-label="'+esc(t('saved'))+'">'+ic('bookmark',19)+'</button>'
    +   '</div>'
    + '</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('course.about'))+'</span></div>'
    + '<p class="sm mut">'+esc(tx(c.desc))+'</p>'
    + '<div class="card pad mt14"><div class="h3 mb8">'+esc(t('course.includes'))+'</div>'
    +   ['incl1','incl2','incl3','incl4'].map(k=>'<div class="row gap8" style="padding:5px 0"><span style="color:var(--ok)">'+ic('check',16)+'</span><span class="sm">'+esc(t('course.'+k))+'</span></div>').join('')
    + '</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('course.curriculum'))+'</span><span class="xs dim">'+esc(c.ch.length)+' '+esc(t('chapters'))+' · '+lessonsTotal+' '+esc(t('lessons'))+'</span></div>'
    + (enrolled? '' : '<div class="pill mb8" style="background:var(--warnbg);color:var(--warn)">'+ic('lock',13)+esc(t('course.lockedNote'))+'</div>')
    + c.ch.map((ch,ci)=>{
        const locked = !enrolled && ci>0;
        return '<div class="chapter '+(locked?'locked':'')+'">'
        + '<div class="chap-h"><span class="chap-n">'+esc(ci+1)+'</span>'
        +   '<span class="grow"><span class="chap-t" style="display:block">'+esc(tx(ch.t))+'</span>'
        +   '<span class="chap-s">'+ch.ls.length+' '+esc(t('lessons'))+' · '+esc(ch.ls.reduce((n,l)=>n+parseInt(l.d),0))+' '+esc(t('min'))+'</span></span>'
        +   (locked? '<span class="badge b-dim">'+ic('lock',11)+esc(t('locked'))+'</span>' : '<span class="badge b-ok">'+ic('unlock',11)+esc(t('open'))+'</span>')
        + '</div>'
        + ch.ls.map((l,li)=>{
            const free = l.free && !enrolled;
            const lLocked = locked || (!enrolled && !l.free);
            return '<button class="lesson-row '+(lLocked?'locked':'')+'" data-'+(lLocked?'act="locked-lesson"':'go="#/lesson/'+(ci+1)+'-'+(li+1)+'?c='+c.id+'"')+'>'
            + '<span class="lr-n num">'+esc(li+1)+'</span>'
            + '<span class="lr-t ellip">'+esc(tx(l.t))+'</span>'
            + (free? '<span class="badge b-ok" style="height:20px">'+esc(t('preview'))+'</span>':'')
            + '<span class="lr-d num">'+esc(l.d)+'</span>'
            + '<span class="lr-ic">'+ic(lLocked?'lock':'play',15)+'</span></button>';
          }).join('')
        + '</div>';
      }).join('')

    + '<div class="sec-head"><span class="h2">'+esc(t('course.reviews'))+'</span><span class="xs dim">'+num(c.st)+' '+esc(t('students'))+'</span></div>'
    + '<div class="card pad">'
    +   '<div class="row gap12"><div class="center"><div style="font-size:32px;font-weight:800;letter-spacing:-1.5px;line-height:1">'+c.r.toFixed(1)+'</div>'+starsHTML(c.r,'')+'</div>'
    +   '<div class="grow">'+[5,4,3,2,1].map(s=>'<div class="row gap6" style="margin:2px 0"><span class="xs dim" style="width:8px">'+s+'</span><span class="bar thin grow"><i style="width:'+(s===5?74:s===4?18:s===3?5:s===2?2:1)+'%"></i></span></div>').join('')+'</div></div>'
    +   '<div class="divider"></div>'
    +   DATA.reviews.map(rv=>'<div class="review"><div class="rv-h"><span class="avatar sm">'+esc(tx(rv.n)[0])+'</span><span class="grow"><span class="h3" style="font-size:12.5px">'+esc(tx(rv.n))+'</span><span class="xs dim" style="display:block">'+esc(tx(rv.d))+'</span></span>'+starsHTML(rv.r,'')+'</div>'
    +     '<p class="sm mut mt6">'+esc(tx(rv.t))+'</p></div>').join('')
    + '</div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('course.teacher'))+'</span></div>'
    + '<button class="card pad row gap12" style="width:100%;text-align:start" data-go="#/teacher/'+teacher.id+'">'
    +   '<div class="avatar" style="background:linear-gradient(140deg,'+teacher.c1+','+teacher.c2+')">'+esc(tx(teacher.n).split(' ').map(w=>w[0]).slice(0,2).join(' '))+'</div>'
    +   '<div class="grow"><div class="h3">'+esc(tx(teacher.n))+(teacher.v?' <span style="color:var(--a1)">'+ic('check',12)+'</span>':'')+'</div>'
    +     '<div class="xs dim">'+esc(tx(teacher.s))+' · '+num(teacher.st)+' '+esc(t('students'))+'</div></div>'
    +   '<span class="chev">'+ic('chev',16)+'</span></button>'

    + '<div class="sec-head"><span class="h2">'+esc(t('course.similar'))+'</span></div>'
    + '<div class="scroll-x">'+DATA.courses.filter(x=>x.id!==c.id).slice(0,4).map(x=>courseCard(x,{})).join('')+'</div>'

    + '<div class="buy-bar">'
    +   '<div><div class="bb-p">'+esc(price(c.price))+'</div><div style="font-size:10.5px;color:var(--ink3);font-weight:600">'+esc(t('packages.note'))+'</div></div>'
    +   (enrolled
         ? '<button class="btn btn-ok" data-go="#/lesson/1-2?c='+c.id+'">'+ic('play',17)+esc(t('course.continue'))+'</button>'
         : '<button class="btn btn-pri" data-act="enroll" data-id="'+c.id+'">'+esc(t('course.enroll'))+'</button>')
    + '</div>'
    + '</div>';
};

/* ================= lesson ================= */
ICONS.pause = 'M8.4 5h2.6v14H8.4zM13 5h2.6v14H13z';
VIEWS.lesson = (r)=>{
  const c = DATA.courseById(r.q.get('c')||'c1') || DATA.courses[0];
  const parts = String(r.param||'1-1').split('-');
  const ci = Math.min(Math.max(0,(parseInt(parts[0],10)||1)-1), c.ch.length-1);
  const ch = c.ch[ci];
  const li = Math.min(Math.max(0,(parseInt(parts[1],10)||1)-1), ch.ls.length-1);
  const l = ch.ls[li];
  const enrolled = isEnrolled(c.id);
  const locked = !enrolled && !l.free;
  const key = c.id+':'+ci+'-'+li;
  const done = (S.completed||[]).indexOf(key)>=0;
  const nextL = ch.ls[li+1];
  const nextLocked = nextL && !enrolled && !nextL.free;
  const tab = S.lessonTab || 'next';
  S.lessonKey = key;

  const headFor = (withBtn)=> '<div class="lesson-h"><div class="grow">'
    + '<div class="xs dim">'+esc(tx(ch.t))+' · '+esc(t('lessons'))+' '+esc(ci+1)+'.'+esc(li+1)+'</div>'
    + '<div class="h2" style="font-size:17px;margin-top:2px">'+esc(tx(l.t))+'</div>'
    + '<div class="xs dim mt6">'+ic('clock',12)+' '+esc(l.d)+' '+esc(t('min'))+' · '+esc(tx(c.t))+'</div>'
    + '</div>'+(withBtn? '<button class="btn btn-sm '+(done?'btn-ok':'btn-ghost')+'" data-act="complete-lesson" data-id="'+key+'">'+ic('check',14)+esc(done?t('lesson.completed'):t('lesson.complete'))+'</button>' : '')+'</div>';
  const head = headFor(true);

  if(locked){
    return '<div class="stagger">'+coverHTML(c)+headFor(false)
      + '<div class="card pad mt14 center"><div class="li-ic" style="margin:0 auto;width:48px;height:48px;border-radius:16px">'+ic('lock',22)+'</div>'
      + '<div class="h2 mt10">'+esc(t('lesson.locked'))+'</div><p class="sm mut mt6">'+esc(t('lesson.lockedSub'))+'</p>'
      + '<button class="btn btn-pri btn-block mt14" data-act="enroll" data-id="'+c.id+'">'+esc(t('course.enroll'))+' · '+esc(price(c.price))+'</button>'
      + '<button class="btn btn-ghost btn-block mt10" data-go="#/course/'+c.id+'">'+esc(t('t.course'))+'</button></div></div>';
  }

  const tabs = [['next','lesson.next','play'],['attachments','lesson.attachments','doc'],['quiz','lesson.quiz','quiz'],['notes','lesson.notes','edit'],['rating','lesson.rating','star'],['support','lesson.support','headset']];
  let panel = '';
  if(tab==='next'){
    panel = nextL
      ? '<div class="next-card"><div class="cover" style="--c1:'+c.c1+';--c2:'+c.c2+'"><span class="cover-ic">'+ic(c.ic,18)+'</span></div>'
        + '<div class="grow"><div class="xs dim">'+esc(t('lesson.nextLesson'))+'</div><div class="h3 ellip" style="font-size:12.8px">'+esc(tx(nextL.t))+'</div>'
        + '<div class="xs dim mt6">'+esc(nextL.d)+' '+esc(t('min'))+'</div></div>'
        + '<span class="chev">'+ic('chev',16)+'</span></div>'
        + (nextLocked
          ? '<div class="card pad mt10 center"><p class="sm mut">'+esc(t('course.lockedNote'))+'</p><button class="btn btn-soft btn-block mt10" data-act="enroll" data-id="'+c.id+'">'+esc(t('course.enroll'))+'</button></div>'
          : '<button class="btn btn-pri btn-block mt12" data-go="#/lesson/'+(ci+1)+'-'+(li+2)+'?c='+c.id+'">'+esc(t('lesson.next'))+ic('chev',16,S.lang==='ar'?'':'flip')+'</button>')
      : '<div class="card pad center"><p class="sm mut">'+esc(t('lesson.noNext'))+'</p>'
        + '<button class="btn btn-soft btn-block mt10" data-go="#/quiz/q?c='+c.id+'">'+esc(t('lesson.quiz'))+'</button></div>';
  } else if(tab==='attachments'){
    panel = ['attach1','attach2','attach3'].map((k,i)=>'<button class="att-row" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'
      + '<span class="li-ic">'+ic(['doc','doc','video'][i],18)+'</span><span class="grow"><span class="h3" style="font-size:12.8px">'+esc(t('lesson.'+k))+'</span>'
      + '<span class="xs dim" style="display:block">'+esc(['1.2 MB','640 KB','3.4 MB'][i])+'</span></span>'
      + '<span class="chev">'+ic('download',17)+'</span></button>').join('');
  } else if(tab==='quiz'){
    panel = '<div class="card pad"><div class="row gap10"><span class="li-ic">'+ic('quiz',20)+'</span>'
      + '<div class="grow"><div class="h3">'+esc(tx(DATA.quiz.title))+'</div><div class="xs dim">'+DATA.quiz.qs.length+' '+esc(t('quiz.q'))+' · '+esc(t('min'))+' 6</div></div></div>'
      + '<button class="btn btn-pri btn-block mt12" data-go="#/quiz/q?c='+c.id+'">'+esc(t('lesson.quiz'))+'</button></div>';
  } else if(tab==='notes'){
    panel = '<div class="field"><label>'+esc(t('lesson.notes'))+'</label>'
      + '<textarea class="input" id="noteIn" rows="4" placeholder="'+esc(t('lesson.notePh'))+'">'+esc(S.notes[key]||'')+'</textarea></div>'
      + '<button class="btn btn-pri btn-block mt10" data-act="save-note">'+ic('check',16)+esc(t('lesson.saveNote'))+'</button>'
      + '<p class="xs dim center mt10">'+esc(t('demo'))+'</p>';
  } else if(tab==='rating'){
    panel = '<div class="card pad center"><div class="h3">'+esc(t('lesson.rate'))+'</div>'
      + '<div class="row gap8" style="justify-content:center;margin-top:12px">'+[1,2,3,4,5].map(n=>'<button data-act="rate" data-n="'+n+'" style="color:'+(S.rating>=n?'#F5A524':'var(--line)')+'" aria-label="'+n+'">'+star(30)+'</button>').join('')+'</div>'
      + '<p class="sm mut mt10">'+(S.rating? esc(t('lesson.thanks'))+' · '+S.rating+'/5' : esc(t('toast.rating')))+'</p></div>';
  } else {
    panel = '<div class="card pad"><div class="row gap10"><span class="li-ic">'+ic('headset',20)+'</span>'
      + '<div class="grow"><div class="h3">'+esc(t('support.online'))+'</div><div class="xs dim">'+esc(t('support.sub'))+'</div></div></div>'
      + '<div class="btn-row mt12"><button class="btn btn-soft grow" data-go="#/support">'+esc(t('lesson.ask'))+'</button>'
      + '<button class="btn btn-ghost" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('phone',17)+'</button></div></div>';
  }

  return '<div class="stagger">'
    + '<div class="player"><div class="cover" style="--c1:'+c.c1+';--c2:'+c.c2+'"><span class="cover-ic">'+ic(c.ic,56)+'</span></div>'
    +   '<div class="pl-c"><button class="pl-btn" data-act="player" aria-label="'+esc(t('lesson.next'))+'">'+ic('play',26)+'</button></div>'
    +   '<div class="pl-ctrl"><span class="pl-t">03:12</span><span class="bar"><i style="width:34%"></i></span><span class="pl-t">'+esc(l.d)+'</span>'+ic('video',15)+'</div>'
    + '</div>'
    + head
    + '<div class="tabs">'+tabs.map(([k,label,icon])=>'<button class="'+(tab===k?'on':'')+'" data-act="lesson-tab" data-tab="'+k+'">'+ic(icon,14)+esc(t(label))+'</button>').join('')+'</div>'
    + '<div class="panel">'+panel+'</div>'
    + '<button class="btn btn-ghost btn-block mt18" data-go="#/course/'+c.id+'">'+esc(t('t.course'))+'</button>'
    + '</div>';
};

/* ================= quiz ================= */
VIEWS.quiz = (r)=>{
  const c = DATA.courseById(r.q.get('c')||'c1') || DATA.courses[0];
  const q = S.quiz || {i:0, sel:null, ans:[], done:false};
  const qs = DATA.quiz.qs;
  const total = qs.length;
  const score = (q.ans||[]).filter((a,i)=>a===qs[i].a).length;
  const backHref = '#/lesson/2-1?c='+c.id;

  if(q.done){
    const pass = score>=3;
    const pct = Math.round(score/total*100);
    const ring = 2*Math.PI*54;
    let list = '';
    if(q.review){
      list = '<div class="card pad mt14"><div class="h3 mb8">'+esc(t('quiz.review'))+'</div>'
        + qs.map((item,qi)=>{
            const my = (q.ans||[])[qi];
            const ok = my===item.a;
            return '<div class="rev-item"><span style="color:'+(ok?'var(--ok)':'var(--danger)')+';flex:none">'+ic(ok?'check':'x',15)+'</span>'
              + '<div class="grow"><div style="font-weight:600">'+esc(tx(item.t))+'</div>'
              + '<div class="xs dim mt6">'+esc(t('quiz.your'))+': '+esc(tx(item.o[my!=null?my:0]))+'</div>'
              + (ok?'':'<div class="xs mt6" style="color:var(--ok)">'+esc(t('quiz.correctAns'))+': '+esc(tx(item.o[item.a]))+'</div>')
              + '<div class="xs dim mt6">'+esc(tx(item.e))+'</div></div></div>';
          }).join('')
        + '</div>';
    }
    return '<div class="stagger">'
      + '<div class="card pad center mt6"><div class="badge '+(pass?'b-ok':'b-warn')+'">'+esc(pass?t('quiz.passed'):t('quiz.failed'))+'</div>'
      + '<div class="ring"><svg width="132" height="132" viewBox="0 0 132 132">'
      +   '<circle cx="66" cy="66" r="54" fill="none" stroke="var(--line)" stroke-width="10"/>'
      +   '<circle cx="66" cy="66" r="54" fill="none" stroke="'+(pass?'var(--ok)':'var(--warn)')+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+ring+'" stroke-dashoffset="'+(ring-(ring*pct/100))+'"/>'
      + '</svg><div class="rv"><b>'+pct+'%</b><span>'+score+' '+esc(t('quiz.of'))+' '+total+' '+esc(t('quiz.score'))+'</span></div></div>'
      + '<p class="sm mut">'+esc(tx(DATA.quiz.title))+'</p></div>'
      + '<div class="btn-row mt14"><button class="btn btn-pri grow" data-act="quiz-review">'+ic('list',16)+esc(t('quiz.review'))+'</button>'
      +   '<button class="btn btn-ghost" data-act="quiz-again">'+ic('refresh',16)+esc(t('quiz.again'))+'</button></div>'
      + list
      + '<button class="btn btn-soft btn-block mt14" data-go="'+backHref+'">'+esc(t('quiz.back'))+'</button>'
      + '</div>';
  }

  const i = Math.min(q.i||0, total-1);
  const item = qs[i];
  return '<div class="stagger">'
    + '<div class="quiz-top"><span class="xs dim num">'+esc(t('quiz.q'))+' '+(i+1)+' '+esc(t('quiz.of'))+' '+total+'</span>'
    +   '<div class="q-dots">'+qs.map((_,k)=>'<i class="'+(k<i?'done':k===i?'on':'')+'"></i>').join('')+'</div>'
    +   '<span class="pill">'+ic('clock',12)+' 5:48</span></div>'
    + '<div class="q-card"><div class="eyebrow">'+esc(tx(DATA.quiz.title))+'</div>'
    +   '<div class="q-t">'+esc(tx(item.t))+'</div>'
    +   item.o.map((o,oi)=>'<button class="opt '+(q.sel===oi?'sel':'')+'" data-act="quiz-opt" data-i="'+oi+'">'
    +     '<span class="ok-ic">'+(q.sel===oi?ic('check',12):'')+'</span><span class="grow">'+esc(tx(o))+'</span></button>').join('')
    + '</div>'
    + '<button class="btn btn-pri btn-block mt14" data-act="quiz-next">'+esc(i===total-1?t('quiz.finish'):t('quiz.next'))+'</button>'
    + '<button class="btn btn-ghost btn-block mt10" data-go="'+backHref+'">'+esc(t('cancel'))+'</button>'
    + '</div>';
};
VIEWS.quiz.mount = ()=>{
  if(!S.quiz){ S.quiz = {i:0, sel:null, ans:[], done:false}; save(); render(); }
};

/* ================= teachers ================= */
function teacherGrid(){
  const grid = S.teachersView!=='list';
  return DATA.teachers.map(x=>{
    const ini = tx(x.n).split(' ').map(w=>w[0]).slice(0,2).join(' ');
    const sub = tx(x.s);
    return grid
      ? '<button class="t-card" data-go="#/teacher/'+x.id+'"><div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(ini)+'</div>'
        + '<div class="tc-n ellip">'+esc(tx(x.n))+(x.v?' <span style="color:var(--a1)">'+ic('check',11)+'</span>':'')+'</div>'
        + '<div class="tc-s ellip">'+esc(sub)+'</div>'
        + '<div class="row gap6" style="justify-content:center;margin-top:7px">'+starsHTML(x.r,x.r.toFixed(1))+'</div></button>'
      : '<button class="t-list-row" data-go="#/teacher/'+x.id+'"><div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(ini)+'</div>'
        + '<div class="grow"><div class="h3">'+esc(tx(x.n))+(x.v?' <span style="color:var(--a1)">'+ic('check',11)+'</span>':'')+'</div>'
        + '<div class="xs dim">'+esc(sub)+'</div>'
        + '<div class="row gap6 mt6">'+starsHTML(x.r,x.r.toFixed(1))+'<span class="xs dim">· '+num(x.st)+'</span></div></div>'
        + '<span class="chev">'+ic('chev',16)+'</span></button>';
  }).join('');
}
VIEWS.teachers = (r)=>{
  return '<div class="stagger">'
    + '<div class="input-wrap"><span class="in-ic">'+ic('search',18)+'</span><input id="tq" class="input" placeholder="'+esc(t('teachers.search'))+'" aria-label="'+esc(t('teachers.search'))+'"></div>'
    + '<div class="row between mt14"><span class="sm mut"><b class="num">'+DATA.teachers.length+'</b> '+esc(t('teachers.list'))+'</span>'
    +   '<div class="seg" style="width:150px"><button class="'+(S.teachersView!=='list'?'on':'')+'" data-act="teacher-view" data-v="grid">'+ic('grid',14)+esc(t('teachers.grid'))+'</button>'
    +   '<button class="'+(S.teachersView==='list'?'on':'')+'" data-act="teacher-view" data-v="list">'+ic('list',14)+esc(t('teachers.list'))+'</button></div></div>'
    + '<div id="tWrap" class="'+(S.teachersView==='list'?'mt10':'t-grid mt10')+'">'+teacherGrid()+'</div>'
    + '</div>';
};
VIEWS.teachers.mount = ()=>{
  const i = $('#tq'); if(!i) return;
  i.addEventListener('input', ()=>{
    const q = i.value.trim().toLowerCase();
    const w = $('#tWrap'); if(!w) return;
    const list = DATA.teachers.filter(x=> (tx(x.n)+' '+tx(x.s)).toLowerCase().indexOf(q)>=0);
    w.innerHTML = list.length ? (S.teachersView==='list'
      ? list.map(x=>'<button class="t-list-row" data-go="#/teacher/'+x.id+'"><div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(tx(x.n).split(' ').map(y=>y[0]).slice(0,2).join(' '))+'</div><div class="grow"><div class="h3">'+esc(tx(x.n))+'</div><div class="xs dim">'+esc(tx(x.s))+'</div></div><span class="chev">'+ic('chev',16)+'</span></button>').join('')
      : list.map(x=>'<button class="t-card" data-go="#/teacher/'+x.id+'"><div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(tx(x.n).split(' ').map(y=>y[0]).slice(0,2).join(' '))+'</div><div class="tc-n ellip">'+esc(tx(x.n))+'</div><div class="tc-s ellip">'+esc(tx(x.s))+'</div></button>').join(''))
      : '<div class="empty" style="grid-column:1/-1">'+ic('search',26)+'<div class="sm">'+esc(t('courses.empty'))+'</div></div>';
  });
};

/* ================= teacher ================= */
VIEWS.teacher = (r)=>{
  const x = DATA.teacherById(r.param) || DATA.teachers[0];
  const courses = DATA.coursesOfTeacher(x.id);
  return '<div class="stagger">'
    + '<div class="card pad-l"><div class="t-profile">'
    +   '<div class="avatar" style="background:linear-gradient(140deg,'+x.c1+','+x.c2+')">'+esc(tx(x.n).split(' ').map(w=>w[0]).slice(0,2).join(' '))+'</div>'
    +   '<div><div class="h2">'+esc(tx(x.n))+' '+(x.v?'<span style="color:var(--a1)">'+ic('check',15)+'</span>':'')+'</div>'
    +   '<div class="xs dim">'+esc(tx(x.s))+'</div></div>'
    +   '<div class="row gap8 mt6">'+starsHTML(x.r,x.r.toFixed(1))+'</div>'
    +   '<div class="t-stats"><div><b class="num">'+num(x.st)+'</b><span>'+esc(t('students'))+'</span></div>'
    +     '<div><b class="num">'+x.exp+'</b><span>'+esc(t('teacher.exp'))+'</span></div>'
    +     '<div><b class="num">'+courses.length+'</b><span>'+esc(t('course'))+'</span></div></div>'
    +   '<div class="btn-row mt14" style="width:100%"><button class="btn btn-pri grow" data-act="follow">'+esc(t('teacher.follow'))+'</button>'
    +     '<button class="btn btn-ghost" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('chat',18)+'</button></div>'
    + '</div></div>'
    + '<div class="sec-head"><span class="h2">'+esc(t('teacher.about'))+'</span></div>'
    + '<p class="sm mut">'+esc(tx(x.bio))+'</p>'
    + '<div class="sec-head"><span class="h2">'+esc(t('teacher.courses'))+'</span><span class="xs dim">'+courses.length+' '+esc(t('courses'))+'</span></div>'
    + '<div class="course-list">'+courses.map(c=>courseCard(c,{wide:true,list:true})).join('')+'</div>'
    + '</div>';
};

/* ================= packages ================= */
VIEWS.packages = (r)=>{
  return '<div class="stagger">'
    + '<div class="card pad-l" style="background:var(--grad);border:0;color:#fff;box-shadow:var(--sh)">'
    +   '<div class="badge" style="background:rgba(255,255,255,.22);color:#fff">'+ic('sparkles',12)+esc(t('packages.best'))+'</div>'
    +   '<div class="h2 mt10" style="font-size:20px">'+esc(t('packages.title'))+'</div>'
    +   '<p class="sm mt6" style="opacity:.85">'+esc(t('packages.sub'))+'</p></div>'
    + DATA.packages.map(p=>{
        const cs = p.ids.map(id=>DATA.courseById(id)).filter(Boolean);
        return '<div class="pack mt14"><div class="cover" style="--c1:'+p.c1+';--c2:'+p.c2+'"><span class="cover-ic">'+ic(p.ic,52)+'</span>'
          + '<div class="cover-tags"><span class="badge b-glass">'+esc(t('packages.tag'))+'</span>'+(p.best?'<span class="badge b-grad">'+esc(t('packages.best'))+'</span>':'')+'</div>'
          + '<div class="pk-b"><div class="pk-t">'+esc(tx(p.t))+'</div><div class="pk-s">'+esc(tx(p.sub))+' · '+cs.length+' '+esc(t('packages.courses'))+'</div>'
          + '<div class="pk-p"><b>'+esc(price(p.price))+'</b>'+(p.old>p.price?'<s>'+esc(price(p.old))+'</s><span class="badge" style="background:rgba(255,255,255,.22);color:#fff">'+esc(t('packages.save'))+' '+esc(price(p.old-p.price))+'</span>':'')+'</div></div></div>'
          + '<div class="pk-foot"><div class="grow"><div class="xs dim">'+esc(t('packages.included'))+'</div>'
          + cs.map(c=>'<div class="xs ellip" style="margin-top:2px">• '+esc(tx(c.t))+'</div>').join('')+'</div>'
          + '<button class="btn btn-pri btn-sm" style="height:42px;padding:0 16px" data-act="enroll" data-id="'+p.ids[0]+'">'+esc(t('packages.subscribe'))+'</button></div></div>';
      }).join('')
    + '<p class="xs dim center mt14">'+esc(t('packages.note'))+'</p>'
    + '</div>';
};

/* ================= store ================= */
function prodCard(p){
  return '<div class="prod"><div class="cover" style="--c1:'+p.c1+';--c2:'+p.c2+'"><span class="cover-ic">'+ic(p.ic,34)+'</span></div>'
    + '<div class="pd-b"><div class="pd-t clamp2">'+esc(tx(p.t))+'</div>'
    + '<div class="pd-p"><span class="price">'+esc(price(p.price))+'</span>'
    + '<button class="btn btn-pri btn-sm" data-act="cart" data-id="'+p.id+'">'+esc(t('store.buy'))+'</button></div></div></div>';
}
VIEWS.store = (r)=>{
  const cats = [['all',t('all')],['books',t('store.cat.books')],['notes',t('store.cat.notes')],['gear',t('store.cat.gear')]];
  const cur = S.storeCat || 'all';
  const list = DATA.products.filter(p=> cur==='all' || p.cat===cur);
  return '<div class="stagger">'
    + '<div class="card pad" style="background:var(--grad);border:0;color:#fff;box-shadow:var(--sh)">'
    +   '<div class="h2" style="font-size:19px">'+esc(t('store.title'))+'</div>'
    +   '<p class="sm mt6" style="opacity:.86">'+esc(t('store.sub'))+'</p></div>'
    + '<div class="filter-row">'+cats.map(([k,label])=>'<button class="chip '+(cur===k?'on':'')+'" data-act="store-filter" data-cat="'+k+'">'+esc(label)+'</button>').join('')+'</div>'
    + '<div class="prod-grid">'+list.map(p=>prodCard(p)).join('')+'</div>'
    + '<p class="xs dim center mt18">'+esc(t('demo'))+'</p>'
    + '</div>';
};

/* ================= account ================= */
VIEWS.account = (r)=>{
  const me = DATA.profile;
  const mine = Object.keys(S.enrolled||{}).map(id=>DATA.courseById(id)).filter(Boolean);
  const unread = DATA.notifications.filter(n=>(S.read||[]).indexOf(n.id)<0).length;
  const rows = [
    ['#/mycourses','account.myCourses','book','var(--a1)', mine.length],
    ['#/saved','account.saved','bookmark','var(--a2)', (S.saved||[]).length],
    ['#/notifications','account.notifications','bell','var(--a3)', unread],
    ['#/wallet','account.wallet','wallet','var(--ok)', null],
    ['#/settings','account.settings','gear','var(--a1)', null],
    ['#/support','account.support','headset','var(--a2)', null],
    ['#/admin','account.admin','chart','var(--a3)', null]
  ];
  return '<div class="stagger">'
    + '<div class="prof-card"><div class="row gap12">'
    +   '<div class="avatar lg">'+esc(tx(me.initials))+'</div>'
    +   '<div class="grow"><div class="pc-n">'+esc(tx(me.name))+'</div><div class="pc-s">'+esc(t('account.sub'))+'</div></div>'
    +   '<button class="icon-btn" style="background:rgba(255,255,255,.2);border-color:rgba(255,255,255,.3);color:#fff" data-act="toast" data-msg="'+esc(t('toast.soon'))+'" aria-label="'+esc(t('account.edit'))+'">'+ic('edit',17)+'</button>'
    + '</div>'
    + '<div class="pc-badges"><span>'+ic('award',11)+' '+esc(t('account.sub'))+'</span><span>'+ic('fire',11)+' '+me.streak+' '+esc(t('home.streak'))+'</span></div></div>'

    + '<div class="wallet-strip">'
    +   '<button data-go="#/wallet"><div class="ws-l">'+esc(t('wallet.points'))+'</div><div class="ws-v num">'+num(me.points)+'<small>'+esc(t('account.points'))+'</small></div></button>'
    +   '<button data-go="#/wallet"><div class="ws-l">'+esc(t('wallet.balance'))+'</div><div class="ws-v num">'+num(DATA.wallet.balance)+'<small>'+esc(t('account.balance'))+'</small></div></button>'
    + '</div>'

    + '<div class="card pad mt12"><div class="row between"><span class="h3">'+esc(t('account.progress'))+'</span><span class="price">'+me.progress+'%</span></div>'
    +   '<div class="bar mt10"><i style="width:'+me.progress+'%"></i></div>'
    +   '<div class="row between mt6"><span class="xs dim">'+mine.length+' '+esc(t('courses'))+'</span><span class="xs dim">'+me.hours+' '+esc(t('hours'))+'</span></div></div>'

    + '<div class="card pad mt12" style="padding:2px 14px">'
    + rows.map(([href,key,icon,color,badge])=>
        '<button class="list-row" data-go="'+href+'"><span class="li-ic" style="color:'+color+';background:color-mix(in srgb,'+color+' 13%,transparent)">'+ic(icon,18)+'</span>'
        + '<span class="grow h3" style="font-size:13.5px">'+esc(t(key))+'</span>'
        + (badge? '<span class="pill">'+badge+'</span>':'')
        + '<span class="chev">'+ic('chev',16)+'</span></button>').join('')
    + '</div>'
    + '<button class="btn btn-ghost btn-block mt14" data-act="logout" style="color:var(--danger)">'+ic('logout',17)+esc(t('account.logout'))+'</button>'
    + '<p class="xs dim center mt14">'+esc(t('brand'))+' · '+esc(t('settings.version'))+'</p>'
    + '</div>';
};

/* ================= my courses / saved ================= */
VIEWS.mycourses = ()=>{
  const mine = Object.keys(S.enrolled||{}).map(id=>DATA.courseById(id)).filter(Boolean);
  return '<div class="stagger">'
    + (mine.length ? '<div class="course-list">'+mine.map(c=>courseCard(c,{wide:true,list:true,my:true})).join('')+'</div>'
      : '<div class="empty">'+ic('book',30)+'<div class="sm">'+esc(t('courses.empty'))+'</div></div>')
    + '<button class="btn btn-soft btn-block mt14" data-go="#/courses">'+esc(t('account.viewAll'))+'</button>'
    + '</div>';
};
VIEWS.saved = ()=>{
  const list = (S.saved||[]).map(id=>DATA.courseById(id)).filter(Boolean);
  return '<div class="stagger">'
    + (list.length ? '<div class="course-list">'+list.map(c=>courseCard(c,{wide:true,list:true})).join('')+'</div>'
      : '<div class="empty">'+ic('bookmark',30)+'<div class="sm">'+esc(t('courses.empty'))+'</div></div>')
    + '<button class="btn btn-soft btn-block mt14" data-go="#/courses">'+esc(t('account.viewAll'))+'</button>'
    + '</div>';
};

/* ================= notifications ================= */
VIEWS.notifications = ()=>{
  const unread = DATA.notifications.filter(n=>(S.read||[]).indexOf(n.id)<0).length;
  return '<div class="stagger">'
    + '<div class="row between mb12"><span class="sm mut">'+unread+' '+esc(t('account.unread'))+'</span>'
    +   '<button class="sort-btn" data-act="notif-all">'+ic('check',14)+esc(t('notif.markAll'))+'</button></div>'
    + DATA.notifications.map(n=>{
        const read = (S.read||[]).indexOf(n.id)>=0;
        return '<button class="notif '+(read?'':'unread')+'" data-act="notif-read" data-id="'+n.id+'">'
        + '<span class="li-ic">'+ic(n.ic,18)+'</span>'
        + '<span class="grow"><span class="nt">'+esc(tx(n.t))+'</span><span class="nb">'+esc(tx(n.b))+'</span><span class="nm">'+esc(tx(n.d))+'</span></span>'
        + (read?'':'<i class="nd"></i>')+'</button>';
      }).join('')
    + '</div>';
};

/* ================= wallet ================= */
VIEWS.wallet = ()=>{
  return '<div class="stagger">'
    + '<div class="bal-card"><div class="bl-l">'+esc(t('wallet.balance'))+'</div>'
    +   '<div class="bl-v num">'+num(DATA.wallet.balance)+' <span style="font-size:14px;font-weight:700">'+esc(t('egp'))+'</span></div>'
    +   '<div class="row gap8 mt14"><button class="btn btn-sm" style="background:rgba(255,255,255,.22);color:#fff" data-act="topup">'+ic('plus',14)+esc(t('wallet.topup'))+'</button>'
    +   '<span class="pill" style="background:rgba(255,255,255,.18);color:#fff">'+ic('sparkles',12)+num(DATA.wallet.points)+' '+esc(t('account.points'))+'</span></div></div>'
    + '<div class="card pad mt12"><div class="row gap10"><span class="li-ic">'+ic('sparkles',18)+'</span>'
    +   '<div class="grow"><div class="h3" style="font-size:13px">'+esc(t('wallet.points'))+'</div><div class="xs dim">'+esc(t('wallet.pointsNote'))+'</div></div>'
    +   '<span class="price">'+num(DATA.wallet.points)+'</span></div>'
    +   '<div class="bar mt10"><i style="width:'+Math.round((DATA.wallet.points%365)/365*100)+'%"></i></div>'
    +   '<div class="xs dim mt6">'+num(DATA.wallet.points%365)+' / 365</div></div>'
    + '<div class="sec-head"><span class="h2">'+esc(t('wallet.history'))+'</span></div>'
    + '<div class="card pad" style="padding:4px 14px">'
    + DATA.wallet.tx.map(x=>'<div class="tx"><span class="li-ic '+(x.v>0?'ok':'')+'">'+ic(x.v>0?'plus':'card',17)+'</span>'
      + '<span class="grow"><span class="tx-t">'+esc(tx(x.t))+'</span><span class="tx-d">'+esc(tx(x.d))+'</span></span>'
      + '<span class="tx-v '+(x.v>0?'plus':'')+'">'+(x.v>0?'+':'')+esc(price(Math.abs(x.v)))+'</span></div>').join('')
    + '</div></div>';
};

/* ================= settings ================= */
VIEWS.settings = ()=>{
  return '<div class="stagger">'
    + '<div class="set-group"><div class="gh">'+esc(t('settings.appearance'))+'</div>'
    +   '<div class="set-row"><span class="li-ic">'+ic('moon',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.dark'))+'</span><span class="sr-s">'+esc(t('settings.darkSub'))+'</span></span>'
    +     '<button class="switch '+(S.theme==='dark'?'on':'')+'" data-act="theme" data-theme="'+(S.theme==='dark'?'light':'dark')+'" aria-label="'+esc(t('settings.dark'))+'" aria-pressed="'+(S.theme==='dark')+'"></button></div>'
    +   '<div class="set-row" style="flex-wrap:wrap"><span class="li-ic">'+ic('sparkles',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.accent'))+'</span><span class="sr-s">'+esc(t('settings.accentSub'))+'</span></span>'
    +     '<div class="swatches" style="width:100%;margin-top:10px;padding-inline-start:2px">'+Object.keys(ACCENTS).map(k=>
            '<button class="swatch '+(S.accent===k?'on':'')+'" data-act="accent" data-accent="'+k+'" title="'+esc(tx(ACCENTS[k].n))+'" aria-label="'+esc(tx(ACCENTS[k].n))+'" style="background:linear-gradient(135deg,'+ACCENTS[k].a1+','+ACCENTS[k].a2+' 55%,'+ACCENTS[k].a3+')"></button>').join('')+'</div></div>'
    +   '<div class="set-row"><span class="li-ic">'+ic('globe',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.lang'))+'</span><span class="sr-s">'+esc(t('settings.langSub'))+'</span></span>'
    +     '<div class="seg" style="width:130px"><button class="'+(S.lang==='ar'?'on':'')+'" data-act="lang" data-lang="ar">العربية</button><button class="'+(S.lang==='en'?'on':'')+'" data-act="lang" data-lang="en">EN</button></div></div>'
    +   '<div class="set-row"><span class="li-ic">'+ic('video',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.motion'))+'</span><span class="sr-s">'+esc(t('settings.motionSub'))+'</span></span>'
    +     '<button class="switch '+(S.motion?'on':'')+'" data-act="motion" aria-label="'+esc(t('settings.motion'))+'" aria-pressed="'+(S.motion?'true':'false')+'"></button></div>'
    + '</div>'
    + '<div class="set-group"><div class="gh">'+esc(t('settings.account'))+'</div>'
    +   '<button class="set-row" style="width:100%;text-align:start" data-act="toast" data-msg="'+esc(t('toast.soon'))+'"><span class="li-ic">'+ic('user',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.profile'))+'</span><span class="sr-s">'+esc(tx(DATA.profile.name))+'</span></span><span class="chev">'+ic('chev',16)+'</span></button>'
    +   '<button class="set-row" style="width:100%;text-align:start" data-act="toast" data-msg="'+esc(t('toast.soon'))+'"><span class="li-ic">'+ic('lock',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.pass'))+'</span></span><span class="chev">'+ic('chev',16)+'</span></button>'
    +   '<button class="set-row" style="width:100%;text-align:start" data-act="toast" data-msg="'+esc(t('toast.soon'))+'"><span class="li-ic">'+ic('shield',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('settings.privacy'))+'</span></span><span class="chev">'+ic('chev',16)+'</span></button>'
    + '</div>'
    + '<div class="set-group"><div class="gh">'+esc(t('settings.about'))+'</div>'
    +   '<div class="set-row"><span class="li-ic">'+ic('sparkles',18)+'</span><span class="grow"><span class="sr-t">'+esc(t('brand'))+'</span><span class="sr-s">'+esc(t('settings.version'))+'</span></span></div>'
    +   '<button class="set-row" style="width:100%;text-align:start" data-act="reset"><span class="li-ic" style="background:color-mix(in srgb,var(--danger) 12%,transparent);color:var(--danger)">'+ic('refresh',18)+'</span><span class="grow"><span class="sr-t" style="color:var(--danger)">'+esc(t('settings.reset'))+'</span></span></button>'
    + '</div>'
    + '<p class="xs dim center mt14">'+esc(t('demo'))+'</p>'
    + '</div>';
};

/* ================= support ================= */
VIEWS.support = ()=>{
  const chat = (S.chat||[]);
  const faq = [['q1','a1'],['q2','a2'],['q3','a3']];
  return '<div class="stagger">'
    + '<div class="card pad-l"><div class="row gap12"><span class="avatar" style="background:var(--grad)">'+ic('headset',20)+'</span>'
    +   '<div class="grow"><div class="h3">'+esc(t('support.title'))+'</div><div class="xs dim">'+esc(t('support.sub'))+'</div></div>'
    +   '<span class="badge b-ok">'+esc(t('support.online'))+'</span></div>'
    +   '<div class="btn-row mt14"><button class="btn btn-soft grow" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('phone',16)+esc(t('support.call'))+'</button>'
    +   '<button class="btn btn-ghost grow" data-act="toast" data-msg="'+esc(t('toast.soon'))+'">'+ic('chat',16)+esc(t('support.whatsapp'))+'</button></div></div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('support.topics'))+'</span></div>'
    + '<div class="row wrap gap8">'+['topic1','topic2','topic3','topic4'].map(k=>'<button class="chip" data-act="topic" data-msg="'+esc(t('support.'+k))+'">'+esc(t('support.'+k))+'</button>').join('')+'</div>'

    + '<div class="chat-box mt14" id="chatBox">'
    + DATA.support.seed.map(m=>'<div class="msg '+(m.in?'in':'out')+'">'+esc(tx(m.t))+'<span class="mt">'+esc(m.in?'Sara':'You')+'</span></div>').join('')
    + chat.map(m=>'<div class="msg '+(m.in?'in':'out')+'">'+esc(m.t)+'<span class="mt">'+esc(m.in?'Sara':'You')+'</span></div>').join('')
    + '</div>'
    + '<div class="chat-in"><input id="chatIn" class="input" placeholder="'+esc(t('support.write'))+'" aria-label="'+esc(t('support.write'))+'">'
    +   '<button class="send" data-act="chat-send" aria-label="'+esc(t('support.send'))+'">'+ic('send',19)+'</button></div>'

    + '<div class="sec-head"><span class="h2">'+esc(t('support.faq'))+'</span></div>'
    + faq.map(([q,a],i)=>'<div class="faq"><button data-act="faq" data-i="'+i+'"><span class="grow">'+esc(t('support.'+q))+'</span>'
      + '<span style="transform:rotate('+(S.faq===i?'180deg':'0')+')">'+ic('chevD',16)+'</span></button>'
      + (S.faq===i? '<div class="fa">'+esc(t('support.'+a))+'</div>':'')+'</div>').join('')
    + '</div>';
};
VIEWS.support.mount = ()=>{
  const b = $('#chatBox'); if(b) b.scrollTop = b.scrollHeight;
};

/* ================= admin ================= */
VIEWS.admin = ()=>{
  const range = S.adminRange || 'week';
  const vals = DATA.admin.chart[range] || DATA.admin.chart.week;
  const max = Math.max.apply(null, vals);
  const labels = S.lang==='ar'
    ? (range==='week'?['س','ح','ن','ث','ر','خ','ج']:range==='today'?['٩','١١','١','٣','٥','٧','٩']:['١','٤','٨','١٢','١٦','٢٠','٢٤','٢٨','١','٤','٨','١٢'])
    : (range==='week'?['S','M','T','W','T','F','S']:range==='today'?['9','11','1','3','5','7','9']:['1','4','8','12','16','20','24','28','1','4','8','12']);
  const kpi = DATA.admin.kpi;
  return '<div class="stagger">'
    + '<div class="seg">'+[['today','admin.today'],['week','admin.week'],['month','admin.month']].map(([k,l])=>
        '<button class="'+(range===k?'on':'')+'" data-act="admin-range" data-r="'+k+'">'+esc(t(l))+'</button>').join('')+'</div>'
    + '<div class="kpi-grid mt14">'
    +   '<div class="kpi"><div class="kv num">'+num(kpi.st)+'</div><div class="kl">'+esc(t('admin.students'))+'</div><div class="kd">'+ic('chevD',11)+' 8.4%</div></div>'
    +   '<div class="kpi"><div class="kv num">'+num(kpi.rev)+'<small>'+esc(t('egp'))+'</small></div><div class="kl">'+esc(t('admin.revenue'))+'</div><div class="kd">'+ic('chevD',11)+' 12.1%</div></div>'
    +   '<div class="kpi"><div class="kv num">'+kpi.comp+'<small>%</small></div><div class="kl">'+esc(t('admin.completion'))+'</div><div class="kd dn">'+ic('chevD',11)+' 2.3%</div></div>'
    +   '<div class="kpi"><div class="kv num">'+kpi.act+'</div><div class="kl">'+esc(t('admin.active'))+'</div><div class="kd">'+ic('chevD',11)+' 3</div></div>'
    + '</div>'
    + '<div class="card pad mt12"><div class="row between"><span class="h3">'+esc(t('admin.revenueChart'))+'</span><span class="pill">'+esc(t('admin.demoNote'))+'</span></div>'
    +   '<div class="chart">'+vals.map((v,i)=>'<div class="cb '+(i===vals.length-2?'on':'')+'"><i style="height:'+Math.max(6,Math.round(v/max*100))+'%"></i><span>'+esc(labels[i]||'')+'</span></div>').join('')+'</div></div>'
    + '<div class="sec-head"><span class="h2">'+esc(t('admin.topCourses'))+'</span></div>'
    + '<div class="card pad" style="padding:2px 14px">'
    + DATA.admin.top.map((id,i)=>{const c=DATA.courseById(id); return '<button class="list-row" data-go="#/course/'+id+'">'
        + '<span class="li-ic" style="background:color-mix(in srgb,'+c.c1+' 16%,transparent);color:'+c.c1+'">'+ic(c.ic,17)+'</span>'
        + '<span class="grow"><span class="h3 ellip" style="font-size:12.5px;display:block">'+esc(tx(c.t))+'</span>'
        + '<span class="xs dim">'+num(Math.round(c.st/4))+' '+esc(t('admin.enrollments'))+'</span></span>'
        + '<span class="price">'+esc(price(Math.round(c.price*c.st/12)))+'</span></button>';}).join('')
    + '</div>'
    + '<div class="sec-head"><span class="h2">'+esc(t('admin.latest'))+'</span></div>'
    + '<div class="card pad"><table class="tbl"><thead><tr><th>'+esc(t('admin.name'))+'</th><th>'+esc(t('admin.grade'))+'</th><th>'+esc(t('admin.status'))+'</th></tr></thead><tbody>'
    + DATA.admin.students.map(s=>'<tr><td><span class="who"><span class="avatar sm" style="width:26px;height:26px;font-size:10px">'+esc(tx(s.n)[0])+'</span>'+esc(tx(s.n))+'</span></td>'
      + '<td class="xs dim">'+esc(tx(s.g))+'</td>'
      + '<td><span class="badge '+(s.s==='new'?'b-grad':'b-ok')+'" style="height:20px">'+esc(t(s.s==='new'?'admin.new':'admin.active2'))+'</span></td></tr>').join('')
    + '</tbody></table></div>'
    + '<p class="xs dim center mt14">'+esc(t('admin.demoNote'))+'</p>'
    + '</div>';
};

/* ================= extra actions ================= */
ACT.role = (el)=>{ S.role = el.dataset.role; save(); render(); };
ACT.login = ()=>{ go('#/home'); toast(t('toast.login')); };
ACT.guest = ()=>{ go('#/home'); toast(t('toast.login')); };
ACT.player = (el)=>{
  const w = el.closest('.player'); if(!w) return;
  const on = w.classList.toggle('playing');
  const bar = w.querySelector('.pl-ctrl .bar > i');
  if(bar) bar.style.width = on ? '62%' : '34%';
  el.innerHTML = ic(on?'pause':'play', 26);
};
ACT['locked-lesson'] = ()=>{
  const r = route();
  const c = DATA.courseById(r.param) || DATA.courses[0];
  sheet('<div class="center" style="padding:6px 4px"><div class="li-ic" style="margin:0 auto;width:50px;height:50px;border-radius:16px">'+ic('lock',22)+'</div>'
    + '<h3 class="h2 mt12">'+esc(t('lesson.locked'))+'</h3><p class="sm mut mt6">'+esc(t('lesson.lockedSub'))+'</p></div>'
    + '<button class="btn btn-pri btn-block mt14" data-act="enroll" data-id="'+c.id+'">'+esc(t('course.enroll'))+' · '+esc(price(c.price))+'</button>'
    + '<button class="btn btn-ghost btn-block mt10" data-act="sheet-close">'+esc(t('cancel'))+'</button>');
};
ACT['store-filter'] = (el)=>{ S.storeCat = el.dataset.cat; save(); render(); };
ACT.faq = (el)=>{ const i = Number(el.dataset.i); S.faq = (S.faq===i ? -1 : i); save(); render(); };
ACT.topic = (el)=>{
  const msg = el.dataset.msg || '';
  (S.chat = S.chat||[]).push({in:false, t:msg, ts:Date.now()});
  save(); render();
  setTimeout(()=>{ (S.chat=S.chat||[]).push({in:true, t:t('support.autoReply'), ts:Date.now()}); save(); render(); }, 900);
};
