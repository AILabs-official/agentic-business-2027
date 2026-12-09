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

  // video demo YouTube + chương
  document.querySelectorAll('.player[data-yt]').forEach(function(pl){
    var yt = pl.getAttribute('data-yt'), chs = pl.nextElementSibling;
    function play(t){
      var src = 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=' + (t|0);
      var f = pl.querySelector('iframe');
      if (f) f.src = src; else pl.insertAdjacentHTML('beforeend', '<iframe src="' + src + '" title="Demo Freedom Agentic OS" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>');
      if (window.fbq) fbq('trackCustom', 'PlayDemo', {t: t|0, v: VARIANT});
    }
    var b = pl.querySelector('.play'); if (b) b.addEventListener('click', function(){ play(0); });
    if (chs && chs.classList.contains('chapters')) chs.querySelectorAll('button').forEach(function(c){
      c.addEventListener('click', function(){
        chs.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); }); c.classList.add('on');
        pl.scrollIntoView({behavior: 'smooth', block: 'center'}); play(+c.getAttribute('data-t'));
      });
    });
  });

  // chấm điểm khách: A = nên gọi tư vấn sớm, B = chăm trong nhóm, C = học viên phổ thông
  function score(d){
    var p = 0, idx = function(list, v){ var i = list.indexOf(v); return i < 0 ? 0 : i; };
    p += [0, 1, 2, 3, 3][idx(['Chỉ mình tôi','2–5 người','6–20 người','21–50 người','Trên 50 người'], d.quymo)];
    p += [0, 1, 2, 3, 3][idx(['Chưa chi cho marketing','Dưới 10 triệu','10–50 triệu','50–200 triệu','Trên 200 triệu'], d.chiphi)];
    p += [0, 0, 1, 2, 3, 3][idx(['Chưa có doanh thu','Dưới 100 triệu','100–500 triệu','500 triệu – 2 tỷ','2–10 tỷ','Trên 10 tỷ'], d.doanhthu)];
    if (/^(Chủ|Quản lý)/.test(d.vaitro || '')) p += 1;
    if (/^Có/.test(d.tuvan || '')) p += 2;
    p += d.ve === '899' ? 2 : d.ve === '199' ? 1 : 0;
    return {diem: p, hang: p >= 9 ? 'A' : p >= 5 ? 'B' : 'C'};
  }

  function send(data){
    if (!LEAD_ENDPOINT) return Promise.resolve();
    return fetch(LEAD_ENDPOINT, {method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(data), keepalive: true}).catch(function(){});
  }

  // form đăng ký 2 bước: bước 1 giữ chỗ, bước 2 thông tin doanh nghiệp để lọc khách
  document.querySelectorAll('form.lf').forEach(function(f){
    var q1 = f.querySelector('.q1'), q2 = f.querySelector('.q2'), btn = f.querySelector('button[type=submit]'), back = f.querySelector('.back'), err = f.querySelector('.err');
    var lead = {};
    function fail(msg){ if (err) { err.textContent = msg; err.style.display = 'block'; } }
    function collect(){
      var d = {}; new FormData(f).forEach(function(v, k){ v = String(v).trim(); d[k] = d[k] ? d[k] + '; ' + v : v; }); return d;
    }
    if (q2) q2.addEventListener('change', function(e){ var t = e.target; t.classList.remove('bad'); var fs = t.closest('.fq'); if (fs) fs.classList.remove('bad'); });
    if (back) back.addEventListener('click', function(){ q2.hidden = true; q1.hidden = false; back.hidden = true; btn.textContent = 'Tiếp tục →'; if (err) err.style.display = 'none'; });
    f.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (err) err.style.display = 'none';
      var data = collect();
      if (!q2 || q2.hidden) {
        var phone = (data.sdt || '').replace(/[\s.\-]/g, '');
        if (!data.ten || !/^(\+?84|0)\d{9}$/.test(phone)) return fail('Anh chị kiểm tra lại họ tên và số Zalo (10 số).');
        lead = {ten: data.ten, sdt: phone, email: data.email || '', ve: data.ve || '0', landing: VARIANT, buoc: 1, luc: new Date().toISOString(), nguon: location.search.slice(1)};
        try { localStorage.setItem('ab27_lead', JSON.stringify(lead)); } catch(e){}
        send(lead); // lưu ngay bước 1, lỡ khách bỏ dở bước 2
        if (window.fbq) fbq('trackCustom', 'LeadStep1', {v: VARIANT, ve: lead.ve});
        if (!q2) return finish(lead);
        q1.hidden = true; q2.hidden = false; if (back) back.hidden = false;
        btn.textContent = btn.getAttribute('data-final') || 'Gửi đăng ký';
        var top = f.getBoundingClientRect().top + scrollY - 90; scrollTo({top: top, behavior: 'smooth'});
        return;
      }
      var miss = [];
      q2.querySelectorAll('select[required]').forEach(function(s){ s.classList.toggle('bad', !s.value); if (!s.value) miss.push(s); });
      q2.querySelectorAll('.fq[data-req]').forEach(function(fs){ var ok = !!fs.querySelector('input:checked'); fs.classList.toggle('bad', !ok); if (!ok) miss.push(fs); });
      if (miss.length) { miss[0].scrollIntoView({behavior: 'smooth', block: 'center'}); return fail('Anh chị trả lời giúp các câu được tô đỏ (còn ' + miss.length + ' câu).'); }
      ['nganh','vaitro','quymo','doanhthu','chiphi','muctieu','ai','khokhan','tuvan'].forEach(function(k){ lead[k] = data[k] || ''; });
      var sc = score(lead); lead.diem = sc.diem; lead.hang = sc.hang; lead.buoc = 2; lead.luc = new Date().toISOString();
      try { localStorage.setItem('ab27_lead', JSON.stringify(lead)); } catch(e){}
      btn.disabled = true; btn.textContent = 'Đang gửi…';
      finish(lead);
    });
    function finish(d){
      if (window.fbq) fbq('track', 'Lead', {content_name: 'ab27-' + VARIANT, content_category: d.hang || '', value: Number(d.ve) * 1000, currency: 'VND'});
      var done = false, go = function(){ if (done) return; done = true; location.href = '../cam-on/?ve=' + encodeURIComponent(d.ve) + '&v=' + VARIANT + (/^Có/.test(d.tuvan || '') ? '&tv=1' : ''); };
      send(d).then(go); setTimeout(go, 2500);
    }
  });
})();
