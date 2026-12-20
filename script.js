/* STORM X — DARK NOVA AI | Portfolio interactions */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }

  var PREF_KEY = 'stormx.';
  function loadPref(key, fallback) {
    try {
      var v = window.localStorage.getItem(PREF_KEY + key);
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function savePref(key, val) {
    try { window.localStorage.setItem(PREF_KEY + key, val); } catch (e) {}
  }

  /* ---------- Clock ---------- */
  var timeEl = $('#time');
  function updateClock() {
    if (!timeEl) return;
    try {
      var t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      timeEl.textContent = t;
    } catch (e) {}
  }
  updateClock();
  window.setInterval(updateClock, 15000);

  /* ---------- Stars ---------- */
  (function buildStars() {
    var host = $('#starsMove');
    if (!host || reduceMotion) return;
    for (var i = 0; i < 46; i++) {
      var s = doc.createElement('span');
      s.className = 'star';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 100).toFixed(2) + '%';
      var size = (1 + Math.random() * 1.7).toFixed(2);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.setProperty('--dur', (2.6 + Math.random() * 4.5).toFixed(2) + 's');
      s.style.setProperty('--delay', (Math.random() * -6).toFixed(2) + 's');
      s.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      host.appendChild(s);
    }
  })();

  /* ---------- Lightning ---------- */
  var lightningEl = $('#lightning');
  var lightningTimer = null;
  function triggerLightning() {
    if (!lightningEl || reduceMotion) return;
    if (body.classList.contains('appear-clean')) return;
    lightningEl.classList.remove('flash');
    void lightningEl.offsetWidth;
    lightningEl.classList.add('flash');
  }
  function startLightning() {
    if (reduceMotion || lightningTimer) return;
    lightningTimer = window.setInterval(function () {
      if (!doc.hidden) triggerLightning();
    }, 7500);
  }
  startLightning();

  /* ---------- Reveal on scroll ---------- */
  (function initReveal() {
    var items = $$('.reveal');
    var hero = $('#top');
    if (hero) hero.classList.add('in');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Typewriter ---------- */
  function startType(el) {
    if (!el || el.getAttribute('data-typed') === '1') return;
    el.setAttribute('data-typed', '1');
    var text = el.getAttribute('data-type') || '';
    if (reduceMotion) {
      el.textContent = text;
      el.classList.add('typed');
      return;
    }
    el.textContent = '';
    var i = 0;
    var timer = window.setInterval(function () {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        window.clearInterval(timer);
        el.classList.add('typed');
      }
    }, 24);
  }
  (function initTypewriters() {
    var els = $$('.typewrite');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach(startType);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startType(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Planet menu ---------- */
  var planetBtn = $('#planetBtn');
  var planetMenu = $('#planetMenu');
  function closeMenu() {
    if (!planetMenu) return;
    planetMenu.classList.remove('open');
    if (planetBtn) {
      planetBtn.classList.remove('open');
      planetBtn.setAttribute('aria-expanded', 'false');
    }
  }
  if (planetBtn && planetMenu) {
    planetBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = planetMenu.classList.toggle('open');
      planetBtn.classList.toggle('open', isOpen);
      planetBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    doc.addEventListener('click', function (e) {
      if (!planetMenu.contains(e.target) && e.target !== planetBtn) closeMenu();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Language ---------- */
  function applyLang(lang) {
    var code = (lang === 'fr' || lang === 'es') ? lang : 'en';
    $$('[data-en]').forEach(function (el) {
      var val = el.getAttribute('data-' + code);
      if (val === null) val = el.getAttribute('data-en');
      if (val !== null) el.innerHTML = val;
    });
    doc.documentElement.lang = code;
    if (planetBtn) planetBtn.textContent = '🌍 ' + code.charAt(0).toUpperCase() + code.slice(1);
    savePref('lang', code);
  }
  $$('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang-btn'));
      closeMenu();
    });
  });

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    var allowed = { green: 1, pink: 1, yellowpurple: 1, orangeblack: 1 };
    var t = allowed[theme] ? theme : 'green';
    if (t === 'green') body.removeAttribute('data-theme');
    else body.setAttribute('data-theme', t);
    savePref('theme', t);
  }
  $$('[data-theme-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-btn'));
      closeMenu();
    });
  });

  /* ---------- Appearance ---------- */
  function applyAppearance(mode) {
    var allowed = { normal: 1, glow: 1, clean: 1, neon: 1 };
    var m = allowed[mode] ? mode : 'normal';
    body.classList.remove('appear-glow', 'appear-clean', 'appear-neon');
    if (m !== 'normal') body.classList.add('appear-' + m);
    savePref('appearance', m);
    if (m !== 'clean') startLightning();
  }
  $$('[data-appear-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyAppearance(btn.getAttribute('data-appear-btn'));
      closeMenu();
    });
  });

  /* ---------- Music ---------- */
  var audio = $('#heroAudio');
  var musicBtn = $('#musicBtn');
  var ytWrap = $('#ytWrap');
  var ytPlayer = null;
  var musicWanted = false;
  var musicPlaying = false;
  var userStopped = false;

  function updateMusicBtn() {
    if (!musicBtn) return;
    musicBtn.innerHTML = musicPlaying ? '❚❚ PAUSE<br>MUSIC' : '▶ RESUME<br>MUSIC';
    musicBtn.classList.toggle('playing', musicPlaying);
  }
  function ytApi() {
    try { return (window.YT && window.YT.Player) ? window.YT : null; } catch (e) { return null; }
  }
  function mountYT() {
    var YT = ytApi();
    if (!YT || !ytWrap || ytPlayer) return;
    if (ytWrap.querySelector('iframe')) return;
    var mount = doc.createElement('div');
    mount.id = 'ytPlayerMount';
    mount.className = 'yt-hidden';
    ytWrap.appendChild(mount);
    ytPlayer = new YT.Player(mount, {
      height: '1',
      width: '1',
      videoId: 'dQw4w9WgXcQ',
      playerVars: { autoplay: 1, controls: 0, loop: 1, playlist: 'dQw4w9WgXcQ' },
      events: {
        onReady: function (ev) {
          try { ev.target.setVolume(60); } catch (e) {}
          try { ev.target.unMute(); } catch (e) {}
          try { ev.target.playVideo(); } catch (e) {}
        },
        onStateChange: function (ev) {
          if (ev.data === 1) {
            musicPlaying = true;
            userStopped = false;
            updateMusicBtn();
          } else if (ev.data === 2 || ev.data === 0) {
            if (!userStopped && ev.data === 2) {
              musicPlaying = false;
              updateMusicBtn();
            }
          }
        },
        onError: function () {
          musicPlaying = false;
          updateMusicBtn();
        }
      }
    });
  }
  function startYT() {
    if (!ytWrap) return;
    if (ytPlayer) {
      try { ytPlayer.playVideo(); } catch (e) {}
      return;
    }
    if (ytApi()) { mountYT(); return; }
    if (!window.onYouTubeIframeAPIReady) {
      window.onYouTubeIframeAPIReady = function () { mountYT(); };
      var tag = doc.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      doc.head.appendChild(tag);
    }
  }
  function tryStartMusic() {
    if (!audio || audio.getAttribute('data-audio-failed') === '1') { startYT(); return; }
    var p;
    try { p = audio.play(); } catch (e) {
      audio.setAttribute('data-audio-failed', '1');
      startYT();
      return;
    }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        musicPlaying = true;
        updateMusicBtn();
      }).catch(function (err) {
        var name = (err && err.name) || '';
        if (name === 'NotAllowedError') {
          musicWanted = true;
          updateMusicBtn();
          return;
        }
        audio.setAttribute('data-audio-failed', '1');
        musicPlaying = false;
        updateMusicBtn();
        if (musicWanted) startYT();
      });
    }
  }
  function pauseAllMusic() {
    musicPlaying = false;
    try { if (audio && !audio.paused) audio.pause(); } catch (e) {}
    if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try { ytPlayer.pauseVideo(); } catch (e) {}
    }
    updateMusicBtn();
  }
  function toggleMusic() {
    if (musicPlaying) {
      userStopped = true;
      musicWanted = false;
      pauseAllMusic();
      return;
    }
    musicWanted = true;
    userStopped = false;
    if (ytPlayer) {
      try { ytPlayer.playVideo(); } catch (e) {}
      return;
    }
    if (audio && audio.getAttribute('data-audio-failed') !== '1') tryStartMusic();
    else startYT();
  }
  if (musicBtn) {
    musicBtn.addEventListener('click', toggleMusic);
  }
  if (audio) {
    audio.addEventListener('playing', function () {
      musicPlaying = true;
      updateMusicBtn();
    });
    audio.addEventListener('pause', function () {
      if (!userStopped) {
        musicPlaying = false;
        updateMusicBtn();
      }
    });
    audio.addEventListener('error', function () {
      audio.setAttribute('data-audio-failed', '1');
      musicPlaying = false;
      updateMusicBtn();
      if (musicWanted) startYT();
    });
  }

  /* ---------- Scroll progress, nav state, back to top ---------- */
  var progressBar = $('#progressBar');
  var toTop = $('#toTop');
  var navMap = {
    story: 'story', alok: 'alok', work: 'projects', projects: 'projects',
    stack: 'stack', promise: 'promise', links: 'links', contact: 'links'
  };
  var watched = ['story', 'alok', 'work', 'projects', 'stack', 'promise', 'links', 'contact']
    .map(function (id) { return doc.getElementById(id); })
    .filter(function (el) { return !!el; });

  function setActive(id) {
    $$('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', !!id && a.getAttribute('data-nav') === id);
    });
  }
  function updateActive() {
    var found = null;
    var focusLine = window.innerHeight * 0.4;
    watched.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= focusLine && r.bottom > focusLine) found = sec.id;
    });
    setActive(found ? navMap[found] : null);
  }
  function onScroll() {
    var scrollTop = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var viewport = window.innerHeight || doc.documentElement.clientHeight || 1;
    var docH = Math.max(1, doc.documentElement.scrollHeight - viewport);
    var pct = Math.min(1, Math.max(0, scrollTop / docH));
    if (progressBar) progressBar.style.width = (pct * 100).toFixed(2) + '%';
    if (toTop) toTop.classList.toggle('show', scrollTop > 480);
    updateActive();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    });
  }

  /* ---------- Security barrier ---------- */
  var barrier = $('#barrier');
  var pageBlur = $('#pageBlur');
  function enterSite() {
    if (!barrier || barrier.classList.contains('gone')) return;
    barrier.classList.add('gone');
    if (pageBlur) pageBlur.classList.add('clear');
    body.classList.add('entered');
    window.setTimeout(function () { barrier.hidden = true; }, 650);
    musicWanted = true;
    userStopped = false;
    window.setTimeout(function () { tryStartMusic(); }, 220);
    onScroll();
    triggerLightning();
  }
  var btnOk = $('#btnOk');
  var btnBack = $('#btnBack');
  if (btnOk) btnOk.addEventListener('click', enterSite);
  if (btnBack) btnBack.addEventListener('click', enterSite);

  /* ---------- Restore preferences ---------- */
  applyTheme(loadPref('theme', 'green'));
  applyAppearance(loadPref('appearance', 'normal'));
  applyLang(loadPref('lang', 'en'));
  updateMusicBtn();
  onScroll();
})();
