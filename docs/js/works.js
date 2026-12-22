/* ==========================================================================
   Sound Lab. — Works Showcase Page (works.html)
   Depends on js/common.js (window.SoundLab)
   ========================================================================== */

(() => {
  'use strict';

  const {
    prefersReducedMotion,
    getTrackVideoId,
    getTrackThumbnail,
    createGradientArt,
    formatTime,
    loadTracks,
    initChrome,
  } = window.SoundLab;

  /* ------------------------------------------------------------------------
     1. Shared Header, Drawer & Back-to-Top
     ------------------------------------------------------------------------ */
  initChrome();

  /* ------------------------------------------------------------------------
     2. YouTube Stage, IFrame Player API & Seek / Transport Controls
     ------------------------------------------------------------------------ */
  const elStage = document.getElementById('yt-stage');
  const elEmbedWrap = document.getElementById('yt-embed-wrap');
  const elTitle = document.getElementById('yt-title');
  const elDesc = document.getElementById('yt-desc');
  const elCredits = document.getElementById('yt-credits');
  const elCurrent = document.getElementById('yt-current');
  const elDuration = document.getElementById('yt-duration');
  const elSeek = document.getElementById('yt-seek');
  const elPrev = document.getElementById('btn-prev');
  const elPlay = document.getElementById('btn-play');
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
  let isPlaying = false;
  let isDraggingSeek = false;
  let ytPlayer = null;
  let ytApiPromise = null;
  let ytPollTimer = null;

  const stopPolling = () => {
    if (ytPollTimer !== null) {
      window.clearInterval(ytPollTimer);
      ytPollTimer = null;
    }
  };

  const resetSeekUI = (enabled = false) => {
    if (elCurrent) elCurrent.textContent = '0:00';
    if (elDuration) elDuration.textContent = '0:00';
    if (elSeek) {
      elSeek.value = '0';
      elSeek.max = '100';
      elSeek.disabled = !enabled;
    }
  };

  const setPlayingUI = (playing) => {
    isPlaying = playing;
    if (elStage) elStage.classList.toggle('is-playing', playing);
    if (elPlay) elPlay.setAttribute('aria-label', playing ? '一時停止' : '再生');
  };

  const startPolling = () => {
    stopPolling();
    ytPollTimer = window.setInterval(() => {
      if (!ytPlayer || isDraggingSeek || typeof ytPlayer.getCurrentTime !== 'function') return;
      const cur = ytPlayer.getCurrentTime() || 0;
      const dur = ytPlayer.getDuration() || 0;
      if (elCurrent) elCurrent.textContent = formatTime(cur);
      if (dur > 0) {
        if (elDuration) elDuration.textContent = formatTime(dur);
        if (elSeek) {
          elSeek.max = String(dur);
          elSeek.value = String(Math.min(dur, cur));
          elSeek.disabled = false;
        }
      }
    }, 250);
  };

  const loadYouTubeAPI = () => {
    if (window.YT && typeof window.YT.Player === 'function') {
      return Promise.resolve(window.YT);
    }
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevCallback === 'function') prevCallback();
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  };

  const destroyPlayer = () => {
    stopPolling();
    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try {
        ytPlayer.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
    ytPlayer = null;
    setPlayingUI(false);
  };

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

  const mountYouTubePlayer = (videoId, autoplay = false) => {
    if (!elEmbedWrap) return;
    destroyPlayer();
    resetSeekUI(true);
    elEmbedWrap.textContent = '';

    const mountNode = document.createElement('div');
    mountNode.id = 'yt-player-mount';
    mountNode.className = 'yt-embed-iframe';
    elEmbedWrap.appendChild(mountNode);

    loadYouTubeAPI().then((YT) => {
      if (getTrackVideoId(tracks[currentIndex]) !== videoId) return;
      ytPlayer = new YT.Player('yt-player-mount', {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        playerVars: {
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          autoplay: autoplay ? 1 : 0,
        },
        events: {
          onReady: (e) => {
            const dur = e.target.getDuration() || 0;
            if (dur > 0) {
              if (elDuration) elDuration.textContent = formatTime(dur);
              if (elSeek) elSeek.max = String(dur);
            }
          },
          onStateChange: (e) => {
            if (!window.YT?.PlayerState) return;
            if (e.data === window.YT.PlayerState.PLAYING) {
              setPlayingUI(true);
              startPolling();
            } else if (
              e.data === window.YT.PlayerState.PAUSED ||
              e.data === window.YT.PlayerState.ENDED
            ) {
              setPlayingUI(false);
              stopPolling();
            }
          },
        },
      });
    });
  };

  const renderEmbed = (track, autoplay = false) => {
    if (!elEmbedWrap) return;
    const videoId = getTrackVideoId(track);

    if (videoId) {
      if (ytPlayer && typeof ytPlayer.loadVideoById === 'function' && autoplay) {
        resetSeekUI(true);
        ytPlayer.loadVideoById(videoId);
        return;
      }
      if (ytPlayer && typeof ytPlayer.cueVideoById === 'function' && !autoplay) {
        resetSeekUI(true);
        ytPlayer.cueVideoById(videoId);
        return;
      }
      mountYouTubePlayer(videoId, autoplay);
      return;
    }

    destroyPlayer();
    resetSeekUI(false);
    elEmbedWrap.textContent = '';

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

  const selectTrack = (index, updateUrl = false, autoplay = false) => {
    if (!tracks.length) return;
    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    const videoId = getTrackVideoId(track);

    renderEmbed(track, autoplay);

    if (elTitle) elTitle.textContent = track.title || '';
    if (elDesc) elDesc.textContent = track.description || '';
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
        selectTrack(idx, true, true);
        if (window.innerWidth < 1024 && elStage) {
          elStage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });

      elTracklistGrid.appendChild(card);
    });
  };

  /* ------------------------------------------------------------------------
     3. Bind Controls
     ------------------------------------------------------------------------ */
  elPlay?.addEventListener('click', () => {
    const track = tracks[currentIndex];
    if (!track) return;
    const videoId = getTrackVideoId(track);
    if (!videoId) {
      window.open(track.youtubeUrl || 'https://www.youtube.com/@SoundLabSUAC', '_blank', 'noopener,noreferrer');
      return;
    }
    if (!ytPlayer) {
      mountYouTubePlayer(videoId, true);
      return;
    }
    if (isPlaying) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
  });

  elPrev?.addEventListener('click', () => selectTrack(currentIndex - 1, true, isPlaying));
  elNext?.addEventListener('click', () => selectTrack(currentIndex + 1, true, isPlaying));

  elSeek?.addEventListener('input', () => {
    isDraggingSeek = true;
    if (elCurrent) elCurrent.textContent = formatTime(Number(elSeek.value));
  });

  elSeek?.addEventListener('change', () => {
    const targetSec = Number(elSeek.value);
    isDraggingSeek = false;
    if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
      ytPlayer.seekTo(targetSec, true);
    }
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
     4. Init
     ------------------------------------------------------------------------ */
  loadTracks().then((loaded) => {
    tracks = loaded;
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('track');
    const foundIdx = requestedId ? tracks.findIndex((t) => String(t.id) === requestedId) : -1;
    currentIndex = foundIdx >= 0 ? foundIdx : 0;

    selectTrack(currentIndex, false, false);
    renderTracklist();
  });
})();
