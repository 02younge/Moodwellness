// First-party marketing event bridge. No user names, contact fields, or message contents are collected.
(function () {
  'use strict';
  const allowed = ['utm_source','utm_medium','utm_campaign','utm_content'];
  const params = new URLSearchParams(location.search);
  const acquisition = {};
  for (const key of allowed) {
    const value = params.get(key);
    if (value) acquisition[key] = value.slice(0,100);
  }
  function category(element) {
    const href = element.getAttribute('href') || '';
    const text = (element.textContent || '').trim();
    if (/기업|기관|출강|협업|팀 워크숍/.test(text)) return 'corporate';
    if (/강사|teacher\//i.test(href + text)) return 'instructor';
    if (/크루|시간표|crew/i.test(href + text)) return 'regular';
    if (/프라이빗|개인|private/i.test(href + text)) return 'private';
    if (/원데이|oneday/i.test(href + text)) return 'oneday';
    if (/spa|마사지|스파/i.test(href + text)) return 'spa';
    return 'general';
  }
  document.addEventListener('click', function (event) {
    const target = event.target.closest('a[href],button');
    if (!target) return;
    const href = target.getAttribute('href') || '';
    const isInquiry = /카카오|문의|상담|예약|신청|Contact|Book/i.test(target.textContent || '') ||
      /pf\.kakao\.com|docs\.google\.com\/forms|mailto:/i.test(href);
    if (!isInquiry) return;
    if (typeof window.gtag === 'function') {
      window.gtag('event','mw_inquiry_click',{
        program_category:category(target),
        link_type:href.startsWith('mailto:')?'email':href.includes('kakao.com')?'kakao':href.includes('docs.google.com')?'form':'website',
        page_section:location.hash.replace(/^#/,'') || 'home',
        ...acquisition
      });
    }
  }, {passive:true});
})();
