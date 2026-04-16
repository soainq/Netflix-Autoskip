const STORAGE_KEY = 'settings';
const DEFAULT_SETTINGS = {
  autoSkipIntro: true,
  autoSkipRecap: true,
  autoContinueWatching: false,
  clickCooldownMs: 2500,
  scanIntervalMs: 1200
};

const browserApi = globalThis.browser || globalThis.chrome;
const ids = [
  'autoSkipIntro',
  'autoSkipRecap',
  'autoContinueWatching'
];

async function load() {
  const result = await browserApi.storage.local.get(STORAGE_KEY);
  const settings = { ...DEFAULT_SETTINGS, ...(result?.[STORAGE_KEY] || {}) };
  for (const id of ids) {
    document.getElementById(id).checked = Boolean(settings[id]);
  }
}

async function save() {
  const next = { ...DEFAULT_SETTINGS };
  for (const id of ids) {
    next[id] = document.getElementById(id).checked;
  }
  await browserApi.storage.local.set({ [STORAGE_KEY]: next });
}

document.addEventListener('DOMContentLoaded', () => {
  for (const id of ids) {
    document.getElementById(id).addEventListener('change', save);
  }
  load();
});
