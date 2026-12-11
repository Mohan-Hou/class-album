/* 相册首页：读取 photos.json、查看照片、灯箱浏览 */
(function () {
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('加载失败（' + res.status + '）');
      return res.json();
    });
  }

  const albumView = document.getElementById('albumView');
  const albumList = document.getElementById('albumList');
  const photoView = document.getElementById('photoView');
  const photoViewTitle = document.getElementById('photoViewTitle');
  const photoGrid = document.getElementById('photoGrid');
  const backBtn = document.getElementById('backToAlbums');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  const state = { albums: [], currentPhotos: [], lbIndex: -1 };

  function loading(el, text) {
    el.innerHTML = '<div class="state-box"><div class="spinner"></div><p>' + escapeHtml(text) + '</p></div>';
  }
  function errorBox(el, text) {
    el.innerHTML = '<div class="state-box"><div class="icon">📷</div><p>' + escapeHtml(text) + '</p><p style="font-size:13px">可以稍后刷新重试</p></div>';
  }

  async function loadAlbums() {
    loading(albumList, '正在加载相册…');
    try {
      const data = await fetchJson('photos.json');
      if (!Array.isArray(data.albums)) throw new Error('相册数据格式不正确');
      state.albums = data.albums;
      renderAlbums(data.albums);
    } catch (err) {
      errorBox(albumList, err.message);
    }
  }

  function renderAlbums(albums) {
    if (!albums.length) {
      albumList.innerHTML =
        '<div class="state-box"><div class="icon">📷</div><p>相册还是空的</p>' +
        '<p style="font-size:13px">等第一波活动照片上传后，这里就会热闹起来</p></div>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'album-grid';
    albums.forEach(function (album, i) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'album-card';
      const cover = album.photos && album.photos.length ? album.photos[0] : '';
      const count = album.photos ? album.photos.length : 0;
      card.innerHTML =
        '<div class="album-cover">' +
        (cover
          ? '<img src="' + escapeHtml(cover) + '" alt="" loading="lazy">'
          : '<div class="placeholder">📷</div>') +
        '<span class="album-count">' + count + ' 张</span></div>' +
        '<div class="album-name">' + escapeHtml(album.name) + '</div>';
      card.addEventListener('click', function () { openAlbum(i); });
      grid.appendChild(card);
    });
    albumList.innerHTML = '';
    albumList.appendChild(grid);
  }

  function openAlbum(i) {
    const album = state.albums[i];
    if (!album) return;
    albumView.hidden = true;
    photoView.hidden = false;
    photoViewTitle.textContent = album.name;
    state.currentPhotos = album.photos || [];
    renderPhotos(album.name);
  }

  function renderPhotos(albumName) {
    photoGrid.innerHTML = '';
    const photos = state.currentPhotos;
    if (!photos.length) {
      const box = document.createElement('div');
      box.className = 'state-box';
      box.style.gridColumn = '1/-1';
      box.innerHTML = '<div class="icon">🖼️</div><p>这个相册还没有照片</p>';
      photoGrid.appendChild(box);
      return;
    }
    photos.forEach(function (photo, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo-item';
      btn.setAttribute('aria-label', '查看大图');
      const img = document.createElement('img');
      img.src = photo;
      img.alt = albumName + ' 照片 ' + (i + 1);
      img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', function () { openLightbox(i); });
      photoGrid.appendChild(btn);
    });
  }

  function showLightbox() {
    const p = state.currentPhotos[state.lbIndex];
    if (!p) return;
    lbImg.src = p;
    lbImg.alt = '活动照片';
    lbCaption.textContent = (state.lbIndex + 1) + ' / ' + state.currentPhotos.length;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function openLightbox(i) { state.lbIndex = i; showLightbox(); }
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function stepLightbox(d) {
    if (!state.currentPhotos.length) return;
    state.lbIndex = (state.lbIndex + d + state.currentPhotos.length) % state.currentPhotos.length;
    showLightbox();
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  lbNext.addEventListener('click', function () { stepLightbox(1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  });
  let touchX = null;
  lightbox.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  backBtn.addEventListener('click', function () {
    photoView.hidden = true;
    albumView.hidden = false;
    state.currentPhotos = [];
  });

  loadAlbums();
})();
