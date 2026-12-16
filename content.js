let typed = false;
addEventListener('input', () => { typed = true; }, true);
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message === 'typed') reply({ typed });
});

if (window === top) {
  document.getElementById('rbb-dark')?.remove();
  const style = document.createElement('style');
  style.id = 'rbb-dark';
  style.textContent =
    'html{filter:invert(.92) hue-rotate(180deg)!important;background:#fff!important}' +
    'img,video,canvas,picture>img,iframe,embed,object{filter:invert(1) hue-rotate(180deg)!important}';

  let enabled = false;

  const isDark = (color) => {
    const value = (color || '').trim().toLowerCase();
    if (!value || value === 'transparent') return null;

    let match = value.match(/^rgba?\(([^)]+)\)$/);
    if (match) {
      const n = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      if (n.length < 3 || n[3] === 0) return null;
      return 0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2] < 110;
    }

    match = value.match(/^color\(srgb\s+([^)]+)\)$/);
    if (match) {
      const n = match[1].split(/[\s/]+/).filter(Boolean).map(Number);
      if (n.length < 3 || n[3] === 0) return null;
      return 0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2] < 0.43;
    }

    match = value.match(/^(oklch|oklab|lab|lch)\(([^)]+)\)$/);
    if (match) {
      const n = match[2].split(/[\s/]+/).filter(Boolean);
      const lightness = Number.parseFloat(n[0]);
      if (!Number.isFinite(lightness)) return null;
      const scaled = n[0].endsWith('%') || match[1] === 'lab' || match[1] === 'lch'
        ? lightness / 100
        : lightness;
      if (n[3] !== undefined && Number.parseFloat(n[3]) === 0) return null;
      return scaled < 0.6;
    }

    match = value.match(/^hsla?\(([^)]+)\)$/);
    if (match) {
      const n = match[1].split(/[\s,/]+/).filter(Boolean);
      const lightness = Number.parseFloat(n[2]) / 100;
      const alpha = n[3] === undefined ? 1 : Number.parseFloat(n[3]);
      if (!Number.isFinite(lightness) || alpha === 0) return null;
      return lightness < 0.5;
    }

    return null;
  };

  const alreadyDark = () => {
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const dark = isDark(getComputedStyle(el).backgroundColor);
      if (dark !== null) return dark;
    }
    if (document.body && isDark(getComputedStyle(document.body).color) === false) return true;
    const scheme = getComputedStyle(document.documentElement).colorScheme;
    return scheme.includes('dark') && matchMedia('(prefers-color-scheme: dark)').matches;
  };

  const update = () => {
    style.remove();
    if (enabled && !(document.body && alreadyDark())) {
      document.documentElement.appendChild(style);
    }
  };

  const load = async () => {
    const { dark, skip } = await chrome.storage.local.get(DEFAULTS);
    enabled = dark && !skip.includes(location.hostname);
    update();
  };

  load();
  addEventListener('DOMContentLoaded', update);
  addEventListener('load', update);
  addEventListener('load', () => setTimeout(update, 2000));
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.dark || changes.skip) load();
  });
}
