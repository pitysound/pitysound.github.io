/* ==========================================================================
   techonotech — Studio UI Logic, 6-Language i18n, Live FFT Scope & SFX/MIC
   ========================================================================== */

(function () {
  const I18N = window.TECHONOTECH_I18N;
  const ENG = window.TECHONOTECH_ENGINE;
  const APPLE_SVG = I18N.storeIcons.apple;
  const PLAY_SVG = I18N.storeIcons.gplay;
  const LINK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;

  let currentLang = window.TECHONOTECH_LANG || I18N.detectLang();
  let currentFilter = 'all';
  let langDropdownCtrl = null;

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function applyI18n() {
    currentLang = I18N.setLang(currentLang);
    document.title = I18N.t('meta_title', currentLang);
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', I18N.t('meta_desc', currentLang));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = I18N.t(key, currentLang);
      if (val) el.textContent = val;
    });

    if (langDropdownCtrl) {
      langDropdownCtrl.sync(currentLang);
    }

    renderApps();
    if (typeof window.updateAudioLabLanguage === 'function') {
      window.updateAudioLabLanguage();
    }
  }

  function renderApps() {
    const grid = document.getElementById('appsGrid');
    if (!grid || !window.TECHONOTECH_APPS) return;
    const items = window.TECHONOTECH_APPS.filter((app) =>
      currentFilter === 'all' ? true : app.category === currentFilter
    );

    grid.innerHTML = items.map((app) => {
      const platBadges = [];
      if (app.iosUrl) platBadges.push('<span class="plat-tag">iOS</span>');
      if (app.androidUrl) platBadges.push('<span class="plat-tag">Android</span>');
      if (app.androidTesting) platBadges.push('<span class="plat-tag beta">Android Beta</span>');

      const storeButtons = [];
      if (app.iosUrl) {
        storeButtons.push(
          `<a class="store-btn primary-store" href="${app.iosUrl}" target="_blank" rel="noopener noreferrer">${APPLE_SVG} ${I18N.t('btn_ios', currentLang)}</a>`
        );
      }
      if (app.androidUrl) {
        storeButtons.push(
          `<a class="store-btn play-store" href="${app.androidUrl}" target="_blank" rel="noopener noreferrer">${PLAY_SVG} ${I18N.t('btn_android', currentLang)}</a>`
        );
      } else if (app.androidTesting) {
        storeButtons.push(
          `<span class="store-btn disabled-store">${PLAY_SVG} ${I18N.t('btn_android_beta', currentLang)}</span>`
        );
      }

      const appName = I18N.pick(app.name, currentLang);
      const appTagline = I18N.pick(app.tagline, currentLang);
      const appDesc = I18N.pick(app.description, currentLang);
      const highlights = I18N.pick(app.highlights, currentLang) || [];

      const highlightsHtml = highlights
        .map((h) => `<span class="app-chip">${h}</span>`)
        .join('');

      const iconHtml = `<img class="app-icon-img" src="${app.iconPath}" alt="${appName}" loading="lazy" style="transform: scale(${app.iconScale || 1});">`;

      return `
        <article class="app-card" data-app-slug="${app.slug}" style="--card-accent: ${app.accent};">
          <div class="app-card-top">
            <div class="app-identity">
              <div class="app-icon-box">${iconHtml}</div>
              <div>
                <h3 class="app-title">${appName}</h3>
                <div class="app-tagline">${appTagline}</div>
              </div>
            </div>
            <div class="app-platforms">${platBadges.join('')}</div>
          </div>

          <p class="app-desc">${appDesc}</p>

          <div class="app-highlights">${highlightsHtml}</div>

          <div class="app-actions">
            <div class="store-btns">${storeButtons.join('')}</div>
            <div class="app-meta-links">
              <button type="button" class="icon-action-btn copy-smart-btn" data-slug="${app.slug}" title="Copy Smart Link">
                ${LINK_SVG} ${I18N.t('btn_copy', currentLang)}
              </button>
              <a class="icon-action-btn" href="${app.privacyUrl}">${I18N.t('btn_privacy', currentLang)}</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.app-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        if (ENG) ENG.playSfx('app', card.dataset.appSlug);
      });
    });

    grid.querySelectorAll('.copy-smart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ENG) ENG.playSfx('click');
        const slug = btn.dataset.slug;
        const base = window.location.origin === 'null'
          ? 'https://techonotech.com'
          : window.location.origin;
        const url = `${base}/go/${slug}/`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            showToast(`${I18N.t('toast_copied', currentLang)}: /go/${slug}/`);
          }).catch(() => {
            window.location.href = `go/${slug}/`;
          });
        } else {
          window.location.href = `go/${slug}/`;
        }
      });
    });
  }

  /* ---------- Hardware Oscilloscope & Live FFT Analyzer ---------- */
  function initHeroScope() {
    const canvas = document.getElementById('heroScope');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let t = 0;
    let pointerInfluence = 0.5;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerInfluence = Math.max(0.15, Math.min(1.0, (e.clientX - rect.left) / rect.width));
    });

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

    function draw() {
      if (document.hidden) return;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      /* Oscilloscope graticule */
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const clapRes = ENG && ENG.getClapState && ENG.getClapState() === 'result' ? ENG.getClapResult() : null;
      const isLive = ENG && ENG.isLive();
      const timeArr = isLive ? ENG.getTimeData() : null;
      const fftArr = isLive ? ENG.getFftData() : null;

      if (clapRes && clapRes.curve && clapRes.curve.length > 2) {
        /* Draw frozen acoustic decay envelope from real room clap */
        const pts = clapRes.curve;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
        ctx.moveTo(0, h - 14);
        for (let i = 0; i < pts.length; i++) {
          const x = (i / (pts.length - 1)) * w;
          const y = h - 14 - pts[i] * (h * 0.72);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h - 14);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = '#ff6a00';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < pts.length; i++) {
          const x = (i / (pts.length - 1)) * w;
          const y = h - 14 - pts[i] * (h * 0.72);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (isLive && timeArr && fftArr) {
        /* Real-time FFT spectrum bars (Acoustic Violet) */
        const barCount = 36;
        const barW = w / barCount;
        const binStep = Math.max(1, Math.floor((fftArr.length * 0.45) / barCount));
        for (let i = 0; i < barCount; i++) {
          const val = fftArr[i * binStep] / 255;
          const bh = Math.max(2, val * (h * 0.72));
          ctx.fillStyle = `rgba(139, 92, 246, ${0.18 + val * 0.45})`;
          ctx.fillRect(i * barW + 2, h - bh, barW - 4, bh);
        }

        /* Real-time live waveform trace (Signal Orange) */
        ctx.beginPath();
        ctx.strokeStyle = '#ff6a00';
        ctx.lineWidth = 2.0;
        const waveStep = Math.max(1, Math.floor(timeArr.length / 256));
        let first = true;
        for (let i = 0; i < timeArr.length; i += waveStep) {
          const x = (i / (timeArr.length - 1)) * w;
          const norm = (timeArr[i] - 128) / 128;
          const y = h / 2 + norm * (h * 0.48);
          if (first) { ctx.moveTo(x, y); first = false; }
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        /* Standby harmonic trace (Violet) */
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
        ctx.lineWidth = 1.4;
        for (let x = 0; x <= w; x += 2) {
          const norm = x / w;
          const env = Math.sin(norm * Math.PI);
          const y = h / 2 + Math.sin(norm * 14 - t * 1.4) * (16 * env) + Math.cos(norm * 26 + t) * (6 * env);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        /* Standby impulse trace (Orange) */
        ctx.beginPath();
        ctx.strokeStyle = '#ff6a00';
        ctx.lineWidth = 1.9;
        for (let x = 0; x <= w; x += 2) {
          const norm = x / w;
          const env = Math.sin(norm * Math.PI);
          const freq = 9 + pointerInfluence * 7;
          const y = h / 2 + Math.sin(norm * freq + t * 2.1) * (30 * env) * Math.cos(norm * 4 - t * 0.7);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!(reducedMotion && reducedMotion.matches) || isLive) {
        t += 0.025;
      }
      if (!document.hidden) {
        requestAnimationFrame(draw);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) requestAnimationFrame(draw);
    });

    draw();
  }

  /* ---------- Hardware Header & Mobile Drawer Controls: SFX + MIC LIVE ---------- */
  const sfxBtn = document.getElementById('sfxToggleBtn');
  const mobileSfxBtn = document.getElementById('mobileSfxBtn');
  const micBtn = document.getElementById('micLiveBtn');
  const mobileMicBtn = document.getElementById('mobileMicBtn');
  const mobileCmdBtn = document.getElementById('mobileCmdBtn');

  function handleSfxToggle() {
    if (!ENG) return;
    const next = !ENG.isSfxEnabled();
    ENG.setSfx(next);
    [sfxBtn, mobileSfxBtn].forEach((b) => {
      if (b) {
        b.classList.toggle('active', next);
        b.setAttribute('aria-pressed', next ? 'true' : 'false');
      }
    });
    showToast(next ? I18N.t('toast_sfx_on', currentLang) : I18N.t('toast_sfx_off', currentLang));
  }

  function formatMicError(code) {
    if (code === 'NotFoundError') return I18N.t('toast_mic_notfound', currentLang);
    if (code === 'NotReadableError') return I18N.t('toast_mic_busy', currentLang);
    return I18N.t('toast_mic_denied', currentLang);
  }

  async function handleMicToggle() {
    if (!ENG) return;
    if (ENG.isMicActive()) {
      ENG.stopMic();
      [micBtn, mobileMicBtn].forEach((b) => {
        if (b) {
          b.classList.remove('live');
          b.setAttribute('aria-pressed', 'false');
        }
      });
      if (clapBtn) clapBtn.classList.remove('armed');
      if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_btn', currentLang);
      showToast(I18N.t('toast_mic_off', currentLang));
      return;
    }
    if (mobileDrawer) mobileDrawer.classList.remove('open');
    const res = await ENG.toggleMic();
    if (res && res.ok) {
      [micBtn, mobileMicBtn].forEach((b) => {
        if (b) {
          b.classList.add('live');
          b.setAttribute('aria-pressed', 'true');
        }
      });
      ENG.triggerBurst(null, null, true);
      showToast(I18N.t('toast_mic_on', currentLang));
    } else {
      showToast(formatMicError(res && res.error));
    }
  }

  if (sfxBtn) sfxBtn.addEventListener('click', handleSfxToggle);
  if (mobileSfxBtn) mobileSfxBtn.addEventListener('click', handleSfxToggle);
  if (micBtn) micBtn.addEventListener('click', handleMicToggle);
  if (mobileMicBtn) mobileMicBtn.addEventListener('click', handleMicToggle);
  if (mobileCmdBtn) {
    mobileCmdBtn.addEventListener('click', () => {
      if (mobileDrawer) mobileDrawer.classList.remove('open');
      openCmd();
    });
  }

  /* ---------- Live Room Clap Impulse Test ---------- */
  const clapBtn = document.getElementById('clapTestBtn');
  const clapBtnLabel = document.getElementById('clapBtnLabel');
  const clapReadout = document.getElementById('clapReadout');

  async function runClapTest() {
    if (!ENG || !clapBtn) return;
    const res = await ENG.armClapTest();
    if (res && res.cancelled) {
      clapBtn.classList.remove('armed');
      if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_btn', currentLang);
      return;
    }
    if (!res || !res.ok) {
      showToast(formatMicError(res && res.error));
      return;
    }
    [micBtn, mobileMicBtn].forEach((b) => {
      if (b) {
        b.classList.add('live');
        b.setAttribute('aria-pressed', 'true');
      }
    });
    clapBtn.classList.add('armed');
    if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_calibrating', currentLang);
  }

  if (clapBtn) {
    clapBtn.addEventListener('click', runClapTest);
  }

  window.addEventListener('techonotech:clap-armed', () => {
    if (clapBtn) clapBtn.classList.add('armed');
    if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_armed', currentLang);
  });

  window.addEventListener('techonotech:clap', (e) => {
    const res = e.detail;
    if (clapBtn) clapBtn.classList.remove('armed');
    if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_btn', currentLang);
    if (clapReadout && res) {
      clapReadout.textContent = `${I18N.t('clap_done', currentLang)} · ${res.peakDb} dB · ~${res.decaySec}s`;
      clapReadout.classList.add('visible');
    }
  });

  window.addEventListener('techonotech:clap-clear', () => {
    if (clapBtn) clapBtn.classList.remove('armed');
    if (clapBtnLabel) clapBtnLabel.textContent = I18N.t('clap_btn', currentLang);
    if (clapReadout && (!ENG || !ENG.isMicActive())) {
      clapReadout.classList.remove('visible');
    }
  });

  /* ---------- Overclock Toggle Helper ---------- */
  function toggleOverclock() {
    if (!ENG) return;
    const next = ENG.setOverclock(!ENG.isOverclock());
    const clk = document.getElementById('telClock');
    if (clk) clk.textContent = next ? 'OVERCLOCK 3.2X' : 'CLK 1.0X';
    showToast(next ? I18N.t('toast_oc_on', currentLang) : I18N.t('toast_oc_off', currentLang));
  }

  /* ---------- Ctrl+K Hardware Command Palette ---------- */
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdOpenBtn = document.getElementById('cmdOpenBtn');
  let cmdItems = [];
  let cmdSelected = 0;

  function buildCmdItems(query) {
    const q = (query || '').trim().toLowerCase();
    const actions = [
      {
        group: 'actions',
        title: I18N.t('cmd_act_clap', currentLang),
        sub: 'MyRoomSound // RT60',
        tag: 'CLAP',
        run: () => { closeCmd(); runClapTest(); }
      },
      {
        group: 'actions',
        title: I18N.t('cmd_act_oc', currentLang),
        sub: 'EASTER EGG // PCB',
        tag: ENG && ENG.isOverclock() ? 'ON' : '3.2X',
        run: () => { closeCmd(); toggleOverclock(); }
      },
      {
        group: 'actions',
        title: I18N.t('cmd_act_mic', currentLang),
        sub: 'LOCAL RAM FFT',
        tag: ENG && ENG.isMicActive() ? 'LIVE' : 'MIC',
        run: () => { closeCmd(); if (micBtn) micBtn.click(); }
      },
      {
        group: 'actions',
        title: I18N.t('cmd_act_sfx', currentLang),
        sub: 'WEB AUDIO SYNTH',
        tag: ENG && ENG.isSfxEnabled() ? 'ON' : 'SFX',
        run: () => { closeCmd(); if (sfxBtn) sfxBtn.click(); }
      },
      {
        group: 'actions',
        title: I18N.t('cmd_act_links', currentLang),
        sub: 'TikTok · Instagram · YouTube',
        tag: 'BIO',
        run: () => { window.location.href = 'links/'; }
      }
    ];

    const appRows = (window.TECHONOTECH_APPS || []).map((app) => ({
      group: 'apps',
      icon: app.iconPath,
      title: I18N.pick(app.name, currentLang),
      sub: I18N.pick(app.tagline, currentLang),
      tag: `/go/${app.slug}/`,
      run: () => { window.location.href = `go/${app.slug}/`; }
    }));

    const filterFn = (it) => !q || `${it.title} ${it.sub} ${it.tag}`.toLowerCase().includes(q);
    return {
      apps: appRows.filter(filterFn),
      actions: actions.filter(filterFn)
    };
  }

  function renderCmd(query) {
    if (!cmdList) return;
    const { apps, actions } = buildCmdItems(query);
    cmdItems = [...apps, ...actions];
    cmdSelected = Math.min(cmdSelected, Math.max(0, cmdItems.length - 1));

    let html = '';
    let idx = 0;

    if (apps.length) {
      html += `<div class="cmd-section-label">${I18N.t('cmd_apps', currentLang)}</div>`;
      apps.forEach((it) => {
        html += `
          <button type="button" class="cmd-row ${idx === cmdSelected ? 'selected' : ''}" data-idx="${idx}">
            <span class="cmd-row-left">
              <img class="cmd-row-icon" src="${it.icon}" alt="">
              <span>
                <div class="cmd-row-title">${it.title}</div>
                <div class="cmd-row-sub">${it.sub}</div>
              </span>
            </span>
            <span class="cmd-row-tag">${it.tag}</span>
          </button>
        `;
        idx++;
      });
    }

    if (actions.length) {
      html += `<div class="cmd-section-label">${I18N.t('cmd_actions', currentLang)}</div>`;
      actions.forEach((it) => {
        html += `
          <button type="button" class="cmd-row ${idx === cmdSelected ? 'selected' : ''}" data-idx="${idx}">
            <span class="cmd-row-left">
              <span>
                <div class="cmd-row-title">${it.title}</div>
                <div class="cmd-row-sub">${it.sub}</div>
              </span>
            </span>
            <span class="cmd-row-tag">${it.tag}</span>
          </button>
        `;
        idx++;
      });
    }

    cmdList.innerHTML = html || `<div class="cmd-section-label">NO MATCH</div>`;
    cmdList.querySelectorAll('.cmd-row').forEach((row) => {
      row.addEventListener('click', () => {
        const i = Number(row.dataset.idx);
        if (cmdItems[i]) cmdItems[i].run();
      });
      row.addEventListener('mouseenter', () => {
        cmdSelected = Number(row.dataset.idx);
        cmdList.querySelectorAll('.cmd-row').forEach((r, j) => r.classList.toggle('selected', j === cmdSelected));
      });
    });
  }

  function openCmd() {
    if (!cmdBackdrop || !cmdInput) return;
    if (ENG) ENG.playSfx('click');
    cmdInput.placeholder = I18N.t('cmd_placeholder', currentLang);
    cmdInput.value = '';
    cmdSelected = 0;
    renderCmd('');
    cmdBackdrop.classList.add('open');
    setTimeout(() => cmdInput.focus(), 10);
  }

  function closeCmd() {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.remove('open');
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closeCmd();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      cmdSelected = 0;
      renderCmd(cmdInput.value);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.classList.contains('open')) closeCmd();
      else openCmd();
      return;
    }
    if (!cmdBackdrop || !cmdBackdrop.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeCmd();
    } else if (e.key === 'ArrowDown' && cmdItems.length) {
      e.preventDefault();
      cmdSelected = (cmdSelected + 1) % cmdItems.length;
      renderCmd(cmdInput.value);
    } else if (e.key === 'ArrowUp' && cmdItems.length) {
      e.preventDefault();
      cmdSelected = (cmdSelected - 1 + cmdItems.length) % cmdItems.length;
      renderCmd(cmdInput.value);
    } else if (e.key === 'Enter' && cmdItems[cmdSelected]) {
      e.preventDefault();
      cmdItems[cmdSelected].run();
    }
  });

  /* ---------- Event Wiring ---------- */
  langDropdownCtrl = I18N.mountLangDropdown(
    document.getElementById('langDropdown'),
    (chosen) => {
      if (ENG) ENG.playSfx('click');
      currentLang = chosen;
      applyI18n();
    }
  );

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ENG) ENG.playSfx('click');
      currentFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderApps();
    });
  });

  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      if (ENG) ENG.playSfx('click');
      mobileDrawer.classList.toggle('open');
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => mobileDrawer.classList.remove('open'));
    });
  }

  applyI18n();
  initHeroScope();
})();
