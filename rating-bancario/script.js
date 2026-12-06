(function () {
  'use strict';

  /* ================== CONFIGURAÇÃO ==================
     WHATSAPP: só dígitos, com DDI 55 + DDD. Os links do HTML são
     atualizados para este número automaticamente.
     GA4_ID (ex.: G-XXXXXXX) e META_PIXEL_ID (ex.: 1234567890):
     deixe vazio até ter os IDs. Com algum preenchido, o aviso de
     cookies aparece e eles só carregam depois que a pessoa aceitar. */
  var CONFIG = {
    WHATSAPP: '5517988225803',
    ABERTURA: 'Olá, Moretti! Vi a página sobre melhoria de rating bancário e quero fazer a análise gratuita do meu caso.',
    GA4_ID: '',
    META_PIXEL_ID: ''
  };
  /* ================================================== */

  var doc = document;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };

  function waLink(texto) {
    return 'https://wa.me/' + CONFIG.WHATSAPP + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }

  // Rastreamento: nunca envia respostas do questionário nem o nome, só eventos.
  function track(evento, dados) {
    try {
      dados = dados || {};
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: evento }, dados));
      if (typeof window.gtag === 'function') window.gtag('event', evento, dados);
      if (typeof window.fbq === 'function') {
        if (evento === 'quiz_submit') window.fbq('track', 'Lead');
        if (evento === 'whatsapp_click') window.fbq('track', 'Contact');
      }
    } catch (e) { /* o rastreamento nunca deve travar a página */ }
  }

  // Ano no rodapé
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Todos os links do WhatsApp usam o número da configuração
  $$('a[href^="https://wa.me/"]').forEach(function (a) {
    a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + CONFIG.WHATSAPP);
    a.addEventListener('click', function () {
      if (a.id === 'qSend') return; // o envio do questionário é rastreado à parte
      track('whatsapp_click', { cta_location: a.getAttribute('data-cta') || 'link' });
    });
  });
  // Botões que levam ao questionário
  $$('a[href="#quiz"][data-cta]').forEach(function (a) {
    a.addEventListener('click', function () { track('cta_click', { cta_location: a.getAttribute('data-cta') }); });
  });

  /* ================== MENU ================== */
  var hd = $('#hd');
  var menuBtn = $('#menuBtn');
  function solid() { hd.classList.toggle('is-solid', window.scrollY > 8); }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { solid(); ticking = false; });
  }, { passive: true });
  solid();

  function setMenu(open) {
    hd.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    $('use', menuBtn).setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!hd.classList.contains('is-open')); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && hd.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });

  /* ================== MEDIDORES ================== */
  var NS = 'http://www.w3.org/2000/svg';
  var GRADES = ['C-', 'C', 'B', 'BB', 'BBB', 'A', 'AA', 'AAA'];
  function pt(cx, cy, r, d) { var a = d * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
  function arc(cx, cy, r, d0, d1) {
    var p = pt(cx, cy, r, d0), q = pt(cx, cy, r, d1);
    return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  }
  function el(tag, attrs) {
    var n = doc.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  // Desenha os 8 segmentos (C- a AAA) e os rótulos. Devolve os rótulos.
  function drawScale(group, o) {
    var labels = [];
    GRADES.forEach(function (g, i) {
      var d0 = 180 - 22.5 * i - 0.9, d1 = 180 - 22.5 * (i + 1) + 0.9, mid = 180 - 22.5 * (i + 0.5);
      var seg = el('path', { d: arc(o.cx, o.cy, o.r, d0, d1), fill: 'none', stroke: o.colors[i], 'stroke-width': o.w, 'class': 'seg-a' });
      seg.style.setProperty('--n', i);
      seg.style.opacity = i === o.active ? 1 : o.dim;
      group.appendChild(seg);
      var q = pt(o.cx, o.cy, o.r + o.gap + (i === 0 ? 5 : 0), mid);
      var t = el('text', { x: q[0].toFixed(1), y: (q[1] + 4).toFixed(1), 'text-anchor': 'middle' });
      if (i === o.active) t.setAttribute('class', 'on');
      t.textContent = g;
      group.appendChild(t);
      labels.push({ text: t, seg: seg });
    });
    return labels;
  }

  // Painel do topo
  var panel = $('#panel');
  if (panel) {
    var cx = 160, cy = 156, R = 118;
    drawScale($('#gaugeSegs'), { cx: cx, cy: cy, r: R, w: 14, gap: 22, active: 0, dim: 0.6,
      colors: ['#FF6B6B', '#FF8455', '#F59E42', '#F2B13C', '#E3C54A', '#A6D25A', '#62C77A', '#3CCB7F'] });
    var start = 180 - 11.25, end = 80, m = pt(cx, cy, R, start), e = pt(cx, cy, 96, end);
    ['route', 'routeDraw'].forEach(function (id) { $('#' + id).setAttribute('d', arc(cx, cy, 96, start, end)); });
    var re = $('#routeEnd'); re.setAttribute('cx', e[0]); re.setAttribute('cy', e[1]);
    ['mark', 'markRing'].forEach(function (id) { var c = $('#' + id); c.setAttribute('cx', m[0]); c.setAttribute('cy', m[1]); });

    var steps = $$('#pathSteps li');
    var nums = $$('[data-to]', panel);
    if (still) {
      steps[0].className = 'done'; steps[1].className = 'now';
    } else {
      nums.forEach(function (n) { n.textContent = '0'; });
      panel.classList.add('play');
      var t0 = null;
      var tick = function (now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / 1200), ease = 1 - Math.pow(1 - k, 3);
        nums.forEach(function (n) { n.textContent = String(Math.round(Number(n.getAttribute('data-to')) * ease)); });
        if (k < 1) window.requestAnimationFrame(tick);
      };
      window.setTimeout(function () { window.requestAnimationFrame(tick); }, 300);
      window.setTimeout(function () { steps[0].className = 'done'; }, 2000);
      window.setTimeout(function () { steps[1].className = 'now'; }, 2500);
    }
  }

  // Exemplo interativo: cada base move o ponteiro
  var dialSegs = $('#dialSegs');
  if (dialSegs) {
    var labels = drawScale(dialSegs, { cx: 160, cy: 162, r: 118, w: 16, gap: 22, active: 0, dim: 0.3,
      colors: ['#E5484D', '#EE6A3C', '#F08C2E', '#EFAA2A', '#D9BC2B', '#93C24A', '#4FB06A', '#2E9E5B'] });
    var needle = $('#needle'), gEl = $('#dialGrade'), lEl = $('#dialLabel');
    var tabs = $$('.tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var i = Number(tab.getAttribute('data-seg'));
        tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
        needle.style.transform = 'rotate(' + (90 - (180 - 22.5 * (i + 0.5))) + 'deg)';
        labels.forEach(function (l, j) {
          l.seg.style.opacity = j === i ? 1 : 0.3;
          l.text.setAttribute('class', j === i ? 'on' : '');
        });
        gEl.textContent = tab.getAttribute('data-grade');
        gEl.className = 'tone-' + tab.getAttribute('data-tone');
        lEl.textContent = tab.getAttribute('data-label') + ' ';
        var stamp = tab.getAttribute('data-stamp');
        if (stamp) {
          var s = doc.createElement('em');
          s.className = 'stamp stamp--light';
          s.textContent = stamp;
          lEl.appendChild(s);
        }
        track('example_tab', { tab: tab.textContent });
      });
    });
  }

  /* ================== APARECER AO ROLAR ================== */
  var rv = $$('.rv');
  if (!still && 'IntersectionObserver' in window) {
    rv.forEach(function (n) {
      var sibs = Array.prototype.indexOf.call(n.parentNode.children, n);
      n.style.transitionDelay = (sibs % 4) * 70 + 'ms';
    });
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revealer.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rv.forEach(function (n) { revealer.observe(n); });
  } else {
    rv.forEach(function (n) { n.classList.add('in'); });
  }

  /* ================== QUESTIONÁRIO → WHATSAPP ================== */
  var form = $('#quiz');
  if (form) {
    var steps2 = $$('.qs', form);
    var total = steps2.length - 1; // a última etapa é o nome
    var back = $('#qBack'), count = $('#qCount'), bar = $('#qBar');
    var nameIn = $('#qName'), nameErr = $('#qNameErr');
    var consent = $('#qConsent'), consentErr = $('#qConsentErr');
    var preview = $('#qPreview'), send = $('#qSend');
    var cur = 0, started = false, pointer = false, advanceTimer = null;

    steps2.forEach(function (s) { s.setAttribute('tabindex', '-1'); });

    function answers() {
      var out = [];
      var nome = nameIn.value.trim();
      if (nome) out.push(['Nome', nome]);
      steps2.slice(0, total).forEach(function (s) {
        var v = $$('input:checked', s).map(function (i) { return i.value; });
        if (v.length) out.push([s.getAttribute('data-label'), v.join('; ')]);
      });
      return out;
    }

    function update() {
      var ls = answers();
      send.href = waLink(CONFIG.ABERTURA + (ls.length ? '\n\n' + ls.map(function (l) { return '*' + l[0] + ':* ' + l[1]; }).join('\n') : ''));
      // Prévia sem HTML vindo do usuário
      preview.textContent = '';
      var p0 = doc.createElement('p');
      p0.textContent = CONFIG.ABERTURA;
      preview.appendChild(p0);
      ls.forEach(function (l) {
        var p = doc.createElement('p'), b = doc.createElement('b');
        b.textContent = l[0] + ': ';
        p.appendChild(b);
        p.appendChild(doc.createTextNode(l[1]));
        preview.appendChild(p);
      });
    }

    function show(n, focus) {
      cur = Math.max(0, Math.min(n, total));
      steps2.forEach(function (s, i) { s.classList.toggle('is-on', i === cur); });
      back.disabled = cur === 0;
      count.textContent = cur === total ? 'Último passo' : 'Pergunta ' + (cur + 1) + ' de ' + total;
      bar.style.width = Math.round(((cur + 1) / (total + 1)) * 100) + '%';
      if (cur === total) update();
      if (focus) {
        var top = form.getBoundingClientRect().top;
        var hdH = hd.offsetHeight;
        if (top < hdH || top > window.innerHeight * 0.5) {
          window.scrollTo({ top: window.scrollY + top - hdH - 12, behavior: still ? 'auto' : 'smooth' });
        }
        try { steps2[cur].focus({ preventScroll: true }); } catch (e) { steps2[cur].focus(); }
      }
    }

    function valid(i) {
      return i < total && $$('input:checked', steps2[i]).length > 0;
    }

    function next() {
      if (!valid(cur)) return;
      track('quiz_step', { step: cur + 1 });
      show(cur + 1, true);
    }

    steps2.slice(0, total).forEach(function (s, i) {
      var nb = $('.qs__next', s);
      var multi = s.getAttribute('data-multi') === 'true';
      s.addEventListener('pointerdown', function () { pointer = true; });
      s.addEventListener('keydown', function (e) {
        pointer = false;
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next(); }
      });
      s.addEventListener('change', function () {
        $$('.opt', s).forEach(function (o) { o.classList.toggle('is-checked', $('input', o).checked); });
        if (!started) { started = true; track('quiz_start', {}); }
        nb.disabled = !valid(i);
        if (!multi && pointer) {
          clearTimeout(advanceTimer);
          advanceTimer = setTimeout(function () { if (cur === i) next(); }, 240);
        }
      });
      nb.addEventListener('click', next);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur < total) next(); else send.click();
    });
    back.addEventListener('click', function () { show(cur - 1, true); });

    nameIn.addEventListener('input', function () {
      if (nameIn.value.trim().length >= 2) { nameErr.hidden = true; nameIn.removeAttribute('aria-invalid'); }
      update();
    });
    consent.addEventListener('change', function () { if (consent.checked) consentErr.hidden = true; });

    send.addEventListener('click', function (e) {
      var okName = nameIn.value.trim().length >= 2;
      nameErr.hidden = okName;
      if (okName) nameIn.removeAttribute('aria-invalid'); else nameIn.setAttribute('aria-invalid', 'true');
      consentErr.hidden = consent.checked;
      if (!okName || !consent.checked) {
        e.preventDefault();
        (okName ? consent : nameIn).focus();
        return;
      }
      update();
      track('whatsapp_click', { cta_location: 'questionario' });
      track('quiz_submit', {});
    });

    show(0, false);
  }

  /* ================== BOTÃO FLUTUANTE ================== */
  var fab = $('#fab');
  var heroCta = $('#heroCta');
  var quizSec = $('#analise');
  if (fab && heroCta && quizSec && 'IntersectionObserver' in window) {
    var heroOn = true, quizOn = false;
    var fabObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === heroCta) heroOn = en.isIntersecting || en.boundingClientRect.top > 0;
        if (en.target === quizSec) quizOn = en.isIntersecting;
      });
      fab.classList.toggle('is-on', !heroOn && !quizOn);
    });
    fabObs.observe(heroCta);
    fabObs.observe(quizSec);
  }

  /* ================== COOKIES (LGPD) ================== */
  var KEY = 'moretti_cookies';
  var hasTracking = !!(CONFIG.GA4_ID || CONFIG.META_PIXEL_ID);
  var banner = $('#cookie');
  function getC() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function setC(v) { try { window.localStorage.setItem(KEY, v); } catch (e) { /* sem armazenamento */ } }
  var loaded = false;
  function loadTracking() {
    if (loaded) return;
    loaded = true;
    if (CONFIG.GA4_ID) {
      var g = doc.createElement('script');
      g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA4_ID);
      doc.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', CONFIG.GA4_ID);
    }
    if (CONFIG.META_PIXEL_ID) {
      /* Código padrão do Pixel da Meta */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, doc, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', CONFIG.META_PIXEL_ID);
      window.fbq('track', 'PageView');
    }
  }
  if (hasTracking && banner) {
    var link = $('.js-cookie-link');
    if (link) link.hidden = false;
    var choice = getC();
    if (choice === 'sim') loadTracking();
    else if (!choice) banner.hidden = false;
    $('#cookieYes').addEventListener('click', function () { setC('sim'); banner.hidden = true; loadTracking(); });
    $('#cookieNo').addEventListener('click', function () {
      setC('nao'); banner.hidden = true;
      if (loaded) window.location.reload(); // para de medir na hora
    });
    var prefs = $('#cookiePrefs');
    if (prefs) prefs.addEventListener('click', function () { banner.hidden = false; $('#cookieYes').focus(); });
  }
})();
