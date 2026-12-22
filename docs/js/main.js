/* ==========================================================================
   Sound Lab. — Top Page Scripts (index.html)
   Loads events dynamically from data/events.json
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FALLBACK_EVENTS = [
    {
      id: 'event-fanzine-first',
      date: '2027.02.22',
      time: 'Mon · 詳細はXにて告知',
      category: 'production',
      categoryLabel: '制作・発表',
      tagStyle: 'purple',
      status: '初参加・出展',
      statusType: 'recruiting',
      title: '即売会イベント 初出展＆楽曲・グッズ頒布',
      description: '「大学生VS〆切…！！！」の勢いで初参加！VOCALOID・ロック・ポップス楽曲と、NFCキーホルダーなどオリジナル楽曲グッズを頒布します。楽曲制作〜MVまで学生が手掛けた作品をぜひご覧ください。',
      place: 'イベント会場（詳細はXにて告知）',
      linkText: 'Xで最新情報を見る →',
      linkUrl: 'https://x.com/suac_sound_lab?s=11',
      external: true,
    },
    {
      id: 'event-review-session',
      date: '2027.01.18',
      time: 'Mon · 18:00–20:00',
      category: 'regular',
      categoryLabel: '定例会',
      tagStyle: 'cyan',
      status: '予定',
      statusType: 'planned',
      title: '制作曲・MV 講評会＆試聴セッション',
      description: '制作途中のデモ音源やMVを持ち寄って、アレンジ・ミックス・映像演出のアイデアを共有します。聴くだけの見学参加も歓迎です。不定期でワンドロ制作会も開催します。',
      place: '静岡文化芸術大学 学内 オンライン',
      linkText: '',
      linkUrl: '',
      external: false,
    },
    {
      id: 'event-welcome-dtm',
      date: '2027.04.10',
      time: 'Sat · 13:00–16:00',
      category: 'welcome',
      categoryLabel: '新歓・体験',
      tagStyle: 'orange',
      status: '受付中',
      statusType: 'open',
      title: '新入生歓迎 DTMはじめて体験会',
      description: '作曲やVOCALOID・バンドサウンド打ち込みの基礎を先輩メンバーと一緒に体験。音楽経験ゼロ・見学のみでも気軽に参加できます。',
      place: '静岡文化芸術大学 学内（詳細はSNSにて案内）',
      linkText: '申し込む →',
      linkUrl: '#contact',
      external: false,
    },
    {
      id: 'event-welcome-listening',
      date: '2027.04.24',
      time: 'Sat · 17:00–19:30',
      category: 'welcome',
      categoryLabel: '新歓・体験',
      tagStyle: 'orange',
      status: '受付中',
      statusType: 'open',
      title: 'Sound Lab. 新歓リスニング＆交流会',
      description: 'メンバーが手掛けたオリジナル楽曲やMVを上映しながら、好きなアーティストや制作環境について語り合うカジュアルな交流会です。イラスト・動画担当希望の方も歓迎。',
      place: '静岡文化芸術大学 学内 ／ Discord',
      linkText: '申し込む →',
      linkUrl: '#contact',
      external: false,
    },
  ];

  /* ------------------------------------------------------------------------
     1. Sticky Header & Back-to-Top Visibility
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
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        link.classList.toggle('is-active', href === `#${id}`);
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
        { amp: 16, freq: 0.017, speed: 1.0, color: 'rgba(29, 99, 237, 0.92)', width: 2.2 },
        { amp: 12, freq: 0.025, speed: -1.35, color: 'rgba(14, 165, 233, 0.85)', width: 1.8 },
        { amp: 9, freq: 0.036, speed: 0.65, color: 'rgba(147, 197, 253, 0.8)', width: 1.2 },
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
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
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
     5. Dynamic Events Loader (data/events.json) & Category Filter
     ------------------------------------------------------------------------ */
  const eventsGrid = document.getElementById('events-grid');
  const eventsEmpty = document.getElementById('events-empty');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  let allEvents = [];
  let activeEventFilter = 'all';

  const createPinIcon = () => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z');
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '10');
    circle.setAttribute('cy', '8');
    circle.setAttribute('r', '2');

    svg.append(path, circle);
    return svg;
  };

  const renderEvents = () => {
    if (!eventsGrid) return;
    eventsGrid.textContent = '';

    const visibleEvents = allEvents.filter(
      (ev) => activeEventFilter === 'all' || ev.category === activeEventFilter
    );

    if (eventsEmpty) {
      eventsEmpty.hidden = visibleEvents.length > 0;
    }

    visibleEvents.forEach((ev) => {
      const card = document.createElement('article');
      card.className = 'event-card';
      card.dataset.category = ev.category || '';

      const top = document.createElement('div');
      top.className = 'event-card-top';

      const dateBox = document.createElement('div');
      dateBox.className = 'event-date';
      const dateMain = document.createElement('span');
      dateMain.className = 'event-date-main';
      dateMain.textContent = ev.date || '';
      const dateSub = document.createElement('span');
      dateSub.className = 'event-date-sub';
      dateSub.textContent = ev.time || '';
      dateBox.append(dateMain, dateSub);

      const status = document.createElement('span');
      const allowedStatus = ['recruiting', 'planned', 'open'];
      const st = allowedStatus.includes(ev.statusType) ? ev.statusType : 'planned';
      status.className = `status-badge status-badge--${st}`;
      status.textContent = ev.status || '';
      top.append(dateBox, status);

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'event-tags';
      const tag = document.createElement('span');
      const allowedTags = ['purple', 'cyan', 'orange'];
      const ts = allowedTags.includes(ev.tagStyle) ? ev.tagStyle : 'orange';
      tag.className = `tag tag--${ts}`;
      tag.textContent = ev.categoryLabel || '';
      tagsWrap.appendChild(tag);

      const title = document.createElement('h3');
      title.className = 'event-title';
      title.textContent = ev.title || '';

      const desc = document.createElement('p');
      desc.className = 'event-desc';
      desc.textContent = ev.description || '';

      const footer = document.createElement('div');
      footer.className = 'event-footer';
      const place = document.createElement('span');
      place.className = 'event-place';
      place.append(createPinIcon(), document.createTextNode(ev.place || ''));
      footer.appendChild(place);

      if (ev.linkUrl && ev.linkText) {
        const link = document.createElement('a');
        link.className = 'event-link';
        link.href = ev.linkUrl;
        link.textContent = ev.linkText;
        if (ev.external) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        footer.appendChild(link);
      }

      card.append(top, tagsWrap, title, desc, footer);
      eventsGrid.appendChild(card);
    });
  };

  const loadEvents = async () => {
    if (!eventsGrid) return;
    try {
      const res = await fetch('data/events.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      allEvents = Array.isArray(data) ? data : FALLBACK_EVENTS;
    } catch {
      allEvents = FALLBACK_EVENTS;
    }
    renderEvents();
  };

  if (filterButtons.length && eventsGrid) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEventFilter = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderEvents();
      });
    });
  }

  loadEvents();

  /* ------------------------------------------------------------------------
     5b. Dynamic Works Loader (data/tracks.json — YouTube Embeds)
     ------------------------------------------------------------------------ */
  const worksGrid = document.getElementById('works-grid');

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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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
      youtubeId: '',
      youtubeUrl: 'https://www.youtube.com/@SoundLabSUAC',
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

  const renderWorks = (items) => {
    if (!worksGrid) return;
    worksGrid.textContent = '';

    items.slice(0, 3).forEach((track) => {
      const videoId = extractYouTubeId(track.youtubeId) || extractYouTubeId(track.youtubeUrl);

      const card = document.createElement('article');
      card.className = 'work-card';

      const media = document.createElement('div');
      media.className = 'work-media-16x9';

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
        media.appendChild(iframe);
      } else {
        const thumbLink = document.createElement('a');
        thumbLink.className = 'yt-thumb-link';
        thumbLink.href = `works.html?track=${encodeURIComponent(String(track.id))}`;
        if (track.cover) {
          const img = document.createElement('img');
          img.className = 'work-cover';
          img.src = track.cover;
          img.alt = `${track.title} サムネイル`;
          img.width = 600;
          img.height = 338;
          thumbLink.appendChild(img);
        } else {
          const art = document.createElement('div');
          art.className = 'track-gradient-art';
          const c1 = track.c || '#1d63ed';
          const c2 = track.c2 || '#0ea5e9';
          art.style.background = `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`;
          const artTitle = document.createElement('span');
          artTitle.className = 'track-gradient-title';
          artTitle.textContent = track.title || '';
          art.appendChild(artTitle);
          thumbLink.appendChild(art);
        }
        const badge = document.createElement('span');
        badge.className = 'yt-thumb-play';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = '▶ YouTube';
        thumbLink.appendChild(badge);
        media.appendChild(thumbLink);
      }

      const cat = document.createElement('span');
      cat.className = 'work-cat';
      cat.textContent = track.catalogId || '';
      media.appendChild(cat);

      const body = document.createElement('div');
      body.className = 'work-body';

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'work-tags';
      (track.tags || []).forEach((tagText, idx) => {
        const tag = document.createElement('span');
        tag.className = idx === 0 ? 'tag tag--orange' : 'tag';
        tag.textContent = tagText;
        tagsWrap.appendChild(tag);
      });

      const title = document.createElement('h3');
      title.className = 'work-title';
      title.textContent = track.title || '';

      const desc = document.createElement('p');
      desc.className = 'work-desc';
      desc.textContent = track.description || '';

      const link = document.createElement('a');
      link.className = 'work-teaser-cta';
      link.href = `works.html?track=${encodeURIComponent(String(track.id))}`;
      link.textContent = '作品ページで見る →';

      body.append(tagsWrap, title, desc, link);
      card.append(media, body);
      worksGrid.appendChild(card);
    });
  };

  const loadWorks = async () => {
    if (!worksGrid) return;
    try {
      const res = await fetch('data/tracks.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderWorks(Array.isArray(data) && data.length ? data : FALLBACK_TRACKS);
    } catch {
      renderWorks(FALLBACK_TRACKS);
    }
  };

  loadWorks();

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
    });
  });

  /* ------------------------------------------------------------------------
     7. Contact Form Validation & Simulated Submit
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
      const selectedDivisions = Array.from(
        contactForm.querySelectorAll('input[name="divisions"]:checked')
      ).map((el) => el.value);
      const divNote = selectedDivisions.length
        ? `（希望部門：${selectedDivisions.join('・')}）`
        : '';

      formFeedback.textContent = `${senderName} 様${divNote}、お問い合わせを受け付けました（デモ送信完了）。通常2〜3日以内に担当者よりご連絡いたします。`;
      formFeedback.hidden = false;
      contactForm.reset();

      Object.values(fields).forEach(({ input, error }) => {
        if (input) input.setAttribute('aria-invalid', 'false');
        if (error) error.textContent = '';
      });
    });
  }
})();
