/* ==========================================================================
   Sound Lab. — Dedicated Music Player (works.html)
   Loads tracks from data/tracks.json with Web Audio API synth fallback
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FALLBACK_TRACKS = [
    {
      id: '0',
      catalogId: 'SL-005',
      title: 'Resonance — Compilation Vol.05',
      genreCategory: 'vocaloid',
      tags: ['VOCALOID', 'Pops'],
      description: 'VOCALOIDとポップスを中心に、楽曲制作からイラスト・MV制作まで学生メンバーが手掛けた作品イメージ。透明感のあるメロディと都会的なサウンドです。',
      cover: 'assets/work-01.png',
      credits: {
        sound: 'SOUND部門（作曲・調声・Mix）',
        visual: 'VISUAL部門（ジャケット・ロゴ）',
        motion: 'MOTION部門（リリックMV）',
      },
      durationSec: 12,
      audioUrl: '',
      synthPreset: 0,
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '1',
      catalogId: 'SL-004',
      title: 'Neon Horizon EP',
      genreCategory: 'rock',
      tags: ['Rock', 'Synth'],
      description: '疾走感のあるアルペジオとロックなエネルギーが交差するサウンドイメージ。MVの映像演出やモーショングラフィックスまで学生が一貫して制作しています。',
      cover: 'assets/work-02.png',
      credits: {
        sound: 'SOUND部門（バンド・シンセ編曲）',
        visual: 'VISUAL部門（アートワーク・背景）',
        motion: 'MOTION部門（映像編集・演出）',
      },
      durationSec: 12,
      audioUrl: '',
      synthPreset: 1,
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '2',
      catalogId: 'SL-003',
      title: 'After Hours — Lo-Fi Sessions',
      genreCategory: 'pops',
      tags: ['Pops', 'NFC Goods'],
      description: 'NFCキーホルダーなど楽曲グッズとして手元に置いて聴きたくなる、あたたかなコード感とメロウなポップスサウンドのイメージです。',
      cover: 'assets/work-03.png',
      credits: {
        sound: 'SOUND部門（トラックメイク・音響）',
        visual: 'VISUAL部門（NFCグッズ・グラフィック）',
        motion: 'MOTION部門（ティザー動画）',
      },
      durationSec: 12,
      audioUrl: '',
      synthPreset: 2,
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
  ];

  /* ------------------------------------------------------------------------
     1. Sticky Header, Back-to-Top & Mobile Drawer
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');

  const updateScrollUI = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 420);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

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
      mobileDrawer.querySelector('.drawer-close')?.focus();
    } else {
      menuToggle.focus();
    }
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawerState(!mobileDrawer.classList.contains('is-open'));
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
     2. Player DOM Elements & State
     ------------------------------------------------------------------------ */
  const elConsole = document.getElementById('player-console');
  const elCover = document.getElementById('player-cover');
  const elCat = document.getElementById('player-cat');
  const elModeBadge = document.getElementById('player-mode-badge');
  const elStateLabel = document.getElementById('player-state-label');
  const elTags = document.getElementById('player-tags');
  const elTitle = document.getElementById('player-title');
  const elDesc = document.getElementById('player-desc');
  const elCredits = document.getElementById('player-credits');
  const elCurrent = document.getElementById('player-current');
  const elDuration = document.getElementById('player-duration');
  const elSeek = document.getElementById('player-seek');
  const elPrev = document.getElementById('btn-prev');
  const elPlay = document.getElementById('btn-play');
  const elNext = document.getElementById('btn-next');
  const elMute = document.getElementById('btn-mute');
  const elVolume = document.getElementById('player-volume');
  const elYoutube = document.getElementById('player-youtube');
  const elNiconico = document.getElementById('player-niconico');
  const elTracklistGrid = document.getElementById('tracklist-grid');
  const elTracklistEmpty = document.getElementById('tracklist-empty');
  const genreButtons = Array.from(document.querySelectorAll('[data-genre]'));

  let tracks = [];
  let currentIndex = 0;
  let currentGenre = 'all';
  let isPlaying = false;
  let isMuted = false;
  let volume = elVolume ? Number(elVolume.value) : 0.7;

  // Audio engines
  const htmlAudio = new Audio();
  htmlAudio.preload = 'metadata';
  let audioCtx = null;
  let masterGain = null;
  let activeNodes = [];
  let playbackTimerId = null;
  let progressRafId = null;
  let synthOffsetSec = 0;
  let synthStartedPerf = 0;
  let isDraggingSeek = false;

  const formatTime = (sec) => {
    const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  /* ------------------------------------------------------------------------
     3. Live Reactive Visualizer Canvas
     ------------------------------------------------------------------------ */
  const vizCanvas = document.getElementById('player-visualizer');
  let vizRafId = null;
  let vizPhase = 0.6;
  let vizW = 0;
  let vizH = 0;

  const resizeViz = () => {
    if (!vizCanvas || !vizCanvas.getContext) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = vizCanvas.getBoundingClientRect();
    vizW = Math.max(rect.width, 1);
    vizH = Math.max(rect.height, 1);
    vizCanvas.width = Math.round(vizW * dpr);
    vizCanvas.height = Math.round(vizH * dpr);
    vizCanvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawViz = (t, active) => {
    if (!vizCanvas || !vizCanvas.getContext) return;
    const ctx = vizCanvas.getContext('2d');
    ctx.clearRect(0, 0, vizW, vizH);
    const midY = vizH / 2;
    const energy = active ? 1.0 : 0.34;

    const waves = [
      { amp: 18 * energy, freq: 0.018, speed: active ? 2.4 : 0.8, color: 'rgba(29, 99, 237, 0.92)', width: 2.4 },
      { amp: 13 * energy, freq: 0.026, speed: active ? -3.1 : -1.0, color: 'rgba(14, 165, 233, 0.85)', width: 1.9 },
      { amp: 9 * energy, freq: 0.039, speed: active ? 1.8 : 0.5, color: 'rgba(147, 197, 253, 0.85)', width: 1.3 },
    ];

    waves.forEach((wave, idx) => {
      ctx.beginPath();
      ctx.lineWidth = wave.width;
      ctx.strokeStyle = wave.color;
      ctx.lineCap = 'round';
      for (let x = 0; x <= vizW; x += 3) {
        const norm = x / vizW;
        const envelope = Math.sin(norm * Math.PI);
        const h =
          Math.sin(x * wave.freq + t * wave.speed + idx) * 0.72 +
          Math.sin(x * wave.freq * 2.1 - t * wave.speed * 0.65) * 0.28;
        const y = midY + h * wave.amp * (0.22 + 0.78 * envelope);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  };

  const loopViz = () => {
    vizPhase += isPlaying ? 0.045 : 0.016;
    drawViz(vizPhase, isPlaying);
    if (!prefersReducedMotion) {
      vizRafId = window.requestAnimationFrame(loopViz);
    }
  };

  if (vizCanvas && vizCanvas.getContext) {
    resizeViz();
    drawViz(vizPhase, false);
    window.addEventListener('resize', () => {
      resizeViz();
      if (prefersReducedMotion) drawViz(vizPhase, isPlaying);
    });
    if (!prefersReducedMotion) {
      vizRafId = window.requestAnimationFrame(loopViz);
    }
  }

  /* ------------------------------------------------------------------------
     4. Web Audio API Synthesizer Fallback (Supports Seek & Volume)
     ------------------------------------------------------------------------ */
  const ensureAudioContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = isMuted ? 0 : volume * 0.65;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  const applyVolume = () => {
    const eff = isMuted ? 0 : volume;
    htmlAudio.volume = eff;
    htmlAudio.muted = isMuted;
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(eff * 0.65, audioCtx.currentTime, 0.02);
    }
    if (elMute) {
      elMute.classList.toggle('is-muted', isMuted || eff === 0);
      elMute.setAttribute('aria-pressed', String(isMuted));
    }
  };

  const scheduleTone = (ctx, dest, opts) => {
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
    if (startTime + duration < ctx.currentTime) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, Math.max(startTime, ctx.currentTime));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, Math.max(startTime, ctx.currentTime));

    const safeStart = Math.max(startTime, ctx.currentTime);
    const total = Math.max(0.06, duration + release);
    gain.gain.setValueAtTime(0.0001, safeStart);
    gain.gain.linearRampToValueAtTime(gainPeak, safeStart + Math.min(attack, total * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, safeStart + total);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(safeStart);
    osc.stop(safeStart + total + 0.04);
    activeNodes.push(osc, filter, gain);
  };

  const schedulePreset = (ctx, dest, preset, baseTime) => {
    if (preset === 0) {
      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      chords.forEach((chord, i) => {
        const start = baseTime + i * 3;
        chord.forEach((freq) => {
          scheduleTone(ctx, dest, { freq, type: 'triangle', startTime: start, duration: 2.5, gainPeak: 0.06, attack: 0.06, release: 0.45, filterFreq: 1800 });
        });
        for (let b = 0; b < 4; b += 1) {
          scheduleTone(ctx, dest, { freq: chord[0] / 2, type: 'sine', startTime: start + b * 0.75, duration: 0.35, gainPeak: 0.14, attack: 0.015, release: 0.25, filterFreq: 420 });
        }
        scheduleTone(ctx, dest, { freq: chord[3] * 2, type: 'sine', startTime: start + 1.125, duration: 0.75, gainPeak: 0.032, attack: 0.02, release: 0.5, filterFreq: 3200 });
      });
    } else if (preset === 1) {
      const progressions = [
        { bass: 110.0, arp: [220.0, 261.63, 329.63, 440.0] },
        { bass: 87.31, arp: [174.61, 220.0, 261.63, 349.23] },
        { bass: 130.81, arp: [261.63, 329.63, 392.0, 523.25] },
        { bass: 98.0, arp: [196.0, 246.94, 293.66, 392.0] },
      ];
      progressions.forEach((bar, i) => {
        const start = baseTime + i * 3;
        for (let b = 0; b < 8; b += 1) {
          scheduleTone(ctx, dest, { freq: bar.bass, type: 'sawtooth', startTime: start + b * 0.375, duration: 0.2, gainPeak: 0.065, attack: 0.01, release: 0.14, filterFreq: 640 });
        }
        for (let s = 0; s < 12; s += 1) {
          const note = bar.arp[s % bar.arp.length];
          scheduleTone(ctx, dest, { freq: note * (s >= 8 ? 2 : 1), type: 'sawtooth', startTime: start + s * 0.25, duration: 0.16, gainPeak: 0.036, attack: 0.01, release: 0.18, filterFreq: 2100 });
        }
      });
    } else {
      const lofiChords = [
        [146.83, 261.63, 329.63, 349.23],
        [196.0, 246.94, 293.66, 349.23],
        [130.81, 246.94, 293.66, 329.63],
        [164.81, 220.0, 261.63, 329.63],
      ];
      lofiChords.forEach((chord, i) => {
        const start = baseTime + i * 3;
        chord.forEach((freq, idx) => {
          scheduleTone(ctx, dest, { freq: freq * (1 + (idx % 2 === 0 ? -0.002 : 0.002)), type: 'triangle', startTime: start + idx * 0.035, duration: 2.35, gainPeak: 0.075, attack: 0.08, release: 0.55, filterFreq: 900 });
        });
        chord.slice(1).forEach((freq) => {
          scheduleTone(ctx, dest, { freq, type: 'sine', startTime: start + 1.65, duration: 0.9, gainPeak: 0.045, attack: 0.05, release: 0.4, filterFreq: 780 });
        });
      });
    }
  };

  const stopSynthNodes = () => {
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
        // Already stopped
      }
    });
    activeNodes = [];
  };

  const stopPlayback = (resetTime = false) => {
    stopSynthNodes();
    htmlAudio.pause();
    if (resetTime) {
      htmlAudio.currentTime = 0;
      synthOffsetSec = 0;
      if (elCurrent) elCurrent.textContent = '0:00';
      if (elSeek) elSeek.value = '0';
    }
    isPlaying = false;
    updatePlaybackUI();
  };

  const updatePlaybackUI = () => {
    const track = tracks[currentIndex];
    if (elConsole) elConsole.classList.toggle('is-playing', isPlaying);
    if (elPlay) elPlay.setAttribute('aria-label', isPlaying ? '一時停止' : '再生');
    if (elModeBadge) {
      elModeBadge.textContent = isPlaying ? 'PLAYING' : 'READY';
    }
    if (elStateLabel) {
      if (isPlaying) {
        elStateLabel.textContent = track?.audioUrl ? 'NOW PLAYING // AUDIO' : 'NOW PLAYING // SYNTH PREVIEW';
      } else {
        elStateLabel.textContent = track?.audioUrl ? 'NOW SELECTED // AUDIO READY' : 'NOW SELECTED // PREVIEW READY';
      }
    }
    if (elTracklistGrid) {
      elTracklistGrid.querySelectorAll('.track-card').forEach((card) => {
        const isCurrent = card.dataset.trackId === track?.id;
        card.classList.toggle('is-active', isCurrent);
        card.classList.toggle('is-playing', isCurrent && isPlaying);
      });
    }
    if (prefersReducedMotion) drawViz(vizPhase, isPlaying);
  };

  const startPlayback = () => {
    const track = tracks[currentIndex];
    if (!track) return;

    stopSynthNodes();
    htmlAudio.pause();

    if (track.audioUrl) {
      if (htmlAudio.getAttribute('data-src') !== track.audioUrl) {
        htmlAudio.src = track.audioUrl;
        htmlAudio.setAttribute('data-src', track.audioUrl);
      }
      applyVolume();
      htmlAudio.play().then(() => {
        isPlaying = true;
        updatePlaybackUI();
      }).catch(() => {
        isPlaying = false;
        updatePlaybackUI();
      });
      return;
    }

    const ctx = ensureAudioContext();
    if (!ctx || !masterGain) return;
    applyVolume();

    const duration = Number(track.durationSec) || 12;
    if (synthOffsetSec >= duration - 0.1) synthOffsetSec = 0;

    const baseTime = ctx.currentTime + 0.03 - synthOffsetSec;
    schedulePreset(ctx, masterGain, Number(track.synthPreset) || 0, baseTime);
    synthStartedPerf = performance.now();
    isPlaying = true;
    updatePlaybackUI();

    const tick = () => {
      if (!isPlaying || track.audioUrl) return;
      const elapsed = synthOffsetSec + (performance.now() - synthStartedPerf) / 1000;
      const clamped = Math.min(duration, elapsed);
      if (!isDraggingSeek) {
        if (elCurrent) elCurrent.textContent = formatTime(clamped);
        if (elSeek) elSeek.value = clamped.toFixed(1);
      }
      if (clamped < duration) {
        progressRafId = window.requestAnimationFrame(tick);
      }
    };
    progressRafId = window.requestAnimationFrame(tick);

    const remainingMs = Math.max(80, (duration - synthOffsetSec) * 1000 + 80);
    playbackTimerId = window.setTimeout(() => {
      stopPlayback(true);
    }, remainingMs);
  };

  htmlAudio.addEventListener('loadedmetadata', () => {
    if (!tracks[currentIndex]?.audioUrl) return;
    const dur = htmlAudio.duration || tracks[currentIndex].durationSec || 12;
    if (elDuration) elDuration.textContent = formatTime(dur);
    if (elSeek) elSeek.max = String(dur);
  });

  htmlAudio.addEventListener('timeupdate', () => {
    if (!tracks[currentIndex]?.audioUrl || isDraggingSeek) return;
    if (elCurrent) elCurrent.textContent = formatTime(htmlAudio.currentTime);
    if (elSeek) elSeek.value = String(htmlAudio.currentTime);
  });

  htmlAudio.addEventListener('ended', () => {
    stopPlayback(true);
  });

  /* ------------------------------------------------------------------------
     5. Load Track into Console & Render Tracklist
     ------------------------------------------------------------------------ */
  const renderCredits = (credits = {}) => {
    if (!elCredits) return;
    elCredits.textContent = '';
    const items = [
      { key: 'SOUND', value: credits.sound, cls: 'credit-pill--sound' },
      { key: 'VISUAL', value: credits.visual, cls: 'credit-pill--visual' },
      { key: 'MOTION', value: credits.motion, cls: 'credit-pill--motion' },
    ];
    items.forEach(({ key, value, cls }) => {
      if (!value) return;
      const pill = document.createElement('span');
      pill.className = `credit-pill ${cls}`;
      const label = document.createElement('strong');
      label.textContent = key;
      const text = document.createElement('span');
      text.textContent = value;
      pill.append(label, text);
      elCredits.appendChild(pill);
    });
  };

  const selectTrack = (index, autoplay = false) => {
    if (!tracks.length) return;
    const nextIdx = (index + tracks.length) % tracks.length;
    const track = tracks[nextIdx];
    stopPlayback(true);
    currentIndex = nextIdx;

    if (elCover) {
      elCover.src = track.cover;
      elCover.alt = `${track.title} ジャケットアートワーク`;
    }
    if (elCat) elCat.textContent = track.catalogId || '';
    if (elTitle) elTitle.textContent = track.title || '';
    if (elDesc) elDesc.textContent = track.description || '';
    if (elTags) {
      elTags.textContent = '';
      (track.tags || []).forEach((tagText, idx) => {
        const span = document.createElement('span');
        span.className = idx === 0 ? 'tag tag--orange' : 'tag';
        span.textContent = tagText;
        elTags.appendChild(span);
      });
    }
    renderCredits(track.credits);

    const dur = Number(track.durationSec) || 12;
    if (elDuration) elDuration.textContent = formatTime(dur);
    if (elCurrent) elCurrent.textContent = '0:00';
    if (elSeek) {
      elSeek.max = String(dur);
      elSeek.value = '0';
    }
    if (elYoutube && track.youtubeUrl) elYoutube.href = track.youtubeUrl;
    if (elNiconico && track.niconicoUrl) elNiconico.href = track.niconicoUrl;

    updatePlaybackUI();
    if (autoplay) startPlayback();
  };

  const renderTracklist = () => {
    if (!elTracklistGrid) return;
    elTracklistGrid.textContent = '';

    const filtered = tracks.filter(
      (t) => currentGenre === 'all' || t.genreCategory === currentGenre
    );

    if (elTracklistEmpty) elTracklistEmpty.hidden = filtered.length > 0;

    filtered.forEach((track) => {
      const idx = tracks.indexOf(track);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'track-card';
      card.dataset.trackId = track.id;
      if (idx === currentIndex) {
        card.classList.add('is-active');
        if (isPlaying) card.classList.add('is-playing');
      }

      const coverWrap = document.createElement('div');
      coverWrap.className = 'track-card-cover';
      const img = document.createElement('img');
      img.src = track.cover;
      img.alt = `${track.title} ジャケット`;
      img.width = 160;
      img.height = 160;
      coverWrap.appendChild(img);

      const info = document.createElement('div');
      info.className = 'track-card-info';

      const meta = document.createElement('div');
      meta.className = 'track-card-meta';
      const cat = document.createElement('span');
      cat.className = 'mono-label';
      cat.textContent = track.catalogId || '';
      const dur = document.createElement('span');
      dur.className = 'mono-label';
      dur.textContent = formatTime(track.durationSec || 12);
      meta.append(cat, dur);

      const title = document.createElement('h3');
      title.className = 'track-card-title';
      title.textContent = track.title;

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'work-tags';
      (track.tags || []).forEach((t) => {
        const tg = document.createElement('span');
        tg.className = 'tag';
        tg.textContent = t;
        tagsWrap.appendChild(tg);
      });

      info.append(meta, title, tagsWrap);

      const status = document.createElement('span');
      status.className = 'track-card-action';
      status.setAttribute('aria-hidden', 'true');
      status.textContent = '▶';

      card.append(coverWrap, info, status);
      card.addEventListener('click', () => {
        if (idx === currentIndex) {
          if (isPlaying) {
            if (!track.audioUrl) {
              synthOffsetSec += (performance.now() - synthStartedPerf) / 1000;
            }
            stopPlayback(false);
          } else {
            startPlayback();
          }
        } else {
          selectTrack(idx, true);
        }
      });

      elTracklistGrid.appendChild(card);
    });
  };

  /* ------------------------------------------------------------------------
     6. Bind Transport, Seek, Volume & Filter Controls
     ------------------------------------------------------------------------ */
  elPlay?.addEventListener('click', () => {
    const track = tracks[currentIndex];
    if (!track) return;
    if (isPlaying) {
      if (!track.audioUrl) {
        synthOffsetSec += (performance.now() - synthStartedPerf) / 1000;
      }
      stopPlayback(false);
    } else {
      startPlayback();
    }
  });

  elPrev?.addEventListener('click', () => selectTrack(currentIndex - 1, isPlaying));
  elNext?.addEventListener('click', () => selectTrack(currentIndex + 1, isPlaying));

  elSeek?.addEventListener('input', () => {
    isDraggingSeek = true;
    const val = Number(elSeek.value);
    if (elCurrent) elCurrent.textContent = formatTime(val);
  });

  elSeek?.addEventListener('change', () => {
    const val = Number(elSeek.value);
    const track = tracks[currentIndex];
    isDraggingSeek = false;
    if (!track) return;

    if (track.audioUrl) {
      htmlAudio.currentTime = val;
    } else {
      synthOffsetSec = val;
      if (isPlaying) {
        startPlayback();
      }
    }
  });

  elMute?.addEventListener('click', () => {
    isMuted = !isMuted;
    applyVolume();
  });

  elVolume?.addEventListener('input', () => {
    volume = Number(elVolume.value);
    isMuted = volume === 0;
    applyVolume();
  });

  genreButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentGenre = btn.dataset.genre || 'all';
      genreButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderTracklist();
    });
  });

  /* ------------------------------------------------------------------------
     7. Init: Fetch data/tracks.json (with fallback)
     ------------------------------------------------------------------------ */
  const init = async () => {
    try {
      const res = await fetch('data/tracks.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const loaded = await res.json();
      tracks = Array.isArray(loaded) && loaded.length ? loaded : FALLBACK_TRACKS;
    } catch {
      tracks = FALLBACK_TRACKS;
    }

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('track');
    const foundIdx = requestedId ? tracks.findIndex((t) => String(t.id) === requestedId) : -1;
    currentIndex = foundIdx >= 0 ? foundIdx : 0;

    applyVolume();
    selectTrack(currentIndex, false);
    renderTracklist();
  };

  init();
})();
