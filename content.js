(() => {
  const STORAGE_KEY = "settings";
  const DEFAULT_SETTINGS = {
    autoSkipIntro: true,
    autoSkipRecap: true,
    autoContinueWatching: false,
    clickCooldownMs: 2500,
    scanIntervalMs: 1200
  };

  const browserApi = globalThis.browser || globalThis.chrome;
  let settings = { ...DEFAULT_SETTINGS };
  const lastClickAt = new Map();

  const SELECTORS = {
    autoSkipIntro: [
      '[data-uia="player-skip-intro"]',
      'button[data-uia*="skip-intro"]',
      'button[class*="skipIntro"]',
      '.skip-credits button',
      '.watch-video--skip-content-button'
    ],
    autoSkipRecap: [
      '[data-uia="player-skip-recap"]',
      'button[data-uia*="skip-recap"]'
    ],
    autoContinueWatching: [
      'button[data-uia*="continue-playing"]',
      'button[data-uia*="postplay-play"]'
    ]
  };

  const TEXT_MATCHERS = {
    autoSkipIntro: [
      'skip intro',
      'bỏ qua giới thiệu',
      'bo qua gioi thieu'
    ],
    autoSkipRecap: [
      'skip recap',
      'bỏ qua tóm tắt',
      'bo qua tom tat'
    ],
    autoContinueWatching: [
      'continue watching',
      'continue playing',
      'tiếp tục xem',
      'xem tiếp'
    ]
  };

  function normalize(text) {
    return (text || "")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function isVisible(el) {
    if (!el || !(el instanceof Element)) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isEnabled(el) {
    return !el.disabled && el.getAttribute('aria-disabled') !== 'true';
  }

  function getElementText(el) {
    return normalize([
      el.textContent,
      el.getAttribute('aria-label'),
      el.getAttribute('title'),
      el.getAttribute('data-uia')
    ].filter(Boolean).join(' '));
  }

  function shouldClick(type, el) {
    if (!settings[type]) return false;
    if (!isVisible(el) || !isEnabled(el)) return false;

    const now = Date.now();
    const sig = `${type}:${getElementText(el)}`;
    const last = lastClickAt.get(sig) || 0;
    if (now - last < settings.clickCooldownMs) return false;

    return true;
  }

  function clickElement(type, el) {
    if (!shouldClick(type, el)) return false;

    const sig = `${type}:${getElementText(el)}`;
    lastClickAt.set(sig, Date.now());

    try {
      el.click();
      console.debug('[Netflix AutoSkip Private] clicked', type, el);
      return true;
    } catch (error) {
      console.warn('[Netflix AutoSkip Private] click failed', type, error);
      return false;
    }
  }

  function findBySelectors(type) {
    const selectors = SELECTORS[type] || [];
    for (const selector of selectors) {
      const candidates = document.querySelectorAll(selector);
      for (const el of candidates) {
        if (clickElement(type, el)) return true;
      }
    }
    return false;
  }

  function findByText(type) {
    const matchers = TEXT_MATCHERS[type] || [];
    if (!matchers.length) return false;

    const candidates = document.querySelectorAll('button, a, [role="button"], span[role="button"], div[role="button"]');
    for (const el of candidates) {
      const text = getElementText(el);
      if (!text) continue;
      if (matchers.some((matcher) => text.includes(normalize(matcher)))) {
        if (clickElement(type, el)) return true;
      }
    }
    return false;
  }

  function scan() {
    findBySelectors('autoSkipIntro') || findByText('autoSkipIntro');
    findBySelectors('autoSkipRecap') || findByText('autoSkipRecap');
    findBySelectors('autoContinueWatching') || findByText('autoContinueWatching');
  }

  async function loadSettings() {
    if (!browserApi?.storage?.local) return;
    try {
      const result = await browserApi.storage.local.get(STORAGE_KEY);
      settings = { ...DEFAULT_SETTINGS, ...(result?.[STORAGE_KEY] || {}) };
    } catch (error) {
      console.warn('[Netflix AutoSkip Private] storage load failed', error);
      settings = { ...DEFAULT_SETTINGS };
    }
  }

  function watchSettings() {
    if (!browserApi?.storage?.onChanged) return;
    browserApi.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local' || !changes[STORAGE_KEY]?.newValue) return;
      settings = { ...DEFAULT_SETTINGS, ...changes[STORAGE_KEY].newValue };
    });
  }

  async function init() {
    await loadSettings();
    watchSettings();

    const observer = new MutationObserver(() => scan());
    observer.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true,
      attributes: true
    });

    scan();
    setInterval(scan, settings.scanIntervalMs);
    console.debug('[Netflix AutoSkip Private] started');
  }

  init();
})();
