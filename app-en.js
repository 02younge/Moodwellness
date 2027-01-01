/* Mood Wellness English public site (en.html). Mirrors the Korean site's public structure and class finder. */
const MW_CONFIG = Object.freeze({
  url: 'https://hmdlrjzgzefuylfljdlc.supabase.co',
  key: 'sb_publishable_n7kO1KIYQGuGoH4RZ6E0Ww_FRQZpEqW',
  spa: 'https://map.naver.com/p/entry/place/37278584',
  center: 'http://pf.kakao.com/_qNxbnn/chat',
  email: 'moodwellness@kakao.com'
});
/* Tag values stay in Korean because they are stored in the database; they are shown in English. */
const MW_TAGS = ['힐링','체형교정','바디라인','근력·체력','유연성·가동성','리듬감','섬세한 집중','교류','에너제틱'];
const MW_DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const MW_DAYS_KO = ['월','화','수','목','금','토','일'];
const MW_STATUS = {recruiting:'Open for enrollment', full:'Full · waitlist inquiries', upcoming:'Opening soon', ended:'Ended'};
const MW_TRIAL = {available:'Trial available', unavailable:'No separate trial class', inquiry:'Trial details after consultation'};
const MW_CATEGORY = {private:'Private care', regular:'Regular crew', oneday:'One-day class', spa:'Massage & spa'};
const mwState = {programs:[], sessions:[], profiles:[], db:null, answers:{}, step:0};

function el(tag, cls, text){const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n;}
function button(text, fn, primary=false){const b=el('button','mw-btn'+(primary?' primary':''),text); b.type='button'; b.addEventListener('click',fn); return b;}
function link(text, url, primary=false){const a=el('a','mw-btn'+(primary?' primary':''),text); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; return a;}
function safeLink(url){try{const u=new URL(url); return u.protocol==='https:'||u.protocol==='http:'?u.href:null;}catch{return null;}}
function photo(url, cls, alt){const u=safeLink(url); if(!u)return el('div','mw-placeholder','Mood Wellness'); const img=el('img',cls); img.src=u; img.alt=alt; img.loading='lazy'; img.addEventListener('error',()=>img.replaceWith(el('div','mw-placeholder','Mood Wellness')),{once:true}); return img;}
function message(node, text, error=false){node.textContent=text; node.className='mw-message'+(error?' mw-error':''); node.hidden=false;}

/* Korean text coming from the database is translated by visitor-en.js; unknown text is shown as is. */
function dbText(value){
  if(value==null) return '';
  const text=String(value);
  return typeof window.mwEnText==='function' ? window.mwEnText(text) : text;
}
function programTitle(p){
  const raw=String(p.title||'').trim();
  return typeof window.mwEnTitle==='function' ? window.mwEnTitle(raw) : dbText(raw);
}
function tagLabel(tag){return dbText(tag);}
function teacherLabel(name){return dbText(name);}

function activeDates(s){const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); return (!s.end_date||s.end_date>=today)&&s.status!=='ended';}
function currentSlots(p){return mwState.sessions.filter(s=>s.program_id===p.id&&activeDates(s)).sort((a,b)=>a.weekday-b.weekday||a.start_time.localeCompare(b.start_time));}
function scheduleDayOfDate(d){const t=new Date(d+'T00:00:00Z'); return Number.isNaN(t.getTime())?'':MW_DAYS[(t.getUTCDay()+6)%7];}
function slotScheduleText(s){const time=s.start_time.slice(0,5)+'–'+s.end_time.slice(0,5); if(s.start_date&&s.end_date&&s.start_date===s.end_date)return `${s.start_date} (${scheduleDayOfDate(s.start_date)}) ${time}`; return `${MW_DAYS[s.weekday-1]} ${time}${s.start_date?' (from '+s.start_date+')':''}`;}
function bookingLabel(url){return /booking\.naver\.com/i.test(url||'')?'Book on Naver':'Book now';}
function scheduleText(p){const slots=currentSlots(p); const list=slots.map(slotScheduleText).join(' / '); if(p.always_bookable)return list?'Always bookable · Fixed sessions '+list:'Always bookable · Book for your preferred date'; return list||'Ask the instructor for the schedule';}
function tagList(p){const wrap=el('div','mw-tags'); (p.tags||[]).forEach(t=>wrap.append(el('span','mw-tag','#'+tagLabel(t)))); return wrap;}
function teacherNameLink(p){const profile=publicProfiles().find(t=>t.owner_id===p.owner_id); if(!profile)return el('span','coach',teacherLabel(p.teacher_name)); const b=button(teacherLabel(p.teacher_name)+' · About instructor',()=>{closeDialog('mw-detail'); if(location.hash==='#teacher/'+profile.owner_id)teacherRoute(); else location.hash='teacher/'+profile.owner_id;}); b.className='mw-teacher-link'; return b;}

const eventPriceNote = 'Event discounts are shared during consultation.';
function isMovementTrial(program){return program.category==='private'&&program.title==='MOVEMENT SESSION';}
function priceLabel(program){return isMovementTrial(program)?'Trial price':'Regular price per session';}
function priceAmount(program){return '₩'+Number(program.normal_price).toLocaleString('en-US');}
function priceText(program){return priceLabel(program)+' '+priceAmount(program);}

function renderCard(p, action){
  const c=el('article','program-card');
  c.append(photo(p.image_url,'mw-card-photo',programTitle(p)),teacherNameLink(p),el('h3','',programTitle(p)),el('div','mw-status',MW_STATUS[p.status]||p.status),el('p','schedule',scheduleText(p)),el('p','description',dbText(p.description||'').slice(0,160)),el('p','mw-trial-badge',MW_TRIAL[p.trial_status]||MW_TRIAL.inquiry));
  if(p.always_bookable)c.append(el('p','mw-trial-badge','Always bookable'));
  c.append(tagList(p));
  if(['private','regular','oneday'].includes(p.category)&&p.normal_price!=null){
    const pr=el('div','price'); pr.append(el('span','',priceLabel(p)),el('strong','',priceAmount(p))); c.append(pr);
    if(!isMovementTrial(p))c.append(el('small','mw-price-note',eventPriceNote));
  }
  const bookUrl=safeLink(p.booking_url); if(bookUrl)c.append(link(bookingLabel(bookUrl),bookUrl,true));
  c.append(action ?? button('View class details',()=>showDetail(p),!bookUrl));
  return c;
}

function publicProfiles(){return (mwState.profiles||[]).filter(p=>p.published&&p.approval_status==='approved');}
function renderTeachers(){
  const box=document.getElementById('mw-teachers'); box.replaceChildren();
  publicProfiles().forEach(p=>{
    const name=dbText(p.display_name);
    const card=el('article','teacher mw-teacher-card');
    card.append(photo(p.image_url,'mw-teacher-photo',name+' profile'),el('h3','',name),el('p','',dbText(p.headline)),tagList(p));
    const a=el('a','mw-btn','View instructor profile'); a.href='#teacher/'+p.owner_id; card.append(a); box.append(card);
  });
  if(!box.children.length)box.append(el('p','mw-muted','Instructor profiles are being prepared. Please contact the studio for classes and instructor consultations.'));
}
function showTeacherProfile(p){
  const name=dbText(p.display_name);
  const body=dialog('mw-teacher',name);
  body.append(photo(p.image_url,'mw-teacher-portrait',name+' profile'),el('h3','mw-heading',name),el('p','',dbText(p.headline)),tagList(p));
  if(p.bio)body.append(el('h4','','About'),el('p','mw-detail-copy',dbText(p.bio)));
  if(p.career)body.append(el('h4','','Experience & credentials'),el('p','mw-detail-copy',dbText(p.career)));
  const inquiry=safeLink(p.inquiry_url);
  if(inquiry)body.append(link('Contact this instructor directly',inquiry,true));
  else body.append(el('p','mw-muted','A direct inquiry link for this instructor is being prepared.'),link('Ask the studio about classes',MW_CONFIG.center,true));
  body.append(el('h4','','Classes in progress'));
  const classes=mwState.programs.filter(c=>c.owner_id===p.owner_id&&c.published&&c.approval_status==='approved'&&['recruiting','full'].includes(c.status));
  const grid=el('div','program-grid');
  classes.forEach(c=>{const card=renderCard(c); card.querySelector('button:last-child')?.addEventListener('click',()=>closeDialog('mw-teacher')); grid.append(card);});
  if(!classes.length)grid.append(el('p','mw-muted','No public classes right now. Please ask about upcoming schedules.'));
  body.append(grid);
}
function teacherRoute(){
  if(!location.hash.startsWith('#teacher/')){document.getElementById('mw-teacher')?.close(); return;}
  const id=location.hash.slice(9); const p=publicProfiles().find(p=>p.owner_id===id); if(p)showTeacherProfile(p);
}

let detailReturnFocus;
function dialog(id, title){const d=document.getElementById(id); d.querySelector('[data-dialog-title]').textContent=title; const body=d.querySelector('.mw-dialog-body'); body.replaceChildren(); if(!d.open)d.showModal(); return body;}
function closeDialog(id){document.getElementById(id).close();}
function programInquiryUrl(p, ownerProfile){return safeLink(p.inquiry_url)||safeLink(ownerProfile?.inquiry_url);}

function programImages(p){return [...new Set((p?.image_urls?.length?p.image_urls:[p?.image_url]).filter(u=>typeof u==='string'&&/^https:\/\//.test(u)))].slice(0,5);}
function programGallery(p){
  const urls=programImages(p); if(!urls.length)return null;
  let index=0; const box=el('section','mw-program-gallery'); box.setAttribute('aria-label','Program reference photos');
  box.append(el('h4','','Program photos & more information'));
  const img=el('img','mw-gallery-image'); img.loading='lazy'; img.decoding='async';
  const status=el('p','mw-muted'); status.setAttribute('aria-live','polite');
  const controls=el('div','mw-gallery-controls'); const thumbs=el('div','mw-gallery-thumbs');
  const update=()=>{img.src=urls[index]; img.alt=programTitle(p)+' photo '+(index+1); status.textContent=(index+1)+' / '+urls.length; [...thumbs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));};
  const step=n=>{index=(index+n+urls.length)%urls.length; update();};
  controls.append(button('Previous photo',()=>step(-1)),status,button('Next photo',()=>step(1)));
  controls.hidden=urls.length===1;
  urls.forEach((url,i)=>{const b=button((i+1)+' photo',()=>{index=i; update();}); b.setAttribute('aria-label','View photo '+(i+1)); const thumb=el('img'); thumb.src=url; thumb.alt=''; thumb.loading='lazy'; b.replaceChildren(thumb); thumbs.append(b);});
  thumbs.hidden=urls.length===1;
  let touchX=null;
  img.addEventListener('touchstart',e=>{touchX=e.touches[0]?.clientX??null;},{passive:true});
  img.addEventListener('touchend',e=>{const end=e.changedTouches[0]?.clientX; if(touchX!==null&&end!==undefined&&Math.abs(end-touchX)>50)step(end<touchX?1:-1); touchX=null;},{passive:true});
  box.append(img,controls,thumbs); update(); return box;
}

function showDetail(p){
  detailReturnFocus=document.activeElement;
  const body=dialog('mw-detail',programTitle(p));
  const gallery=programGallery(p); const photoFirst=['private','regular','oneday'].includes(p.category);
  if(photoFirst&&gallery){gallery.classList.add('mw-gallery-first'); body.append(gallery);}
  body.closest('dialog').scrollTop=0;
  body.append(el('span','eyebrow',MW_CATEGORY[p.category]),el('h3','mw-heading',programTitle(p)),el('p','mw-muted',teacherLabel(p.teacher_name)),el('div','mw-status',MW_STATUS[p.status]||p.status),tagList(p),el('p','mw-detail-copy',dbText(p.description)),el('h4','','Class schedule'),el('p','mw-detail-copy',scheduleText(p)));
  if(p.always_bookable)body.append(el('p','mw-muted','Always bookable · Book for your preferred date'));
  if(p.duration_minutes||p.capacity)body.append(el('p','mw-muted',`${p.duration_minutes?p.duration_minutes+' min':''}${p.capacity?' · Up to '+p.capacity:''}`));
  for(const [name,key] of [['Recommended for','recommended_for'],['Location','location'],['What to bring','preparation']]){if(p[key])body.append(el('h4','',name),el('p','mw-detail-copy',dbText(p[key])));}
  body.append(el('h4','','First class & trial'),el('p','mw-trial-badge',MW_TRIAL[p.trial_status]||MW_TRIAL.inquiry));
  if(p.trial_note)body.append(el('p','mw-detail-copy',dbText(p.trial_note)));
  body.append(el('h4','','Class information'),el('p','',p.normal_price!=null?priceText(p):'No price is listed yet. Please ask your instructor or the studio.'));
  if(p.normal_price!=null&&!isMovementTrial(p))body.append(el('small','mw-price-note',eventPriceNote));
  const actions=el('div','mw-actions'); const ownerProfile=publicProfiles().find(t=>t.owner_id===p.owner_id);
  const directUrl=p.category==='spa'?MW_CONFIG.spa:programInquiryUrl(p,ownerProfile);
  const bookUrl=safeLink(p.booking_url); if(bookUrl)actions.append(link(bookingLabel(bookUrl),bookUrl,true));
  if(directUrl)actions.append(link(p.category==='spa'?'YJ SPA information & booking':p.status==='full'?'Ask the instructor about the waitlist':'Contact the instructor directly',directUrl,!bookUrl));
  else if(ownerProfile){
    actions.append(button('View instructor profile',()=>{closeDialog('mw-detail'); location.hash='#teacher/'+ownerProfile.owner_id;},!bookUrl));
    body.append(el('p','mw-muted',"A direct inquiry link for this instructor isn't registered yet. The studio will confirm whether the class is available."));
    actions.append(link('Ask the studio about classes',MW_CONFIG.center));
  }else{
    body.append(el('p','mw-muted',"The instructor's direct inquiry link isn't registered yet. The studio will confirm whether the class is available."));
    actions.append(link('Ask the studio about classes',MW_CONFIG.center,!bookUrl));
  }
  body.append(actions);
  if(publicProfiles().some(t=>t.owner_id===p.owner_id))body.append(teacherNameLink(p));
  if(!photoFirst&&gallery)body.append(gallery);
}

function renderCompactPrograms(box, rows, category){
  const isPrivate=category==='private';
  const filterBar=el('div','mw-list-filters');
  const options=isPrivate
    ? [['capacity','Maximum participants',[['1','1 person'],['2','2 people'],['3','3 people']]]]
    : [
        ['day','Day',MW_DAYS.map((day,index)=>[String(index+1),day])],
        ['time','Time of day',[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening']]],
        ['status','Status',Object.entries(MW_STATUS).filter(([status])=>status!=='ended')]
      ];
  const previous=Object.fromEntries([...box.querySelectorAll('select')].map(select=>[select.name,select.value]));
  const filters={};
  for(const [name,title,choices] of options){
    const label=el('label','',title); const select=el('select'); select.name=name;
    for(const [value,text] of [['','All'],...choices]){const option=el('option','',text); option.value=value; select.append(option);}
    select.value=previous[name]||''; select.addEventListener('change',update); label.append(select); filterBar.append(label); filters[name]=select;
  }
  const count=el('p','mw-list-count'); count.setAttribute('aria-live','polite');
  const list=el('ul','mw-compact-list'); const empty=el('p','mw-muted');
  const slots=new Map(rows.map(program=>[program.id,currentSlots(program)]));
  box.replaceChildren(filterBar,count,list,empty);
  filterBar.hidden=!rows.length;
  update();

  function update(){
    const matches=rows.filter(program=>{
      if(isPrivate)return !filters.capacity.value||Number(program.capacity)===Number(filters.capacity.value);
      const day=filters.day.value; const time=filters.time.value; const status=filters.status.value;
      if(status&&program.status!==status)return false;
      if(!day&&!time)return true;
      return slots.get(program.id).some(slot=>{
        const hour=Number(slot.start_time.slice(0,2));
        const period=hour<12?'morning':hour<17?'afternoon':'evening';
        return (!day||String(slot.weekday)===day)&&(!time||period===time);
      });
    });
    count.textContent=matches.length+(matches.length===1?' program':' programs');
    count.hidden=!rows.length;
    list.replaceChildren();
    empty.hidden=matches.length>0;
    empty.textContent=rows.length?'No programs match the selected filters. Try different conditions.':'Published programs are being prepared.';
    for(const program of matches){
      const row=el('li');
      const action=button('',()=>showDetail(program)); action.className='mw-program-row';
      const headline=el('span','mw-row-head');
      headline.append(el('span','mw-row-title',programTitle(program)),el('span','mw-row-status',MW_STATUS[program.status]||program.status));
      const programSlots=slots.get(program.id);
      const times=[...new Set(programSlots.map(slot=>MW_DAYS[slot.weekday-1]+' '+slot.start_time.slice(0,5)))];
      const timing=times.length?times.slice(0,2).join(' · ')+(times.length>2?' +'+(times.length-2)+' more':''):'Schedule on request';
      const meta=[timing];
      if(isPrivate&&program.capacity)meta.unshift('Up to '+program.capacity);
      if(program.normal_price!=null)meta.push(isPrivate?priceText(program):priceAmount(program)+' per session');
      const arrow=el('span','mw-row-arrow','↗'); arrow.setAttribute('aria-hidden','true');
      action.append(headline,el('span','mw-row-meta',meta.join(' · ')),arrow);
      if(program.normal_price!=null&&!isMovementTrial(program))action.append(el('small','mw-price-note',eventPriceNote));
      const description=dbText(program.description||'').replace(/\s+/g,' ').trim();
      if(description){
        const characters=[...description];
        const preview=characters.length>150?characters.slice(0,149).join('').trimEnd()+'…':description;
        action.append(el('span','mw-row-preview',preview));
      }
      row.append(action); list.append(row);
    }
  }
}

function renderPublic(){
  for(const [id,cat] of [['private-programs','private'],['crew-programs','regular'],['mw-oneday-programs','oneday']]){
    const box=document.getElementById(id); box.replaceChildren();
    const rows=mwState.programs.filter(p=>p.published&&p.approval_status==='approved'&&p.category===cat&&p.status!=='ended');
    if(cat!=='oneday'){renderCompactPrograms(box,rows,cat); continue;}
    rows.forEach(p=>box.append(renderCard(p)));
    if(!rows.length)box.append(el('p','mw-muted',cat==='oneday'?'No one-day classes are confirmed yet. We will announce them once the schedule is set.':'Programs are being prepared for publication. Please contact the studio.'));
  }
  renderTimetable(); renderTeachers();
}

function renderTimetable(){
  const box=document.getElementById('mw-timetable'); box.replaceChildren();
  const week=el('div','mw-week');
  MW_DAYS.forEach((day,i)=>{
    const col=el('div','mw-day'); col.append(el('h3','',day));
    const slots=mwState.sessions.filter(s=>s.weekday===i+1&&activeDates(s)).sort((a,b)=>a.start_time.localeCompare(b.start_time));
    let count=0;
    slots.forEach(s=>{
      const p=mwState.programs.find(p=>p.id===s.program_id&&p.published&&p.approval_status==='approved'&&p.category==='regular'&&p.status!=='ended');
      if(!p)return;
      count++;
      const b=button(`${s.start_time.slice(0,5)} ${programTitle(p)}`,()=>showDetail({...p,status:s.status}));
      b.className='mw-slot'; b.append(el('span','',`${teacherLabel(p.teacher_name)} · ${MW_STATUS[s.status]}`)); col.append(b);
    });
    if(!count)col.append(el('p','mw-muted','No classes listed'));
    week.append(col);
  });
  box.append(week);
}

async function loadData(){
  if(!mwState.db)return;
  const [p,s,t]=await Promise.all([
    mwState.db.from('mw_programs').select('*').order('created_at'),
    mwState.db.from('mw_sessions').select('*').order('weekday').order('start_time'),
    mwState.db.from('mw_teacher_profiles').select('*').order('display_name')
  ]);
  if(p.error||s.error||t.error)throw p.error||s.error||t.error;
  mwState.programs=p.data; mwState.sessions=s.data; mwState.profiles=t.data;
  renderPublic();
  document.getElementById('mw-load-state').hidden=true;
}

/* Goal and mood values are the Korean tag names stored in the database. */
const QUESTIONS=[
  {key:'format',title:'How would you like to be cared for?',options:[['private','Private care focused on me'],['group','Together with a small group'],['spa','Massage & spa care rather than movement'],['any',"I'm not sure yet"]]},
  {key:'energy',title:'What kind of movement appeals to you?',options:[['energetic','Energetic — work up a sweat'],['calm','Calm — release and relax'],['balanced','Balance exercise and recovery'],['any',"Doesn't matter"]]},
  {key:'goal',title:'What would you most like to work on?',options:[['체형교정','Posture and alignment'],['바디라인','A toned body line'],['근력·체력','Strength and stamina'],['유연성·가동성','Flexibility and stiffness'],['힐링','Rest and a change of mood'],['any','I would like to talk it through']]},
  {key:'mood',title:'What class atmosphere feels comfortable?',options:[['섬세한 집중','Calm and focused'],['리듬감','Rhythmic, with music'],['교류','Connecting with others'],['any',"Doesn't matter"]]},
  {key:'time',title:'When can you join most comfortably?',options:[['morning','Weekday mornings'],['day','Weekday daytime'],['evening','Weekday evenings'],['weekend','Weekends'],['any','Flexible — arrange with the instructor']]}
];

function matchesTime(p,time){
  if(time==='any'||!time)return true;
  const slots=currentSlots(p); if(!slots.length)return false;
  return slots.some(s=>{const h=Number(s.start_time.slice(0,2)); return time==='weekend'?s.weekday>=6:s.weekday<=5&&(time==='morning'?h<12:time==='day'?h>=12&&h<18:h>=18);});
}
function eligiblePrograms(programs){
  return programs.filter(p=>p.published&&p.approval_status==='approved'&&['private','regular','oneday'].includes(p.category)&&['recruiting','full','upcoming'].includes(p.status)&&(p.always_bookable||!mwState.sessions.some(s=>s.program_id===p.id)||currentSlots(p).length>0));
}
function assessProgram(p,a){
  const selected=v=>v&&v!=='any';
  const tests={
    format:!selected(a.format)||(a.format==='private'?p.category==='private':a.format==='group'?['regular','oneday'].includes(p.category):true),
    goal:!selected(a.goal)||(p.tags||[]).includes(a.goal),
    energy:!selected(a.energy)||p.energy===a.energy,
    mood:!selected(a.mood)||(p.tags||[]).includes(a.mood),
    time:matchesTime(p,a.time)
  };
  const weights={format:4,goal:6,energy:3,mood:2,time:4};
  let score=0; const reasons=[],differences=[];
  for(const key of Object.keys(tests)){
    if(!selected(a[key]))continue;
    if(tests[key]){
      score+=weights[key];
      reasons.push({
        format:'It is the class format you asked for.',
        goal:'It has a tag that matches your goal — '+tagLabel(a.goal)+'.',
        energy:'It matches the energy you chose.',
        mood:'It matches the atmosphere you prefer.',
        time:'It has a schedule in the time slot you asked for.'
      }[key]);
    }else{
      differences.push({
        format:p.category==='private'?'This is a private class rather than a group class.':'This is a group class rather than a private class.',
        goal:"It doesn't have a tag for your chosen goal, so a consultation would help confirm the fit.",
        energy:'Its exercise energy differs from the one you chose.',
        mood:"It doesn't have a tag for the atmosphere you chose.",
        time:currentSlots(p).length?'Its schedule differs from the time you asked for. Please ask about times that could work.':'No schedule is listed for the time you asked for. Please ask whether times can be arranged.'
      }[key]);
    }
  }
  if(p.status==='full')differences.push('This class is currently full, so only waitlist inquiries are possible.');
  if(p.status==='upcoming')differences.push('This class is opening soon. Please ask about the start schedule and enrollment.');
  const matchedSlots=currentSlots(p).filter(s=>{
    if(!selected(a.time))return true;
    const h=Number(s.start_time.slice(0,2));
    return a.time==='weekend'?s.weekday>=6:s.weekday<=5&&(a.time==='morning'?h<12:a.time==='day'?h>=12&&h<18:h>=18);
  });
  const waitlist=p.status==='recruiting'&&matchedSlots.length>0&&!matchedSlots.some(s=>s.status==='recruiting');
  if(waitlist)differences.push(matchedSlots.every(s=>s.status==='full')?'Those time slots are currently full. Please ask about the waitlist.':'Those time slots are not confirmed as open yet. Please ask whether they will run.');
  return {p,score,reasons,differences,exact:Object.values(tests).every(Boolean)&&p.status==='recruiting'&&!waitlist};
}
function recommendationSet(programs,answers){
  const all=eligiblePrograms(programs).map(p=>assessProgram(p,answers));
  const sort=(a,b)=>b.score-a.score||a.differences.length-b.differences.length||a.p.title.localeCompare(b.p.title,'ko');
  const exact=all.filter(r=>r.exact).sort(sort).slice(0,2);
  let alternatives=[];
  if(!exact.length){
    const recruiting=all.filter(r=>r.p.status==='recruiting');
    alternatives=(recruiting.length?recruiting:all).sort(sort).slice(0,2);
  }
  return {exact,alternatives};
}
function startQuiz(){mwState.answers={}; mwState.step=0; showQuestion();}
function optionHint(key,value){
  if(key==='format'&&value==='spa')return 'Takes you straight to YJ SPA programs & booking';
  const partial={}; QUESTIONS.slice(0,mwState.step).forEach(q=>{partial[q.key]=mwState.answers[q.key];}); partial[key]=value;
  const n=eligiblePrograms(mwState.programs).filter(p=>assessProgram(p,partial).exact).length;
  return n?'Open classes that match your choices so far: '+n:'Selectable · we will also look for close alternatives';
}
function showQuestion(){
  const q=QUESTIONS[mwState.step];
  const body=dialog('mw-quiz','Find my class');
  body.append(el('div','mw-progress',`${mwState.step+1} / ${QUESTIONS.length}`));
  const bar=el('div','mw-progress-bar'); const progress=el('span'); progress.style.width=((mwState.step+1)/QUESTIONS.length*100)+'%'; bar.append(progress);
  body.append(bar,el('h3','mw-heading',q.title));
  q.options.forEach(([value,label])=>{
    const b=button('',()=>{
      mwState.answers[q.key]=value;
      QUESTIONS.slice(mwState.step+1).forEach(next=>delete mwState.answers[next.key]);
      if(q.key==='format'&&value==='spa'){showRecommendations(); return;}
      if(mwState.step<QUESTIONS.length-1){mwState.step++; showQuestion();}else showRecommendations();
    });
    b.className='mw-choice'; b.append(el('span','mw-choice-label',label),el('small','mw-choice-hint',optionHint(q.key,value))); body.append(b);
  });
  if(mwState.step>0)body.append(button('Previous question',()=>{mwState.step--; showQuestion();}));
}
function recommendationAction(p){
  if(p.category==='private'){
    const profile=publicProfiles().find(t=>t.owner_id===p.owner_id);
    const url=programInquiryUrl(p,profile);
    if(url){
      const action=link(p.status==='full'?'Ask the instructor about the waitlist':'Contact the instructor',url,true);
      action.classList.add('primary'); return action;
    }
  }
  const label=p.category==='regular'?'See timetable & trial':p.category==='oneday'?'View class details':'View class details & contact';
  return button(label,()=>{closeDialog('mw-quiz'); showDetail(p);},true);
}
function recommendationPanel(r,label){
  const wrap=el('article','mw-recommendation'); wrap.append(el('span','eyebrow',label));
  if(r.reasons.length)wrap.append(el('p','mw-recommendation-reasons',r.reasons.join(' ')));
  if(r.differences.length){
    const notes=el('div','mw-recommendation-differences'); notes.append(el('strong','','How it differs from your choices'));
    const list=el('ul'); r.differences.forEach(t=>list.append(el('li','',t))); notes.append(list); wrap.append(notes);
  }
  wrap.append(renderCard(r.p,recommendationAction(r.p)));
  return wrap;
}
function showProgramDirections(body){
  body.append(el('h3','mw-heading','How about these program directions?'),el('p','mw-muted','No published class can be recommended yet, so here are the program directions closest to what you chose. Please confirm actual availability and schedule through consultation.'));
  const privateFirst=mwState.answers.format==='private'||mwState.answers.mood==='섬세한 집중';
  const paths=[
    {title:'Personal · private movement care',copy:'If you want detailed exercise tailored to your goals and condition, ask about 1:1, duet and private lessons for three.',route:'private'},
    {title:'Small-group regular crew',copy:'If an exercise routine with rhythmic barre and Pilates appeals to you, ask about opening a regular crew.',route:'crew'}
  ];
  if(!privateFirst)paths.reverse();
  if(mwState.answers.goal==='힐링'&&mwState.answers.energy==='calm')paths[1]={title:'Recovery · spa care',copy:'If you want a restful time of recovery, see the recovery program and YJ SPA information.',route:'mw-spa'};
  paths.forEach(p=>{
    const card=el('div','mw-recommendation-direction');
    card.append(el('span','eyebrow','Programs to explore through consultation'),el('h4','',p.title),el('p','',p.copy),
      button('View program information',()=>{closeDialog('mw-quiz'); location.hash=p.route;}),
      link('Ask the studio about availability',MW_CONFIG.center,true));
    body.append(card);
  });
}
function quizRequest(){
  closeDialog('mw-quiz'); showRequest();
  const form=document.querySelector('#mw-request form');
  const desired=[mwState.answers.goal,mwState.answers.mood].filter(x=>MW_TAGS.includes(x));
  form.querySelectorAll('[name="interests"]').forEach(c=>c.checked=desired.includes(c.value));
  const time={morning:'오전',day:'낮',evening:'저녁',weekend:'주말',any:'일정 조율'}[mwState.answers.time];
  form.querySelectorAll('[name="times"]').forEach(c=>c.checked=c.value===time);
  const choices=QUESTIONS.map(q=>{const label=q.options.find(o=>o[0]===mwState.answers[q.key])?.[1]; return label?q.title+' — '+label:null;}).filter(Boolean);
  form.querySelector('[name="message"]').value='Choices from the class finder\n'+choices.join('\n');
}
function showRecommendations(){
  const body=dialog('mw-quiz','Find my class');
  if(mwState.answers.format==='spa'){
    body.append(el('h3','mw-heading','Would you prefer a relaxing spa treatment?'),el('p','','See programs and booking information at YJ SPA.'),link('YJ SPA information & booking',MW_CONFIG.spa,true));
  }else{
    const {exact,alternatives}=recommendationSet(mwState.programs,mwState.answers);
    if(exact.length){
      body.append(el('h3','mw-heading','These classes match your choices'),el('p','mw-muted','We compared the published class information with what you chose. Please confirm final availability with your instructor.'));
      exact.forEach((r,i)=>body.append(recommendationPanel(r,i?'Also worth a look':'Top pick')));
    }else if(alternatives.length){
      body.append(el('h3','mw-heading','How about these classes?'),el('p','mw-muted',"There isn't a class that matches every condition yet, but we found the closest programs. Check how they differ from what you asked for and get in touch."));
      alternatives.forEach((r,i)=>body.append(recommendationPanel(r,i?'Another alternative':'Closest alternative')));
    }else showProgramDirections(body);
    const followup=el('div','mw-recommendation-followup');
    followup.append(el('h4','','Want to leave your conditions as they are?'),el('p','mw-muted','You can also request a new crew with your chosen goal and time.'),button('Request a crew with these conditions',quizRequest),link('Choose together with the studio',MW_CONFIG.center));
    body.append(followup);
  }
  const actions=el('div','mw-actions');
  actions.append(button('Adjust my choices',()=>{mwState.step=mwState.answers.format==='spa'?0:QUESTIONS.length-1; showQuestion();}),button('Start over',startQuiz));
  body.append(actions);
}

function field(parent,label,name,type='text',value='',required=false){
  const l=el('label','mw-field'); l.append(el('span','',label));
  const input=el(type==='textarea'?'textarea':type==='select'?'select':'input');
  if(!['textarea','select'].includes(type))input.type=type;
  input.name=name; input.required=required; input.value=value??''; l.append(input); parent.append(l); return input;
}
function select(parent,label,name,options,value){
  const input=field(parent,label,name,'select');
  Object.entries(options).forEach(([v,t])=>{const o=el('option','',t); o.value=v; input.append(o);});
  input.value=value; return input;
}
function checks(parent,title,name,values,selected=[]){
  const fs=el('fieldset','mw-checks'); fs.append(el('legend','',title));
  values.forEach(v=>{
    const [value,label]=Array.isArray(v)?v:[v,v];
    const item=el('label','mw-check'); const input=el('input'); input.type='checkbox'; input.name=name; input.value=value; input.checked=selected.includes(value);
    item.append(input,document.createTextNode(label)); fs.append(item);
  });
  parent.append(fs);
}

let requestId;
function showRequest(){
  const body=dialog('mw-request','Request a new crew');
  const form=el('form'); requestId=crypto.randomUUID();
  body.append(el('p','mw-muted','Leave the class and time you would like. A request does not confirm that a class will open or that you are booked.'),form);
  field(form,'Name','applicant_name','text','',true).maxLength=60;
  field(form,'Contact for our reply (email or phone)','contact','text','',true).maxLength=160;
  checks(form,'Areas of interest (choose any)','interests',MW_TAGS.map(t=>[t,tagLabel(t)]));
  checks(form,'Preferred days (choose any)','days',MW_DAYS.map((d,i)=>[MW_DAYS_KO[i],d]));
  checks(form,'Preferred times (choose any)','times',[['오전','Morning'],['낮','Daytime'],['저녁','Evening'],['주말','Weekend'],['일정 조율','Flexible']]);
  field(form,'How many people are joining you?','party_size','number',1,true).min=1;
  field(form,'Anything else? (please do not include detailed medical information)','message','textarea').maxLength=2000;
  const honey=field(form,'Website','website'); honey.parentElement.classList.add('mw-honeypot'); honey.tabIndex=-1; honey.autocomplete='off';
  const consent=el('label','mw-check'); const ch=el('input'); ch.type='checkbox'; ch.required=true;
  consent.append(ch,document.createTextNode('I agree that my name, contact and request may be used to consult about opening this class. They are deleted within 90 days after the request is handled.'));
  form.append(consent);
  const msg=el('p','mw-message'); msg.hidden=true;
  const send=el('button','mw-btn primary','Submit request'); send.type='submit';
  form.append(el('div','mw-actions'),msg); form.lastChild.before(send);
  body.append(link('Email us directly','mailto:'+MW_CONFIG.email));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const d=new FormData(form); if(d.get('website'))return;
    send.disabled=true;
    try{
      const response=await fetch(MW_CONFIG.url+'/functions/v1/submit-crew-request',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:MW_CONFIG.key},
        body:JSON.stringify({submission_id:requestId,applicant_name:d.get('applicant_name'),contact:d.get('contact'),interests:d.getAll('interests'),preferred_times:[...d.getAll('days'),...d.getAll('times')],party_size:Number(d.get('party_size')),message:d.get('message'),consent:true,website:''})
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'We could not save your request.');
      message(msg,result.notified?'Your request has been saved and the studio has also been notified by email.':'Your request has been received. We will review it and get back to you.');
      send.hidden=true; form.querySelectorAll('input,textarea').forEach(x=>x.disabled=true);
    }catch(err){
      message(msg,'We could not confirm that your request was received. Please try again or email us below.',true);
    }finally{send.disabled=false;}
  });
}

function showOnedayRequest(){
  const request=document.getElementById('mw-request');
  if(request.open)return;
  const body=dialog('mw-request','Group one-day class inquiry');
  request.addEventListener('close',()=>{if(location.hash==='#oneday-inquiry')history.replaceState(null,'','#oneday');},{once:true});
  const formUrl='https://docs.google.com/forms/d/e/1FAIpQLSctk0RWNETHsdC1vdSWPipp_9hWe03Rvj4j9hgcrzIeeBImIQ/viewform';
  const frame=el('iframe'); frame.title='Mood Wellness one-day & off-site inquiry form'; frame.src=formUrl+'?embedded=true';
  frame.style.cssText='display:block;width:100%;height:65vh;min-height:360px;border:0';
  body.append(el('p','mw-muted','Please write "studio one-day class" in the inquiry type.'),frame,link('Open the inquiry form in a new window',formUrl));
}

function showCollaboration(){
  const body=dialog('mw-collaboration','Corporate · Institution · Studio collaboration');
  body.append(el('p','mw-muted','Do you need a wellness class at your organization or an instructor to lead sessions? Tell us what you have in mind and we will review the schedule and content.'));
  const form=el('form'); body.append(form);
  select(form,'Inquiry type','collab_type',{wellness:'Wellness program off-site class',teacher:'Instructor for classes'},'wellness');
  field(form,'Organization / institution / studio name','organization','text','',true).maxLength=100;
  field(form,'Contact name','contact_name','text','',true).maxLength=60;
  field(form,'Email or phone for our reply','reply','text','',true).maxLength=160;
  for(const [label,name] of [['Location','place'],['Preferred date & time','schedule'],['Participants & number of sessions','participants'],['Program goal & requests','purpose'],['Budget (optional)','budget']])field(form,label,name,'text').maxLength=500;
  const send=el('button','mw-btn primary','Send inquiry by email'); send.type='submit';
  form.append(el('p','mw-muted','Pressing the button opens an email draft in your mail app. Please check it and send it yourself. Nothing entered here is stored.'),send);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const d=new FormData(form);
    const labels={organization:'Organization',contact_name:'Contact',reply:'Reply to',place:'Location',schedule:'Preferred date',participants:'Participants & sessions',purpose:'Goal & requests',budget:'Budget'};
    const subject='[Mood Wellness collaboration inquiry] '+(d.get('collab_type')==='teacher'?'Class instructor':'Wellness program off-site class');
    const text=Object.entries(labels).map(([key,label])=>label+': '+String(d.get(key)||'To be decided')).join('\n');
    location.href='mailto:'+MW_CONFIG.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
  });
  body.append(link('Chat on KakaoTalk',MW_CONFIG.center));
}

function boot(){
  const header=document.querySelector('.header');
  if(header){
    const syncHeader=()=>document.documentElement.style.setProperty('--mw-header-offset',Math.ceil(header.getBoundingClientRect().height+12)+'px');
    syncHeader();
    if(window.ResizeObserver)new ResizeObserver(syncHeader).observe(header);
    else window.addEventListener('resize',syncHeader);
  }
  document.querySelectorAll('[data-mw-quiz]').forEach(b=>b.addEventListener('click',startQuiz));
  document.querySelectorAll('[data-mw-request]').forEach(b=>b.addEventListener('click',showRequest));
  document.querySelectorAll('.mw-dialog').forEach(d=>{
    d.querySelector('.mw-close').addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
  });
  if(!window.supabase){
    message(document.getElementById('mw-load-state'),'The class connection file could not be loaded. Please refresh in a moment or contact the studio.',true);
    return;
  }
  mwState.db=window.supabase.createClient(MW_CONFIG.url,MW_CONFIG.key);
  (async ()=>{
    try{
      await loadData();
      teacherRoute();
      window.addEventListener('hashchange',teacherRoute);
      document.getElementById('mw-teacher').addEventListener('close',()=>{if(location.hash.startsWith('#teacher/'))history.replaceState(null,'','#teachers');});
    }catch(e){
      message(document.getElementById('mw-load-state'),'Class information could not be loaded right now. Please refresh in a moment or contact the studio.',true);
    }
  })();
}
window.addEventListener('DOMContentLoaded',boot);
