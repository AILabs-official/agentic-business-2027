// AGENTIC BUSINESS 2027 · dùng chung cho 4 landing (a, b, c, d)
(function(){
  var START = new Date('2026-12-15T19:30:00+07:00').getTime();
  // Nơi nhận lead: điền URL webhook (Google Apps Script / Sheet) trước khi chạy ads.
  var LEAD_ENDPOINT = '';
  var VARIANT = document.documentElement.getAttribute('data-v') || 'x';

  // nav nền mờ khi cuộn
  var nav = document.querySelector('.nav');
  if (nav) { var onS = function(){ nav.classList.toggle('s', scrollY > 20); }; addEventListener('scroll', onS, {passive:true}); onS(); }

  // đếm ngược tới 19:30 15/12
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function tick(){
    var d = Math.max(0, START - Date.now()), s = Math.floor(d / 1000);
    var v = {d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60};
    document.querySelectorAll('[data-cd]').forEach(function(el){
      ['d','h','m','s'].forEach(function(k){ var b = el.querySelector('[data-'+k+']'); if (b) b.textContent = pad(v[k]); });
    });
    document.querySelectorAll('[data-cdtext]').forEach(function(el){
      el.textContent = d > 0 ? (v.d + ' ngày ' + pad(v.h) + ':' + pad(v.m) + ':' + pad(v.s)) : 'Đang diễn ra';
    });
  }
  tick(); setInterval(tick, 1000);

  // hiện dần khi cuộn tới + chỉ phát video khi nhìn thấy
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (e.target.tagName === 'VIDEO') { if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function(){}); } else e.target.pause(); return; }
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {threshold: .15});
  document.querySelectorAll('.rv, video[data-auto]').forEach(function(el){ io.observe(el); });

  // nút chọn hạng vé ở bảng giá -> chọn sẵn trong form
  document.querySelectorAll('[data-ve]').forEach(function(a){
    a.addEventListener('click', function(){
      var ve = a.getAttribute('data-ve');
      document.querySelectorAll('input[name=ve][value="'+ve+'"]').forEach(function(r){ r.checked = true; });
    });
  });

  // form đăng ký
  document.querySelectorAll('form.lf').forEach(function(f){
    f.addEventListener('submit', function(ev){
      ev.preventDefault();
      var data = {}; new FormData(f).forEach(function(v, k){ data[k] = String(v).trim(); });
      var err = f.querySelector('.err'), phone = (data.sdt || '').replace(/[\s.\-]/g, '');
      if (!data.ten || !/^(\+?84|0)\d{9}$/.test(phone)) { if (err) { err.textContent = 'Anh chị kiểm tra lại họ tên và số Zalo (10 số).'; err.style.display = 'block'; } return; }
      data.sdt = phone; data.ve = data.ve || '0'; data.landing = VARIANT; data.luc = new Date().toISOString();
      try { localStorage.setItem('ab27_lead', JSON.stringify(data)); } catch(e){}
      if (window.fbq) fbq('track', 'Lead', {content_name: 'ab27-' + VARIANT, value: Number(data.ve) * 1000, currency: 'VND'});
      var go = function(){ location.href = '../cam-on/?ve=' + encodeURIComponent(data.ve) + '&v=' + VARIANT; };
      if (LEAD_ENDPOINT) { fetch(LEAD_ENDPOINT, {method: 'POST', mode: 'no-cors', body: JSON.stringify(data)}).finally(go); setTimeout(go, 2500); }
      else go();
    });
  });
})();
