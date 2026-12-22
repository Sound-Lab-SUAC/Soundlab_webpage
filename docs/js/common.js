/* ==========================================================================
   Sound Lab. — Shared Utilities & Site Chrome
   Exposes window.SoundLab for index.html (main.js) and works.html (works.js)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FALLBACK_TRACKS = [
    {
      id: '0',
      catalogId: 'SL-001',
      title: 'Insomniar',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：かさ ／ イラスト：かさ ／ MV：そら',
      cover: '',
      c: '#a78bfa',
      c2: '#60a5fa',
      credits: { sound: 'かさ', visual: 'かさ', motion: 'そら' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '1',
      catalogId: 'SL-002',
      title: 'Pixel highway',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：Bloomlover ／ イラスト：Bloomlover ／ MV：岩井珠希',
      cover: '',
      c: '#c4b5fd',
      c2: '#f0abfc',
      credits: { sound: 'Bloomlover', visual: 'Bloomlover', motion: '岩井珠希' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '2',
      catalogId: 'SL-003',
      title: '鼈甲飴',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：BÅU ／ イラスト：ぱーこ ／ MV：岩井珠希',
      cover: '',
      c: '#7fb7d6',
      c2: '#f5b942',
      credits: { sound: 'BÅU', visual: 'ぱーこ', motion: '岩井珠希' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '3',
      catalogId: 'SL-004',
      title: 'Fool for you!',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：pωq ／ イラスト：pωq ／ MV：るり',
      cover: '',
      c: '#ff4d6d',
      c2: '#ffa3b5',
      credits: { sound: 'pωq', visual: 'pωq', motion: 'るり' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '4',
      catalogId: 'SL-005',
      title: '綴じ穴ズ：オン：ザ：ボディ',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：マサムネ ／ イラスト：やるきげんき ／ MV：おひたし',
      cover: '',
      c: '#ff8a3d',
      c2: '#f7e163',
      credits: { sound: 'マサムネ', visual: 'やるきげんき', motion: 'おひたし' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '5',
      catalogId: 'SL-006',
      title: 'Coffee cup',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：かにさん ／ イラスト：唾涙 ／ MV：そら',
      cover: '',
      c: '#5eead4',
      c2: '#ff7eb6',
      credits: { sound: 'かにさん', visual: '唾涙', motion: 'そら' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
    {
      id: '6',
      catalogId: 'SL-007',
      title: '降りなさいシンジくん',
      genreCategory: '',
      tags: ['SOUND', 'VISUAL', 'MOTION'],
      description: '作曲：草の根 ／ イラスト：おひたし ／ MV：おひたし',
      cover: '',
      c: '#7f95c9',
      c2: '#b9c4e6',
      credits: { sound: '草の根', visual: 'おひたし', motion: 'おひたし' },
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
      niconicoUrl: 'https://www.nicovideo.jp/user/146138713',
    },
  ];

  const extractYouTubeId = (value) => {
    if (!value) return '';
    const trimmed = String(value).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : '';
  };

  const getTrackVideoId = (track) =>
    extractYouTubeId(track?.youtubeId) || extractYouTubeId(track?.youtubeUrl);

  const getTrackThumbnail = (track) => {
    if (track?.cover) return track.cover;
    const videoId = getTrackVideoId(track);
    return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '';
  };

  const createGradientArt = (track, compact = false) => {
    const art = document.createElement('div');
    art.className = compact ? 'track-gradient-art track-gradient-art--compact' : 'track-gradient-art';
    const c1 = track?.c || '#1d63ed';
    const c2 = track?.c2 || '#0ea5e9';
    art.style.background = `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`;

    const cat = document.createElement('span');
    cat.className = 'track-gradient-cat';
    cat.textContent = track?.catalogId || '';
    art.appendChild(cat);

    if (!compact) {
      const title = document.createElement('span');
      title.className = 'track-gradient-title';
      title.textContent = track?.title || '';
      art.appendChild(title);
    }
    return art;
  };

  const formatTime = (sec) => {
    const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const loadTracks = async () => {
    try {
      const res = await fetch('data/tracks.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const loaded = await res.json();
      return Array.isArray(loaded) && loaded.length ? loaded : FALLBACK_TRACKS;
    } catch {
      return FALLBACK_TRACKS;
    }
  };

  const initChrome = () => {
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
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');

    const setDrawerState = (open, restoreFocus = true) => {
      if (!menuToggle || !mobileDrawer) return;
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      document.body.classList.toggle('drawer-open', open);

      if (open) {
        mobileDrawer.querySelector('.drawer-close')?.focus();
      } else if (restoreFocus) {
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
            setDrawerState(false, false);
          }
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
        }
      });
    }
  };

  window.SoundLab = {
    prefersReducedMotion,
    FALLBACK_TRACKS,
    extractYouTubeId,
    getTrackVideoId,
    getTrackThumbnail,
    createGradientArt,
    formatTime,
    loadTracks,
    initChrome,
  };
})();
