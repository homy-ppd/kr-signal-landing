/* 초록불 지도 공식 홍보 랜딩페이지 — 순수 정적 스크립트 (외부 의존 0) */
(function () {
  'use strict';

  var SERVICE_URL = 'https://homy-ppd.github.io/kr-signal/';
  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ── 1. 헤더 스크롤 경계선 ── */
  var hdr = $('#top');
  function onScroll() {
    if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── 2. 스크롤 리빌 ── */
  var reveals = $all('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealIO.observe(el); });
  }

  /* ── 3. 핵심 숫자 카운트업 ── */
  var counters = $all('[data-count]');
  var counted = false;
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function runCountUp() {
    if (counted) return;
    counted = true;
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) {
        el.textContent = fmtNum(target) + suffix;
        return;
      }
      var dur = 1400;
      var start = null;
      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmtNum(Math.round(target * eased)) + (p >= 1 ? suffix : '');
        if (p < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    });
  }
  var statsEl = $('.stats');
  if (!statsEl) {
    runCountUp();
  } else if (reduceMotion || !('IntersectionObserver' in window)) {
    counters.forEach(function (el) {
      el.textContent = fmtNum(parseInt(el.getAttribute('data-count'), 10) || 0) + (el.getAttribute('data-suffix') || '');
    });
    counted = true;
  } else {
    var statsIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          runCountUp();
          statsIO.disconnect();
        }
      });
    }, { threshold: 0.25 });
    statsIO.observe(statsEl);
  }

  /* ── 4. 히어로 목업 화면 전환 탭 ── */
  var ptabs = $all('.ptab');
  var shots = $all('.phone-shot');
  var phonePanel = $('#phonePanel');
  function selectShot(name, focusTab) {
    ptabs.forEach(function (b) {
      var on = b.getAttribute('data-shot') === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && phonePanel) phonePanel.setAttribute('aria-labelledby', b.id);
      if (on && focusTab) b.focus();
    });
    shots.forEach(function (img) {
      img.classList.toggle('is-on', img.getAttribute('data-shot') === name);
    });
  }
  ptabs.forEach(function (btn, idx) {
    btn.addEventListener('click', function () { selectShot(btn.getAttribute('data-shot')); });
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = ptabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + ptabs.length) % ptabs.length];
      selectShot(next.getAttribute('data-shot'), true);
    });
  });

  /* ── 5. 실시간 연동 패널 (서울 ↔ 울산) ── */
  var lpBtns = $all('.lp-btn');
  var lpCards = $all('.lp-card');
  function selectLive(key) {
    lpBtns.forEach(function (b) {
      var on = b.getAttribute('data-live') === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    lpCards.forEach(function (c) {
      c.hidden = c.getAttribute('data-live') !== key;
    });
  }
  lpBtns.forEach(function (btn, idx) {
    btn.addEventListener('click', function () { selectLive(btn.getAttribute('data-live')); });
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = lpBtns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + lpBtns.length) % lpBtns.length];
      selectLive(next.getAttribute('data-live'));
      next.focus();
    });
  });

  /* ── 5-b. 홈 화면 추가 가이드 탭 (아이폰 ↔ 안드로이드) ── */
  var insTabs = $all('.ins-tab');
  var insPanels = $all('.ins-panel');
  function selectIns(key, focusTab) {
    insTabs.forEach(function (b) {
      var on = b.getAttribute('data-ins') === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && focusTab) b.focus();
    });
    insPanels.forEach(function (p) {
      p.hidden = p.getAttribute('data-ins') !== key;
    });
  }
  insTabs.forEach(function (btn, idx) {
    btn.addEventListener('click', function () { selectIns(btn.getAttribute('data-ins')); });
    btn.addEventListener('keydown', function (e) {
      var key = e.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
      e.preventDefault();
      var next;
      if (key === 'Home') next = insTabs[0];
      else if (key === 'End') next = insTabs[insTabs.length - 1];
      else next = insTabs[(idx + (key === 'ArrowRight' ? 1 : -1) + insTabs.length) % insTabs.length];
      selectIns(next.getAttribute('data-ins'), true);
    });
  });

  /* ── 6. 도보 판정 데모 — 앱과 같은 공식(보통 1.2m/s · 빠른 1.7m/s) ── */
  var DIST_M = 14;
  function judgeFor(key) {
    var slow = DIST_M / 1.2;
    var fast = DIST_M / 1.7;
    var detail = '약 ' + DIST_M + 'm · 보통 걸음 ' + Math.max(1, Math.round(slow)) + '초 · 빠른 걸음 ' + Math.max(1, Math.round(fast)) + '초';
    var green = key === 'green15' ? 15 : key === 'green9' ? 9 : null;
    if (green === null) {
      return {
        tone: 'wait', dot: 'red', state: '지금 빨강 · 다음 초록까지 72초', bar: '0%', barTone: 'red',
        detail: detail, verdict: '이번엔 기다렸다 다음 초록불 추천'
      };
    }
    var bar = Math.round((green / 20) * 100) + '%';
    detail += ' · 남은 초록 ' + green + '초';
    if (slow <= green - 1) {
      return { tone: 'go', dot: 'green', state: '남은 초록 ' + green + '초', bar: bar, barTone: 'green', detail: detail, verdict: '여유롭게 건널 수 있어요' };
    }
    if (fast <= green - 0.5) {
      return { tone: 'hurry', dot: 'green', state: '남은 초록 ' + green + '초', bar: bar, barTone: 'green', detail: detail, verdict: '서두르면 가능해요' };
    }
    return { tone: 'wait', dot: 'green', state: '남은 초록 ' + green + '초', bar: bar, barTone: 'green', detail: detail, verdict: '이번엔 기다렸다 다음 초록불 추천' };
  }
  var judgeBtns = $all('.jc-chip-btn');
  var jcDot = $('#jcDot'), jcState = $('#jcState'), jcBar = $('#jcBar'), jcDetail = $('#jcDetail'), jcVerdict = $('#jcVerdict');
  function applyJudge(key) {
    var j = judgeFor(key);
    if (jcDot) jcDot.setAttribute('data-tone', j.dot);
    if (jcState) jcState.textContent = j.state;
    if (jcBar) { jcBar.style.width = j.bar; jcBar.setAttribute('data-tone', j.barTone); }
    if (jcDetail) jcDetail.textContent = j.detail;
    if (jcVerdict) { jcVerdict.setAttribute('data-tone', j.tone); jcVerdict.textContent = j.verdict; }
    judgeBtns.forEach(function (b) {
      var on = b.getAttribute('data-judge') === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  judgeBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyJudge(b.getAttribute('data-judge')); });
  });

  /* ── 7. 5초 전 알림 토글 데모 ── */
  var alertBtn = $('#alertDemo');
  var alertText = $('#alertDemoText');
  if (alertBtn) {
    alertBtn.addEventListener('click', function () {
      var on = alertBtn.getAttribute('aria-pressed') !== 'true';
      alertBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (alertText) {
        alertText.textContent = on
          ? '켜짐 · 신호가 5초 남으면 소리·진동으로 알려드려요'
          : '신호가 바뀌기 5초 전에 소리·진동으로 알려 줘요';
      }
    });
  }

  /* ── 8. FAQ 아코디언 ── */
  $all('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ── 9. 링크 복사 + 토스트 ── */
  var toastEl = $('#toast');
  var toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyUrl() {
    function done(ok) {
      if (ok) showToast('링크를 복사했어요');
      else showToast('주소를 직접 복사해 주세요: ' + SERVICE_URL);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(SERVICE_URL).then(
        function () { done(true); },
        function () { done(fallbackCopy(SERVICE_URL)); }
      );
    } else {
      done(fallbackCopy(SERVICE_URL));
    }
  }
  $all('[data-copy-url]').forEach(function (btn) {
    btn.addEventListener('click', copyUrl);
  });

  /* ── 안전망: 1.2초 뒤에도 화면 안에 있는데 안 보이는 리빌은 강제로 보여 준다 ── */
  window.setTimeout(function () {
    reveals.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }, 1200);

  // 테스트/검증용 훅 (읽기 전용)
  window.__KR_LANDING__ = { serviceUrl: SERVICE_URL, reduceMotion: reduceMotion, judgeFor: judgeFor };
})();
