/* ==========================================================================
   Sound Lab. — Works Showcase Page (works.html)
   Loads works from data/tracks.json and renders YouTube embeds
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
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    ];
    for (const pattern of patterns) {
      const match = trimmed.match(pattern);
      if (match) return match[1];
    }
    return '';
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
     2. YouTube Embed Stage & Tracklist Rendering
     ------------------------------------------------------------------------ */
  const elEmbedWrap = document.getElementById('yt-embed-wrap');
  const elCat = document.getElementById('yt-cat');
  const elTags = document.getElementById('yt-tags');
  const elTitle = document.getElementById('yt-title');
  const elDesc = document.getElementById('yt-desc');
  const elCredits = document.getElementById('yt-credits');
  const elPrev = document.getElementById('btn-prev');
  const elNext = document.getElementById('btn-next');
  const elWatchLink = document.getElementById('yt-watch-link');
  const elNicoLink = document.getElementById('yt-nico-link');
  const elTrackCount = document.getElementById('track-count');
  const elTracklistGrid = document.getElementById('tracklist-grid');
  const elTracklistEmpty = document.getElementById('tracklist-empty');
  const genreButtons = Array.from(document.querySelectorAll('[data-genre]'));

  let tracks = [];
  let currentIndex = 0;
  let currentGenre = 'all';

  const createYouTubeIcon = () => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '28');
    svg.setAttribute('height', '28');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute(
      'd',
      'M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z'
    );
    svg.appendChild(path);
    return svg;
  };

  const renderEmbed = (track) => {
    if (!elEmbedWrap) return;
    elEmbedWrap.textContent = '';

    const videoId = getTrackVideoId(track);
    if (videoId) {
      const iframe = document.createElement('iframe');
      iframe.className = 'yt-embed-iframe';
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
      iframe.title = `${track.title} — YouTube`;
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.loading = 'lazy';
      elEmbedWrap.appendChild(iframe);
      return;
    }

    // Fallback card while youtubeId is not yet configured in data/tracks.json
    const placeholder = document.createElement('a');
    placeholder.className = 'yt-placeholder';
    placeholder.href = track.youtubeUrl || 'https://www.youtube.com/@SoundLabSUAC';
    placeholder.target = '_blank';
    placeholder.rel = 'noopener noreferrer';

    const thumbUrl = getTrackThumbnail(track);
    if (thumbUrl) {
      const bg = document.createElement('img');
      bg.className = 'yt-placeholder-img';
      bg.src = thumbUrl;
      bg.alt = `${track.title} サムネイル`;
      placeholder.appendChild(bg);
    } else {
      placeholder.appendChild(createGradientArt(track, false));
    }

    const overlay = document.createElement('div');
    overlay.className = 'yt-placeholder-overlay';

    const badge = document.createElement('span');
    badge.className = 'yt-placeholder-badge';
    badge.append(createYouTubeIcon(), document.createTextNode('YouTube チャンネルで見る'));

    const hint = document.createElement('span');
    hint.className = 'yt-placeholder-hint';
    hint.textContent = '※ data/tracks.json の youtubeId に動画IDを設定するとここに埋め込み表示されます';

    overlay.append(badge, hint);
    placeholder.appendChild(overlay);
    elEmbedWrap.appendChild(placeholder);
  };

  const renderCredits = (credits = {}) => {
    if (!elCredits) return;
    elCredits.textContent = '';
    const items = [
      { key: 'SOUND', role: '作曲', value: credits.sound, cls: 'credit-box--sound' },
      { key: 'VISUAL', role: 'イラスト', value: credits.visual, cls: 'credit-box--visual' },
      { key: 'MOTION', role: 'MV', value: credits.motion, cls: 'credit-box--motion' },
    ];
    items.forEach(({ key, role, value, cls }) => {
      if (!value) return;
      const box = document.createElement('div');
      box.className = `credit-box ${cls}`;

      const head = document.createElement('span');
      head.className = 'credit-box-label';
      head.textContent = `${key} · ${role}`;

      const name = document.createElement('span');
      name.className = 'credit-box-name';
      name.textContent = value;

      box.append(head, name);
      elCredits.appendChild(box);
    });
  };

  const selectTrack = (index, updateUrl = false) => {
    if (!tracks.length) return;
    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    const videoId = getTrackVideoId(track);

    renderEmbed(track);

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

    if (elWatchLink) {
      elWatchLink.href = videoId
        ? `https://www.youtube.com/watch?v=${videoId}`
        : track.youtubeUrl || 'https://www.youtube.com/@SoundLabSUAC';
    }
    if (elNicoLink && track.niconicoUrl) {
      elNicoLink.href = track.niconicoUrl;
    }

    if (updateUrl && window.history?.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('track', String(track.id));
      window.history.replaceState({}, '', url);
    }

    if (elTracklistGrid) {
      elTracklistGrid.querySelectorAll('.track-card').forEach((card) => {
        card.classList.toggle('is-active', card.dataset.trackId === String(track.id));
      });
    }
  };

  const renderTracklist = () => {
    if (!elTracklistGrid) return;
    elTracklistGrid.textContent = '';

    const filtered = tracks.filter(
      (t) => currentGenre === 'all' || t.genreCategory === currentGenre
    );

    if (elTrackCount) {
      elTrackCount.textContent =
        currentGenre === 'all' ? `全${tracks.length}曲` : `${filtered.length}件表示`;
    }
    if (elTracklistEmpty) elTracklistEmpty.hidden = filtered.length > 0;

    filtered.forEach((track) => {
      const idx = tracks.indexOf(track);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'track-card';
      card.dataset.trackId = String(track.id);
      if (idx === currentIndex) card.classList.add('is-active');

      const coverWrap = document.createElement('div');
      coverWrap.className = 'track-card-cover';
      const thumbUrl = getTrackThumbnail(track);
      if (thumbUrl) {
        const img = document.createElement('img');
        img.src = thumbUrl;
        img.alt = `${track.title} サムネイル`;
        img.width = 128;
        img.height = 72;
        coverWrap.appendChild(img);
      } else {
        coverWrap.appendChild(createGradientArt(track, true));
      }

      const info = document.createElement('div');
      info.className = 'track-card-info';

      const meta = document.createElement('div');
      meta.className = 'track-card-meta';
      const cat = document.createElement('span');
      cat.className = 'mono-label';
      cat.textContent = track.catalogId || '';
      const mode = document.createElement('span');
      mode.className = 'mono-label';
      mode.textContent = getTrackVideoId(track) ? 'YOUTUBE' : 'READY';
      meta.append(cat, mode);

      const title = document.createElement('h3');
      title.className = 'track-card-title';
      title.textContent = track.title;

      const sub = document.createElement('p');
      sub.className = 'track-card-sub';
      sub.textContent = track.credits?.sound ? `作曲：${track.credits.sound}` : '';

      info.append(meta, title, sub);

      const action = document.createElement('span');
      action.className = 'track-card-action';
      action.setAttribute('aria-hidden', 'true');
      action.textContent = '▶';

      card.append(coverWrap, info, action);
      card.addEventListener('click', () => {
        selectTrack(idx, true);
        if (window.innerWidth < 960) {
          const stage = document.getElementById('yt-stage');
          if (stage) {
            stage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          }
        }
      });

      elTracklistGrid.appendChild(card);
    });
  };

  elPrev?.addEventListener('click', () => selectTrack(currentIndex - 1, true));
  elNext?.addEventListener('click', () => selectTrack(currentIndex + 1, true));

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
     3. Init: Fetch data/tracks.json (with fallback)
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

    selectTrack(currentIndex, false);
    renderTracklist();
  };

  init();
})();
