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
  '터칭 림프 테라피':'Touching Lymph Therapy'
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
function englishTitle(title){
  const name = title.replace(/\s+(\d+)분$/,'');
  return translations[name] || name;
}
function paragraph(text){
  const item = document.createElement('p');
  item.textContent = text;
  return item;
}
function card(row, spa){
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
    const copy = paragraph(row.description);
    copy.lang = 'ko';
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
  const spa = document.body.dataset.brand === 'spa';
  const zh = spa && document.documentElement.lang === 'zh-CN';
  const lists = document.querySelectorAll('[data-category]');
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
