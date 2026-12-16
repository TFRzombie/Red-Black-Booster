const $ = (id) => document.getElementById(id);

let pending = Promise.resolve();
function updateList(key, item, add) {
  pending = pending
    .then(async () => {
      const data = await chrome.storage.local.get({ [key]: [] });
      const list = data[key].filter((value) => value !== item);
      if (add) list.push(item);
      await chrome.storage.local.set({ [key]: list });
    })
    .catch(() => { $('msg').textContent = "Couldn't save that change."; });
  return pending;
}

(async () => {
  const settings = await chrome.storage.local.get(DEFAULTS);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const host = tab && /^https?:/.test(tab.url || '') ? new URL(tab.url).hostname : '';
  const site = host ? siteOf(host) : '';

  $('dark').checked = settings.dark;
  $('sleep').checked = settings.sleep;
  $('minutes').value = settings.minutes;
  $('site').checked = !settings.skip.includes(host);
  $('site').disabled = !host;

  $('shield').checked = settings.shield;
  $('clean').checked = settings.clean;
  $('keep').checked = settings.keep.includes(site);
  $('keep').disabled = !site;

  $('dark').onchange = (e) => chrome.storage.local.set({ dark: e.target.checked });
  $('sleep').onchange = (e) => chrome.storage.local.set({ sleep: e.target.checked });
  $('minutes').onchange = (e) =>
    chrome.storage.local.set({ minutes: Number(e.target.value) });
  $('site').onchange = (e) => updateList('skip', host, !e.target.checked);
  $('shield').onchange = (e) => chrome.storage.local.set({ shield: e.target.checked });
  $('clean').onchange = (e) => chrome.storage.local.set({ clean: e.target.checked });
  $('keep').onchange = (e) => updateList('keep', site, e.target.checked);

  $('now').onclick = async () => {
    try {
      const count = await chrome.runtime.sendMessage('sleepNow');
      if (typeof count !== 'number') throw new Error('No reply');
      $('msg').textContent = count === 1 ? '1 tab put to sleep' : `${count} tabs put to sleep`;
    } catch {
      $('msg').textContent = "Couldn't put tabs to sleep. Try again.";
    }
  };
})();
