/* ==========================================================================
   techonotech — Unified 6-Language Localization Engine
   Supported: es, en, pt, fr, de, it (Universal fallback: en)
   Priority: ?lang=xx URL param -> localStorage -> navigator.languages -> en
   ========================================================================== */

(function () {
  const SUPPORTED = ['es', 'en', 'pt', 'fr', 'de', 'it'];
  const STORAGE_KEY = 'techonotech_lang';

  function normalize(code) {
    if (!code) return null;
    const base = String(code).toLowerCase().trim().split(/[-_]/)[0];
    return SUPPORTED.includes(base) ? base : null;
  }

  function detectLang() {
    try {
      const urlParam = new URLSearchParams(window.location.search).get('lang');
      const fromUrl = normalize(urlParam);
      if (fromUrl) {
        localStorage.setItem(STORAGE_KEY, fromUrl);
        return fromUrl;
      }
    } catch (_) { }

    try {
      const saved = normalize(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) { }

    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || 'en'];

    for (const raw of langs) {
      const hit = normalize(raw);
      if (hit) return hit;
    }
    return 'en';
  }

  function setLang(code) {
    const valid = normalize(code) || 'en';
    try { localStorage.setItem(STORAGE_KEY, valid); } catch (_) { }
    window.TECHONOTECH_LANG = valid;
    document.documentElement.lang = valid;
    return valid;
  }

  const UI = {
    es: {
      meta_title: 'techonotech — Ingeniería de Audio, Acústica y Apps 100% Locales',
      meta_desc: 'Aplicaciones móviles de diagnóstico acústico, alivio de acúfenos y audio DSP con procesamiento 100% local en iOS y Android.',
      nav_apps: 'Aplicaciones',
      nav_lab: 'Herramientas Web',
      nav_privacy: 'Privacidad',
      nav_support: 'Soporte',
      nav_hub: 'Link en Bio',

      hero_eyebrow: 'techonotech · Estudio independiente iOS & Android',
      hero_title_1: 'Apps hechas para',
      hero_title_2: 'correr en tu móvil',
      hero_title_3: 'no en la nube',
      hero_lead: 'Creamos herramientas de audio, diagnóstico acústico, utilidades con IA local y juegos 3D. Sin registro, sin grabaciones ocultas y directas al grano.',
      knob_hint: 'ARRASTRA O GIRA EL DIAL',
      toast_sfx_on: 'SFX táctil activado (sonido sintetizado local)',
      toast_sfx_off: 'SFX táctil silenciado',
      toast_mic_on: 'MIC LIVE activo (100% RAM) — da una palmada o habla',
      toast_mic_off: 'MIC LIVE detenido',
      toast_mic_denied: 'Permiso de micrófono bloqueado en el navegador',
      toast_mic_notfound: 'No se detectó ningún micrófono en este dispositivo',
      toast_mic_busy: 'El micrófono está ocupado por otra aplicación',
      clap_btn: 'TEST PALMADA',
      clap_calibrating: 'CALIBRANDO SALA...',
      clap_armed: 'DA UNA PALMADA AHORA',
      clap_done: 'PALMADA CAPTURADA',
      tel_cloud: 'NUBE: 0 BYTES',
      cmd_placeholder: 'Buscar app, copiar Smart Link o comando...',
      cmd_apps: 'APLICACIONES',
      cmd_actions: 'COMANDOS DEL SISTEMA',
      cmd_act_clap: 'Ejecutar Test de Palmada en vivo',
      cmd_act_mic: 'Activar / Detener MIC LIVE (RAM)',
      cmd_act_sfx: 'Activar / Silenciar SFX táctil',
      cmd_act_oc: 'Modo OVERCLOCK de placa base (3.2x)',
      cmd_act_links: 'Abrir Link-in-Bio Hub (/links/)',
      toast_oc_on: 'OVERCLOCK 3.2X activado en la placa base',
      toast_oc_off: 'Reloj de placa base restaurado (1.0x)',
      hero_cta_apps: 'Explorar las 8 apps',
      hero_cta_lab: 'Probar herramientas gratis',
      spec_1_val: '8 Apps',
      spec_1_lbl: 'Publicadas iOS & Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Procesamiento local',
      spec_3_val: '0 Cuentas',
      spec_3_lbl: 'Sin registro ni nube',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'MOTOR RAM LOCAL',
      featured_kicker: 'LANZAMIENTO DESTACADO',
      featured_badge: 'iOS Activa · Android en Beta',
      featured_desc: 'Mide el eco (RT60), flutter echo y ruido de fondo de tu habitación en 15 segundos con 3 palmadas. Compara Antes vs. Después y optimiza tu micrófono.',
      featured_ios: 'Descargar en App Store',
      featured_android: 'Android · En pruebas (14 días)',

      cat_idx: '01 / CATÁLOGO',
      cat_title: 'Aplicaciones del estudio',
      cat_desc: 'Descarga directa para iPhone y Android, o copia el enlace inteligente para compartir en redes sociales.',
      f_all: 'Todas (8)',
      f_audio: 'Audio y Acústica',
      f_utility: 'IA y Utilidades',
      f_game: 'Juegos',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Pruebas)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Privacidad',
      toast_copied: 'Smart Link copiado',

      lab_idx: '02 / LABORATORIO WEB GRATUITO',
      lab_title: 'Prueba nuestro motor acústico en tu navegador',
      lab_desc: 'Mini-herramientas reales basadas en Web Audio API y acústica de salas. Úsalas gratis aquí o descarga la app completa con DSP avanzado.',

      t1_kicker: 'TEST ALTAVOZ · RESONIX',
      t1_title: 'Generador de onda 165 Hz',
      t1_sub: 'Emite una frecuencia resonante limpia para comprobar la vibración del altavoz antes de iniciar un ciclo completo de limpieza.',
      t1_freq: 'Frecuencia',
      t1_note: 'Sube el volumen moderadamente. Para expulsión automática multi-etapa, usa Resonix.',
      t1_cta: 'Abrir Resonix: Limpiar Altavoz →',
      t1_play: '▶ Emitir tono de prueba',
      t1_stop: '■ Detener onda',

      t2_kicker: 'TEST ACÚFENOS · CALMHZ',
      t2_title: 'Localizador de frecuencia',
      t2_sub: 'Desliza suavemente hasta aproximarte al tono de tu pitido. Volumen limitado por seguridad auditiva.',
      t2_freq: 'Tono de referencia',
      t2_note: 'Solo orientativo. CalmHz aplica filtro Notch -28 dB y paisajes offline sobre tu frecuencia.',
      t2_cta: 'Abrir CalmHz: Tinnitus Relief →',
      t2_play: '▶ Probar frecuencia',
      t2_stop: '■ Detener tono',

      t3_kicker: 'ACÚSTICA DE SALAS · MYROOMSOUND',
      t3_title: 'Estimador rápido de eco (RT60)',
      t3_sub: 'Calcula la reverberación teórica de tu habitación según tamaño y mobiliario.',
      t3_area: 'Superficie de la sala',
      t3_surface: 'Tipo de habitación',
      t3_opt1: 'Vacía / paredes lisas y cristal',
      t3_opt2: 'Dormitorio / despacho estándar',
      t3_opt3: 'Con cortinas, alfombra y sofá',
      t3_opt4: 'Tratada con paneles acústicos',
      t3_note: 'Estimación teórica (Sabine). Mide tu habitación real en 15s con 3 palmadas en MyRoomSound.',
      t3_cta: 'Medir mi sala real con MyRoomSound →',
      rt60_good: 'Óptimo voz / podcast',
      rt60_mid: 'Eco moderado',
      rt60_high: 'Eco alto · Tratar sala',

      priv_idx: '03 / ARQUITECTURA LOCAL-FIRST',
      priv_title: 'Privacidad por diseño, no por promesa',
      priv_desc: 'El micrófono y tus datos de bienestar auditivo son sensibles. Por eso nuestro motor DSP se ejecuta íntegramente en tu teléfono.',
      p1_t: 'Procesamiento en RAM',
      p1_d: 'MyRoomSound, Pitch Flow y Polygraph AI analizan el audio en memoria volátil sin grabar ni subir archivos.',
      p2_t: '100% Offline en CalmHz',
      p2_d: 'Tus frecuencias calibradas, mezclas y diario de bienestar viven únicamente en tu dispositivo.',
      p3_t: 'Sin cuentas obligatorias',
      p3_d: 'Abre la app y úsala en el primer segundo. Ni correos, ni contraseñas, ni perfiles ocultos.',
      p4_t: 'Transparencia verificada',
      p4_d: 'Pagos gestionados exclusivamente por Apple y Google Play, con políticas públicas ES/EN.',
      legal_title: 'Documentación legal y cumplimiento de tiendas',
      legal_web: 'Aviso Legal y Cookies Web',
      legal_web_short: 'Legal y Cookies',
      legal_privacy: 'Privacidad Apps (ES/EN)',
      legal_mrs: 'Privacidad MyRoomSound',
      legal_terms: 'Términos de Servicio',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Soporte oficial:',

      bio_sub: 'Apps de acústica, audio DSP y bienestar auditivo — 100% locales.',
      bio_web: 'Web oficial y herramientas gratis',
      bio_ios: 'iPhone / iPad detectado → App Store',
      bio_android: 'Android detectado → Google Play',
      bio_desktop: 'Ordenador → Elige tu app para ver enlaces y QR',
      bio_open: 'Abrir →',
      bio_soon: 'Pronto',

      sl_android_testing: 'La versión de Android está terminando el periodo de pruebas de 14 días en Google Play. Disponible muy pronto.',
      sl_android_only: 'Esta aplicación está disponible actualmente en exclusiva para Android (Google Play).',
      sl_desktop_note: 'Escanea el código QR desde tu móvil o elige tu tienda directamente.',
      sl_beta_btn: 'Google Play · En pruebas (14 días)',
      sl_all_apps: 'Ver las 8 apps de techonotech →',
      sl_scan_qr: 'Escanea en tu móvil'
    },

    en: {
      meta_title: 'techonotech — Audio Engineering, Acoustics & Local-First Apps',
      meta_desc: 'Precision mobile apps for room acoustics, tinnitus relief, real-time audio DSP, and entertainment. 100% local processing on iOS and Android.',
      nav_apps: 'Apps',
      nav_lab: 'Web Tools',
      nav_privacy: 'Privacy',
      nav_support: 'Support',
      nav_hub: 'Link Hub',

      hero_eyebrow: 'techonotech · Independent iOS & Android Studio',
      hero_title_1: 'Apps built to run',
      hero_title_2: 'on your device',
      hero_title_3: 'not the cloud',
      hero_lead: 'Audio tools, room acoustics, local AI utilities, and 3D mobile games. No sign-ups, no hidden voice recordings, straight to the point.',
      knob_hint: 'DRAG OR SCROLL KNOB',
      toast_sfx_on: 'Tactile SFX enabled (local Web Audio synth)',
      toast_sfx_off: 'Tactile SFX muted',
      toast_mic_on: 'MIC LIVE active (100% RAM) — clap or speak',
      toast_mic_off: 'MIC LIVE stopped',
      toast_mic_denied: 'Microphone permission blocked in browser',
      toast_mic_notfound: 'No microphone detected on this device',
      toast_mic_busy: 'Microphone is busy in another app',
      clap_btn: 'CLAP TEST',
      clap_calibrating: 'CALIBRATING ROOM...',
      clap_armed: 'CLAP ONCE NOW',
      clap_done: 'IMPULSE CAPTURED',
      tel_cloud: 'CLOUD: 0 BYTES',
      cmd_placeholder: 'Search apps, copy Smart Link, or run command...',
      cmd_apps: 'APPLICATIONS',
      cmd_actions: 'SYSTEM COMMANDS',
      cmd_act_clap: 'Run Live Room Clap Test',
      cmd_act_mic: 'Toggle MIC LIVE (RAM-only)',
      cmd_act_sfx: 'Toggle Tactile UI SFX',
      cmd_act_oc: 'Toggle PCB OVERCLOCK Mode (3.2x)',
      cmd_act_links: 'Open Link-in-Bio Hub (/links/)',
      toast_oc_on: 'Motherboard OVERCLOCK 3.2X engaged',
      toast_oc_off: 'Motherboard clock restored (1.0x)',
      hero_cta_apps: 'Explore all 8 apps',
      hero_cta_lab: 'Try free web tools',
      spec_1_val: '8 Apps',
      spec_1_lbl: 'Live on iOS & Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Local DSP engine',
      spec_3_val: '0 Accounts',
      spec_3_lbl: 'No login or cloud',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'LOCAL RAM ENGINE',
      featured_kicker: 'FEATURED RELEASE',
      featured_badge: 'iOS Live · Android Beta',
      featured_desc: 'Measure room echo (RT60), flutter echo, and noise floor in 15 seconds with 3 claps. Compare Before vs. After and find your ideal mic placement.',
      featured_ios: 'Download on App Store',
      featured_android: 'Android · 14-day Testing',

      cat_idx: '01 / CATALOG',
      cat_title: 'Studio Applications',
      cat_desc: 'Direct store links for iPhone and Android, plus one-click Smart Links that auto-route mobile visitors.',
      f_all: 'All (8)',
      f_audio: 'Audio & Acoustics',
      f_utility: 'AI & Utilities',
      f_game: 'Games',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Testing)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Privacy',
      toast_copied: 'Smart Link copied',

      lab_idx: '02 / FREE WEB AUDIO LAB',
      lab_title: 'Test our acoustic tools in your browser',
      lab_desc: 'Real client-side tools powered by Web Audio API and room acoustics formulas. Try them here or install the full DSP app.',

      t1_kicker: 'SPEAKER TEST · RESONIX',
      t1_title: '165 Hz Resonance Wave',
      t1_sub: 'Play a clean resonant wave to test speaker excursion before running a full multi-stage cleaning cycle.',
      t1_freq: 'Frequency',
      t1_note: 'Use moderate volume. For automated multi-stage water ejection, install Resonix.',
      t1_cta: 'Get Speaker Cleaner: Resonix →',
      t1_play: '▶ Play Test Wave',
      t1_stop: '■ Stop Wave',

      t2_kicker: 'TINNITUS CHECK · CALMHZ',
      t2_title: 'Pitch Frequency Matcher',
      t2_sub: 'Sweep gently to locate your approximate tinnitus pitch. Output is volume-capped for ear comfort.',
      t2_freq: 'Reference tone',
      t2_note: 'Reference preview only. CalmHz applies -28 dB biquad notch filtering & offline soundscapes.',
      t2_cta: 'Get CalmHz: Tinnitus Relief →',
      t2_play: '▶ Play Reference Tone',
      t2_stop: '■ Stop Tone',

      t3_kicker: 'ROOM ACOUSTICS · MYROOMSOUND',
      t3_title: 'Quick Echo Estimator (RT60)',
      t3_sub: 'Estimate theoretical room reverberation from floor size and furnishing level.',
      t3_area: 'Room floor area',
      t3_surface: 'Room surfaces',
      t3_opt1: 'Bare / drywall & glass',
      t3_opt2: 'Standard bedroom / home office',
      t3_opt3: 'Curtains, rug & sofa',
      t3_opt4: 'Treated with acoustic panels',
      t3_note: 'Theoretical Sabine estimate. Measure your actual room in 15s with 3 claps in MyRoomSound.',
      t3_cta: 'Measure my real room with MyRoomSound →',
      rt60_good: 'Voice / Studio Ready',
      rt60_mid: 'Moderate Echo',
      rt60_high: 'High Echo · Needs Treatment',

      priv_idx: '03 / LOCAL-FIRST ARCHITECTURE',
      priv_title: 'Privacy engineered in, not bolted on',
      priv_desc: 'Your microphone and hearing wellness data are personal. Our DSP processing runs strictly on-device.',
      p1_t: 'RAM-Only Audio DSP',
      p1_d: 'MyRoomSound, Pitch Flow, and Polygraph AI process frequencies in volatile memory with zero voice recording.',
      p2_t: '100% Offline in CalmHz',
      p2_d: 'Your calibrated frequencies, mixes, and wellness logs stay exclusively on your device.',
      p3_t: 'Zero Mandatory Accounts',
      p3_d: 'Open the app and use it immediately. No sign-ups, no passwords, no cloud tracking profiles.',
      p4_t: 'Store-Verified Policies',
      p4_d: 'Billing handled exclusively by Apple & Google Play with clear bilingual ES/EN legal docs.',
      legal_title: 'Legal documentation & store compliance',
      legal_web: 'Website Legal & Cookies',
      legal_web_short: 'Legal & Cookies',
      legal_privacy: 'App Privacy Policy (ES/EN)',
      legal_mrs: 'MyRoomSound Privacy',
      legal_terms: 'Terms of Service',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Official support:',

      bio_sub: 'Acoustic diagnostics, audio DSP & wellness apps — 100% local.',
      bio_web: 'Official website & free web tools',
      bio_ios: 'iPhone / iPad detected → App Store',
      bio_android: 'Android detected → Google Play',
      bio_desktop: 'Desktop → Pick an app for store links & QR',
      bio_open: 'Open →',
      bio_soon: 'Soon',

      sl_android_testing: 'The Android version is finishing Google Play 14-day closed testing. Launching very soon.',
      sl_android_only: 'This application is currently available exclusively on Android (Google Play).',
      sl_desktop_note: 'Scan the QR code with your phone or choose your store below.',
      sl_beta_btn: 'Google Play · 14-day Testing',
      sl_all_apps: 'View all 8 techonotech apps →',
      sl_scan_qr: 'Scan on mobile'
    },

    pt: {
      meta_title: 'techonotech — Engenharia de Áudio, Acústica e Apps 100% Locais',
      meta_desc: 'Aplicativos móveis de diagnóstico acústico, alívio de zumbido e áudio DSP com processamento 100% local para iOS e Android.',
      nav_apps: 'Aplicativos',
      nav_lab: 'Ferramentas Web',
      nav_privacy: 'Privacidade',
      nav_support: 'Suporte',
      nav_hub: 'Link na Bio',

      hero_eyebrow: 'techonotech · Estúdio independente iOS & Android',
      hero_title_1: 'Apps feitos para',
      hero_title_2: 'rodar no celular',
      hero_title_3: 'não na nuvem',
      hero_lead: 'Ferramentas de áudio, acústica, utilidades com IA local e jogos 3D. Sem cadastro, sem gravações escondidas e direto ao ponto.',
      knob_hint: 'ARRASTE OU GIRE O DIAL',
      toast_sfx_on: 'SFX tátil ativado',
      toast_sfx_off: 'SFX tátil silenciado',
      toast_mic_on: 'MIC LIVE ativo (100% RAM) — bata palmas ou fale',
      toast_mic_off: 'MIC LIVE encerrado',
      toast_mic_denied: 'Permissão de microfone bloqueada no navegador',
      toast_mic_notfound: 'Nenhum microfone detectado neste dispositivo',
      toast_mic_busy: 'Microfone ocupado por outro app',
      clap_btn: 'TESTE PALMA',
      clap_calibrating: 'CALIBRANDO SALA...',
      clap_armed: 'BATA UMA PALMA AGORA',
      clap_done: 'IMPULSO CAPTURADO',
      tel_cloud: 'NUVEM: 0 BYTES',
      cmd_placeholder: 'Buscar app, Smart Link ou comando...',
      cmd_apps: 'APLICATIVOS',
      cmd_actions: 'COMANDOS DO SISTEMA',
      cmd_act_clap: 'Executar Teste de Palma ao vivo',
      cmd_act_mic: 'Alternar MIC LIVE (RAM)',
      cmd_act_sfx: 'Alternar SFX tátil',
      cmd_act_oc: 'Modo OVERCLOCK da placa (3.2x)',
      cmd_act_links: 'Abrir Link-in-Bio Hub (/links/)',
      toast_oc_on: 'OVERCLOCK 3.2X ativado na placa-mãe',
      toast_oc_off: 'Clock restaurado (1.0x)',
      hero_cta_apps: 'Explorar os 8 apps',
      hero_cta_lab: 'Testar ferramentas grátis',
      spec_1_val: '8 Apps',
      spec_1_lbl: 'No iOS e Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Processamento local',
      spec_3_val: '0 Contas',
      spec_3_lbl: 'Sem cadastro ou nuvem',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'MOTOR RAM LOCAL',
      featured_kicker: 'LANÇAMENTO EM DESTAQUE',
      featured_badge: 'iOS Ativo · Android em Beta',
      featured_desc: 'Meça o eco (RT60), flutter echo e ruído de fundo do ambiente em 15 segundos com 3 palmas. Compare Antes vs. Depois e posicione melhor seu microfone.',
      featured_ios: 'Baixar na App Store',
      featured_android: 'Android · Em testes (14 dias)',

      cat_idx: '01 / CATÁLOGO',
      cat_title: 'Aplicativos do estúdio',
      cat_desc: 'Links diretos para iPhone e Android, além de Smart Links que detectam o dispositivo automaticamente.',
      f_all: 'Todos (8)',
      f_audio: 'Áudio e Acústica',
      f_utility: 'IA e Utilidades',
      f_game: 'Jogos',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Testes)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Privacidade',
      toast_copied: 'Smart Link copiado',

      lab_idx: '02 / LABORATÓRIO WEB GRATUITO',
      lab_title: 'Teste nosso motor acústico no navegador',
      lab_desc: 'Mini-ferramentas reais com Web Audio API e cálculos acústicos. Teste grátis aqui ou baixe o app completo.',

      t1_kicker: 'TESTE ALTO-FALANTE · RESONIX',
      t1_title: 'Gerador de onda 165 Hz',
      t1_sub: 'Emita uma frequência ressonante limpa para testar a vibração do alto-falante antes de uma limpeza completa.',
      t1_freq: 'Frequência',
      t1_note: 'Use volume moderado. Para ejeção automática de água em várias etapas, use o Resonix.',
      t1_cta: 'Abrir Resonix: Limpar Alto-falante →',
      t1_play: '▶ Emitir onda de teste',
      t1_stop: '■ Parar onda',

      t2_kicker: 'TESTE ZUMBIDO · CALMHZ',
      t2_title: 'Localizador de frequência',
      t2_sub: 'Deslize suavemente até aproximar o tom do seu zumbido. Volume limitado para conforto auditivo.',
      t2_freq: 'Tom de referência',
      t2_note: 'Apenas referência. O CalmHz aplica filtro Notch -28 dB e sons procedurais offline.',
      t2_cta: 'Abrir CalmHz: Tinnitus Relief →',
      t2_play: '▶ Testar frequência',
      t2_stop: '■ Parar tom',

      t3_kicker: 'ACÚSTICA DE SALA · MYROOMSOUND',
      t3_title: 'Estimador rápido de eco (RT60)',
      t3_sub: 'Calcule a reverberação teórica da sua sala de acordo com a área e o mobiliário.',
      t3_area: 'Área da sala',
      t3_surface: 'Tipo de ambiente',
      t3_opt1: 'Vazia / paredes lisas e vidro',
      t3_opt2: 'Quarto / escritório padrão',
      t3_opt3: 'Com cortinas, tapete e sofá',
      t3_opt4: 'Tratada com painéis acústicos',
      t3_note: 'Estimativa teórica (Sabine). Meça sua sala real em 15s com 3 palmas no MyRoomSound.',
      t3_cta: 'Medir minha sala real com MyRoomSound →',
      rt60_good: 'Ótimo p/ voz e podcast',
      rt60_mid: 'Eco moderado',
      rt60_high: 'Eco alto · Tratar sala',

      priv_idx: '03 / ARQUITETURA LOCAL-FIRST',
      priv_title: 'Privacidade por engenharia, não por promessa',
      priv_desc: 'Seu microfone e seus dados auditivos são pessoais. Todo o processamento DSP roda no próprio aparelho.',
      p1_t: 'Processamento em RAM',
      p1_d: 'MyRoomSound, Pitch Flow e Polygraph AI analisam o som em memória volátil sem gravar áudio.',
      p2_t: '100% Offline no CalmHz',
      p2_d: 'Suas frequências calibradas, mixagens e registros ficam exclusivamente no seu celular.',
      p3_t: 'Sem contas obrigatórias',
      p3_d: 'Abra o app e use no primeiro segundo. Sem cadastros, senhas ou rastreamento na nuvem.',
      p4_t: 'Políticas verificadas',
      p4_d: 'Pagamentos seguros via Apple e Google Play, com termos claros e transparentes.',
      legal_title: 'Documentação legal e conformidade das lojas',
      legal_web: 'Aviso Legal e Cookies Web',
      legal_web_short: 'Legal e Cookies',
      legal_privacy: 'Privacidade dos Apps',
      legal_mrs: 'Privacidade MyRoomSound',
      legal_terms: 'Termos de Uso',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Suporte oficial:',

      bio_sub: 'Apps de acústica, áudio DSP e bem-estar auditivo — 100% locais.',
      bio_web: 'Site oficial e ferramentas grátis',
      bio_ios: 'iPhone / iPad detectado → App Store',
      bio_android: 'Android detectado → Google Play',
      bio_desktop: 'Computador → Escolha um app para links e QR',
      bio_open: 'Abrir →',
      bio_soon: 'Em breve',

      sl_android_testing: 'A versão Android está concluindo os 14 dias de testes no Google Play. Disponível em breve.',
      sl_android_only: 'Este aplicativo está disponível atualmente apenas para Android (Google Play).',
      sl_desktop_note: 'Escaneie o QR Code no celular ou escolha sua loja abaixo.',
      sl_beta_btn: 'Google Play · Em testes (14 dias)',
      sl_all_apps: 'Ver todos os 8 apps da techonotech →',
      sl_scan_qr: 'Escaneie no celular'
    },

    fr: {
      meta_title: 'techonotech — Ingénierie Audio, Acoustique et Apps 100% Locales',
      meta_desc: 'Applications mobiles de diagnostic acoustique, soulagement des acouphènes et audio DSP à traitement 100% local sur iOS et Android.',
      nav_apps: 'Applications',
      nav_lab: 'Outils Web',
      nav_privacy: 'Confidentialité',
      nav_support: 'Support',
      nav_hub: 'Liens Bio',

      hero_eyebrow: 'techonotech · Studio indépendant iOS & Android',
      hero_title_1: 'Des apps pensées',
      hero_title_2: 'pour votre mobile',
      hero_title_3: 'pas le cloud',
      hero_lead: 'Outils audio, acoustique, utilitaires IA locaux et jeux 3D. Sans compte, sans enregistrement caché, droit au but.',
      knob_hint: 'GLISSEZ OU TOURNEZ LE BOUTON',
      toast_sfx_on: 'SFX tactile activé',
      toast_sfx_off: 'SFX tactile coupé',
      toast_mic_on: 'MIC LIVE actif (100% RAM) — tapez des mains ou parlez',
      toast_mic_off: 'MIC LIVE arrêté',
      toast_mic_denied: 'Accès micro bloqué dans le navigateur',
      toast_mic_notfound: 'Aucun micro détecté sur cet appareil',
      toast_mic_busy: 'Le micro est utilisé par une autre app',
      clap_btn: 'TEST CLAP',
      clap_calibrating: 'CALIBRATION...',
      clap_armed: 'TAPEZ DES MAINS',
      clap_done: 'IMPULSION CAPTURÉE',
      tel_cloud: 'CLOUD : 0 OCTET',
      cmd_placeholder: 'Rechercher une app, un Smart Link ou une commande...',
      cmd_apps: 'APPLICATIONS',
      cmd_actions: 'COMMANDES SYSTÈME',
      cmd_act_clap: 'Lancer le Test de Clap en direct',
      cmd_act_mic: 'Activer / Couper MIC LIVE (RAM)',
      cmd_act_sfx: 'Activer / Couper SFX tactile',
      cmd_act_oc: 'Mode OVERCLOCK carte mère (3.2x)',
      cmd_act_links: 'Ouvrir Link-in-Bio Hub (/links/)',
      toast_oc_on: 'OVERCLOCK 3.2X activé sur la carte mère',
      toast_oc_off: 'Fréquence rétablie (1.0x)',
      hero_cta_apps: 'Explorer les 8 apps',
      hero_cta_lab: 'Tester les outils gratuits',
      spec_1_val: '8 Apps',
      spec_1_lbl: 'Sur iOS & Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Traitement local',
      spec_3_val: '0 Compte',
      spec_3_lbl: 'Sans inscription',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'MOTEUR RAM LOCAL',
      featured_kicker: 'SORTIE PHARE',
      featured_badge: 'iOS Dispo · Android Bêta',
      featured_desc: 'Mesurez l’écho (RT60), le flutter echo et le bruit de fond de votre pièce en 15 secondes avec 3 claps. Comparez Avant / Après et placez idéalement votre micro.',
      featured_ios: 'Télécharger sur l’App Store',
      featured_android: 'Android · En test (14 jours)',

      cat_idx: '01 / CATALOGUE',
      cat_title: 'Applications du studio',
      cat_desc: 'Liens directs App Store et Google Play, plus des Smart Links intelligents adaptés à chaque mobile.',
      f_all: 'Toutes (8)',
      f_audio: 'Audio & Acoustique',
      f_utility: 'IA & Utilitaires',
      f_game: 'Jeux',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Test)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Confidentialité',
      toast_copied: 'Smart Link copié',

      lab_idx: '02 / LABO AUDIO WEB GRATUIT',
      lab_title: 'Testez notre moteur acoustique dans le navigateur',
      lab_desc: 'Mini-outils réels propulsés par Web Audio API et l’acoustique des salles. Testez ici ou installez l’app complète.',

      t1_kicker: 'TEST HAUT-PARLEUR · RESONIX',
      t1_title: 'Onde résonante 165 Hz',
      t1_sub: 'Émettez une onde sinusoïdale propre pour vérifier la vibration du haut-parleur avant un cycle complet.',
      t1_freq: 'Fréquence',
      t1_note: 'Volume modéré conseillé. Pour l’éjection d’eau multi-étapes, utilisez Resonix.',
      t1_cta: 'Ouvrir Resonix : Speaker Cleaner →',
      t1_play: '▶ Lancer l’onde test',
      t1_stop: '■ Arrêter l’onde',

      t2_kicker: 'TEST ACOUPHÈNES · CALMHZ',
      t2_title: 'Repérage de fréquence',
      t2_sub: 'Ajustez doucement jusqu’à approcher la tonalité de votre acouphène. Volume plafonné par sécurité.',
      t2_freq: 'Tonalité de référence',
      t2_note: 'Aperçu indicatif. CalmHz applique un filtre Notch -28 dB et des paysages sonores hors ligne.',
      t2_cta: 'Ouvrir CalmHz : Tinnitus Relief →',
      t2_play: '▶ Écouter la fréquence',
      t2_stop: '■ Arrêter le ton',

      t3_kicker: 'ACOUSTIQUE DE SALLE · MYROOMSOUND',
      t3_title: 'Estimateur d’écho (RT60)',
      t3_sub: 'Estimez la réverbération théorique de votre pièce selon sa surface et son ameublement.',
      t3_area: 'Surface au sol',
      t3_surface: 'Type de pièce',
      t3_opt1: 'Vide / murs lisses et vitres',
      t3_opt2: 'Chambre / bureau standard',
      t3_opt3: 'Rideaux, tapis et canapé',
      t3_opt4: 'Traitée avec panneaux acoustiques',
      t3_note: 'Estimation théorique (Sabine). Mesurez votre vraie pièce en 15s avec 3 claps dans MyRoomSound.',
      t3_cta: 'Mesurer ma pièce avec MyRoomSound →',
      rt60_good: 'Idéal voix / podcast',
      rt60_mid: 'Écho modéré',
      rt60_high: 'Écho fort · À traiter',

      priv_idx: '03 / ARCHITECTURE LOCAL-FIRST',
      priv_title: 'La confidentialité par conception',
      priv_desc: 'Votre micro et vos données auditives sont privés. Notre moteur DSP tourne uniquement sur votre appareil.',
      p1_t: 'DSP uniquement en RAM',
      p1_d: 'MyRoomSound, Pitch Flow et Polygraph AI analysent le son en mémoire vive sans aucun enregistrement.',
      p2_t: '100% Hors ligne sur CalmHz',
      p2_d: 'Vos fréquences calibrées, mixages et journaux restent exclusivement sur votre téléphone.',
      p3_t: 'Aucun compte requis',
      p3_d: 'Ouvrez l’application et utilisez-la instantanément. Sans e-mail ni profil cloud.',
      p4_t: 'Conformité vérifiée',
      p4_d: 'Paiements gérés uniquement par Apple et Google Play avec politiques transparentes.',
      legal_title: 'Documentation légale et conformité stores',
      legal_web: 'Mentions Légales & Cookies',
      legal_web_short: 'Légal & Cookies',
      legal_privacy: 'Confidentialité Apps',
      legal_mrs: 'Confidentialité MyRoomSound',
      legal_terms: 'Conditions d’utilisation',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Support officiel :',

      bio_sub: 'Apps d’acoustique, audio DSP et bien-être auditif — 100% locales.',
      bio_web: 'Site officiel et outils gratuits',
      bio_ios: 'iPhone / iPad détecté → App Store',
      bio_android: 'Android détecté → Google Play',
      bio_desktop: 'Ordinateur → Choisissez une app (liens & QR)',
      bio_open: 'Ouvrir →',
      bio_soon: 'Bientôt',

      sl_android_testing: 'La version Android termine sa phase de test de 14 jours sur Google Play. Très bientôt disponible.',
      sl_android_only: 'Cette application est actuellement disponible exclusivement sur Android (Google Play).',
      sl_desktop_note: 'Scannez le QR code sur mobile ou choisissez votre boutique ci-dessous.',
      sl_beta_btn: 'Google Play · Test (14 jours)',
      sl_all_apps: 'Voir les 8 apps techonotech →',
      sl_scan_qr: 'Scanner sur mobile'
    },

    de: {
      meta_title: 'techonotech — Audiotechnik, Raumakustik & 100% Lokale Apps',
      meta_desc: 'Präzise Mobile-Apps für Raumakustik, Tinnitus-Linderung, Echtzeit-Audio-DSP und Gaming. 100% lokale Verarbeitung auf iOS & Android.',
      nav_apps: 'Apps',
      nav_lab: 'Web-Tools',
      nav_privacy: 'Datenschutz',
      nav_support: 'Support',
      nav_hub: 'Link-Hub',

      hero_eyebrow: 'techonotech · Unabhängiges iOS & Android Studio',
      hero_title_1: 'Apps gemacht für',
      hero_title_2: 'dein Smartphone',
      hero_title_3: 'nicht die Cloud',
      hero_lead: 'Audio-Tools, Raumakustik, lokale KI-Helfer und 3D-Spiele. Ohne Konto, ohne versteckte Aufnahmen — direkt auf den Punkt.',
      knob_hint: 'REGLER ZIEHEN ODER SCROLLEN',
      toast_sfx_on: 'Taktiles SFX aktiviert',
      toast_sfx_off: 'Taktiles SFX stumm',
      toast_mic_on: 'MIC LIVE aktiv (100% RAM) — klatsche oder sprich',
      toast_mic_off: 'MIC LIVE gestoppt',
      toast_mic_denied: 'Mikrofonzugriff im Browser blockiert',
      toast_mic_notfound: 'Kein Mikrofon an diesem Gerät erkannt',
      toast_mic_busy: 'Mikrofon wird von einer anderen App verwendet',
      clap_btn: 'KLATSCH-TEST',
      clap_calibrating: 'KALIBRIERE RAUM...',
      clap_armed: 'JETZT KLATSCHEN',
      clap_done: 'IMPULS ERFASST',
      tel_cloud: 'CLOUD: 0 BYTES',
      cmd_placeholder: 'App suchen, Smart Link kopieren oder Befehl...',
      cmd_apps: 'ANWENDUNGEN',
      cmd_actions: 'SYSTEMBEFEHLE',
      cmd_act_clap: 'Live-Klatsch-Test starten',
      cmd_act_mic: 'MIC LIVE umschalten (RAM)',
      cmd_act_sfx: 'Taktiles SFX umschalten',
      cmd_act_oc: 'Mainboard OVERCLOCK-Modus (3.2x)',
      cmd_act_links: 'Link-in-Bio Hub öffnen (/links/)',
      toast_oc_on: 'Mainboard OVERCLOCK 3.2X aktiv',
      toast_oc_off: 'Standard-Takt wiederhergestellt (1.0x)',
      hero_cta_apps: 'Alle 8 Apps entdecken',
      hero_cta_lab: 'Kostenlose Web-Tools',
      spec_1_val: '8 Apps',
      spec_1_lbl: 'Für iOS & Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Lokale DSP-Engine',
      spec_3_val: '0 Konten',
      spec_3_lbl: 'Ohne Login & Cloud',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'LOKALE RAM-ENGINE',
      featured_kicker: 'NEUES RELEASE',
      featured_badge: 'iOS Live · Android Beta',
      featured_desc: 'Miss Nachhallzeit (RT60), Flatterecho und Grundrauschen deines Raums in 15 Sekunden mit 3 Klatschern. Vergleiche Vorher/Nachher und optimiere dein Mikrofon.',
      featured_ios: 'Im App Store laden',
      featured_android: 'Android · 14-Tage-Test',

      cat_idx: '01 / KATALOG',
      cat_title: 'Studio-Anwendungen',
      cat_desc: 'Direkte Store-Links für iPhone und Android sowie Smart Links mit automatischer Geräteerkennung.',
      f_all: 'Alle (8)',
      f_audio: 'Audio & Akustik',
      f_utility: 'KI & Tools',
      f_game: 'Spiele',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Test)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Datenschutz',
      toast_copied: 'Smart Link kopiert',

      lab_idx: '02 / KOSTENLOSES WEB-AUDIO-LABOR',
      lab_title: 'Teste unsere Akustik-Tools direkt im Browser',
      lab_desc: 'Echte Browser-Tools auf Basis der Web Audio API und Raumakustik-Formeln — gratis testen oder die volle App laden.',

      t1_kicker: 'LAUTSPRECHER-TEST · RESONIX',
      t1_title: '165-Hz-Resonanzwelle',
      t1_sub: 'Erzeuge eine saubere Sinuswelle, um die Membranbewegung vor einem kompletten Reinigungszyklus zu prüfen.',
      t1_freq: 'Frequenz',
      t1_note: 'Moderate Lautstärke nutzen. Für mehrstufige Wasserentfernung Resonix verwenden.',
      t1_cta: 'Speaker Cleaner: Resonix öffnen →',
      t1_play: '▶ Testwelle starten',
      t1_stop: '■ Welle stoppen',

      t2_kicker: 'TINNITUS-CHECK · CALMHZ',
      t2_title: 'Frequenz-Finder',
      t2_sub: 'Regle vorsichtig bis zur ungefähren Tonhöhe deines Ohrgeräuschs. Lautstärke zum Gehörschutz begrenzt.',
      t2_freq: 'Referenzton',
      t2_note: 'Nur zur Orientierung. CalmHz bietet -28 dB Biquad-Notch-Filter & Offline-Klangwelten.',
      t2_cta: 'CalmHz: Tinnitus Relief öffnen →',
      t2_play: '▶ Referenzton testen',
      t2_stop: '■ Ton stoppen',

      t3_kicker: 'RAUMAKUSTIK · MYROOMSOUND',
      t3_title: 'Schneller Echo-Rechner (RT60)',
      t3_sub: 'Schätze die theoretische Nachhallzeit deines Raums anhand von Fläche und Einrichtung.',
      t3_area: 'Raumfläche',
      t3_surface: 'Raumbeschaffenheit',
      t3_opt1: 'Leer / glatte Wände & Glas',
      t3_opt2: 'Standard-Schlafzimmer / Büro',
      t3_opt3: 'Vorhänge, Teppich & Sofa',
      t3_opt4: 'Mit Akustikpaneelen behandelt',
      t3_note: 'Theoretische Sabine-Schätzung. Miss deinen echten Raum in 15s mit 3 Klatschern in MyRoomSound.',
      t3_cta: 'Echten Raum messen mit MyRoomSound →',
      rt60_good: 'Ideal für Sprache / Podcast',
      rt60_mid: 'Moderates Echo',
      rt60_high: 'Starkes Echo · Behandeln',

      priv_idx: '03 / LOCAL-FIRST-ARCHITEKTUR',
      priv_title: 'Datenschutz durch Architektur',
      priv_desc: 'Mikrofon- und Hördaten sind sensibel. Deshalb läuft unsere DSP-Verarbeitung ausschließlich lokal auf deinem Gerät.',
      p1_t: 'DSP nur im RAM',
      p1_d: 'MyRoomSound, Pitch Flow und Polygraph AI analysieren Frequenzen im flüchtigen Speicher ohne Aufzeichnung.',
      p2_t: '100% Offline in CalmHz',
      p2_d: 'Deine kalibrierten Frequenzen, Mixe und Einträge bleiben ausschließlich auf deinem Gerät.',
      p3_t: 'Keine Konto-Pflicht',
      p3_d: 'App öffnen und sofort nutzen. Ohne Registrierung, Passwörter oder Cloud-Profile.',
      p4_t: 'Geprüfte Richtlinien',
      p4_d: 'Zahlungen ausschließlich über Apple & Google Play mit transparenten Datenschutzhinweisen.',
      legal_title: 'Rechtliches & Store-Konformität',
      legal_web: 'Impressum & Cookies',
      legal_web_short: 'Impressum & Cookies',
      legal_privacy: 'App-Datenschutz',
      legal_mrs: 'Datenschutz MyRoomSound',
      legal_terms: 'Nutzungsbedingungen',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Offizieller Support:',

      bio_sub: 'Raumakustik, Audio-DSP & Hörkomfort-Apps — 100% lokal.',
      bio_web: 'Offizielle Website & kostenlose Tools',
      bio_ios: 'iPhone / iPad erkannt → App Store',
      bio_android: 'Android erkannt → Google Play',
      bio_desktop: 'Desktop → App wählen für Store-Links & QR',
      bio_open: 'Öffnen →',
      bio_soon: 'Bald',

      sl_android_testing: 'Die Android-Version schließt gerade den 14-tägigen Google-Play-Test ab. Sehr bald verfügbar.',
      sl_android_only: 'Diese App ist derzeit exklusiv für Android (Google Play) verfügbar.',
      sl_desktop_note: 'Scanne den QR-Code mit dem Smartphone oder wähle unten deinen Store.',
      sl_beta_btn: 'Google Play · Testphase (14 Tage)',
      sl_all_apps: 'Alle 8 techonotech-Apps ansehen →',
      sl_scan_qr: 'Mobil scannen'
    },

    it: {
      meta_title: 'techonotech — Ingegneria Audio, Acustica e App 100% Locali',
      meta_desc: 'App mobili di diagnostica acustica, sollievo acufeni e audio DSP con elaborazione 100% locale su iOS e Android.',
      nav_apps: 'App',
      nav_lab: 'Strumenti Web',
      nav_privacy: 'Privacy',
      nav_support: 'Supporto',
      nav_hub: 'Link in Bio',

      hero_eyebrow: 'techonotech · Studio indipendente iOS & Android',
      hero_title_1: 'App pensate per',
      hero_title_2: 'il tuo telefono',
      hero_title_3: 'non per il cloud',
      hero_lead: 'Strumenti audio, acustica, utilità IA locali e giochi 3D. Nessun account, nessuna registrazione nascosta, dritti al punto.',
      knob_hint: 'TRASCINA O RUOTA LA MANOPOLA',
      toast_sfx_on: 'SFX tattile attivo',
      toast_sfx_off: 'SFX tattile disattivato',
      toast_mic_on: 'MIC LIVE attivo (100% RAM) — batti le mani o parla',
      toast_mic_off: 'MIC LIVE disattivato',
      toast_mic_denied: 'Permesso microfono bloccato nel browser',
      toast_mic_notfound: 'Nessun microfono rilevato su questo dispositivo',
      toast_mic_busy: 'Microfono in uso da un’altra app',
      clap_btn: 'TEST BATTITO',
      clap_calibrating: 'CALIBRAZIONE...',
      clap_armed: 'BATTI LE MANI ORA',
      clap_done: 'IMPULSO CATTURATO',
      tel_cloud: 'CLOUD: 0 BYTE',
      cmd_placeholder: 'Cerca app, copia Smart Link o comando...',
      cmd_apps: 'APPLICAZIONI',
      cmd_actions: 'COMANDI DI SISTEMA',
      cmd_act_clap: 'Avvia Test Battito dal vivo',
      cmd_act_mic: 'Attiva / Disattiva MIC LIVE (RAM)',
      cmd_act_sfx: 'Attiva / Disattiva SFX tattile',
      cmd_act_oc: 'Modalità OVERCLOCK scheda (3.2x)',
      cmd_act_links: 'Apri Link-in-Bio Hub (/links/)',
      toast_oc_on: 'OVERCLOCK 3.2X attivo sulla scheda madre',
      toast_oc_off: 'Clock ripristinato (1.0x)',
      hero_cta_apps: 'Esplora le 8 app',
      hero_cta_lab: 'Prova gli strumenti gratis',
      spec_1_val: '8 App',
      spec_1_lbl: 'Su iOS e Android',
      spec_2_val: '100% RAM',
      spec_2_lbl: 'Elaborazione locale',
      spec_3_val: '0 Account',
      spec_3_lbl: 'Nessun login o cloud',

      monitor_title: 'DSP_MONITOR // RT60_IMPULSE',
      monitor_status: 'MOTORE RAM LOCALE',
      featured_kicker: 'ULTIMA USCITA',
      featured_badge: 'iOS Attiva · Android in Beta',
      featured_desc: 'Misura eco (RT60), flutter echo e rumore di fondo della stanza in 15 secondi con 3 battiti di mani. Confronta Prima vs. Dopo e posiziona al meglio il microfono.',
      featured_ios: 'Scarica su App Store',
      featured_android: 'Android · In test (14 giorni)',

      cat_idx: '01 / CATALOGO',
      cat_title: 'Applicazioni dello studio',
      cat_desc: 'Link diretti per iPhone e Android, più Smart Link che rilevano automaticamente il dispositivo.',
      f_all: 'Tutte (8)',
      f_audio: 'Audio e Acustica',
      f_utility: 'IA e Utilità',
      f_game: 'Giochi',

      btn_ios: 'App Store',
      btn_android: 'Google Play',
      btn_android_beta: 'Android (Test)',
      btn_copy: 'Smart Link',
      btn_privacy: 'Privacy',
      toast_copied: 'Smart Link copiato',

      lab_idx: '02 / LABORATORIO WEB GRATUITO',
      lab_title: 'Prova il nostro motore acustico nel browser',
      lab_desc: 'Mini-strumenti reali basati su Web Audio API e acustica ambientale. Provali gratis qui o scarica l’app completa.',

      t1_kicker: 'TEST ALTOPARLANTE · RESONIX',
      t1_title: 'Onda risonante 165 Hz',
      t1_sub: 'Emetti una frequenza pulita per verificare la vibrazione dello speaker prima di un ciclo completo di pulizia.',
      t1_freq: 'Frequenza',
      t1_note: 'Usa un volume moderato. Per espulsione automatica dell’acqua multi-fase, usa Resonix.',
      t1_cta: 'Apri Resonix: Speaker Cleaner →',
      t1_play: '▶ Avvia onda di prova',
      t1_stop: '■ Ferma onda',

      t2_kicker: 'TEST ACUFENI · CALMHZ',
      t2_title: 'Ricerca frequenza',
      t2_sub: 'Scorri delicatamente fino ad avvicinarti al tono del tuo fischio. Volume limitato per sicurezza uditiva.',
      t2_freq: 'Tono di riferimento',
      t2_note: 'Solo indicativo. CalmHz applica filtro Notch -28 dB e paesaggi sonori offline.',
      t2_cta: 'Apri CalmHz: Tinnitus Relief →',
      t2_play: '▶ Prova frequenza',
      t2_stop: '■ Ferma tono',

      t3_kicker: 'ACUSTICA STANZA · MYROOMSOUND',
      t3_title: 'Stimatore rapido eco (RT60)',
      t3_sub: 'Calcola il riverbero teorico della tua stanza in base a superficie e arredamento.',
      t3_area: 'Superficie stanza',
      t3_surface: 'Tipo di ambiente',
      t3_opt1: 'Vuota / pareti lisce e vetro',
      t3_opt2: 'Camera / studio standard',
      t3_opt3: 'Tende, tappeto e divano',
      t3_opt4: 'Trattata con pannelli acustici',
      t3_note: 'Stima teorica (Sabine). Misura la tua vera stanza in 15s con 3 battiti di mani su MyRoomSound.',
      t3_cta: 'Misura la mia stanza con MyRoomSound →',
      rt60_good: 'Ottimo voce / podcast',
      rt60_mid: 'Eco moderato',
      rt60_high: 'Eco alto · Da trattare',

      priv_idx: '03 / ARCHITETTURA LOCAL-FIRST',
      priv_title: 'Privacy progettata dentro, non promessa',
      priv_desc: 'Microfono e dati uditivi sono personali. Il nostro motore DSP gira interamente sul tuo telefono.',
      p1_t: 'DSP solo in RAM',
      p1_d: 'MyRoomSound, Pitch Flow e Polygraph AI analizzano il suono in memoria volatile senza registrare audio.',
      p2_t: '100% Offline su CalmHz',
      p2_d: 'Frequenze calibrate, mix e diario restano esclusivamente sul tuo dispositivo.',
      p3_t: 'Zero account obbligatori',
      p3_d: 'Apri l’app e usala subito. Nessuna iscrizione, password o tracciamento cloud.',
      p4_t: 'Trasparenza verificata',
      p4_d: 'Pagamenti gestiti solo da Apple e Google Play con informative chiare e trasparenti.',
      legal_title: 'Documentazione legale e conformità store',
      legal_web: 'Note Legali e Cookie',
      legal_web_short: 'Legale e Cookie',
      legal_privacy: 'Privacy App',
      legal_mrs: 'Privacy MyRoomSound',
      legal_terms: 'Termini di Servizio',
      legal_ads: 'app-ads.txt',
      footer_contact: 'Supporto ufficiale:',

      bio_sub: 'App di acustica, audio DSP e benessere uditivo — 100% locali.',
      bio_web: 'Sito ufficiale e strumenti gratis',
      bio_ios: 'iPhone / iPad rilevato → App Store',
      bio_android: 'Android rilevato → Google Play',
      bio_desktop: 'Desktop → Scegli un’app per link e QR',
      bio_open: 'Apri →',
      bio_soon: 'Presto',

      sl_android_testing: 'La versione Android sta completando i 14 giorni di test su Google Play. Disponibile a breve.',
      sl_android_only: 'Questa applicazione è attualmente disponibile solo per Android (Google Play).',
      sl_desktop_note: 'Scansiona il codice QR dal telefono o scegli il tuo store qui sotto.',
      sl_beta_btn: 'Google Play · In test (14 giorni)',
      sl_all_apps: 'Vedi tutte le 8 app techonotech →',
      sl_scan_qr: 'Scansiona da mobile'
    }
  };

  const FLAGS = {
    es: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="18" height="12" fill="#c60b1e"/><rect y="3" width="18" height="6" fill="#ffc400"/><rect x="4" y="4.5" width="2.2" height="3" rx="0.5" fill="#c60b1e"/></svg>`,
    en: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="18" height="12" fill="#012169"/><path d="M0 0L18 12M18 0L0 12" stroke="#fff" stroke-width="2.4"/><path d="M0 0L18 12M18 0L0 12" stroke="#c8102e" stroke-width="1.2"/><path d="M9 0V12M0 6H18" stroke="#fff" stroke-width="3.6"/><path d="M9 0V12M0 6H18" stroke="#c8102e" stroke-width="2"/></svg>`,
    pt: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="7" height="12" fill="#046a38"/><rect x="7" width="11" height="12" fill="#da291c"/><circle cx="7" cy="6" r="2.2" fill="#ffe900"/><circle cx="7" cy="6" r="1.2" fill="#da291c"/></svg>`,
    fr: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="6" height="12" fill="#0055a4"/><rect x="6" width="6" height="12" fill="#fff"/><rect x="12" width="6" height="12" fill="#ef4135"/></svg>`,
    de: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="18" height="4" fill="#111111"/><rect y="4" width="18" height="4" fill="#dd0000"/><rect y="8" width="18" height="4" fill="#ffce00"/></svg>`,
    it: `<svg class="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><rect width="6" height="12" fill="#009246"/><rect x="6" width="6" height="12" fill="#fff"/><rect x="12" width="6" height="12" fill="#ce2b37"/></svg>`
  };

  const LANG_META = {
    es: { code: 'ES', name: 'Español' },
    en: { code: 'EN', name: 'English' },
    pt: { code: 'PT', name: 'Português' },
    fr: { code: 'FR', name: 'Français' },
    de: { code: 'DE', name: 'Deutsch' },
    it: { code: 'IT', name: 'Italiano' }
  };

  function mountLangDropdown(container, onSelect) {
    if (!container) return null;
    container.classList.add('lang-dropdown');
    container.innerHTML = `
      <button type="button" class="lang-trigger" aria-haspopup="listbox" aria-expanded="false">
        <span class="lang-trigger-flag"></span>
        <span class="lang-trigger-code"></span>
        <span class="lang-trigger-caret" aria-hidden="true">▾</span>
      </button>
      <div class="lang-menu" role="listbox">
        ${SUPPORTED.map((code) => `
          <button type="button" class="lang-option" role="option" data-lang="${code}">
            ${FLAGS[code]}
            <span class="lang-opt-code">${LANG_META[code].code}</span>
            <span class="lang-opt-name">${LANG_META[code].name}</span>
          </button>
        `).join('')}
      </div>
    `;

    const trigger = container.querySelector('.lang-trigger');
    const flagSlot = container.querySelector('.lang-trigger-flag');
    const codeSlot = container.querySelector('.lang-trigger-code');

    function sync(lang) {
      const valid = normalize(lang) || 'en';
      flagSlot.innerHTML = FLAGS[valid];
      codeSlot.textContent = LANG_META[valid].code;
      container.querySelectorAll('.lang-option').forEach((opt) => {
        const active = opt.dataset.lang === valid;
        opt.classList.toggle('active', active);
        opt.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function close() {
      container.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !container.classList.contains('open');
      container.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    container.querySelectorAll('.lang-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const chosen = opt.dataset.lang;
        sync(chosen);
        close();
        if (typeof onSelect === 'function') onSelect(chosen);
      });
    });

    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    sync(window.TECHONOTECH_LANG || detectLang());
    return { sync };
  }

  const STORE_ICONS = {
    apple: `<svg class="store-svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.7-1.15 1.85-1 2.96 1.07.08 2.16-.54 2.82-1.33z"/></svg>`,
    gplay: `<svg class="store-svg" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M3.61 1.81A1.5 1.5 0 0 0 3 3.04v17.92c0 .5.24.95.61 1.23l.09.07L13.79 12v-.23L3.7 1.74l-.09.07z"/><path fill="#34A853" d="M17.16 15.37l-3.37-3.37v-.23l3.37-3.37.08.05 3.99 2.27c1.14.65 1.14 1.71 0 2.36l-3.99 2.27-.08.02z"/><path fill="#FBBC05" d="M17.24 15.32L13.79 11.88 3.61 22.06c.38.4 1 .45 1.71.05l11.92-6.79z"/><path fill="#EA4335" d="M17.24 8.44L5.32 1.65c-.71-.4-1.33-.35-1.71.05l10.18 10.18 3.45-3.44z"/></svg>`
  };

  window.TECHONOTECH_I18N = {
    supported: SUPPORTED,
    flags: FLAGS,
    meta: LANG_META,
    storeIcons: STORE_ICONS,
    detectLang,
    setLang,
    mountLangDropdown,
    t(key, lang) {
      const code = lang || window.TECHONOTECH_LANG || 'en';
      return (UI[code] && UI[code][key]) || UI.en[key] || key;
    },
    pick(obj, lang) {
      const code = lang || window.TECHONOTECH_LANG || 'en';
      if (!obj) return '';
      return obj[code] || obj.en || obj.es || '';
    }
  };

  setLang(detectLang());
})();
