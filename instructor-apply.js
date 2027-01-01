const form = document.querySelector('#instructor-application');
const status = document.querySelector('#application-status');
const portfolioBucket = 'mw-application-portfolios';
const portfolioTypes = {'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const portfolioTypeByExt = {pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
const portfolioMaxBytes = 10485760;
const portfolioMaxCount = 3;
const formError = text => Object.assign(new Error(text), {userMessage:true});
const db = window.supabase?.createClient(
  'https://hmdlrjzgzefuylfljdlc.supabase.co',
  'sb_publishable_n7kO1KIYQGuGoH4RZ6E0Ww_FRQZpEqW'
);
function portfolioKind(file) {
  if (file.type) {
    const ext = portfolioTypes[file.type];
    return ext ? {ext, type:file.type} : null;
  }
  const match = /\.([^./\\]+)$/.exec(file.name || '');
  const raw = match ? match[1].toLowerCase() : '';
  const ext = raw === 'jpeg' ? 'jpg' : raw;
  const type = portfolioTypeByExt[raw];
  return type ? {ext, type} : null;
}
form.graduate.onchange = () => {
  document.querySelector('#education-label').textContent = form.graduate.value === 'yes'
    ? '수료 과정과 기수 또는 수료 시기'
    : '관련 교육·자격과 지도 경험';
};
form.onsubmit = async event => {
  event.preventDefault();
  if (!db) {
    status.textContent = '연결을 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = '지원서를 접수하고 있습니다.';
  try {
    const data = Object.fromEntries(new FormData(form));
    delete data.portfolio_files;
    for (const name of ['name','email','phone','background','specialty','proposal','availability','website']) {
      data[name] = data[name].trim();
    }
    const files = [...(form.elements.portfolio_files?.files || [])];
    const portfolio = [];
    if (files.length) {
      if (files.length > portfolioMaxCount) {
        throw formError('포트폴리오 파일은 최대 3개까지 첨부할 수 있습니다.');
      }
      const checked = files.map(file => {
        const kind = portfolioKind(file);
        if (!kind || file.size <= 0 || file.size > portfolioMaxBytes) {
          throw formError('포트폴리오 파일은 PDF·JPG·PNG·WEBP 형식, 파일당 10MB 이하로 첨부해 주세요.');
        }
        return {file, ...kind};
      });
      status.textContent = '포트폴리오 파일을 올리고 있습니다.';
      const folder = crypto.randomUUID();
      for (const {file, ext, type} of checked) {
        const path = `${folder}/${crypto.randomUUID()}.${ext}`;
        const { error } = await db.storage.from(portfolioBucket).upload(path, file, {
          contentType: type, upsert: false
        });
        if (error) throw formError('포트폴리오 파일을 올리지 못했습니다. 잠시 후 다시 시도해 주세요.');
        portfolio.push({ path, name: file.name.slice(0, 120), type, size: file.size });
      }
      status.textContent = '지원서를 접수하고 있습니다.';
    }
    const { error } = await db.from('mw_instructor_applications').insert({
      ...data, graduate: data.graduate === 'yes', consent: true, portfolio_files: portfolio
    });
    if (error) throw error;
    form.hidden = true;
    status.textContent = '지원서를 접수했습니다. 검토 후 작성하신 이메일이나 전화번호로 연락드리겠습니다.';
    status.focus();
  } catch (error) {
    status.textContent = error?.userMessage
      ? error.message
      : '지원서를 저장하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.';
  } finally {
    button.disabled = false;
  }
};
