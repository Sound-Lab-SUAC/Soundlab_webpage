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
      youtubeId: '',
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
      youtubeId: '',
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
    return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : 'assets/work-01.png';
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

    const bg = document.createElement('img');
    bg.className = 'yt-placeholder-img';
    bg.src = getTrackThumbnail(track);
    bg.alt = `${track.title} サムネイル`;

    const overlay = document.createElement('div');
    overlay.className = 'yt-placeholder-overlay';

    const badge = document.createElement('span');
    badge.className = 'yt-placeholder-badge';
    badge.append(createYouTubeIcon(), document.createTextNode('YouTube チャンネルで見る'));

    const hint = document.createElement('span');
    hint.className = 'yt-placeholder-hint';
    hint.textContent = '※ data/tracks.json の youtubeId に動画IDを設定するとここに埋め込み表示されます';

    overlay.append(badge, hint);
    placeholder.append(bg, overlay);
    elEmbedWrap.appendChild(placeholder);
  };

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
      const img = document.createElement('img');
      img.src = getTrackThumbnail(track);
      img.alt = `${track.title} サムネイル`;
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
      const mode = document.createElement('span');
      mode.className = 'mono-label';
      mode.textContent = getTrackVideoId(track) ? 'YOUTUBE' : 'CHANNEL';
      meta.append(cat, mode);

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

      const action = document.createElement('span');
      action.className = 'track-card-action';
      action.setAttribute('aria-hidden', 'true');
      action.textContent = '▶';

      card.append(coverWrap, info, action);
      card.addEventListener('click', () => {
        selectTrack(idx, true);
        const stage = document.getElementById('yt-stage');
        if (stage) {
          stage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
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
