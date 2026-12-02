const db = window.supabase?.createClient(
  'https://hmdlrjzgzefuylfljdlc.supabase.co',
  'sb_publishable_n7kO1KIYQGuGoH4RZ6E0Ww_FRQZpEqW',
  {auth:{storageKey:'yj-spa-auth'}}
);
const table = 'yj_spa_programs';
const categories = {body:'바디케어',relaxation:'릴랙세이션',other:'기타 관리'};
const states = {draft:'임시 저장',pending:'승인 대기',approved:'공개 중',changes:'수정 요청',hidden:'공개 중지'};
const extensions = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const fields = 'id,title,practitioner,description,duration,price,category,image_path,status,created_at';
const root = document.querySelector('#staff-body');
const status = document.querySelector('#staff-status');
const panel = document.querySelector('#staff');

function node(tag,text,className){
  const item = document.createElement(tag);
  if(text) item.textContent = text;
  if(className) item.className = className;
  return item;
}
function button(label,action,primary=false){
  const item = node('button',label,primary?'button primary':'button');
  item.type = action?'button':'submit';
  if(action) item.onclick=action;
  return item;
}
function field(form,label,name,type,value='',required=false,max){
  const group = node('label',label);
  const input = node(['select','textarea'].includes(type)?type:'input');
  if(input.tagName==='INPUT') input.type=type;
  input.name=name;
  if(type!=='file') input.value=value??'';
  input.required=required;
  if(max) input.maxLength=max;
  group.append(input);
  form.append(group);
  return input;
}
function options(form,label,name,values,value){
  const select = field(form,label,name,'select');
  for(const [key,title] of Object.entries(values)) select.add(new Option(title,key));
  select.value=value;
  return select;
}
function programCard(program){
  const card = node('details','','card treatment-detail');
  card.append(node('summary',program.title),node('p',categories[program.category],'eyebrow'),node('p',program.practitioner));
  if(program.duration!=null || program.price!=null){
    const info = [program.duration!=null?`${program.duration}분`:'',program.price!=null?`${Number(program.price).toLocaleString('ko-KR')}원`:''];
    card.append(node('p',info.filter(Boolean).join(' · ')));
  }
  card.append(node('p',program.description,'copy'));
  if(program.image_path){
    db.storage.from('yj-spa-programs').createSignedUrl(program.image_path,300).then(({data})=>{
      if(!data?.signedUrl) return;
      const photo=node('img');
      photo.src=data.signedUrl;
      photo.alt=program.title+' 프로그램 사진';
      photo.loading='lazy';
      card.querySelector('summary').after(photo);
    });
  }
  return card;
}
async function showPublic(){
  const list=document.querySelector('#program-list');
  const result=await db?.from(table).select(fields).eq('status','approved').order('created_at',{ascending:false});
  if(!result || result.error){list.textContent='프로그램을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.';return;}
  if(!result.data.length){list.replaceChildren();return;}
  list.replaceChildren(...(window.mergeSpaTreatmentOptions?.(result.data,'ko') ?? result.data).map(programCard));
}
function login(){
  const form=node('form','','editor');
  const email=field(form,'이메일','email','email','',true,254);
  email.autocomplete='username';
  const password=field(form,'비밀번호','password','password','',true,128);
  password.autocomplete='current-password';
  const enter=button('로그인',null,true);
  const signup=button('계정 만들기');
  signup.formNoValidate=false;
  form.append(node('p','계정 생성 후 이메일을 인증하고 대표 관리자에게 YJ SPA 권한 등록을 요청해 주세요.'),enter,signup);
  root.append(form);
  form.onsubmit=async event=>{
    event.preventDefault();
    enter.disabled=signup.disabled=true;
    try{
      const credentials={email:email.value.trim(),password:password.value};
      const isSignup=event.submitter===signup;
      const result=isSignup?await db.auth.signUp({...credentials,options:{emailRedirectTo:new URL('./',location.href).href}}):
        await db.auth.signInWithPassword(credentials);
      if(result.error){status.textContent='계정을 확인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.';return;}
      if(isSignup && !result.data.session){status.textContent='가입 확인 메일을 열어 이메일을 인증해 주세요.';return;}
      status.textContent='';
      await showStaff();
    }finally{enter.disabled=signup.disabled=false;}
  };
}
function roleManager(){
  const block=node('details');
  block.append(node('summary','관리사·관리자 권한 설정'));
  const form=node('form','','editor');
  const email=field(form,'인증을 완료한 계정 이메일','email','email','',true,254);
  const role=options(form,'역할','role',{practitioner:'관리사',admin:'YJ SPA 관리자',remove:'권한 해제'},'practitioner');
  const save=button('권한 적용');
  form.append(save);
  block.append(form);
  root.append(block);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!confirm('입력한 이메일 계정의 YJ SPA 권한을 변경할까요?'))return;
    save.disabled=true;
    try{
      const {error}=await db.rpc('yj_set_staff',{account_email:email.value,staff_role:role.value});
      status.textContent=error?'권한을 변경하지 못했어요. 계정의 이메일 인증을 확인해 주세요.':'권한을 적용했어요.';
      if(!error)form.reset();
    }finally{save.disabled=false;}
  };
}
async function showStaff(){
  root.replaceChildren();
  if(!db){status.textContent='연결을 불러오지 못했어요. 페이지를 새로고침해 주세요.';return;}
  const {data:{user}}=await db.auth.getUser();
  if(!user){login();return;}
  const [owner,staff]=await Promise.all([db.rpc('mw_is_admin'),db.from('yj_spa_staff').select('role').eq('user_id',user.id).maybeSingle()]);
  const admin=owner.data===true||staff.data?.role==='admin';
  root.append(button('로그아웃',async()=>{await db.auth.signOut();status.textContent='';await showStaff();}));
  if(!admin&&!staff.data){root.append(node('p','YJ SPA 관리 권한이 필요해요. 대표 관리자에게 계정 이메일을 알려주세요.'));return;}
  if(owner.data===true)roleManager();
  root.append(button('새 프로그램 등록',()=>editProgram(user),true));
  let query=db.from(table).select(fields+',owner_id,review_note,revision').order('created_at',{ascending:false});
  if(!admin)query=query.eq('owner_id',user.id);
  const {data,error}=await query;
  if(error){status.textContent='관리 프로그램 목록을 불러오지 못했어요.';return;}
  const list=node('div','','staff-list');
  if(!data.length)list.append(node('p','아직 등록한 프로그램이 없어요.'));
  for(const program of data.sort((a,b)=>Number(b.status==='pending')-Number(a.status==='pending'))){
    const card=programCard(program);
    card.append(node('p',states[program.status]+(program.review_note?' · '+program.review_note:'')));
    const actions=node('div','','actions');
    if(program.owner_id===user.id)actions.append(button('내용 수정',()=>editProgram(user,program)));
    if(admin && program.status==='pending'){
      actions.append(button('승인·공개',()=>{
        if(confirm('이 프로그램을 홈페이지에 공개할까요?'))return review(program,'approved');
      },true),button('수정 요청',()=>{
        const note=prompt('관리사에게 전달할 수정 내용을 입력해 주세요. (최대 500자)')?.trim();
        if(note && note.length<=500)return review(program,'changes',note);
        if(note)status.textContent='수정 요청은 500자 이내로 입력해 주세요.';
      }));
    }
    if(admin && program.status==='approved')actions.append(button('공개 내리기',()=>{
      if(confirm('공개 프로그램 목록에서 내릴까요?'))return review(program,'hidden');
    }));
    card.append(actions);
    list.append(card);
  }
  root.append(list);
}
async function review(program,decision,note=''){
  const {data,error}=await db.from(table).update({status:decision,review_note:note})
    .eq('id',program.id).eq('revision',program.revision).select('id').maybeSingle();
  status.textContent=error||!data?'변경하지 못했어요. 다른 화면에서 변경됐는지 새 목록을 확인해 주세요.':'검토 결과를 저장했어요.';
  await Promise.all([showStaff(),showPublic()]);
}
function editProgram(user,program={}){
  root.replaceChildren(button('관리 목록으로',showStaff),node('h3',program.id?'프로그램 수정':'새 프로그램 등록'));
  const form=node('form','','editor');
  field(form,'프로그램명','title','text',program.title,true,100);
  field(form,'관리사 표시 이름','practitioner','text',program.practitioner,true,60);
  options(form,'관리 유형','category',categories,program.category||'body');
  field(form,'관리 소개','description','textarea',program.description,true,3000);
  const duration=field(form,'소요 시간 (분, 선택)','duration','number',program.duration);
  duration.min=1;duration.max=480;
  const price=field(form,'가격 (원, 선택)','price','number',program.price);
  price.min=0;price.max=10000000;
  const image=field(form,'대표 사진 (JPG·PNG·WEBP, 5MB 이하)','image','file');
  image.accept=Object.keys(extensions).join(',');
  let remove;
  if(program.image_path)remove=field(form,'기존 대표 사진 제거','remove_image','checkbox');
  options(form,'저장 방식','status',{draft:'임시 저장',pending:'관리자 승인 요청'},program.status==='draft'?'draft':'pending');
  if(program.status==='approved')form.append(node('p','공개 프로그램을 수정해 저장하면 새 내용이 승인될 때까지 공개 목록에서 내려갑니다.'));
  const save=button('저장',null,true);
  form.append(save);
  root.append(form);
  form.onsubmit=async event=>{
    event.preventDefault();
    save.disabled=true;
    const values=new FormData(form);
    const file=image.files[0];
    let path=remove?.checked?null:program.image_path||null;
    try{
      if(file){
        if(!Object.hasOwn(extensions,file.type)||!file.size||file.size>5242880)throw Error('사진 형식과 용량을 확인해 주세요.');
        path=user.id+'/'+crypto.randomUUID()+'.'+extensions[file.type];
        const {error}=await db.storage.from('yj-spa-programs').upload(path,file,{contentType:file.type});
        if(error)throw Error('사진을 저장하지 못했어요.');
      }
      const data={
        title:values.get('title').trim(),practitioner:values.get('practitioner').trim(),
        description:values.get('description').trim(),category:values.get('category'),
        duration:values.get('duration')?Number(values.get('duration')):null,
        price:values.get('price')?Number(values.get('price')):null,
        image_path:path,status:values.get('status')
      };
      const query=program.id?db.from(table).update(data).eq('id',program.id).eq('revision',program.revision):db.from(table).insert(data);
      const result=await query.select('id').maybeSingle();
      if(result.error||!result.data)throw Error('저장하지 못했어요. 입력 내용과 최신 수정 상태를 확인해 주세요.');
      status.textContent=data.status==='pending'?'관리자에게 승인 요청을 보냈어요.':'임시 저장했어요.';
      await Promise.all([showStaff(),showPublic()]);
    }catch(error){status.textContent=error.message;}finally{save.disabled=false;}
  };
}
document.querySelector('#open-staff').onclick=()=>{
  status.textContent='';
  panel.showModal();
  showStaff();
};
showPublic();
