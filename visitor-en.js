/* English translation layer for Korean content loaded from the live database.
   Used by yj-spa/en.html and yj-spa/zh.html (treatment list) and by en.html via app-en.js (classes, instructors). */
const client = window.supabase?.createClient(
  'https://hmdlrjzgzefuylfljdlc.supabase.co',
  'sb_publishable_n7kO1KIYQGuGoH4RZ6E0Ww_FRQZpEqW',
  {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
);
const translations = {
  '나이트 바레 × 필라테스 크루':'Night Barre × Pilates Crew',
  '모닝 크루':'Morning Crew',
  'K뷰티 시그니처 전신&페이셜':'K-Beauty Signature Body & Facial',
  'K뷰티 바디 리커버리&림프 케어':'K-Beauty Body Recovery & Lymph Care',
  'K뷰티 페이셜&림프 마스터':'K-Beauty Facial & Lymph Care',
  '고주파 슬리밍 럭셔리 풀케어':'Radiofrequency Slimming Luxury Full Care',
  '고주파 슬리밍 시그니처':'Radiofrequency Slimming Signature',
  '고주파 슬리밍 코어':'Radiofrequency Slimming Core',
  '로맨틱 리후레쉬':'Romantic Refresh',
  '바디 밸런스 딥티슈':'Body Balance Deep Tissue',
  '홀리스틱 스웨디시 테라피':'Holistic Swedish Therapy',
  '터칭 림프 테라피':'Touching Lymph Therapy',
  /* Mood Wellness instructors (mw_teacher_profiles) */
  '이수휘 원장':'Director Lee Su-hwi',
  '정소영 원장':'Director Jung So-young',
  '정소영 원장 · YJ 스파':'Director Jung So-young · YJ SPA',
  '정소영':'Jung So-young'
};
const descriptions = {
  'BODY TUNING':'A private class focused on body alignment and controlled movement.',
  'DEEP LULLING SLING':'A sling-based private session.',
  'MOVEMENT SESSION':'A private class for exploring movement with an instructor.',
  'Re:Face':'A combined movement and facial-care program.',
  'WEDDING BARRE':'A private barre class for preparing for your wedding.',
  'LUNCH BODY FIT':'A small-group movement session during the lunch break.',
  'SLOW MOVE':'A small-group session with a slower movement pace.'
};
/* Exact Korean text from the database → English. Keys are compared with whitespace normalised. */
const programText = {
  /* Areas of interest / tags */
  '힐링':'Healing',
  '체형교정':'Posture correction',
  '바디라인':'Body line',
  '근력·체력':'Strength & stamina',
  '유연성·가동성':'Flexibility & mobility',
  '리듬감':'Rhythm',
  '섬세한 집중':'Focused detail',
  '교류':'Connection',
  '에너제틱':'Energetic',
  /* Shared location */
  '서울시 강남구 테헤란로 13길 65':'65 Teheran-ro 13-gil, Gangnam-gu, Seoul',
  /* Private programs */
  '스트레칭·모빌리티·기능성 회복운동을 통해 편안하고 효율적인 움직임을 만들어갑니다.':
    'Stretching, mobility and functional recovery exercises help you build comfortable, efficient movement.',
  '웨딩 일정에 맞춘 자세 정렬과 속근육 강화로 드레스 핏을 준비합니다. 4주·8주·12주 코스를 목적에 맞게 안내합니다.':
    'Posture alignment and deep-muscle strengthening tailored to your wedding timeline help you prepare for the dress fit. 4-, 8- and 12-week courses are available depending on your goal.',
  '현재 움직임과 몸의 긴장도를 살펴보고 맞춤 움직임과 스트레칭을 경험합니다. 목적과 상태에 적합한 정규 프로그램을 안내합니다.':
    'We assess your current movement and muscle tension, then guide you through tailored movements and stretching. We also recommend a regular program suited to your goals and condition.',
  '슬링과 핸즈온 테크닉을 활용해 긴장된 근육을 깊게 이완하고 편안한 움직임을 돕습니다.':
    'Using sling suspension and hands-on techniques, this session deeply releases tight muscles and supports comfortable movement.',
  '얼굴의 비대칭은 전신의 불균형에서 비롯됩니다.\n해당 프로그램은 40분 체형 교정 운동과 70분 수기 안면 관리를 결합한 프로그램으로,\nYJ 스파 관리사와 공동 담당합니다.\n\n운동과 스파 일정은 사전 상담 후 함께 조율합니다.':
    'Facial asymmetry often starts with imbalance through the whole body.\nThis program combines 40 minutes of posture-correction exercise with 70 minutes of hands-on facial care, and is co-led with a YJ SPA therapist.\n\nExercise and spa schedules are coordinated together after a consultation.',
  '중요한 일정 및 촬영 뿐 아니라, 일상에서의 비대칭 완화를 원하시는 분들께 추천합니다.':
    'Recommended for anyone preparing for an important event or photo shoot, or simply wanting to ease asymmetry in daily life.',
  /* Regular crew programs */
  '월요일은 바레 기반 하체·힙·코어 컨디셔닝, 금요일은 발레 기반 자세·정렬 운동과 전신 스트레칭으로 구성됩니다.\n\n30회부터 등록 · 유효기간 150일 · 체험·홀딩·연장 불가':
    'Mondays focus on barre-based lower-body, hip and core conditioning; Fridays focus on ballet-based posture and alignment work with full-body stretching.\n\nRegistration from 30 sessions · Valid for 150 days · No trial, hold or extension',
  '아침의 움직임과 스트레칭으로 몸의 가동성을 깨우고 활력 있는 하루를 시작합니다.\n\n횟수제 · 참여 요일과 잔여 좌석 개별 안내 / 요일 선택 가능':
    'Morning movement and stretching wake up your mobility and start the day with energy.\n\nSession-based · Days and remaining seats confirmed individually / day selection available',
  '몸 상태 체크부터 소매틱 무브먼트, 차담까지 움직임과 휴식이 함께하는 웰니스 프로그램입니다.\n\n주 1회 × 4주 기수제 · 체험 불가':
    'A wellness program that blends movement and rest, from a body check-in and somatic movement to tea and conversation.\n\nOnce a week × 4 weeks, cohort-based · No trial',
  '속근육을 단련하는 필라테스와 리듬감 있는 바레를 결합합니다. \n다양한 웰니스 프로그램으로 건강과 새로운 경험을 나눕니다.\n\n횟수제 · 오후 9시 마감 / 오후 7시 모집 중':
    'Pilates that strengthens deep muscles meets rhythmic barre. Through varied wellness programs, we share health and new experiences.\n\nSession-based · 9 PM closed / 7 PM open for enrollment',
  /* Instructor profile */
  '바레·필라테스 통합 움직임 케어':'Integrated barre & Pilates movement care',
  '무용의 섬세한 움직임과 운동과학의 관점을 바탕으로, 체형과 컨디션에 맞는 운동을 안내합니다.\n\n필라테스로 몸의 정렬과 코어 안정성을 이해하고, 바레의 리듬감 있는 움직임으로 근력·유연성·전신 활동을 연결합니다. 동작을 따라 하는 데서 그치지 않고 내 몸의 움직임을 정확히 인지하며, 일상에서도 편안하게 움직일 수 있도록 돕는 수업을 지향합니다.\n\n체형·자세와 바디라인이 고민인 분, 정확한 움직임을 배우며 활력 있는 운동 루틴을 만들고 싶은 분께 추천합니다.':
    'Drawing on the delicate movement of dance and the perspective of exercise science, I guide movement that fits your body type and condition.\n\nPilates builds an understanding of alignment and core stability, while the rhythmic movement of barre connects strength, flexibility and whole-body movement. My classes go beyond following along: I help you sense exactly how your body moves so you can move comfortably in everyday life.\n\nRecommended for anyone concerned about posture, body type or body line, or wanting to learn precise movement and build an energetic exercise routine.',
  '현재 활동\n• 무드웰니스 원장\n• 무드웰니스 교육협회 대표\n• 이너매니지먼트 [팀픽스니스] 소속 강사\n• 한국스포츠의학협회 정회원\n\n학력\n• 한국체육대학교 대학원 건강교육전공 석사\n• 용인대학교 무용학과·체육학과 복수전공\n\n자격·교육\n• 생활체육 지도자 2급 보디빌딩 · 노인·유소년 지도 자격\n• 한국인재교육원 재활트레이닝 전문가 Lv.1·2\n• 하다 바레 아카데미 자격\n• BM CRS 바디컨디셔닝케어 과정\n• 코어필라테스협회 매트·기구 필라테스 자격\n• 문화예술교육사 2급 자격\n• 한국건강운동관리협회 스포츠 마사지 2급 자격\n\n주요 지도·교육 경력\n• 중국 AY BALLET 바레 대표 교육강사\n• 굿스파인재활필라테스협회 바레교육이사\n• 더아지트짐&필라테스 바레 강사\n• 꼬모다 필라테스 필라테스·바레 강사\n• 헬스보이&필라걸 필라테스 강사\n• 리샤필라테스 발레 강사\n• 온담 필라테스 필라테스 강사\n• 모던 필라테스 송파하비오점 필라테스 강사':
    'Current roles\n• Director, Mood Wellness\n• President, Mood Wellness Education Association\n• Instructor, Innermanagement [Team Fixness]\n• Full member, Korean Society of Sports Medicine\n\nEducation\n• M.A. in Health Education, Graduate School of Korea National Sport University\n• Double major in Dance and Physical Education, Yongin University\n\nCertifications & training\n• Level 2 Lifestyle Sports Instructor (Bodybuilding) · Senior & Youth Instructor\n• Rehabilitation Training Specialist Lv.1·2, Korea Human Resources Education Institute\n• Hada Barre Academy certification\n• BM CRS Body Conditioning Care course\n• Mat & Apparatus Pilates certification, Core Pilates Association\n• Level 2 Arts & Culture Educator\n• Level 2 Sports Massage, Korea Health Exercise Management Association\n\nTeaching & education experience\n• Lead barre educator, AY BALLET, China\n• Barre Education Director, Good Spine Rehabilitation Pilates Association\n• Barre instructor, The Azit Gym & Pilates\n• Pilates & barre instructor, Comoda Pilates\n• Pilates instructor, Health Boy & Pilargirl\n• Ballet instructor, Risha Pilates\n• Pilates instructor, Ondam Pilates\n• Pilates instructor, Modern Pilates Songpa Habio'
};
function normalizeText(value){return String(value).replace(/\s+/g,' ').trim();}
const programTextIndex = new Map(Object.entries(programText).map(([ko,en])=>[normalizeText(ko),en]));
function mwEnText(value){
  if(value==null)return value;
  const text=String(value);
  if(translations[text])return translations[text];
  if(programText[text])return programText[text];
  const key=normalizeText(text);
  if(programTextIndex.has(key))return programTextIndex.get(key);
  return text;
}
function englishTitle(title){
  const name = String(title).replace(/\s+(\d+)분$/,'');
  return translations[name] || name;
}
window.mwEnText = mwEnText;
window.mwEnTitle = englishTitle;
function paragraph(text){
  const item = document.createElement('p');
  item.textContent = text;
  return item;
}
function card(row, spa){
  const zh = document.documentElement.lang === 'zh-CN';
  const item = document.createElement(spa ? 'details' : 'article');
  item.className = spa ? 'card treatment-detail' : 'card';
  const heading = document.createElement(spa ? 'summary' : 'h3');
  heading.textContent = englishTitle(row.title);
  item.append(heading);
  const details = [];
  if(row.duration || row.duration_minutes)details.push((row.duration || row.duration_minutes)+ (spa && document.documentElement.lang === 'zh-CN' ? '分钟' : ' min'));
  if(spa && row.price != null)details.push('₩'+Number(row.price).toLocaleString('en-US'));
  if(!spa){
    details.push({recruiting:'Open for inquiries',full:'Full · waitlist available',upcoming:'Coming soon'}[row.status] || '');
    if(row.normal_price != null)details.push('Published class price ₩'+Number(row.normal_price).toLocaleString('en-US'));
    if(row.trial_status === 'available')details.push('Trial available · confirm with instructor');
  }
  if(details.filter(Boolean).length)item.append(paragraph(details.filter(Boolean).join(' · ')));
  if(spa && row.description) {
    const copy = paragraph(zh ? row.description : mwEnText(row.description));
    copy.lang = zh ? 'zh-CN' : 'en';
    item.append(copy);
  }
  if(!spa && descriptions[row.title])item.append(paragraph(descriptions[row.title]));
  if(!spa){
    const action=document.createElement('a');
    action.className='button';
    action.href='./#'+(row.category==='regular'?'crew':row.category);
    action.textContent='View details & contact';
    item.append(action);
  }
  return item;
}
async function loadPrograms(){
  const lists = document.querySelectorAll('[data-category]');
  if(!lists.length) return;
  const spa = document.body.dataset.brand === 'spa';
  const zh = spa && document.documentElement.lang === 'zh-CN';
  const query = spa
    ? client?.from('yj_spa_programs').select('title,duration,price,status,description').eq('status','approved').order('created_at',{ascending:false})
    : client?.from('mw_programs').select('title,category,duration_minutes,status,normal_price,trial_status').eq('published',true).eq('approval_status','approved').in('category',['private','regular','oneday']).neq('status','ended').order('title');
  try{
    const result = await query;
    if(!result || result.error)throw Error();
    for(const list of lists){
      const rows = spa ? (window.mergeSpaTreatmentOptions?.(result.data,zh ? 'zh-CN' : 'en') ?? result.data) : result.data.filter(row=>row.category===list.dataset.category);
      if(rows.length)list.replaceChildren(...rows.map(row=>card(row,spa)));
      else if(spa)list.replaceChildren();
      else list.textContent = 'No classes are currently listed in this category.';
    }
  }catch{
    for(const list of lists)list.textContent=zh ? '暂时无法加载更多护理项目，请使用本页的预约链接。' : 'The list could not be loaded. Please use the booking or inquiry links on this page.';
  }
}
loadPrograms();
