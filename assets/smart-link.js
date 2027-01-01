/* ==========================================================================
   techonotech — Smart Link Auto-Router (iOS -> App Store, Android -> Play)
   Uses unified 6-language i18n (ES/EN/PT/FR/DE/IT) + QR fallback on desktop.
   ========================================================================== */

(function () {
  const slug = document.body.dataset.appSlug;
  const app = (window.TECHONOTECH_APPS || []).find((a) => a.slug === slug);
  const I18N = window.TECHONOTECH_I18N;
  if (!app || !I18N) return;

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get('preview') === '1';
  const lang = window.TECHONOTECH_LANG || I18N.detectLang();
  document.documentElement.lang = lang;

  if (!isPreview) {
    if (isIOS && app.iosUrl) {
      window.location.replace(app.iosUrl);
    } else if (isAndroid && app.androidUrl) {
      window.location.replace(app.androidUrl);
    }
  }

  const root = document.getElementById('smartCard');
  if (!root) return;

  const appName = I18N.pick(app.name, lang);
  const appTagline = I18N.pick(app.tagline, lang);
  const appDesc = I18N.pick(app.description, lang);
  document.title = `${appName} — techonotech`;

  const shareUrl = `https://techonotech.com/go/${app.slug}/`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=168x168&margin=6&bgcolor=0e0e12&color=f4f4f6&data=${encodeURIComponent(shareUrl)}`;

  const statusNote = isAndroid && app.androidTesting
    ? I18N.t('sl_android_testing', lang)
    : isIOS && !app.iosUrl
      ? I18N.t('sl_android_only', lang)
      : I18N.t('sl_desktop_note', lang);

  const iosBtn = app.iosUrl
    ? `<a class="btn-store primary" href="${app.iosUrl}" target="_blank" rel="noopener noreferrer">${I18N.storeIcons.apple} <span>App Store (iPhone / iPad)</span></a>`
    : '';

  const androidBtn = app.androidUrl
    ? `<a class="btn-store play" href="${app.androidUrl}" target="_blank" rel="noopener noreferrer">${I18N.storeIcons.gplay} <span>Google Play (Android)</span></a>`
    : app.androidTesting
      ? `<span class="btn-store beta">${I18N.storeIcons.gplay} <span>${I18N.t('sl_beta_btn', lang)}</span></span>`
      : '';

  const iconHtml = `<img src="../../${app.iconPath}" alt="${appName}" style="width:100%;height:100%;object-fit:cover;display:block;transform:scale(${app.iconScale || 1});">`;

  root.style.setProperty('--accent', app.accent);
  root.innerHTML = `
    <div class="card-top">
      <div class="icon-wrap">${iconHtml}</div>
      <div>
        <div class="brand-mini">techonotech // smart link</div>
        <h1>${appName}</h1>
        <div class="tagline">${appTagline}</div>
      </div>
    </div>

    <p class="desc">${appDesc}</p>

    <div class="status-box">${statusNote}</div>

    <div class="actions-grid">
      <div class="buttons-col">
        ${iosBtn}
        ${androidBtn}
        <a class="btn-back" href="../../links/">${I18N.t('sl_all_apps', lang)}</a>
      </div>
      <div class="qr-col" id="qrCol">
        <img id="qrImg" src="${qrUrl}" alt="QR ${appName}" width="136" height="136">
        <span>${I18N.t('sl_scan_qr', lang)}</span>
      </div>
    </div>

    <div class="card-foot">
      <a href="../../">techonotech</a>
      <span>·</span>
      <a href="../../${app.privacyUrl}">${I18N.t('btn_privacy', lang)}</a>
    </div>
  `;

  const qrImg = document.getElementById('qrImg');
  const qrCol = document.getElementById('qrCol');
  if (qrImg && qrCol) {
    qrImg.addEventListener('error', () => {
      qrCol.style.display = 'none';
    });
  }
})();
