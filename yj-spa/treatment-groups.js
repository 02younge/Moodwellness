(() => {
  const groups = [
    ['facial', /^k뷰티페이셜림프마스터/],
    ['recovery', /^k뷰티바디리커버리림프케어/],
    ['signature', /^k뷰티시그니처전신페이셜/],
    ['rf', /^(고주파슬리밍|매직슬리밍테라피)/],
    ['spot', /^포인트테라피/],
    ['lymph', /^(터칭림프테라피|터칭테라피|림프테라피|림프마사지)\d*분?$/],
    ['holistic', /^홀리스틱(?:스웨디시)?(?:테라피)?\d*분?$/],
    ['deep-tissue', /^(바디밸런스)?딥티슈(?:마사지|테라피)?\d*분?$/],
    ['romantic', /^로맨틱리(?:후레쉬|프레쉬|프레시)(?:테라피)?\d*분?$/]
  ];
  window.mergeSpaTreatmentOptions = (programs, locale) => {
    const unmatched = [];
    const ko = locale === 'ko';
    for (const program of programs) {
      const normalized = program.title.normalize('NFKC').toLowerCase().replace(/[\s_&·×()-]/g, '');
      const group = groups.find(([, pattern]) => pattern.test(normalized));
      if (group?.[0] === 'spot') continue;
      const options = group && document.querySelector('[data-treatment-group="' + group[0] + '"] .treatment-options');
      const duration = Number(program.duration);
      const price = Number(program.price);
      if (!options || !duration || program.price == null || !Number.isFinite(price)) {
        unmatched.push(program);
        continue;
      }
      const current = Array.from(options.children);
      const key = duration + ':' + price;
      if (current.some(option => option.dataset.option === key)) continue;
      const option = document.createElement('div');
      option.dataset.option = key;
      const heading = document.createElement('dt');
      const amount = price.toLocaleString(ko ? 'ko-KR' : 'en-US');
      heading.textContent = ko ? duration + '분 · ' + amount + '원' : duration + (locale === 'zh-CN' ? '分钟 · ₩' : ' min · ₩') + amount;
      const description = document.createElement('dd');
      description.textContent = program.description || '';
      description.lang = 'ko';
      option.append(heading, description);
      options.insertBefore(option, current.find(row => Number(row.dataset.option.split(':')[0]) > duration) || null);
    }
    return unmatched;
  };
})();
