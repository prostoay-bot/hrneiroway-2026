(() => {
  'use strict';
  if (window.hrSiteAnalytics) return;
  const counter = 111505107;
  const storageKey = 'hrneiroway-analytics-choice-v1';
  const isLegalPage = location.pathname === '/privacy.html';
  const isProduction = ['hrneiroway.ru', 'www.hrneiroway.ru'].includes(location.hostname);
  const allowedChoices = ['accepted', 'declined'];
  const silent = document.currentScript?.hasAttribute('data-analytics-silent');
  const giftPath = location.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
  const giftCatalogPath = '/personalnye-podarki/';
  const giftProducts = Object.freeze({
    'fotokalendar': 'photo_calendar',
    'personalnye-gazety': 'newspaper',
    'istoriya-dlya-dvoih': 'love_story',
    'god-v-vospominaniyah': 'year_album',
    'otkrytka-v-konverte': 'envelope_card',
    'kvest-dlya-podarka': 'gift_quest',
    'detskaya-igra': 'kids_game'
  });
  const giftDemos = Object.freeze({
    '/gift-demos/love-story/': 'love_story',
    '/gift-demos/nash-god/': 'year_album',
    '/gift-demos/magic-quest/': 'gift_quest',
    '/gift-demos/personalnaya-gazeta/': 'newspaper',
    '/gift-demos/personalnaya-gazeta/na-pervoy-polose/': 'newspaper',
    '/gift-demos/personalnaya-gazeta/sobytie-dnya/': 'newspaper',
    '/gift-demos/personalnaya-gazeta/glavnaya-geroinya/': 'newspaper',
    '/gift-demos/personalnaya-gazeta/malenkaya-bolshaya-zvezda/': 'newspaper'
  });
  const demoGift = giftDemos[giftPath];
  const onGiftCatalog = giftPath === giftCatalogPath;
  const isGiftSurface = onGiftCatalog || Boolean(demoGift);
  const publicGiftSurface = () => isGiftSurface && document.documentElement.dataset.giftCommerce !== 'off';
  // Never use silent mode on an unknown path, a customized gift, or another host.
  if (silent && (!isProduction || !demoGift || !publicGiftSurface())) return;
  const giftsAllowed = [...Object.values(giftProducts), 'custom_gift'];
  const giftSurface = onGiftCatalog ? 'catalog' :
    giftPath === '/gift-demos/personalnaya-gazeta/' ? 'design_chooser' : 'demo';
  const telegramHost = url => url.protocol === 'https:' && url.hostname === 't.me' &&
    url.pathname.replace(/\/$/, '').toLowerCase() === '/marina_x6';
  // Exact public campaign links from the approved plan; no free-form strings.
  const campaignLinks = Object.freeze({
    '1208_calendar': [giftCatalogPath, 'pinterest', 'organic_social'],
    '1210_gifts': [giftCatalogPath, 'vk', 'organic_social'],
    '1213_memory_gifts': [giftCatalogPath, 'dzen', 'organic_content'],
    '1215_welcome_book': ['/welcome-book.html', 'telegram', 'organic_social'],
    '1216_newspaper': [giftCatalogPath, 'pinterest', 'organic_social'],
    '1218_envelope': [giftCatalogPath, 'vk', 'organic_social'],
    '1221_instructions': ['/materials-for-business.html', 'dzen', 'organic_content'],
    '1223_year_album': [giftCatalogPath, 'pinterest', 'organic_social'],
    '1227_three_memories': [giftCatalogPath, 'vk', 'organic_social'],
    '1229_handover': ['/peredacha-del/', 'telegram', 'organic_social'],
    '0104_birthday_calendar': [giftCatalogPath, 'telegram', 'organic_social']
  });
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  function approvedCampaign(url, path) {
    const query = url.searchParams;
    if (campaignKeys.some(key => query.getAll(key).length > 1)) return null;
    const [source, medium, campaign, content] = campaignKeys.map(key => query.get(key));
    if (campaign === 'season_2026_27') {
      if (!Object.hasOwn(campaignLinks, content)) return null;
      const [entryPath, entrySource, entryMedium] = campaignLinks[content];
      if (path !== entryPath || source !== entrySource || medium !== entryMedium) return null;
    } else if (
      // Already shared through the calendar shortcut, which forwards its query.
      campaign !== 'calendar_2027' || path !== giftCatalogPath ||
      source !== 'vk' || medium !== 'social' || content !== null
    ) return null;
    return new URLSearchParams(campaignKeys.flatMap(key => query.has(key) ? [[key, query.get(key)]] : []));
  }

  const giftAnchors = Object.freeze({
    [giftCatalogPath]: ['main', 'vybrat-podarok', 'gift-examples', 'catalog', '8-marta', ...Object.keys(giftProducts), 'pc-examples', 'pc-title', 'scratch-gifts', 'calculator', 'works',
      'year-memories-title', 'individualnye-podarki', 'ideas', 'gift-process-title', 'gift-facts-title', 'contact'],
    '/gift-demos/love-story/': ['story', 'gallery', 'reasons', 'letter'],
    '/gift-demos/nash-god/': ['calendar', 'memories', 'stats', 'wishes', 'finale'],
    '/gift-demos/magic-quest/': ['hero', 'chapter', 'gift'],
    '/gift-demos/personalnaya-gazeta/': ['nw-title', 'nw-designs']
  });
  const giftVersions = new Set(['20261207-contact-wide', '20261207-gift-conditions', '20261207-visual-polish',
    '20261207-gift-buyer-terms', '20261207-gift-events', '20261207-seo-stage-one']);
  const newspaperDesigns = new Set(['na-pervoy-polose', 'sobytie-dnya', 'glavnaya-geroinya', 'malenkaya-bolshaya-zvezda']);
  // Only accept the fixed public routes the catalog generates. Do not send hashes to analytics.
  const catalogVariants = Object.freeze({
    'personalnye-gazety': ['na-pervoy-polose', 'sobytie-dnya', 'glavnaya-geroinya', 'malenkaya-bolshaya-zvezda'],
    'fotokalendar': ['timofey', 'snow-girl', 'egor', 'home', 'together', 'christmas', 'february-love', 'february-dad', 'march-spring', 'year-map-2026'],
    'scratch-gifts': ['concert', 'grandma', 'dinner']
  });
  const isCatalogProduct = slug => Object.hasOwn(giftProducts, slug) || slug === 'scratch-gifts';
  function approvedCatalogRoute(anchor) {
    const parts = anchor.split('/');
    const [slug, mode, example] = parts;
    if (!isCatalogProduct(slug) || parts.length < 2 || parts.length > 3) return false;
    if (mode === 'info') return parts.length === 2;
    const examples = Object.hasOwn(catalogVariants, slug) && catalogVariants[slug];
    if (!examples) return false;
    if (mode === 'examples' || mode === 'variants') return parts.length === 2 || examples.includes(example);
    return slug === 'fotokalendar' && (mode === 'photo' || mode === 'calendar') &&
      parts.length === 3 && examples.includes(example);
  }

  function reviewedGiftLocation(url, campaign) {
    if (!publicGiftSurface() || url.search.length > 1024 || url.hash.length > 128) return false;
    if (url.hash) {
      let anchor;
      try { anchor = decodeURIComponent(url.hash.slice(1)); } catch (_) { return false; }
      if (!(giftAnchors[giftPath] || []).includes(anchor) && !(onGiftCatalog && approvedCatalogRoute(anchor))) return false;
    }
    for (const [key, value] of url.searchParams) {
      if (url.searchParams.getAll(key).length !== 1) return false;
      if (campaign?.has(key)) continue;
      if (key === '_ym_debug' && ['0', '1', '2'].includes(value)) continue;
      if (key === 'v' && giftVersions.has(value)) continue;
      if (giftSurface === 'design_chooser') {
        if (key === 'dizayn' && newspaperDesigns.has(value)) continue;
        if (key === 'oformlenie' && url.searchParams.get('dizayn') === 'sobytie-dnya' &&
            ['editorial', 'party', 'memories'].includes(value)) continue;
      }
      return false;
    }
    return true;
  }
  const giftTelemetryAllowed = () => {
    const url = new URL(location.href);
    return reviewedGiftLocation(url, approvedCampaign(url, giftPath));
  };
  const referrerOrigin = () => {
    try {
      const url = new URL(document.referrer);
      return ['https:', 'http:'].includes(url.protocol) ? url.origin : '';
    } catch (_) { return ''; }
  };

  const safeUrl = value => {
    try { const url = new URL(value); return url.origin + url.pathname; }
    catch (_) { return ''; }
  };
  const readChoice = () => {
    try { const value = localStorage.getItem(storageKey); return allowedChoices.includes(value) ? value : null; }
    catch (_) { return null; }
  };
  let choice = readChoice();
  let started = false;
  let panel;
  let settingsButton;
  let returnFocus;
  let stopGiftViews = () => {};

  function startAnalytics() {
    if (choice !== 'accepted' || started || isLegalPage || !isProduction) return;
    const landing = new URL(location.href);
    const attribution = approvedCampaign(landing, isGiftSurface ? giftPath : landing.pathname.replace(/\/index\.html$/, '/'));
    if (isGiftSurface && !reviewedGiftLocation(landing, attribution)) return;
    const pageUrl = (isGiftSurface ? location.origin + giftPath : safeUrl(location.href)) + (attribution ? '?' + attribution : '');
    const referrer = isGiftSurface ? referrerOrigin() : safeUrl(document.referrer);
    started = true;
    window['disableYaCounter' + counter] = false;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    window.ym(counter, 'init', {
      webvisor: false, clickmap: false, trackLinks: false, trackHash: false,
      ecommerce: false, accurateTrackBounce: true, sendTitle: false, disableYtm: true,
      url: pageUrl, referrer,
      ...(isGiftSurface ? {defer: true} : {})
    });
    if (isGiftSurface) {
      // A manual, sanitized hit sets the current URL used by later SDK goals as well.
      window.ym(counter, 'hit', pageUrl, {referer: referrer});
    }
    if (!document.querySelector('script[data-hr-metrika]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter;
      script.setAttribute('data-hr-metrika', '');
      document.head.append(script);
    }
    if (publicGiftSurface()) stopGiftViews = watchGiftViews();
  }

  function setChoice(value, reloadAfter = true) {
    if (!allowedChoices.includes(value)) return;
    const wasStarted = started;
    choice = value;
    try { localStorage.setItem(storageKey, value); } catch (_) { /* Choice still applies in this tab. */ }
    if (panel) panel.hidden = true;
    settingsButton?.setAttribute('aria-expanded', 'false');
    if (returnFocus?.isConnected) returnFocus.focus({preventScroll: true});
    if (choice === 'accepted') startAnalytics();
    else if (wasStarted) {
      window['disableYaCounter' + counter] = true;
      if (typeof window.ym === 'function') window.ym(counter, 'destruct');
      started = false;
      stopGiftViews();
      if (reloadAfter) location.reload();
    }
  }

  // Only fixed event names and categories; never collect field values or link URLs.
  function goal(name, category) {
    if (choice !== 'accepted' || !started || typeof window.ym !== 'function' ||
        (isGiftSurface && !giftTelemetryAllowed())) return;
    const names = ['contact_click', 'project_open', 'tool_export'];
    const categories = ['telegram', 'email', 'max', 'whatsapp', 'vk', 'instagram', 'pinterest', 'phone', 'portfolio', 'print', 'download', 'copy'];
    if (!names.includes(name) || !categories.includes(category)) return;
    window.ym(counter, 'reachGoal', name, {category, page: location.pathname});
  }

  function giftGoal(name, gift) {
    if (!giftTelemetryAllowed() || !giftsAllowed.includes(gift) || choice !== 'accepted' ||
        !started || typeof window.ym !== 'function') return false;
    if (!['gift_view', 'gift_demo_click', 'gift_calculator_open', 'gift_telegram_click'].includes(name)) return false;
    window.ym(counter, 'reachGoal', name, {gift, surface: giftSurface, page: giftPath});
    return true;
  }

  function watchGiftViews() {
    const seen = new Set();
    const visible = new Map();
    const pending = new Map();
    const modalOpen = () => onGiftCatalog && document.querySelector('dialog[open]');
    const clear = heading => { clearTimeout(pending.get(heading)); pending.delete(heading); };
    const reset = () => [...pending.keys()].forEach(clear);
    const ensure = heading => {
      const gift = visible.get(heading);
      if (!gift || pending.has(heading) || seen.has(gift) || document.visibilityState !== 'visible' || modalOpen()) return;
      pending.set(heading, setTimeout(() => {
        pending.delete(heading);
        if (visible.has(heading) && document.visibilityState === 'visible' && !modalOpen() && giftGoal('gift_view', gift)) seen.add(gift);
      }, 750));
    };
    let observer;
    if (demoGift) {
      // The mapped, public demo itself has loaded (a background tab does not count).
      visible.set(document.documentElement, demoGift);
    } else if ('IntersectionObserver' in window) {
      const giftByHeading = new Map(Object.entries(giftProducts).flatMap(([id, gift]) => {
        const heading = document.getElementById(id)?.querySelector('h2, h3');
        return heading ? [[heading, gift]] : [];
      }));
      observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting, intersectionRatio} of entries) {
          if (isIntersecting && intersectionRatio >= .5) {
            visible.set(target, giftByHeading.get(target));
            ensure(target);
          } else {
            visible.delete(target);
            clear(target);
          }
        }
      }, {threshold: .5});
      giftByHeading.forEach((gift, heading) => observer.observe(heading));
    }
    const visibility = () => {
      if (document.visibilityState === 'visible') visible.forEach((gift, heading) => ensure(heading));
      else reset();
    };
    document.addEventListener('visibilitychange', visibility);
    if (onGiftCatalog) document.addEventListener('close', visibility, true);
    visibility();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      if (onGiftCatalog) document.removeEventListener('close', visibility, true);
      reset();
      visible.clear();
    };
  }

  function giftForTarget(target) {
    if (demoGift) return demoGift;
    const catalog = document.getElementById('shop-view');
    if (catalog && target.getRootNode() === catalog.shadowRoot) {
      let slug;
      try { slug = decodeURIComponent(location.hash.slice(1)).split('/')[0]; } catch (_) { return 'custom_gift'; }
      return Object.hasOwn(giftProducts, slug) ? giftProducts[slug] : 'custom_gift';
    }
    if (target.closest('#gift-order-dialog')) return 'love_story';
    for (const [id, gift] of Object.entries(giftProducts)) {
      if (target.closest('#' + id)) return gift;
    }
    return 'custom_gift';
  }
  const externalGiftDemos = Object.freeze({
    '/spasibo-mam/': 'envelope_card',
    '/new-viladge/': 'kids_game'
  });
  function countGiftLink(event) {
    // All canceling handlers in this site live on the element or document;
    // only observe here, after their default-action decision.
    if (!publicGiftSurface() || event.defaultPrevented ||
        (event.type === 'auxclick' && event.button !== 1)) return;
    // Events from the new catalog are retargeted to its host outside the shadow root.
    const target = event.composedPath().find(node => node instanceof Element && node.matches('a[href]'));
    if (!target || target.closest('.hr-analytics-panel')) return;
    let url;
    try {url = new URL(target.getAttribute('href'), location.href);} catch (_) {return;}
    if (telegramHost(url)) {
      const gift = giftForTarget(target);
      goal('contact_click', 'telegram');
      giftGoal('gift_telegram_click', gift);
      return;
    }
    const path = url.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
    const linkedGift = url.origin === location.origin ? giftDemos[path] :
      url.origin === 'https://prostoay-bot.github.io' ? externalGiftDemos[path] : undefined;
    if (linkedGift && path !== giftPath) giftGoal('gift_demo_click', linkedGift);
  }

  // Keep the keyboard-focused control visible without changing consent or telemetry.
  function keepConsentFocusVisible() {
    const root = document.documentElement;
    const space = document.createElement('div');
    space.className = 'hr-analytics-scroll-space';
    space.setAttribute('aria-hidden', 'true');
    space.hidden = true;
    document.body.append(space);
    let frame = 0, settle = 0;
    const resetDock = () => {
      ['top', 'bottom', 'left', 'right'].forEach(property => panel.style.removeProperty(property));
    };
    const activeElement = () => {
      let element = document.activeElement;
      while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
      return element;
    };
    const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
      Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const syncSpace = () => {
      const shown = !panel.hidden && panel.getClientRects().length > 0;
      root.toggleAttribute('data-hr-consent-open', shown);
      space.hidden = !shown;
      if (shown) {
        const height = panel.getBoundingClientRect().height + (innerWidth <= 600 ? 26 : 34);
        root.style.setProperty('--hr-consent-space', Math.ceil(height) + 'px');
      } else {
        root.style.removeProperty('--hr-consent-space');
        resetDock();
      }
      return shown;
    };
    const ensureVisible = () => {
      if (!syncSpace()) return;
      const element = activeElement();
      if (!element || element === document.body || panel.contains(element) ||
          element.closest('dialog[open]') || !element.matches(':focus-visible')) return;
      resetDock();
      const bounds = element.getBoundingClientRect();
      if (!overlap(bounds, panel.getBoundingClientRect())) return;
      element.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
      const target = element.getBoundingClientRect();
      if (!overlap(target, panel.getBoundingClientRect())) return;
      // Fixed/full-screen and shadow-root interfaces may not scroll. In that case
      // temporarily dock the panel where it covers the least of the focused control.
      const edge = innerWidth <= 600 ? '14px' : '22px';
      const docks = [
        {},
        {top: edge, bottom: 'auto'},
        {left: 'auto', right: edge},
        {top: edge, bottom: 'auto', left: 'auto', right: edge}
      ];
      let best = docks[0], least = Infinity;
      for (const dock of docks) {
        resetDock();
        Object.assign(panel.style, dock);
        const area = overlap(target, panel.getBoundingClientRect());
        if (area < least) { best = dock; least = area; }
        if (!area) break;
      }
      resetDock();
      Object.assign(panel.style, best);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      ensureVisible();
      frame = requestAnimationFrame(ensureVisible);
      settle = setTimeout(ensureVisible, 140);
    };
    new MutationObserver(schedule).observe(panel, {attributes: true, attributeFilter: ['hidden']});
    new ResizeObserver(schedule).observe(panel);
    document.addEventListener('focusin', schedule);
    window.addEventListener('resize', schedule);
    schedule();
  }

  function makeInterface() {
    panel = document.createElement('section');
    panel.className = 'hr-analytics-panel';
    panel.setAttribute('aria-labelledby', 'hr-analytics-title');
    panel.setAttribute('aria-describedby', 'hr-analytics-description');
    panel.hidden = !!choice;
    panel.innerHTML = '<h2 id="hr-analytics-title">Помочь сделать сайт удобнее?</h2><p id="hr-analytics-description">С вашего разрешения Яндекс Метрика учитывает посещения и нажатия на кнопки. Запись экрана и полей отключена. Без аналитики сайт тоже работает.</p><div class="hr-analytics-actions"><button type="button" data-analytics-choice="accepted">Разрешить аналитику</button><button type="button" data-analytics-choice="declined">Без аналитики</button><a href="/privacy.html#cookies">Подробнее</a></div>';
    settingsButton = document.createElement('button');
    settingsButton.type = 'button';
    settingsButton.className = 'hr-analytics-settings';
    settingsButton.textContent = 'Настройки аналитики';
    settingsButton.setAttribute('aria-controls', 'hr-analytics-panel');
    settingsButton.setAttribute('aria-expanded', String(!choice));
    panel.id = 'hr-analytics-panel';
    const main = document.querySelector('main');
    const settingsSlot = document.querySelector('[data-analytics-settings-slot]');
    if (settingsSlot) settingsSlot.append(settingsButton);
    else if (main) main.after(settingsButton); else document.body.append(settingsButton);
    document.body.append(panel);
    keepConsentFocusVisible();
    settingsButton.addEventListener('click', () => {
      returnFocus = settingsButton;
      panel.hidden = !panel.hidden;
      settingsButton.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) panel.querySelector('button').focus({preventScroll: true});
    });
    panel.addEventListener('click', event => {
      const button = event.target.closest('[data-analytics-choice]');
      if (button) setChoice(button.getAttribute('data-analytics-choice'));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        if (!choice) setChoice('declined');
        else { panel.hidden = true; settingsButton.setAttribute('aria-expanded', 'false'); returnFocus?.focus({preventScroll:true}); }
      }
    });
  }
  function listenForChoiceChanges() {
    window.addEventListener('storage', event => {
      if (event.key !== storageKey && event.key !== null) return;
      const next = readChoice();
      if (next) setChoice(next);
      else {
        if (started) { window['disableYaCounter' + counter] = true; window.ym?.(counter, 'destruct'); location.reload(); return; }
        choice = null;
        if (panel) panel.hidden = false;
        settingsButton?.setAttribute('aria-expanded','true');
      }
    });
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('a,button');
    if (!target || target.closest('.hr-analytics-panel')) return;
    if (target.matches('a[href]')) {
      let url;
      try { url = new URL(target.getAttribute('href'), location.href); } catch (_) { return; }
      const host = url.hostname.toLowerCase();
      let category;
      if (url.protocol === 'mailto:') category = 'email';
      else if (url.protocol === 'tel:') category = 'phone';
      else if (host === 't.me' && url.pathname.toLowerCase() === '/marina_x6') {
        // Gift Telegram links are classified once, after the calculator can cancel navigation.
        if (isGiftSurface) return;
        category = 'telegram';
      }
      else if (host === 'max.ru') category = 'max';
      else if (['wa.me','api.whatsapp.com'].includes(host)) category = 'whatsapp';
      else if (['vk.ru','vk.com'].includes(host)) category = 'vk';
      else if (['instagram.com','www.instagram.com'].includes(host)) category = 'instagram';
      else if (host === 'pinterest.com' || host.endsWith('.pinterest.com')) category = 'pinterest';
      if (category) { goal('contact_click',category); return; }
    }
    if (target.matches('[data-project],[data-preview],[data-photo],[data-gallery-open],[data-pdf-open],[data-project-tab],.project-link') || target.closest('[data-portfolio-card]') || /^(gallery-|kasper-dialog$|constructor-dialog$)/.test(target.getAttribute('data-dialog-open') || '')) goal('project_open','portfolio');
    if (['print-document','printBtn'].includes(target.id)) goal('tool_export','print');
    else if (['export-draft','downloadBtn'].includes(target.id)) goal('tool_export','download');
    else if (['copy-text','copyBtn'].includes(target.id)) goal('tool_export','copy');
  }, true);

  if (isGiftSurface) {
    window.addEventListener('click', countGiftLink);
    window.addEventListener('auxclick', countGiftLink);
    document.addEventListener('hr-gift-calculator-open', event => {
      const gift = event.detail;
      if (['photo_calendar', 'newspaper', 'love_story'].includes(gift)) giftGoal('gift_calculator_open', gift);
    });
  }
  if (!silent) makeInterface();
  listenForChoiceChanges();
  startAnalytics();
  window.hrSiteAnalytics = Object.freeze({getChoice: () => choice});
})();
