/* Décors de fête : lit le réglage public « decorations » (choisi dans le panel) et habille le site.
   Thèmes : noel, halloween, nouvelan, valentin, paques. Mode : off | auto (selon la date) | manual.
   Sans réseau ni réglage, rien ne change. Respecte « réduire les animations ». */
(function () {
  var API = 'https://ovkjhtqzbgdlylxhhkjc.supabase.co/rest/v1/platform_settings?select=value&key=eq.decorations&limit=1';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92a2podHF6YmdkbHlseGhoa2pjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA0OTU4MTksImV4cCI6MjEwNjA3MTgxOX0.NQO0H7ZktUqfcot_eW6ApKSHOLaaS2Qc9xajCqeYjA4';
  var CACHE = 'carnet-deco';
  var THEMES = ['noel', 'halloween', 'nouvelan', 'valentin', 'paques'];

  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  function autoTheme(now) {
    var y = now.getFullYear(), t = new Date(y, now.getMonth(), now.getDate()).getTime(), D = function (m, d) { return new Date(y, m - 1, d).getTime(); };
    if (t >= D(10, 20) && t <= D(11, 2)) return 'halloween';
    if (t >= D(12, 1) && t <= D(12, 26)) return 'noel';
    if (t >= D(12, 27) || t <= D(1, 3)) return 'nouvelan';
    if (t >= D(2, 7) && t <= D(2, 14)) return 'valentin';
    var e = easter(y).getTime(); if (t >= e - 7 * 864e5 && t <= e + 86400000) return 'paques';
    return '';
  }
  function resolve(v) {
    if (!v || v.mode === 'off' || !v.mode) return '';
    if (v.mode === 'auto') return autoTheme(new Date());
    return THEMES.indexOf(v.theme) >= 0 ? v.theme : '';
  }

  function svg(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var P = {
    noel: { name: 'Noël', accent: '#C8312B', edge: 'rgba(120,20,20,.55)', hi: 'rgba(255,255,255,.28)', glow: 'rgba(214,60,50,.35)', colors: ['#E5413A', '#F4C542', '#3FAE6A', '#4C8DF0'] },
    halloween: { name: 'Halloween', accent: '#F28A1E', edge: 'rgba(90,40,0,.6)', hi: 'rgba(255,190,110,.22)', glow: 'rgba(242,138,30,.35)', colors: ['#F28A1E', '#8E5CF0', '#F28A1E', '#8E5CF0'] },
    nouvelan: { name: 'Nouvel An', accent: '#E3B643', edge: 'rgba(110,80,10,.55)', hi: 'rgba(255,240,180,.3)', glow: 'rgba(227,182,67,.38)', colors: ['#E3B643', '#F6E7A8', '#C0C7D4', '#E3B643'] },
    valentin: { name: 'Saint-Valentin', accent: '#E0457B', edge: 'rgba(120,15,55,.5)', hi: 'rgba(255,200,220,.3)', glow: 'rgba(224,69,123,.35)', colors: ['#E0457B', '#FF8FB1', '#E0457B', '#FFB3C9'] },
    paques: { name: 'Pâques', accent: '#8BCB6B', edge: 'rgba(50,90,30,.5)', hi: 'rgba(255,255,255,.35)', glow: 'rgba(139,203,107,.4)', colors: ['#F7C6D9', '#B9E3A0', '#FFE58A', '#BFD9F7'] }
  };

  // Guirlande à motifs répétés, placée en haut des cartes (une image qui se répète).
  function tile(theme) {
    var c = P[theme].colors, w = 120, h = 26, out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">';
    if (theme === 'noel' || theme === 'nouvelan') {
      out += '<path d="M0 2 Q30 22 60 2 Q90 22 120 2" fill="none" stroke="' + (theme === 'noel' ? '#1E6B3A' : '#8A8F9E') + '" stroke-width="2"/>';
      [[15, 13], [45, 13], [75, 13], [105, 13]].forEach(function (p, i) { out += '<path d="M' + (p[0] - 2) + ' ' + (p[1] - 1) + 'h4l1 4h-6z" fill="#555"/><ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="4.5" ry="6" fill="' + c[i] + '"/><ellipse cx="' + (p[0] - 1.5) + '" cy="' + (p[1] + 6) + '" rx="1.2" ry="2" fill="#fff" opacity=".7"/>'; });
    } else if (theme === 'halloween') {
      out += '<path d="M0 2 Q30 20 60 2 Q90 20 120 2" fill="none" stroke="#6B4A2A" stroke-width="2"/>';
      [[20, 14], [60, 14], [100, 14]].forEach(function (p, i) { out += '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 5) + '" rx="8" ry="6.5" fill="' + (i % 2 ? '#E9761A' : '#F28A1E') + '"/><rect x="' + (p[0] - 1) + '" y="' + (p[1] - 3) + '" width="2" height="4" fill="#3C7A2A"/><path d="M' + (p[0] - 4) + ' ' + (p[1] + 3) + 'l2 2h-4zM' + (p[0] + 4) + ' ' + (p[1] + 3) + 'l2 2h-4zM' + (p[0] - 3) + ' ' + (p[1] + 8) + 'q3 2 6 0' + '" fill="#2A1400" stroke="#2A1400" stroke-width="1"/>'; });
    } else if (theme === 'valentin') {
      out += '<path d="M0 2 Q30 18 60 2 Q90 18 120 2" fill="none" stroke="#B8335F" stroke-width="1.6"/>';
      [[20, 7], [60, 7], [100, 7]].forEach(function (p, i) { out += '<path d="M' + p[0] + ' ' + (p[1] + 16) + ' C' + (p[0] - 14) + ' ' + (p[1] + 4) + ' ' + (p[0] - 6) + ' ' + (p[1] - 3) + ' ' + p[0] + ' ' + (p[1] + 4) + ' C' + (p[0] + 6) + ' ' + (p[1] - 3) + ' ' + (p[0] + 14) + ' ' + (p[1] + 4) + ' ' + p[0] + ' ' + (p[1] + 16) + 'z" fill="' + c[i] + '"/>'; });
    } else {
      out += '<path d="M0 2 Q30 14 60 2 Q90 14 120 2" fill="none" stroke="#9BC37E" stroke-width="1.6"/>';
      [[20, 9], [60, 9], [100, 9]].forEach(function (p, i) { out += '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="6" ry="8" fill="' + c[i] + '"/><path d="M' + (p[0] - 6) + ' ' + (p[1] + 8) + 'q3 3 6 0t6 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>'; });
    }
    return svg(out + '</svg>');
  }
  var WEB = svg('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g fill="none" stroke="#8A8F9E" stroke-opacity=".8" stroke-width="1"><path d="M0 0L64 64M0 0L40 64M0 0L64 40M0 0V64M0 0H64"/><path d="M14 0Q12 12 0 14M28 0Q24 24 0 28M44 0Q36 36 0 44M60 0Q48 48 0 60"/></g></svg>');

  function css(theme) {
    var p = P[theme], landing = '.card,.step,.mock,.final,details,.roles-wrap,.task', app = '.paper:not(.app-sidebar),.modal-card,.dc-card';
    var all = landing + ',' + app, tl = tile(theme);
    var s = '';
    s += ':root{--d-accent:' + p.accent + ';--d-edge:' + p.edge + ';--d-hi:' + p.hi + ';--d-glow:' + p.glow + '}';
    // Relief : un liseré clair en haut, une tranche sombre dessous, une ombre portée ; la carte semble posée en volume.
    s += all + '{position:relative;box-shadow:inset 0 1px 0 var(--d-hi),0 4px 0 var(--d-edge),0 12px 22px rgba(0,0,0,.28)!important;border-radius:14px}';
    s += '.card,.step,.mock,.final,details,.roles-wrap{transition:transform .25s ease,box-shadow .25s ease}';
    s += '@media (hover:hover){.card:hover,.step:hover,details:hover{transform:perspective(800px) rotateX(3deg) translateY(-4px);box-shadow:inset 0 1px 0 var(--d-hi),0 6px 0 var(--d-edge),0 18px 30px var(--d-glow)!important}}';
    s += '.mock{transform:perspective(1100px) rotateY(-5deg) rotateX(2deg)}';
    s += '@media (min-width:861px){.app-sidebar nav button{box-shadow:inset 0 1px 0 var(--d-hi),0 3px 0 var(--d-edge),0 7px 12px rgba(0,0,0,.25);margin-bottom:5px}.app-sidebar nav button:active{transform:translateY(2px);box-shadow:inset 0 1px 0 var(--d-hi),0 1px 0 var(--d-edge)}}';
    s += '.btn.primary,.top .btn.primary{box-shadow:inset 0 1px 0 var(--d-hi),0 3px 0 var(--d-edge),0 8px 16px var(--d-glow)}';
    // Guirlande au sommet des cartes.
    if (theme === 'halloween') {
      s += '.card::after,.step::after,.mock::after,.final::after,.roles-wrap::after,.paper:not(.app-sidebar)::after,.modal-card::after,.dc-card::after{content:"";position:absolute;top:0;right:0;width:54px;height:54px;background:' + WEB + ' no-repeat top right/contain;border-top-right-radius:14px;pointer-events:none;opacity:.7}';
    } else {
      s += '.card::after,.step::after,.mock::after,.final::after,.roles-wrap::after,.paper:not(.app-sidebar)::after,.modal-card::after,.dc-card::after{content:"";position:absolute;left:8px;right:8px;top:-3px;height:26px;background:' + tl + ' repeat-x top left/120px 26px;pointer-events:none;z-index:2;animation:decoTwinkle 2.4s ease-in-out infinite}';
    }
    s += '@keyframes decoTwinkle{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35) saturate(1.2)}}';
    // Bandeau fixe en haut + éléments flottants.
    s += '#carnet-deco-top{position:fixed;top:0;left:0;right:0;height:46px;z-index:9000;pointer-events:none;overflow:hidden}';
    s += '#carnet-deco-top svg{display:block;width:100%;height:46px}';
    s += '.dc-b{animation:decoTwinkle 1.8s ease-in-out infinite}';
    s += '#carnet-deco-fall{position:fixed;inset:0;pointer-events:none;z-index:8999;overflow:hidden}';
    s += '#carnet-deco-fall i{position:absolute;top:-30px;font-style:normal;animation:decoFall linear infinite;opacity:.85}';
    s += '@keyframes decoFall{to{transform:translate3d(var(--dx,30px),110vh,0) rotate(360deg)}}';
    s += '@media (max-width:820px){#carnet-deco-top{height:34px}#carnet-deco-top svg{height:34px}}';
    s += '@media (prefers-reduced-motion:reduce){#carnet-deco-fall{display:none}.card::after,.step::after,.mock::after,.final::after,.dc-b{animation:none!important}}';
        // Plus de décors : côtés, sol, coins, chapeau du logo, titres, pied de page.
    var ground = { noel: '#FFFFFF', halloween: '#2B1B3A', nouvelan: '#E3B643', valentin: '#FFC1D6', paques: '#8FCB70' }[theme];
    var gsvg = svg('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="34" viewBox="0 0 240 34"><path d="M0 34V18Q20 4 40 16T80 14T120 16T160 12T200 16T240 14V34z" fill="' + ground + '" fill-opacity="' + (theme === 'noel' ? '.95' : '.85') + '"/></svg>');
    var corner = { noel: ['🎄', '🎁'], halloween: ['🎃', '🕸️'], nouvelan: ['🥂', '🎆'], valentin: ['💝', '🌹'], paques: ['🐰', '🐣'] }[theme];
    var hat = { noel: '🎅', halloween: '🧙', nouvelan: '🥳', valentin: '😍', paques: '🐣' }[theme];
    var spark = { noel: '❄', halloween: '🦇', nouvelan: '✨', valentin: '♥', paques: '🌷' }[theme];
    s += '#carnet-deco-ground{position:fixed;left:0;right:0;bottom:0;height:34px;z-index:8998;pointer-events:none;background:' + gsvg + ' repeat-x bottom left/240px 34px}';
    s += '#carnet-deco-corner{position:fixed;bottom:6px;z-index:8998;pointer-events:none;font-size:44px;line-height:1;filter:drop-shadow(0 4px 4px rgba(0,0,0,.35))}';
    s += '#carnet-deco-corner.l{left:14px}#carnet-deco-corner2{position:fixed;bottom:6px;right:14px;z-index:8998;pointer-events:none;font-size:44px;line-height:1;filter:drop-shadow(0 4px 4px rgba(0,0,0,.35))}';
    s += '#carnet-deco-side-l,#carnet-deco-side-r{position:fixed;top:0;width:100vh;height:46px;z-index:8997;pointer-events:none;transform-origin:0 0}';
    s += '#carnet-deco-side-l{top:100vh;left:0;transform:rotate(-90deg)}#carnet-deco-side-r{left:100vw;transform:rotate(90deg)}';
    s += '#carnet-deco-side-l svg,#carnet-deco-side-r svg{display:block;width:100%;height:46px}';
    s += '@media (max-width:1000px){#carnet-deco-side-l,#carnet-deco-side-r,#carnet-deco-corner,#carnet-deco-corner2{display:none}}';
    s += '@media (max-width:820px){#carnet-deco-ground{bottom:calc(58px + env(safe-area-inset-bottom));height:24px;background-size:180px 24px}}';
    s += '.brand,.app-sidebar-brand{position:relative}.brand::before,.app-sidebar-brand::before{content:"' + hat + '";position:absolute;top:-16px;left:-8px;font-size:17px;transform:rotate(-18deg);pointer-events:none;z-index:3}';
    s += '.section-head h2::after,.final h2::after{content:" ' + spark + '";color:var(--d-accent);font-size:.7em;vertical-align:middle}';
    s += '.app-main button[style*="background: var(--accent)"],.modal-card button[style*="background: var(--accent)"]{box-shadow:inset 0 1px 0 var(--d-hi),0 3px 0 var(--d-edge),0 8px 16px var(--d-glow)!important}';
    s += '.app-main h1::after,.app-main h2::after{content:" ' + spark + '";color:var(--d-accent);font-size:.7em;vertical-align:middle}';
    s += '.app-main>*:first-child{position:relative}';
    s += 'footer,.site-footer{position:relative}footer::before,.site-footer::before{content:"";position:absolute;left:0;right:0;top:-10px;height:26px;background:' + tl + ' repeat-x top left/120px 26px;pointer-events:none;opacity:.9}';
    return s;
  }

  function topBand(theme, len) {
    var p = P[theme], c = p.colors, w = Math.max(320, Math.min(len || window.innerWidth || 1200, 2600)), n = Math.round(w / 64), step = w / n, out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 46" preserveAspectRatio="none" aria-hidden="true">';
    var wire = theme === 'noel' ? '#1E6B3A' : theme === 'halloween' ? '#6B4A2A' : theme === 'valentin' ? '#B8335F' : theme === 'paques' ? '#9BC37E' : '#8A8F9E';
    out += '<path d="M0 3';
    for (var i = 0; i < n; i++) out += ' Q' + (i * step + step / 2) + ' 24 ' + ((i + 1) * step) + ' 3';
    out += '" fill="none" stroke="' + wire + '" stroke-width="2.4"/>';
    for (var j = 0; j < n; j++) {
      var cx = j * step + step / 2, cy = 17, col = c[j % c.length], d = (j % 5) * .35 + 's';
      if (theme === 'halloween') out += (j % 3 === 1 ? '<g class="dc-b" style="animation-delay:' + d + '"><path d="M' + cx + ' ' + (cy + 2) + 'l-12-6q4 -6 8 -2q2 -5 4 0q2 -5 4 0q4 -4 8 2z" fill="#2B1B3A"/></g>' : '<g class="dc-b" style="animation-delay:' + d + '"><ellipse cx="' + cx + '" cy="' + (cy + 8) + '" rx="9" ry="8" fill="' + col + '"/><rect x="' + (cx - 1.3) + '" y="' + (cy - 1) + '" width="2.6" height="5" fill="#3C7A2A"/><path d="M' + (cx - 4) + ' ' + (cy + 6) + 'l2 3h-4zM' + (cx + 4) + ' ' + (cy + 6) + 'l-2 3h4z" fill="#2A1400"/></g>');
      else if (theme === 'valentin') out += '<g class="dc-b" style="animation-delay:' + d + '"><path d="M' + cx + ' ' + (cy + 18) + ' C' + (cx - 16) + ' ' + (cy + 4) + ' ' + (cx - 7) + ' ' + (cy - 4) + ' ' + cx + ' ' + (cy + 4) + ' C' + (cx + 7) + ' ' + (cy - 4) + ' ' + (cx + 16) + ' ' + (cy + 4) + ' ' + cx + ' ' + (cy + 18) + 'z" fill="' + col + '"/></g>';
      else if (theme === 'paques') out += '<g class="dc-b" style="animation-delay:' + d + '"><ellipse cx="' + cx + '" cy="' + (cy + 8) + '" rx="7.5" ry="10" fill="' + col + '"/><path d="M' + (cx - 7.5) + ' ' + (cy + 8) + 'q3.7 4 7.5 0t7.5 0" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85"/></g>';
      else out += '<g class="dc-b" style="animation-delay:' + d + '"><path d="M' + (cx - 2.5) + ' ' + (cy - 1) + 'h5l1.4 5h-7.8z" fill="#5A5A5A"/><ellipse cx="' + cx + '" cy="' + (cy + 10) + '" rx="6" ry="8.5" fill="' + col + '"/><ellipse cx="' + (cx - 2) + '" cy="' + (cy + 7) + '" rx="1.6" ry="2.8" fill="#fff" opacity=".7"/></g>';
    }
    return out + '</svg>';
  }

  function falling(theme) {
    var sym = { noel: ['❄', '❅', '❆'], halloween: ['🦇', '🕸️'], nouvelan: ['✨', '🎊', '⭐'], valentin: ['💗', '💕'], paques: ['🌷', '🥚'] }[theme], box = document.createElement('div'); box.id = 'carnet-deco-fall'; box.setAttribute('aria-hidden', 'true');
    var n = (window.innerWidth || 1000) < 700 ? 16 : 46;
    for (var i = 0; i < n; i++) { var el = document.createElement('i'); el.textContent = sym[i % sym.length]; el.style.left = (Math.random() * 100) + '%'; el.style.fontSize = (12 + Math.random() * 14) + 'px'; el.style.animationDuration = (9 + Math.random() * 10) + 's'; el.style.animationDelay = (-Math.random() * 14) + 's'; el.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); if (theme === 'noel') el.style.color = '#fff'; box.appendChild(el); }
    return box;
  }

  function clear() { ['carnet-deco-style', 'carnet-deco-top', 'carnet-deco-fall', 'carnet-deco-ground', 'carnet-deco-corner', 'carnet-deco-corner2', 'carnet-deco-side-l', 'carnet-deco-side-r'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); document.documentElement.removeAttribute('data-deco'); }
  function apply(theme) {
    clear(); if (!theme || !P[theme]) return;
    var go = function () {
      if (document.getElementById('carnet-deco-style')) return;
      var st = document.createElement('style'); st.id = 'carnet-deco-style'; st.textContent = css(theme); document.head.appendChild(st);
      var top = document.createElement('div'); top.id = 'carnet-deco-top'; top.innerHTML = topBand(theme); document.body.appendChild(top);
      var add = function (id, cls, html) { var d = document.createElement('div'); d.id = id; if (cls) d.className = cls; d.setAttribute('aria-hidden', 'true'); if (html) d.innerHTML = html; document.body.appendChild(d); return d; };
      add('carnet-deco-ground'); var cs = { noel: ['🎄', '🎁'], halloween: ['🎃', '🕸️'], nouvelan: ['🥂', '🎆'], valentin: ['💝', '🌹'], paques: ['🐰', '🐣'] }[theme];
      add('carnet-deco-corner', 'l').textContent = cs[0]; var cr = add('carnet-deco-corner', 'r'); cr.id = 'carnet-deco-corner2'; cr.className = 'r'; cr.textContent = cs[1]; cr.style.cssText = '';
      add('carnet-deco-side-l', '', topBand(theme, window.innerHeight)); add('carnet-deco-side-r', '', topBand(theme, window.innerHeight));
      document.body.appendChild(falling(theme)); document.documentElement.setAttribute('data-deco', theme);
    };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }

  // Dans l'application, la plupart des cartes sont stylées en ligne (sans classe) : on repère les blocs arrondis, assez grands, qui ne sont pas déjà dans un autre bloc décoré.
  var tagTimer = null;
  function tagCards() {
    tagTimer = null; var main = document.querySelector('.app-main'); if (!main || !document.documentElement.getAttribute('data-deco')) return;
    var list = main.querySelectorAll('div[style*="border-radius"],section[style*="border-radius"],article[style*="border-radius"]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el.classList.contains('dc-card') || el.classList.contains('paper') || el.closest('.dc-card,.paper,.modal-card')) continue;
      var st = el.style, r = parseFloat(st.borderRadius) || 0; if (r < 10 || !/solid/.test(st.border || st.borderWidth || st.borderStyle || '')) continue;
      var b = el.getBoundingClientRect(); if (b.width < 200 || b.height < 70) continue;
      el.classList.add('dc-card');
    }
  }
  function watch() {
    var mo = new MutationObserver(function () { if (!tagTimer) tagTimer = setTimeout(tagCards, 250); });
    var go = function () { mo.observe(document.body, { childList: true, subtree: true }); tagCards(); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }
  if (/\/(app|connexion|inscription)(\/|$)/.test(location.pathname)) watch();
  window.carnetDeco = { apply: apply, themes: P, resolve: resolve };

  try { var c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c) apply(resolve(c)); } catch (e) {}
  fetch(API, { headers: { apikey: KEY } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
    if (!rows) return; var v = rows[0] && rows[0].value || { mode: 'off' };
    try { localStorage.setItem(CACHE, JSON.stringify(v)); } catch (e) {}
    apply(resolve(v));
  }).catch(function () {});
})();
