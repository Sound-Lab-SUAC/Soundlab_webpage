/* ==========================================================================
   Sound Lab. — Interactive Scripts
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header & Back-to-Top Visibility
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');

  const updateScrollUI = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 16);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', y > 420);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  });

  /* ------------------------------------------------------------------------
     2. Active Navigation Highlighting via IntersectionObserver
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && navLinks.length && observedSections.length) {
    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', isMatch);
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    observedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    document.body.classList.toggle('drawer-open', open);

    if (open) {
      const closeBtn = mobileDrawer.querySelector('.drawer-close');
      closeBtn?.focus();
    } else {
      menuToggle.focus();
    }
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerState(!isOpen);
    });

    mobileDrawer.querySelectorAll('[data-close-drawer]').forEach((el) => {
      el.addEventListener('click', () => setDrawerState(false));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('is-open')) {
          mobileDrawer.classList.remove('is-open');
          mobileDrawer.setAttribute('aria-hidden', 'true');
          menuToggle.setAttribute('aria-expanded', 'false');
          menuToggle.setAttribute('aria-label', 'メニューを開く');
          document.body.classList.remove('drawer-open');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Hero Live Waveform Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('hero-waveform');
  const heroSection = document.getElementById('home');

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let animFrameId = null;
    let phase = 0;
    let isHeroVisible = true;
    let cssWidth = 0;
    let cssHeight = 0;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      cssWidth = Math.max(rect.width, 1);
      cssHeight = Math.max(rect.height, 1);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawWaves = (t) => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      const midY = cssHeight / 2;

      const waves = [
        { amp: 16, freq: 0.017, speed: 1.0, color: 'rgba(255, 90, 38, 0.9)', width: 2.2 },
        { amp: 12, freq: 0.025, speed: -1.35, color: 'rgba(34, 211, 238, 0.78)', width: 1.8 },
        { amp: 9, freq: 0.036, speed: 0.65, color: 'rgba(243, 244, 246, 0.32)', width: 1.2 },
      ];

      waves.forEach((wave, idx) => {
        ctx.beginPath();
        ctx.lineWidth = wave.width;
        ctx.strokeStyle = wave.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const step = 3;
        for (let x = 0; x <= cssWidth; x += step) {
          const norm = x / cssWidth;
          const envelope = Math.sin(norm * Math.PI);
          const harmonic =
            Math.sin(x * wave.freq + t * wave.speed + idx) * 0.72 +
            Math.sin(x * wave.freq * 1.9 - t * wave.speed * 0.6) * 0.28;
          const y = midY + harmonic * wave.amp * (0.28 + 0.72 * envelope);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      });
    };

    const animate = () => {
      if (!isHeroVisible) {
        animFrameId = null;
        return;
      }
      phase += 0.035;
      drawWaves(phase);
      animFrameId = window.requestAnimationFrame(animate);
    };

    resizeCanvas();
    drawWaves(0.8);

    window.addEventListener('resize', () => {
      resizeCanvas();
      if (prefersReducedMotion || !isHeroVisible) {
        drawWaves(phase || 0.8);
      }
    });

    if (!prefersReducedMotion) {
      if ('IntersectionObserver' in window && heroSection) {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            isHeroVisible = entries[0].isIntersecting;
            if (isHeroVisible && animFrameId === null) {
              animFrameId = window.requestAnimationFrame(animate);
            }
          },
          { threshold: 0.05 }
        );
        heroObserver.observe(heroSection);
      } else {
        animFrameId = window.requestAnimationFrame(animate);
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Events Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const eventCards = Array.from(document.querySelectorAll('.event-card'));
  const eventsEmpty = document.getElementById('events-empty');

  if (filterButtons.length && eventCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter || 'all';

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        let visibleCount = 0;
        eventCards.forEach((card) => {
          const matches = selected === 'all' || card.dataset.category === selected;
          card.classList.toggle('is-hidden', !matches);
          if (matches) visibleCount += 1;
        });

        if (eventsEmpty) {
          eventsEmpty.hidden = visibleCount > 0;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Web Audio API Synthesizer Preview Player (3 Distinct 12s Loops)
     ------------------------------------------------------------------------ */
  const DURATION_SEC = 12;
  let audioCtx = null;
  let currentTrackId = null;
  let playbackTimerId = null;
  let progressRafId = null;
  let activeNodes = [];
  let playStartedAt = 0;

  const formatTime = (sec) => {
    const clamped = Math.max(0, Math.min(DURATION_SEC, Math.floor(sec)));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const getPlayerElements = (trackId) => ({
    card: document.querySelector(`.work-card[data-track-id="${trackId}"]`),
    btn: document.querySelector(`[data-play-btn="${trackId}"]`),
    bar: document.querySelector(`[data-bar="${trackId}"]`),
    barWrap: document.querySelector(`[data-bar-wrap="${trackId}"]`),
    time: document.querySelector(`[data-time="${trackId}"]`),
    status: document.querySelector(`[data-status="${trackId}"]`),
  });

  const resetPlayerUI = (trackId) => {
    const el = getPlayerElements(trackId);
    if (!el.card) return;
    el.card.classList.remove('is-playing');
    if (el.bar) el.bar.style.width = '0%';
    if (el.barWrap) el.barWrap.setAttribute('aria-valuenow', '0');
    if (el.time) el.time.textContent = `0:00 / 0:${DURATION_SEC}`;
    if (el.status) el.status.textContent = 'PREVIEW READY';
    if (el.btn) {
      const title = el.card.querySelector('.work-title')?.textContent?.trim() || '楽曲';
      el.btn.setAttribute('aria-label', `${title} をプレビュー再生`);
    }
  };

  const stopCurrentTrack = () => {
    if (playbackTimerId !== null) {
      window.clearTimeout(playbackTimerId);
      playbackTimerId = null;
    }
    if (progressRafId !== null) {
      window.cancelAnimationFrame(progressRafId);
      progressRafId = null;
    }
    activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    activeNodes = [];

    if (currentTrackId !== null) {
      resetPlayerUI(currentTrackId);
      currentTrackId = null;
    }
  };

  const ensureAudioContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  const scheduleTone = (ctx, master, opts) => {
    const {
      freq,
      type = 'sine',
      startTime,
      duration,
      gainPeak = 0.08,
      attack = 0.02,
      release = 0.2,
      filterFreq = 2600,
    } = opts;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(duration, attack + 0.04) + release);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    osc.start(startTime);
    osc.stop(startTime + duration + release + 0.05);
    activeNodes.push(osc, filter, gain);
  };

  // Track 0: Warm Synth-Pop E-Piano Chords + Gentle Pulse
  const synthTrack0 = (ctx, master, t0) => {
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G
    ];
    chords.forEach((chord, i) => {
      const start = t0 + i * 3;
      chord.forEach((freq) => {
        scheduleTone(ctx, master, {
          freq,
          type: 'triangle',
          startTime: start,
          duration: 2.5,
          gainPeak: 0.06,
          attack: 0.06,
          release: 0.45,
          filterFreq: 1800,
        });
      });
      // Soft bass pulse
      for (let b = 0; b < 4; b += 1) {
        scheduleTone(ctx, master, {
          freq: chord[0] / 2,
          type: 'sine',
          startTime: start + b * 0.75,
          duration: 0.35,
          gainPeak: 0.14,
          attack: 0.015,
          release: 0.25,
          filterFreq: 420,
        });
      }
      // Sparkle top melody
      scheduleTone(ctx, master, {
        freq: chord[3] * 2,
        type: 'sine',
        startTime: start + 1.125,
        duration: 0.75,
        gainPeak: 0.032,
        attack: 0.02,
        release: 0.5,
        filterFreq: 3200,
      });
    });
  };

  // Track 1: Upbeat Synthwave Arpeggio + Bassline
  const synthTrack1 = (ctx, master, t0) => {
    const progressions = [
      { bass: 110.0, arp: [220.0, 261.63, 329.63, 440.0] }, // Am
      { bass: 87.31, arp: [174.61, 220.0, 261.63, 349.23] }, // F
      { bass: 130.81, arp: [261.63, 329.63, 392.0, 523.25] }, // C
      { bass: 98.0, arp: [196.0, 246.94, 293.66, 392.0] }, // G
    ];
    progressions.forEach((bar, i) => {
      const start = t0 + i * 3;
      // Driving bass eighth notes
      for (let b = 0; b < 8; b += 1) {
        scheduleTone(ctx, master, {
          freq: bar.bass,
          type: 'sawtooth',
          startTime: start + b * 0.375,
          duration: 0.2,
          gainPeak: 0.065,
          attack: 0.01,
          release: 0.14,
          filterFreq: 640,
        });
      }
      // Rising synthwave arpeggio
      for (let s = 0; s < 12; s += 1) {
        const note = bar.arp[s % bar.arp.length];
        scheduleTone(ctx, master, {
          freq: note * (s >= 8 ? 2 : 1),
          type: 'sawtooth',
          startTime: start + s * 0.25,
          duration: 0.16,
          gainPeak: 0.036,
          attack: 0.01,
          release: 0.18,
          filterFreq: 2100,
        });
      }
    });
  };

  // Track 2: Mellow Lo-Fi Seventh Chords (Warm Low-Pass)
  const synthTrack2 = (ctx, master, t0) => {
    const lofiChords = [
      [146.83, 261.63, 329.63, 349.23], // Dm9 feel
      [196.0, 246.94, 293.66, 349.23],  // G7
      [130.81, 246.94, 293.66, 329.63], // Cmaj9 feel
      [164.81, 220.0, 261.63, 329.63],  // Am7/E
    ];
    lofiChords.forEach((chord, i) => {
      const start = t0 + i * 3;
      // Slightly swung chord strum
      chord.forEach((freq, idx) => {
        scheduleTone(ctx, master, {
          freq: freq * (1 + (idx % 2 === 0 ? -0.002 : 0.002)),
          type: 'triangle',
          startTime: start + idx * 0.035,
          duration: 2.35,
          gainPeak: 0.075,
          attack: 0.08,
          release: 0.55,
          filterFreq: 900,
        });
      });
      // Soft second chord pulse
      chord.slice(1).forEach((freq) => {
        scheduleTone(ctx, master, {
          freq,
          type: 'sine',
          startTime: start + 1.65,
          duration: 0.9,
          gainPeak: 0.045,
          attack: 0.05,
          release: 0.4,
          filterFreq: 780,
        });
      });
    });
  };

  const playTrack = (trackId) => {
    if (currentTrackId === trackId) {
      stopCurrentTrack();
      return;
    }

    stopCurrentTrack();

    const ctx = ensureAudioContext();
    if (!ctx) return;

    const el = getPlayerElements(trackId);
    if (!el.card) return;

    currentTrackId = trackId;
    playStartedAt = performance.now();

    el.card.classList.add('is-playing');
    if (el.status) el.status.textContent = 'PLAYING PREVIEW';
    if (el.btn) {
      const title = el.card.querySelector('.work-title')?.textContent?.trim() || '楽曲';
      el.btn.setAttribute('aria-label', `${title} のプレビュー再生を停止`);
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.65, ctx.currentTime);
    master.connect(ctx.destination);
    activeNodes.push(master);

    const t0 = ctx.currentTime + 0.04;
    if (trackId === '0') synthTrack0(ctx, master, t0);
    if (trackId === '1') synthTrack1(ctx, master, t0);
    if (trackId === '2') synthTrack2(ctx, master, t0);

    const tickProgress = () => {
      if (currentTrackId !== trackId) return;
      const elapsed = (performance.now() - playStartedAt) / 1000;
      const pct = Math.min(100, (elapsed / DURATION_SEC) * 100);
      if (el.bar) el.bar.style.width = `${pct.toFixed(1)}%`;
      if (el.barWrap) el.barWrap.setAttribute('aria-valuenow', String(Math.min(DURATION_SEC, Math.floor(elapsed))));
      if (el.time) el.time.textContent = `${formatTime(elapsed)} / 0:${DURATION_SEC}`;

      if (elapsed < DURATION_SEC) {
        progressRafId = window.requestAnimationFrame(tickProgress);
      }
    };

    progressRafId = window.requestAnimationFrame(tickProgress);
    playbackTimerId = window.setTimeout(() => {
      if (currentTrackId === trackId) {
        stopCurrentTrack();
      }
    }, DURATION_SEC * 1000 + 80);
  };

  document.querySelectorAll('[data-play-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTrack(btn.dataset.playBtn);
    });
  });

  /* ------------------------------------------------------------------------
     7. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
    });
  });

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Simulated Submit
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    const fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        validate: (v) => (v.trim() ? '' : 'お名前を入力してください。'),
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'メールアドレスを入力してください。';
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
            ? ''
            : '正しいメールアドレス形式で入力してください。';
        },
      },
      topic: {
        input: document.getElementById('contact-topic'),
        error: document.getElementById('error-topic'),
        validate: (v) => (v.trim() ? '' : 'ご用件を選択してください。'),
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        validate: (v) =>
          v.trim().length >= 5 ? '' : 'メッセージは5文字以上で入力してください。',
      },
    };

    Object.values(fields).forEach(({ input, error, validate }) => {
      if (!input || !error) return;
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          const msg = validate(input.value);
          error.textContent = msg;
          input.setAttribute('aria-invalid', msg ? 'true' : 'false');
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formFeedback.hidden = true;

      let firstInvalid = null;
      let isValid = true;

      Object.values(fields).forEach(({ input, error, validate }) => {
        if (!input || !error) return;
        const msg = validate(input.value);
        error.textContent = msg;
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (msg) {
          isValid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!isValid) {
        firstInvalid?.focus();
        return;
      }

      const senderName = fields.name.input.value.trim();
      formFeedback.textContent = `${senderName} 様、お問い合わせを受け付けました（デモ送信完了）。通常2〜3日以内に担当者よりご連絡いたします。`;
      formFeedback.hidden = false;
      contactForm.reset();

      Object.values(fields).forEach(({ input, error }) => {
        if (input) input.setAttribute('aria-invalid', 'false');
        if (error) error.textContent = '';
      });
    });
  }
})();
