(function () {
  'use strict';

  var STORAGE_KEY = 'sl_intro_seen';
  var root = document.documentElement;
  var intro = document.getElementById('intro');

  function markIntroSeen() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     1. Intro Sequence (~2.8s, plays once per session, hard cuts, skippable)
     ------------------------------------------------------------------------ */
  function initIntro() {
    if (!intro || !root.classList.contains('intro-active')) {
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
        if (i === index) {
          frames[i].classList.add('is-current');
        } else {
          frames[i].classList.remove('is-current');
        }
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
      window.removeEventListener('click', skipIntro, true);
      window.removeEventListener('keydown', skipIntro, true);
      window.removeEventListener('wheel', skipIntro, { passive: true });
      window.removeEventListener('touchmove', skipIntro, { passive: true });
      window.removeEventListener('scroll', skipIntro, { passive: true });
    }

    function finishIntro() {
      if (done) return;
      done = true;
      stopTimers();
      removeSkipListeners();
      root.classList.remove('intro-active');
      if (intro.parentNode) {
        intro.parentNode.removeChild(intro);
      }
      markIntroSeen();
    }

    function skipIntro() {
      if (done) return;
      finishIntro();
    }

    // 24fps timecode counter starting at 00:00:00:00
    if (tcEl) {
      tcEl.textContent = formatTimecode(0);
      tcInterval = window.setInterval(function () {
        frameCount += 1;
        tcEl.textContent = formatTimecode(frameCount);
      }, 1000 / 24);
    }

    // Timeline: 0.0s timecode -> 0.4s SRIMANTH -> 1.1s LASHKAR -> 1.8s FILMMAKER -> 2.2s gate split (600ms) -> 2.8s done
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

    timers.push(window.setTimeout(function () {
      finishIntro();
    }, 2850));

    // Any click, key, or scroll skips immediately
    window.addEventListener('click', skipIntro, true);
    window.addEventListener('keydown', skipIntro, true);
    window.addEventListener('wheel', skipIntro, { passive: true });
    window.addEventListener('touchmove', skipIntro, { passive: true });
    window.addEventListener('scroll', skipIntro, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Direction Department Cue-Sheet Preview (hard cut on hover/focus)
     ------------------------------------------------------------------------ */
  function initCueSheetPreview() {
    var cueSheet = document.getElementById('cue-sheet');
    var preview = document.getElementById('cue-preview');
    var previewImg = document.getElementById('cue-preview-img');
    if (!cueSheet || !preview || !previewImg) {
      return;
    }

    var rows = Array.prototype.slice.call(cueSheet.querySelectorAll('.cue-row'));

    function showPreview(row) {
      var thumb = row.getAttribute('data-thumb');
      if (!thumb) {
        preview.classList.remove('is-visible');
        return;
      }
      if (previewImg.getAttribute('src') !== thumb) {
        previewImg.setAttribute('src', thumb);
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
    cueSheet.addEventListener('focusout', function (e) {
      if (!cueSheet.contains(e.relatedTarget)) {
        hidePreview();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Touch Devices: Colour stills when centred in viewport
     ------------------------------------------------------------------------ */
  function initTouchColorReveal() {
    var isTouch =
      (window.matchMedia && window.matchMedia('(hover: none)').matches) ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
    if (!isTouch || !('IntersectionObserver' in window)) {
      return;
    }

    var stills = Array.prototype.slice.call(document.querySelectorAll('.js-touch-still'));
    if (!stills.length) {
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-color');
          } else {
            entry.target.classList.remove('is-in-color');
          }
        }
      },
      {
        rootMargin: '-32% 0px -32% 0px',
        threshold: 0.05
      }
    );

    for (var j = 0; j < stills.length; j++) {
      observer.observe(stills[j]);
    }
  }

  initIntro();
  initCueSheetPreview();
  initTouchColorReveal();
})();
