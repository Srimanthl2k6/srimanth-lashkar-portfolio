(function () {
  'use strict';

  var STORAGE_KEY = 'sl_intro_seen';
  var root = document.documentElement;
  var introInitialized = false;

  function markIntroSeen() {
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      }
    } catch (err) {
      // Storage may be blocked in strict privacy contexts; safe to proceed without persistence.
      if (window.console && typeof window.console.debug === 'function') {
        window.console.debug('sessionStorage unavailable:', err);
      }
    }
  }

  function forceClearIntroOverlay() {
    root.classList.remove('intro-active');
    var el = document.getElementById('intro');
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  /* ------------------------------------------------------------------------
     1. Intro Sequence (~2.8s, once per session, hard cuts, skippable, failsafe)
     ------------------------------------------------------------------------ */
  function initIntro() {
    if (introInitialized) return;
    introInitialized = true;

    var intro = document.getElementById('intro');
    if (!intro || !root.classList.contains('intro-active')) {
      return;
    }

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      markIntroSeen();
      forceClearIntroOverlay();
      return;
    }

    var frames = Array.prototype.slice.call(intro.querySelectorAll('.intro__frame'));
    var tcEl = document.getElementById('intro-timecode');
    var timers = [];
    var tcInterval = null;
    var frameCount = 0;
    var done = false;

    function showFrame(index) {
      for (var i = 0; i < frames.length; i++) {
        frames[i].classList.toggle('is-current', i === index);
      }
    }

    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function formatTimecode(totalFrames) {
      var fps = 24;
      var ff = totalFrames % fps;
      var totalSec = Math.floor(totalFrames / fps);
      var ss = totalSec % 60;
      var mm = Math.floor(totalSec / 60) % 60;
      var hh = Math.floor(totalSec / 3600);
      return pad(hh) + ':' + pad(mm) + ':' + pad(ss) + ':' + pad(ff);
    }

    function stopTimers() {
      for (var i = 0; i < timers.length; i++) {
        window.clearTimeout(timers[i]);
      }
      timers = [];
      if (tcInterval !== null) {
        window.clearInterval(tcInterval);
        tcInterval = null;
      }
    }

    function removeSkipListeners() {
      window.removeEventListener('click', finishIntro, true);
      window.removeEventListener('keydown', finishIntro, true);
      window.removeEventListener('wheel', finishIntro, { passive: true });
      window.removeEventListener('touchmove', finishIntro, { passive: true });
      window.removeEventListener('scroll', finishIntro, { passive: true });
      window.removeEventListener('error', finishIntro);
    }

    function finishIntro() {
      if (done) return;
      done = true;
      stopTimers();
      removeSkipListeners();
      forceClearIntroOverlay();
      markIntroSeen();
    }

    // 24fps timecode counter starting at 00:00:00:00
    if (tcEl) {
      tcEl.textContent = formatTimecode(0);
      tcInterval = window.setInterval(function () {
        frameCount += 1;
        tcEl.textContent = formatTimecode(frameCount);
      }, 1000 / 24);
    }

    // Timeline: 0.0s timecode -> 0.4s SRIMANTH -> 1.1s LASHKAR -> 1.8s FILMMAKER -> 2.2s gate split -> 2.85s done
    timers.push(window.setTimeout(function () {
      if (tcInterval !== null) {
        window.clearInterval(tcInterval);
        tcInterval = null;
      }
      showFrame(1);
    }, 400));

    timers.push(window.setTimeout(function () {
      showFrame(2);
    }, 1100));

    timers.push(window.setTimeout(function () {
      showFrame(3);
    }, 1800));

    timers.push(window.setTimeout(function () {
      markIntroSeen();
      intro.classList.add('is-opening');
    }, 2200));

    timers.push(window.setTimeout(finishIntro, 2850));

    // Hard failsafe so an interrupted animation can never trap visitors
    timers.push(window.setTimeout(finishIntro, 3600));

    // Skip immediately on interaction or unexpected runtime error
    window.addEventListener('click', finishIntro, true);
    window.addEventListener('keydown', finishIntro, true);
    window.addEventListener('wheel', finishIntro, { passive: true });
    window.addEventListener('touchmove', finishIntro, { passive: true });
    window.addEventListener('scroll', finishIntro, { passive: true });
    window.addEventListener('error', finishIntro);
  }

  /* ------------------------------------------------------------------------
     2. Direction Department Cue-Sheet Preview (hard cut on hover/focus)
     ------------------------------------------------------------------------ */
  function initCueSheetPreview() {
    var cueSheet = document.getElementById('cue-sheet');
    var preview = document.getElementById('cue-preview');
    var previewImg = document.getElementById('cue-preview-img');
    var previewWebp = document.getElementById('cue-preview-webp');

    if (!cueSheet || !preview || !previewImg) {
      return;
    }

    var rows = Array.prototype.slice.call(cueSheet.querySelectorAll('.cue-row'));
    var currentThumb = previewImg.getAttribute('src') || '';

    function showPreview(row) {
      var thumb = row.getAttribute('data-thumb');
      if (!thumb) {
        preview.classList.remove('is-visible');
        return;
      }

      if (currentThumb !== thumb) {
        var webp = row.getAttribute('data-webp');
        if (previewWebp && webp) {
          previewWebp.setAttribute('srcset', webp);
        }
        previewImg.setAttribute('src', thumb);
        currentThumb = thumb;
      }

      preview.classList.add('is-visible');
    }

    function hidePreview() {
      preview.classList.remove('is-visible');
    }

    for (var i = 0; i < rows.length; i++) {
      (function (row) {
        row.addEventListener('mouseenter', function () {
          showPreview(row);
        });
        row.addEventListener('focus', function () {
          showPreview(row);
        });
      })(rows[i]);
    }

    cueSheet.addEventListener('mouseleave', hidePreview);
    cueSheet.addEventListener('focusout', function (event) {
      if (!event.relatedTarget || !cueSheet.contains(event.relatedTarget)) {
        hidePreview();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Touch Devices: Colour stills when centred in viewport (with fallback)
     ------------------------------------------------------------------------ */
  function initTouchColorReveal() {
    var isTouch =
      (window.matchMedia && window.matchMedia('(hover: none)').matches) ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);

    if (!isTouch) {
      return;
    }

    var stills = Array.prototype.slice.call(document.querySelectorAll('.js-touch-still'));
    if (!stills.length) {
      return;
    }

    // Fallback for older browsers without IntersectionObserver
    if (!('IntersectionObserver' in window)) {
      for (var k = 0; k < stills.length; k++) {
        stills[k].classList.add('is-in-color');
      }
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          entry.target.classList.toggle('is-in-color', entry.isIntersecting);
        }
      },
      {
        rootMargin: '-30% 0px -30% 0px',
        threshold: 0.05
      }
    );

    for (var j = 0; j < stills.length; j++) {
      observer.observe(stills[j]);
    }
  }

  try {
    initIntro();
  } catch (err) {
    forceClearIntroOverlay();
    if (window.console && typeof window.console.error === 'function') {
      window.console.error('Intro initialization failed:', err);
    }
  }

  initCueSheetPreview();
  initTouchColorReveal();
})();
