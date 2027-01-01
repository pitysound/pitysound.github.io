/* ==========================================================================
   techonotech — Link-in-Bio Hub Controller (Strict CSP, Zero Inline JS)
   ========================================================================== */

(function () {
  const I18N = window.TECHONOTECH_I18N;
  const APPS = window.TECHONOTECH_APPS;
  if (!I18N || !APPS) return;

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  const sub = document.getElementById('bioSubtitle');
  const dev = document.getElementById('deviceLabel');
  const webLink = document.getElementById('webLink');
  const privLink = document.getElementById('privLink');
  const supLink = document.getElementById('supLink');
  const list = document.getElementById('bioList');
  let dropdownCtrl = null;

  function renderBio(lang) {
    lang = I18N.setLang(lang);
    if (dropdownCtrl) dropdownCtrl.sync(lang);
    if (sub) sub.textContent = I18N.t('bio_sub', lang);
    if (webLink) webLink.textContent = I18N.t('bio_web', lang);
    if (privLink) privLink.textContent = I18N.t('btn_privacy', lang);
    if (supLink) supLink.textContent = I18N.t('nav_support', lang);
    if (dev) {
      dev.textContent = isIOS ? I18N.t('bio_ios', lang)
        : isAndroid ? I18N.t('bio_android', lang)
        : I18N.t('bio_desktop', lang);
    }

    if (!list) return;
    list.innerHTML = APPS.map((app) => {
      let href = `../go/${app.slug}/`;
      let ctaHtml = I18N.t('bio_open', lang);
      let ctaClass = '';

      if (isIOS && app.iosUrl) {
        href = app.iosUrl;
        ctaHtml = `${I18N.storeIcons.apple} <span>App Store</span>`;
        ctaClass = 'ios';
      } else if (isAndroid && app.androidUrl) {
        href = app.androidUrl;
        ctaHtml = `${I18N.storeIcons.gplay} <span>Google Play</span>`;
      } else if (isAndroid && app.androidTesting) {
        href = `../go/${app.slug}/`;
        ctaHtml = `${I18N.storeIcons.gplay} <span>${I18N.t('bio_soon', lang)}</span>`;
        ctaClass = 'beta';
      } else if (isIOS && !app.iosUrl && app.androidUrl) {
        href = `../go/${app.slug}/`;
        ctaHtml = `${I18N.storeIcons.gplay} <span>Android</span>`;
      } else {
        const miniIcons = `${app.iosUrl ? I18N.storeIcons.apple : ''}${app.androidUrl || app.androidTesting ? I18N.storeIcons.gplay : ''}`;
        ctaHtml = `${miniIcons} <span>${I18N.t('bio_open', lang)}</span>`;
      }

      const appName = I18N.pick(app.name, lang);
      const appTagline = I18N.pick(app.tagline, lang);
      const iconHtml = `<img src="../${app.iconPath}" alt="${appName}" loading="lazy" style="transform: scale(${app.iconScale || 1});">`;
      const extAttrs = href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : '';

      return `
        <a class="bio-card" href="${href}" style="--card-accent: ${app.accent};" ${extAttrs}>
          <div class="bio-icon">${iconHtml}</div>
          <div class="bio-text">
            <div class="bio-title">${appName}</div>
            <div class="bio-sub">${appTagline}</div>
          </div>
          <span class="bio-cta ${ctaClass}">${ctaHtml}</span>
        </a>
      `;
    }).join('');
  }

  dropdownCtrl = I18N.mountLangDropdown(
    document.getElementById('bioLangDropdown'),
    (chosen) => renderBio(chosen)
  );
  renderBio(window.TECHONOTECH_LANG || I18N.detectLang());
})();
